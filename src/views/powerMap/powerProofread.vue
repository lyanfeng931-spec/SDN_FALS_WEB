<script setup lang="ts">
import type { UploadChangeParam, UploadProps } from 'ant-design-vue'
import {
  ApartmentOutlined,
  BellOutlined,
  DeploymentUnitOutlined,
  FileImageOutlined,
  HddOutlined,
  NodeIndexOutlined,
  RiseOutlined,
} from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { cloneDeep } from 'es-toolkit'
import { computed, defineAsyncComponent, onMounted, onUnmounted, provide, reactive, ref } from 'vue'
import { fetchTreeNode } from '@/api/econf/econf'
import { getRealData } from '@/api/sys/AmConfig/Amcfg'
import { editTreeNode } from '@/api/sys/graphtree'
import { ErrorHandle } from '@/common/common'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { getToken } from '@/utils/auth'
import { reconstructDeviceData, transformResourceToTree } from './dataTransformer'
import PanelTree from './panelTree.vue'

const props = defineProps(['nodeInfo', 'quantityList'])

const treeNode = ref(cloneDeep(props.nodeInfo))

// --- 异步加载所有子组件 ---
const TopologyPanel = defineAsyncComponent(() => import('./panelPowerMap.vue'))
const VisioPanel = defineAsyncComponent(() => import('./panelVisio.vue'))
const CapacityWarning = defineAsyncComponent(() => import('./panelCapacityWarning.vue'))
const AcDistributionPanel = defineAsyncComponent(() => import('./panelAcDistribution.vue'))
const RectifierPanel = defineAsyncComponent(() => import('./panelRectifier.vue'))
const LoadPanel = defineAsyncComponent(() => import('./panelLoad.vue'))
const CablePanel = defineAsyncComponent(() => import('./panelCable.vue'))

// ================== 【父组件状态中心】 ==================
const activeTab = ref('topology')
const isLoading = ref(true) // 控制全局加载状态

// --- 核心数据仓库 ---
const resourceData = ref<any[]>([]) // 存储从API获取的原始静态资源数据
const dataStore = reactive(new Map()) // 存储所有设备和线缆的实时状态，是整个应用唯一的“真实数据源”
const allCables = ref<any[]>([]) // 存储预先计算好的、扁平化的线缆列表
const deviceMap = ref(new Map()) // 存储设备ID到名称的映射，方便查找
const equipmentToCabinetMap = ref(new Map()) // 存储子设备ID到其所属机柜名称的映射
const childToParentMap = new Map() // 存储子设备ID到母设备ID的映射

// --- 关联量界面状态持久化 ---
const treeExpandedKeys = ref<string[]>([]) // 存储关联量树的展开节点，切换tab时保持状态
const treeSelectedKeys = ref<string[]>([]) // 存储关联量树的选中节点，切换tab时保持状态

// --- 诊断结果数据 (在此处统一计算) ---
const loadRateSuggestions = ref<any[]>([])
const deviceStatusSuggestions = ref<any[]>([])
const cableStatusSuggestions = ref<any[]>([])

/**
 * @description 告警总数。这是一个计算属性，当任何建议列表发生变化时，它会自动更新。
 */
const suggestionCount = computed(
  () =>
    loadRateSuggestions.value.length
    + deviceStatusSuggestions.value.length
    + cableStatusSuggestions.value.length,
)

// ================== 【父组件逻辑中心】 ==================

/**
 * @description 【计算逻辑】全局状态更新函数。它包含所有下游状态的计算逻辑。
 * @param {string} deviceId - 要更新的设备ID。
 * @param {object} newState - 新的状态对象。
 */
const updateDeviceState = (deviceId, newState) => {
  const device = dataStore.get(deviceId)
  if (!device) return
  Object.assign(device.state, newState)

  // 1. 计算所有受影响的下游线缆状态
  dataStore.forEach((item) => {
    if (item.type === 'Cable' && item.source_equipment === deviceId) {
      const cable = item
      let cableStatus = -1
      let current = 0
      let ampacity = 0
      const sourcePort = cable.source_port
      const deviceType = device.type
      const outputValue = device.state.outputValue

      if (deviceType === 'DeviceMainsInput' || deviceType === 'DeviceATS') {
        const output = outputValue?.[sourcePort - 1]
        if (output) {
          ampacity = output.ampacity
          current = Math.max(
            output.aCurrent || 0,
            output.bCurrent || 0,
            output.cCurrent || 0,
          )
          const isOverload = ampacity > 0 && current > ampacity
          const isPowerOff
            = (output.aVoltage < 1 && output.bVoltage < 1 && output.cVoltage < 1)
              || (output.aCurrent < 1 && output.bCurrent < 1 && output.cCurrent < 1)
          const isAllPhaseNormal
            = output.aStatus === 0 && output.bStatus === 0 && output.cStatus === 0
          if (output.aCurrent === -1 || output.bCurrent === -1 || output.cCurrent === -1)
            cableStatus = -1
          else if (isOverload) cableStatus = 2
          else if (isPowerOff) cableStatus = 1
          else if (isAllPhaseNormal) cableStatus = 0
          else cableStatus = 1
        }
      } else if (deviceType === 'DeviceRectifier' && outputValue) {
        const targetDevice = dataStore.get(cable.end_equipment)
        if (
          targetDevice?.type === 'DeviceDC'
          && outputValue.dcOutLoadValue?.[sourcePort - 1]
        ) {
          const output = outputValue.dcOutLoadValue[sourcePort - 1]
          ampacity = output.ampacity
          current = Math.abs(output.current)
          const isOverload = ampacity > 0 && current > ampacity
          const isNormal = output.voltage > 1 && current > 0.1
          if (isOverload) cableStatus = 2
          else if (isNormal) cableStatus = 0
          else cableStatus = 1
        } else if (targetDevice?.type === 'DeviceBattery') {
          const dcOutCount = outputValue.dcOutLoadValue?.length || 0
          const output = outputValue.batValue?.[sourcePort - 1 - dcOutCount]
          if (output) {
            ampacity = output.ampacity
            const batteryDevice = dataStore.get(targetDevice.id)
            if (batteryDevice)
              Object.assign(batteryDevice.state, { current: output.current })
            current = Math.abs(output.current)
            const isOverload = ampacity > 0 && current > ampacity
            const isPowerOff = output.voltage < 50 && Math.abs(output.current) < 1
            const isDischarge = output.voltage < 50 || output.current < -1
            if (isOverload) cableStatus = 2
            else if (isPowerOff) cableStatus = 1
            else if (isDischarge) cableStatus = 0
            else cableStatus = 0
          }
        }
      } else if (deviceType === 'DeviceDC' && outputValue?.[sourcePort - 1]) {
        const output = outputValue[sourcePort - 1]
        ampacity = output.ampacity
        current = Math.abs(output.current || 0)
        const isOverload = ampacity > 0 && current > ampacity
        const isNormal = output.voltage > 1 && current > 0.1
        if (isOverload) cableStatus = 2
        else if (isNormal) cableStatus = 0
        else cableStatus = 1
      }
      // 【新增】根据 cableStatus 判断电流状态
      let flow = 0 // 默认为0 (无流动)
      if (cableStatus === 0) {
        // 检查是否是电池放电的特殊情况
        const targetDevice = dataStore.get(cable.end_equipment)
        if (targetDevice?.type === 'DeviceBattery' && device.state.outputValue) {
          const outputValue = device.state.outputValue
          const dcOutCount = outputValue.dcOutLoadValue?.length || 0
          const batIndex = cable.source_port - 1 - dcOutCount
          const batData = outputValue.batValue?.[batIndex]
          if (batData && (batData.voltage < 50 || batData.current < -1)) {
            flow = 2 // 2 代表反向流动 (放电)
          } else {
            flow = 1 // 1 代表正向流动
          }
        } else {
          flow = 1 // 其他设备正常状态也是正向流动
        }
      }

      Object.assign(cable.state, {
        status: cableStatus,
        current,
        ampacity,
        hasPowerOff: cableStatus === 1,
        hasOverload: cableStatus === 2,
        flow, // <-- 【核心新增】将计算好的 flow 状态加入
      })
    }
  })

  // 2. 计算所有主干线缆的聚合状态
  dataStore.forEach((item) => {
    if (item.type === 'TrunkCable') {
      const trunk = item
      let aggregatedStatus = 0
      let hasInvalid = false
      let hasPowerOff = false
      let hasOverload = false
      let hasNormalFlowingCable = false

      trunk.containedCables.forEach((c) => {
        const subCable = dataStore.get(c.id)
        if (subCable && subCable.state) {
          const status = subCable.state.status
          if (status === 0) hasNormalFlowingCable = true
          if (status === -1) hasInvalid = true
          else if (status === 2) hasOverload = true
          else if (status === 1) hasPowerOff = true
        } else {
          hasInvalid = true
        }
      })

      if (hasInvalid) aggregatedStatus = -1
      else if (hasOverload) aggregatedStatus = 2
      else if (hasPowerOff) aggregatedStatus = 1
      else aggregatedStatus = 0

      Object.assign(trunk.state, {
        status: aggregatedStatus,
        flow: hasNormalFlowingCable ? 1 : 0,
        hasOverload,
        hasPowerOff,
      })
    }
  })
}

/**
 * @description 核心诊断引擎。
 */
const runDiagnostics = () => {
  const newLoadRateSuggestions: any[] = []
  const newDeviceStatusSuggestions: any[] = []
  const newCableStatusSuggestions: any[] = []
  let idCounter = 0

  const getDisplayName = (deviceId) => {
    const device = dataStore.get(deviceId)
    if (!device) return deviceId
    const parentId = childToParentMap.get(deviceId)
    if (parentId) {
      const parentDevice = dataStore.get(parentId)
      if (parentDevice) return `${parentDevice.name} (${device.name})`
    }
    return device.name
  }

  dataStore.forEach((item) => {
    if (item && item.type && item.type.startsWith('Device') && item.state) {
      // 【新增】备电时间诊断逻辑
      if (
        item.type === 'DeviceRectifier'
        && item.state.standbyTime !== undefined
        && item.state.standbyTime !== null
      ) {
        if (item.state.standbyTime < 24 && item.state.standbyTime >= 0) {
          newDeviceStatusSuggestions.push({
            type: 'error', // 紧急问题，用 error 级别
            id: `status_${idCounter++}`,
            title: `设备 [${getDisplayName(item.id)}] 状态告警: 备电时间过短 - 需紧急处理`,
            details: {
              deviceName: getDisplayName(item.id),
              status: `仅剩 ${item.state.standbyTime.toFixed(1)} 小时`,
              suggestion:
                      '备电时间低于 24 小时标准，存在断电风险！请立即检查电池组健康状态、容量配置或市电供应。',
            },
          })
        }
      }

      const checkLoadRates = (rates, portType, capacitySource) => {
        if (!Array.isArray(rates)) return
        rates.forEach((rate, index) => {
          if (rate > 70) {
            let capacity = 'N/A'
            if (Array.isArray(capacitySource)) capacity = capacitySource[index] || 'N/A'
            else if (capacitySource) capacity = capacitySource
            const isError = rate > 85
            const rateFixed = rate.toFixed(1)
            const suggestionSummary = isError ? '需立即处理' : '需关注'
            newLoadRateSuggestions.push({
              type: isError ? 'error' : 'warning',
              id: `load_${idCounter++}`,
              title: `设备 [${item.name}] ${portType}负载率${
                isError ? '严重告警' : '偏高'
              } (${rateFixed}%) - ${suggestionSummary}`,
              details: {
                deviceName: item.name,
                portType,
                portIndex: index + 1,
                capacity: `${capacity}`,
                loadRate: rateFixed,
                suggestion: isError ? '负载率超85%，有宕机风险！' : '负载率超70%，建议关注。',
              },
            })
          }
        })
      }
      if (item.type === 'DeviceRectifier') {
        if (item.state.loadRate) {
          const totalCapacity = (item.module_capacity || 0) * (item.module_count || 0)
          checkLoadRates(
            [item.state.loadRate],
            '总输出',
            totalCapacity ? `${totalCapacity}A` : 'N/A',
          )
        }
        if (item.state.inputLoadRate) {
          checkLoadRates([item.state.inputLoadRate], '输入', item.input_capacity)
        }
        if (item.state.dcOutLoadRates) {
          checkLoadRates(item.state.dcOutLoadRates, '直流输出', item.dc_out_capacity)
        }
      } else if (item.type === 'DeviceDC') {
        if (item.state.loadRates) {
          const capacities = item.dc_out_capacity?.map(c => `${c}A`) || []
          const ratesToProcess = item.state.loadRates.slice(0, capacities.length)
          checkLoadRates(ratesToProcess, '输出', capacities)
        }
      } else {
        if (item.state.loadRate)
          checkLoadRates([item.state.loadRate], '总输出', item.rated_capacity)
        if (item.state.inputLoadRate)
          checkLoadRates([item.state.inputLoadRate], '输入', item.input_capacity)
        if (item.state.outputLoadRates)
          checkLoadRates(item.state.outputLoadRates, '输出', item.ac_out_capacity)
      }
      if (item.type === 'DeviceBattery' && item.state.chargeState === 0) {
        newDeviceStatusSuggestions.push({
          type: 'warning',
          id: `status_${idCounter++}`,
          title: `设备 [${getDisplayName(item.id)}] 状态告警: 放电中 - 需检查`,
          details: {
            deviceName: getDisplayName(item.id),
            status: '放电中',
            suggestion: '蓄电池正在放电，请检查市电或上游供电设备是否正常。',
          },
        })
      }
    }

    if (
      item
      && item.type === 'Cable'
      && item.state
      && item.state.status !== 0
      && item.state.status !== undefined
    ) {
      const sourceName = getDisplayName(item.source_equipment)
      const targetName = getDisplayName(item.end_equipment)
      if (item.state.status === 1) {
        newCableStatusSuggestions.push({
          type: 'error',
          id: `cable_${idCounter++}`,
          title: `线缆 [${sourceName} -> ${targetName}] 停电告警 - 需检查`,
          details: {
            sourceDevice: sourceName,
            sourcePort: item.source_port,
            targetDevice: targetName,
            targetPort: item.end_port,
            statusText: '停电',
            suggestion: '检测到链路停电，请检查上游设备状态或线缆连接。',
          },
        })
      } else if (item.state.status === 2) {
        const currentFixed = item.state.current?.toFixed(1)
        newCableStatusSuggestions.push({
          type: 'warning',
          id: `cable_${idCounter++}`,
          title: `线缆 [${sourceName} -> ${targetName}] 过载警告 (${currentFixed}A / ${item.state.ampacity}A) - 需处理`,
          details: {
            sourceDevice: sourceName,
            sourcePort: item.source_port,
            targetDevice: targetName,
            targetPort: item.end_port,
            statusText: '过载',
            current: currentFixed,
            ampacity: item.state.ampacity,
            spec: `${item.specifications || 'N/A'} mm²`,
            suggestion: '当前电流已超出线缆额定载流量，有火灾风险，请降低负载或更换线缆。',
          },
        })
      }
    }
  })

  loadRateSuggestions.value = newLoadRateSuggestions
  deviceStatusSuggestions.value = newDeviceStatusSuggestions
  cableStatusSuggestions.value = newCableStatusSuggestions
}

/**
 * 【重大修改】拓扑预处理器，现在会合并直流屏到负载的线缆，并保留详细信息
 * @param {Array<object>} rawData - 原始的设备数据
 * @returns {Array<object>} - 返回包含了普通设备、普通线缆和主干线缆对象的全新数组
 */
/**
 * @description 【重大修改】拓扑预处理器，现在会合并直流屏到负载的线缆，并保留详细信息
 * @param {Array<object>} rawData - 原始的设备数据
 * @returns {Array<object>} - 返回包含了普通设备、普通线缆和主干线缆对象的全新数组
 */
const preprocessAndGenerateCables = (rawData) => {
  // 1. 【新增】创建一个临时的设备映射表，用于查找设备名称
  const deviceMapForNameLookup = new Map()
  const buildDeviceMap = (device) => {
    deviceMapForNameLookup.set(device.id, device)
    if (Array.isArray(device.equipment)) device.equipment.forEach(buildDeviceMap)
    if (Array.isArray(device.battery)) device.battery.forEach(buildDeviceMap)
    if (Array.isArray(device.dc)) device.dc.forEach(buildDeviceMap)
  }
  rawData.forEach(buildDeviceMap)

  const virtualCables: any[] = []
  const trunkCableGroups = new Map()

  const equipmentToCabinetMap = new Map()
  rawData.forEach((device) => {
    if (device.type === 'DeviceLoad' && Array.isArray(device.equipment)) {
      device.equipment.forEach((eq) => {
        equipmentToCabinetMap.set(eq.id, device.id)
      })
    }
  })

  const deviceTypeMap = new Map()
  const traverseForTypeMapping = (device) => {
    deviceTypeMap.set(device.id, device.type)
    if (Array.isArray(device.equipment)) device.equipment.forEach(traverseForTypeMapping)
    if (Array.isArray(device.battery)) device.battery.forEach(traverseForTypeMapping)
    if (Array.isArray(device.dc)) device.dc.forEach(traverseForTypeMapping)
  }
  rawData.forEach(traverseForTypeMapping)

  const traverse = (device) => {
    if (Array.isArray(device.ps) && device.ps.length > 0) {
      device.ps.forEach((sourceInfo, index) => {
        const source_eq = sourceInfo.source_eq
        const sourceType = deviceTypeMap.get(source_eq)
        const isTrunkCandidate
          = sourceType === 'DeviceDC'
            && (device.type === 'DeviceLoad'
              || device.type === 'DevicePDU'
              || equipmentToCabinetMap.has(device.id))

        const virtualCable = {
          id: `cable_${source_eq}_to_${device.id}_${index}`,
          type: 'Cable',
          specifications: sourceInfo.cable_specifications,
          cable_type: sourceInfo.cable_type,
          source_equipment: source_eq,
          source_port: sourceInfo.source_branch,
          end_equipment: device.id,
          end_port: index + 1,
          parentLoadCabinetId:
                  device.type === 'DeviceLoad' ? device.id : equipmentToCabinetMap.get(device.id),
        }

        if (isTrunkCandidate) {
          if (!trunkCableGroups.has(source_eq)) {
            trunkCableGroups.set(source_eq, [])
          }
          trunkCableGroups.get(source_eq).push(virtualCable)
        } else {
          virtualCables.push(virtualCable)
        }
      })
    }
    if (Array.isArray(device.equipment)) device.equipment.forEach(traverse)
    if (Array.isArray(device.battery)) device.battery.forEach(traverse)
    if (Array.isArray(device.dc)) device.dc.forEach(traverse)
  }
  rawData.forEach(traverse)

  trunkCableGroups.forEach((cables, sourceId) => {
    // 2. 【核心修改】使用我们刚刚创建的临时映射表来查找设备
    const sourceDevice = deviceMapForNameLookup.get(sourceId)
    const trunkCable = {
      id: `trunk_${sourceId}`,
      type: 'TrunkCable',
      name: `${sourceDevice?.name || sourceId} 主干线缆`,
      source_equipment: sourceId,
      containedCables: cables,
      orderedKeys: ['name', 'source_equipment', 'containedCables'],
    }
    virtualCables.push(trunkCable)
  })

  return [...rawData, ...virtualCables]
}

provide('init', init)
async function getQuantityData(ids: string[]): Promise<Recordable<any>> {
  try {
    const { result } = await getRealData({ QuantityIDs: ids })
    const r = {}
    result.forEach((item) => {
      r[item.QuantityID] = item
    })
    return r
  } catch (err) {
    ErrorHandle(err)
    return {}
  }
}
let timer
async function init() {
  try {
    await refreshTreeNode()
    // 这里使用接口获取的数据代替 mockData
    // 数据从树节点资源获取
    const rawData = treeNode.value.TreeNodeResData?.ResourceData || []

    if (!Array.isArray(rawData) || !rawData.length) {
      activeTab.value = 'loading'
      return
    }

    activeTab.value = 'topology'

    const processedData = preprocessAndGenerateCables(rawData)
    resourceData.value = processedData // <--- 用处理后的数据赋值

    const tempDeviceMap = new Map()
    const tempCabinetMap = new Map()
    const allDevicesForInit: any[] = []

    const traverseAndMap = (device: any, parent: any = null) => {
      allDevicesForInit.push(device)
      if (device.id && device.name) tempDeviceMap.set(device.id, device.name)
      if (parent) childToParentMap.set(device.id, parent.id)
      if (device.type === 'DeviceLoad' && Array.isArray(device.equipment)) {
        device.equipment.forEach(eq => tempCabinetMap.set(eq.id, device.name))
      }
      if (Array.isArray(device.equipment))
        device.equipment.forEach(d => traverseAndMap(d, device))
      if (Array.isArray(device.battery))
        device.battery.forEach(d => traverseAndMap(d, device))
      if (Array.isArray(device.dc)) device.dc.forEach(d => traverseAndMap(d, device))
    }
    rawData.forEach(d => traverseAndMap(d))

    deviceMap.value = tempDeviceMap
    equipmentToCabinetMap.value = tempCabinetMap
    const cablesOnly: any[] = []
    processedData.forEach((item) => {
      if (item.type.startsWith('Device')) {
        dataStore.set(item.id, { ...item, state: reactive({}) })
      } else if (item.type === 'Cable') {
        // 普通线缆，直接添加
        cablesOnly.push(item)
        dataStore.set(item.id, { ...item, state: reactive({ status: -1 }) })
      } else if (item.type === 'TrunkCable') {
        // 主干线缆，需要特殊处理
        cablesOnly.push(item)
        // 1. 添加主干线缆本身
        dataStore.set(item.id, { ...item, state: reactive({ status: -1 }) })

        // 2. 【核心修正】遍历其包含的子线缆，并将它们也一一添加到 dataStore
        if (Array.isArray(item.containedCables)) {
          item.containedCables.forEach((subCable) => {
            // 注意：子线缆不应重复添加到 allCables 列表中，但必须存在于 dataStore 中
            if (!dataStore.has(subCable.id)) {
              dataStore.set(subCable.id, { ...subCable, state: reactive({ status: -1 }) })
            }
          })
        }
      }
    })
    allCables.value = cablesOnly

    allDevicesForInit.forEach(d => dataStore.set(d.id, { ...d, state: reactive({}) }))
    allCables.value.forEach(c =>
      dataStore.set(c.id, { ...c, state: reactive({ status: -1 }) }),
    )

    isLoading.value = false
    runDiagnostics()

    // 先立即执行一次更新，然后每隔 1 分钟执行一次
    const doPeriodicUpdate = async () => {
      try {
        const ids: string[] = Object.values(treeNode.value.TreeNodeResData?.QuantityMap ?? {})
        const result = await getQuantityData(ids.filter(item => !!item))
        const updates
          = reconstructDeviceData(
            transformResourceToTree(rawData),
            new Map(Object.entries(treeNode.value.TreeNodeResData?.QuantityMap ?? {})),
            result,
          )
        for (const deviceId in updates) {
          if (Object.hasOwnProperty.call(updates, deviceId)) {
            updateDeviceState(deviceId, updates[deviceId])
          }
        }
        runDiagnostics()
      } catch (error) {
        console.error('父组件: 获取实时更新失败:', error)
      }
    }

    // 立即触发一次（不阻塞 init）
    doPeriodicUpdate().catch(err => console.error('首次更新失败:', err))

    // 隔 60 秒重复执行
    timer = setInterval(() => {
      doPeriodicUpdate().catch(err => console.error('定时更新失败:', err))
    }, 60 * 1000)
  } catch (error) {
    console.error('父组件: 初始化数据失败:', error)
    isLoading.value = false
  }
}

/**
 * @description 组件挂载时的入口函数，负责获取和初始化所有数据。
 */
onMounted(async () => {
  init()
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

const handleTabChange = (key) => {
  activeTab.value = key
}

const beforeUpload: UploadProps['beforeUpload'] = (file) => {
  const isExcel = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || file.type === 'application/vnd.ms-excel'
  if (!isExcel) {
    message.error(`请上传Excel文件`)
  }
  return isExcel
}
const TreeMenuRouteStore = getTreeMenuRouteStore()
const uploadResourceDataFile = async ({ file }: UploadChangeParam) => {
  if (file.status === 'error') {
    message.error('文件上传失败')
    return
  }
  if (file.status === 'done') {
    const result = file.response.result
    if (!Array.isArray(result) || !result.length) {
      message.error('获取数据失败，请检查文件内容')
      return
    }
    treeNode.value.TreeNodeResData.ResourceData = result
    try {
      await editTreeNode(treeNode.value)
      refreshTreeNode()
      init()
    } catch (err) {
      ErrorHandle(err)
    }
  }
}

async function refreshTreeNode() {
  try {
    const { result } = await fetchTreeNode({ DataSetID: treeNode.value.DataSetID, TreeNodeID: treeNode.value.TreeNodeID })
    treeNode.value = result
    TreeMenuRouteStore.EditLocalMenageTreeInfo(treeNode.value, 'Edit', treeNode.value.TreeNodeID)
  } catch (error) {
    ErrorHandle(error)
  }
}

provide('refreshTreeNode', refreshTreeNode)
provide('beforeUpload', beforeUpload)
provide('uploadResourceDataFile', uploadResourceDataFile)
</script>

<template>
  <div class="multi-tab-container">
    <a-tabs
      v-model:active-key="activeTab"
      type="card"
      class="custom-tabs"
      :destroy-inactive-tab-pane="false"
      @change="handleTabChange"
    >
      <template v-if="resourceData.length > 0">
        <a-tab-pane key="topology">
          <template #tab>
            <span><DeploymentUnitOutlined /><span>拓扑图</span></span>
          </template>
          <TopologyPanel
            v-if="activeTab === 'topology'"
            :initial-data="resourceData"
            :data-store="dataStore"
            :node-info="treeNode"
          />
        </a-tab-pane>

        <a-tab-pane key="visio">
          <template #tab> <FileImageOutlined /><span>Visio图</span> </template>
          <VisioPanel
            v-if="activeTab === 'visio'"
            :node-info="treeNode"
          />
        </a-tab-pane>

        <a-tab-pane key="warning">
          <template #tab>
            <span class="tab-title-wrapper">
              <BellOutlined />
              <span>校核建议</span>
              <span v-if="suggestionCount > 0" class="suggestion-count-pill">
                {{ suggestionCount }}
              </span>
            </span>
          </template>
          <CapacityWarning
            v-if="activeTab === 'warning'"
            :load-rate-suggestions="loadRateSuggestions"
            :device-status-suggestions="deviceStatusSuggestions"
            :cable-status-suggestions="cableStatusSuggestions"
          />
        </a-tab-pane>

        <a-tab-pane key="ac">
          <template #tab> <RiseOutlined /><span>市电输入</span> </template>
          <AcDistributionPanel v-if="activeTab === 'ac'" :initial-data="resourceData" />
        </a-tab-pane>

        <a-tab-pane key="rec">
          <template #tab> <HddOutlined /><span>整流屏</span> </template>
          <RectifierPanel v-if="activeTab === 'rec'" :initial-data="resourceData" />
        </a-tab-pane>

        <a-tab-pane key="load">
          <template #tab> <ApartmentOutlined /><span>用电负载</span> </template>
          <LoadPanel v-if="activeTab === 'load'" :initial-data="resourceData" />
        </a-tab-pane>

        <a-tab-pane key="line">
          <template #tab> <NodeIndexOutlined /><span>线缆</span> </template>
          <CablePanel
            v-if="activeTab === 'line'"
            :all-cables="allCables"
            :device-map="deviceMap"
            :equipment-to-cabinet-map="equipmentToCabinetMap"
          />
        </a-tab-pane>
        <a-tab-pane key="tree">
          <template #tab> <NodeIndexOutlined /><span>关联量</span> </template>
          <PanelTree v-if="activeTab === 'tree'" v-model:expanded-keys="treeExpandedKeys" v-model:selected-keys="treeSelectedKeys" :node-info="treeNode" :quantity-list="quantityList" />
        </a-tab-pane>
      </template>

      <a-tab-pane v-else key="loading">
        <template #tab>
          <span>未找到数据</span>
        </template>
        <div style="text-align: center; padding: 50px">
          <a-empty>
            <a-upload
              action="/eagle/econf/pwimage/excelToJson"
              name="file"
              accept=".xlsx"
              :show-upload-list="false"
              :headers="{
                Authorization: getToken(),
              }"
              :before-upload="beforeUpload"
              @change="uploadResourceDataFile"
            >
              <a-button type="primary">
                <upload-outlined />
                上传Excel文件
              </a-button>
            </a-upload>
          </a-empty>
        </div>
      </a-tab-pane>
    </a-tabs>
  </div>
</template>

<style scoped>
  .multi-tab-container {
  width: 100%;
  height: calc(100vh - 48px - 32px - 28px - 35px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

:deep(.custom-tabs) {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

:deep(.custom-tabs .ant-tabs-content-holder) {
  flex-grow: 1;
  min-height: 0;
  /* 【关键】为绝对定位的子元素提供定位上下文 */
  position: relative;
}

:deep(.custom-tabs .ant-tabs-content),
:deep(.custom-tabs .ant-tabs-tabpane) {
  height: 100%;
}

/* 选中标签整体样式 */
:deep(.custom-tabs .ant-tabs-tab-active) {
  background-color: #0a264c !important;
}

/* ================== 【核心修改区域开始】 ================== */

/* 【修改1】使用更通用的选择器，确保 Badge 内部的文字和图标都能变白 */
:deep(.custom-tabs .ant-tabs-tab-active span) {
  color: #40aeff !important;
}

/* 【修改2】提升 Badge 计数器的堆叠顺序，防止被遮挡 */
:deep(.custom-tabs .ant-tabs-tab .ant-badge .ant-badge-count) {
  z-index: 10;
}

/* 未选中标签的文字和图标样式 (保持不变，但选择器也同步调整以确保一致性) */

/* ================== 【核心修改区域结束】 ================== */

/* 其余样式保持不变 */
:deep(.custom-tabs .ant-tabs-tab) {
  border-radius: 6px 6px 3px 3px !important;
  margin-right: 2px !important;
  margin-bottom: 0px !important;
  padding: 12px 16px !important;
}

:deep(.custom-tabs .ant-tabs-tab-btn) {
  font-size: 14px !important;
}

:deep(.custom-tabs .ant-tabs-nav) {
  height: 35px !important;
  border-bottom: none !important;
}
/* ... 在 powerProofread.vue 的 <style scoped> 末尾追加 ... */

/* 【核心修改】自定义告警数量胶囊的样式 */
:deep(.suggestion-count-pill) {
  background-color: #cf1322; /* 红底 */
  color: #fff; /* 白色文字 */
  border-radius: 5px; /* 圆角 */
  padding: 2px 5px; /* 内边距，控制大小 */
  font-size: 10px;
  margin-left: 8px; /* 与文字的间距 */
  display: inline-flex;
  align-items: center;

  position: relative; /* 确保在选中时文字颜色能被覆盖 */
  z-index: 1;
  vertical-align: middle;
}

/* 确保选中时，我们自定义的胶囊内的文字也是白色 */
:deep(.custom-tabs .ant-tabs-tab-active .suggestion-count-pill) {
  color: #fff !important;
}
</style>
