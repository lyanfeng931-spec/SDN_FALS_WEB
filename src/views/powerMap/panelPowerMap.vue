<script lang="ts" setup>
import type { Texture } from 'three'
import type { PowerMapCore } from './powerMapCore'
import type { ResourceItem } from './type'
import { DownloadOutlined, SettingOutlined, UploadOutlined } from '@ant-design/icons-vue'
import * as TWEEN from '@tweenjs/tween.js'
import { Tooltip } from 'ant-design-vue'
import {
  BoxGeometry,
  CanvasTexture,
  Clock,
  DoubleSide,
  Euler,
  Group,
  InstancedMesh,
  LinearFilter,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Raycaster,
  RepeatWrapping,
  Vector2,
  Vector3,
} from 'three'

import { CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js'
import { createApp, inject, onBeforeUnmount, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { jsonToExcel } from '@/api/econf/econf'

import { ErrorHandle } from '@/common/common'
import { getToken } from '@/utils/auth'
import { downloadByData } from '@/utils/file/download'
import PowerMapCableTrunkDetailModal from './powerMapCableTrunkDetailModal.vue'
import { disposeCore, handleResize, initCore } from './powerMapCore'
import PowerMapIndicatorATS from './powerMapIndicatorATS.vue'
import PowerMapIndicatorBat from './powerMapIndicatorBat.vue'
import PowerMapIndicatorDC from './powerMapIndicatorDC.vue'
import PowerMapIndicatorLoad from './powerMapIndicatorLoad.vue'
import PowerMapIndicatorMainsAC from './powerMapIndicatorMainsAC.vue'
import PowerMapIndicatorRec from './powerMapIndicatorRec.vue'
import PowerMapInfoDrawer from './powerMapInfoDrawer.vue'
import { addLine, CABLE_COLORS, createExternalCable } from './powerMapLine'
import { getModelScale, preloadModels } from './powerMapModel'

defineOptions({
  name: 'Topology',
})
const props = defineProps<{
  initialData: any[]
  dataStore: Map<string, any>
  nodeInfo: any
}>()
// 场景容器DOM引用
const sceneContainer = ref<HTMLElement | null>(null)

// 控制信息抽屉的显示状态
const drawerVisible = ref(false)

// 传递给drawer的高亮字段
const highlightFieldKey = ref('')

// 当前选中对象的信息
const selectedObjectInfo = ref({})

// 【性能优化】加载进度追踪
const loadingProgress = ref(0)
const loadingStatus = ref('初始化...')

// Three.js核心对象，包含场景、相机、渲染器等

let core: PowerMapCore

// 新增：为模态框创建响应式状态
const isTrunkModalVisible = ref(false)
const selectedTrunkData = ref({})
const allDcDevices = ref<ResourceItem[]>([]) // 用于筛选器
const allLoadCabinets = ref<ResourceItem[]>([]) // 用于筛选器

//  组件是否已销毁的标志
let isDisposed = false

// 防抖处理后的resize事件处理函数
let debouncedResize

// 用于射线检测的对象
const raycaster = new Raycaster()

// 鼠标位置向量
const mouse = new Vector2()

// 当前高亮显示的对象信息
let currentHighlighted: Nullable<{ id?: string, type?: string, object?: Object3D, instanceId?: number }> = null

// 存储场景中所有设备对象的映射
const sceneObjects = reactive(new Map())

// 可点击对象列表
const clickableObjects: Array<Object3D> = []

// 缓存的3D模型
let cachedModels: Recordable<Object3D> = {}

// 用于存储和管理所有线缆流动动画的 Map
const animatingCables = new Map<string, any>()

// 用于储存所有设备连接点的共用变量
const deviceConnectionPoints = {}

// 用于追踪 MainsInput 和 ATS 的线缆全局数量，防止跨设备重叠
let mainsCableGlobalCount = 0
let dcCableGlobalCount = 0

// DC线缆与机柜的关联映射 { cabinetId: cableId[] }
const dcCabinetCableMap = new Map<string, string[]>()

// 轮询显示配置
const dcCableDisplayConfig = reactive({
  pollingInterval: 10, // 轮询间隔(秒)
  displayCount: 1, // 每次显示机柜数量
  currentIndex: 0, // 当前轮询索引
  pollingCabinetIds: [] as string[], // 参与轮询的机柜ID列表
})

// 当前选中/悬停的机柜ID
const hoveredCabinetId = ref<string | null>(null)

// 当前轮询放大的机柜ID列表
let scaledCabinetIds: string[] = []

// 轮询定时器
let dcCablePollingTimer: number | null = null

// DC线缆配置模态框显示状态
const dcConfigModalVisible = ref(false)

// 用于存储动态生成的纹理
let flowTexture: Texture | null = null

// 动画相关
const tweenGroup = new TWEEN.Group()
let currentZoomTween: any = null
const initialCameraPosition = new Vector3()
const initialControlsTarget = new Vector3()

// 全局标志位，用于确保负载机柜的底座平面只创建一次
let isLoadPlaneCreated = false

// 设备状态对应的颜色映射
const STATUS_COLORS: Record<string, number> = {
  0: 0x00FF00, // 0: 正常 (绿色)
  1: 0xFF0000, // 1: 告警 (红色, 包含之前的error和warning)
  [-1]: 0x808080, // -1: 无效 (灰色, 对应之前的unknown)
}

// 【配置】负载机柜布局参数
const LOAD_CABINET_CONFIG = {
  startX: 700, // 机柜区域起始X坐标
  cabinetSpacingZ: 52, // Z方向机柜间距
  cabinetSpacingX: 50, // X方向列间距
  cabinetsPerColumn: 13, // 每列机柜数
  zOffsetBase: -25 * (13 - 1), // Z轴起始偏移（-300）
  baseAreaWidth: 290, // 用电负载区域基础宽度（对应6列）
  baseAreaDepth: 680, // 用电负载区域深度
  baseAreaCenterOffsetX: 130, // 用电负载区域中心X偏移
  baseAreaCenterOffsetZ: 300, // 用电负载区域中心Z偏移
}

// 【动态计算】根据设备布局，定义"用电负载"区域的精确边界
// 该区域的机柜从 x=700 开始，会根据实际机柜数动态更新
const loadAreaBounds = {
  minX: 685.1, // 区域最左侧的 X 坐标 (700 - 机柜宽度/2)
  maxX: 853, // 区域最右侧的 X 坐标（会根据实际机柜数动态更新）
  minZ: -303, // 区域最远端的 Z 坐标
  maxZ: 327, // 区域最近端的 Z 坐标
}

// 【动态】当前负载区域的实际计算结果
let dynamicLoadAreaWidth = LOAD_CABINET_CONFIG.baseAreaWidth

// 静态设备数据，包含位置信息
const staticDeviceData: Record<string, any> = {}

// 动态创建【高对比度】的流动纹理的函数
const createFlowTexture = (): CanvasTexture => {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 1
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('无法获取Canvas 2D上下文')
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0)

  // --- 在这里通过调整百分比来控制光斑长度和形状 ---
  // 例如，要让光斑更短，可以把 0.55 改成 0.25
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0)') // 0%  : 透明
  gradient.addColorStop(0.1, 'rgba(255, 255, 255, 0)') // 10% : 透明
  gradient.addColorStop(0.15, 'rgba(255, 255, 255, 1)') // 15% : 变为全白 (光斑前缘)
  gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0)') // 55% : 变回透明 (光斑后缘) <--- 调整这个值
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)') // 100% : 透明
  // ----------------------------------------------------

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const texture = new CanvasTexture(canvas)
  // 【重要】确保这里是 RepeatWrapping
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.needsUpdate = true

  return texture
}
// 递归查找所有指定类型的设备
const findAllDevicesByType = (data: ResourceItem[], type: string) => {
  const devices: ResourceItem[] = []
  const traverse = (items: ResourceItem[]) => {
    if (!Array.isArray(items)) return
    items.forEach((item) => {
      if (item.type === type) {
        devices.push(item)
      }
      // 继续向内层递归
      if (item.dc) traverse(item.dc)
      if (item.battery) traverse(item.battery)
      if (item.equipment) traverse(item.equipment)
    })
  }
  traverse(data)
  return devices
}

interface DeviceData {
  id: string
  name: string
  position: { x: number, y: number, z: number }
  ac_out_branch: number
}

// 创建主电源输入设备
const createDeviceMainsInput = (deviceData: DeviceData, orderedKeys: string[]) => {
  const { id, name, position, ac_out_branch } = deviceData

  if (!position) {
    console.warn(`设备 ${id} 缺少坐标信息，无法创建。`)
    return
  }

  const deviceGroup = new Group()
  deviceGroup.position.set(position.x, 0, position.z)
  deviceGroup.userData.deviceIds = [id]

  const acMesh = createGroupInstance(
    'acrack',
    [-5, 20, 0],
    { x: -Math.PI / 2, y: 0, z: Math.PI / 2 },
    id,
    '',
  )
  if (acMesh) deviceGroup.add(acMesh)

  deviceConnectionPoints[id] = {
    input: [],
    output: [],
  }
  for (let i = 0; i < ac_out_branch; i++) {
    if (i > 5) {
      break
    }
    const switchMesh = createGroupInstance(
      'dcswitch',
      [25, 5, -15 + i * 10],
      { x: -Math.PI / 2, y: Math.PI / 2, z: Math.PI / 2 },
      id,
      'ac_out_capacity',
    )
    if (switchMesh) deviceGroup.add(switchMesh)
    // 内部线缆<<
    const branch = [
      new Vector3(-5, 3, -15 + i * 10),
      new Vector3(25, 3, -15 + i * 10),
    ]
    addLine({
      parent: deviceGroup,
      path: branch,
      color: 0x333333,
      resolution: {
        x: core!.renderer.domElement.clientWidth,
        y: core!.renderer.domElement.clientHeight,
      },
      clickableObjects,
      linewidth: 3,
    })
    // 内部线缆>>
    // 外部线缆连接点<<
    const outputPoint = [position.x + 25, 3, position.z - 15 + i * 10]
    deviceConnectionPoints[id].output.push(outputPoint)
    // 外部线缆连接点>>
  }
  const state = reactive({
    status: -1,
    outputValue: [
      {
        aStatus: -1,
        bStatus: -1,
        cStatus: -1,
        aVoltage: 0,
        bVoltage: 0,
        cVoltage: 0,
        aCurrent: 0,
        bCurrent: 0,
        cCurrent: 0,
      },
    ],
    outputLoadRates: [-1],
  })

  const baseBlock = createCampusBlock(
    position.x,
    position.z,
    60,
    60,
    name,
    STATUS_COLORS[state.status],
  )
  core!.scene.add(baseBlock)

  const indicator = createIndicator(
    new Vector3(position.x, 80, position.z),
    { data: state },
    PowerMapIndicatorMainsAC,
    0.35,
  )
  core!.scene.add(deviceGroup)

  sceneObjects.set(id, {
    ...deviceData,
    orderedKeys,
    state,
    three: { base: baseBlock, model: deviceGroup, indicator: indicator.object },
    vue: { indicatorApp: indicator.app },
    updateState: newState => updateDeviceState(id, newState),
  })
}

/**
 * 创建ATS设备
 * @param {object} deviceData - 设备数据对象
 * @param {string} deviceData.id - 设备唯一标识符
 * @param {string} deviceData.name - 设备名称
 * @param {object} deviceData.position - 设备位置坐标
 * @param {number} deviceData.position.x - X坐标
 * @param {number} deviceData.position.y - Y坐标
 * @param {number} deviceData.position.z - Z坐标
 * @param {Array<string>} orderedKeys - 设备属性的有序键名列表
 * @returns {void}
 */
const createDeviceATS = (deviceData, orderedKeys) => {
  const { id, name, position } = deviceData

  if (!position) {
    console.warn(`设备 ${id} 缺少坐标信息，无法创建。`)
    return
  }

  const deviceGroup = new Group()
  deviceGroup.position.set(position.x, 0, position.z)
  deviceGroup.userData.deviceIds = [id]

  const atsMesh = createGroupInstance(
    'ATS',
    [0, 10, 0],
    { x: Math.PI / 2, y: 0, z: -Math.PI / 2 },
    '',
    '',
  )
  if (atsMesh) deviceGroup.add(atsMesh)

  deviceConnectionPoints[id] = {
    input: [],
    output: [],
  }

  const outputBranch = [new Vector3(0, 3, 0), new Vector3(31, 3, 0)]
  addLine({
    parent: deviceGroup,
    path: outputBranch,
    color: 0x333333,
    resolution: {
      x: core!.renderer.domElement.clientWidth,
      y: core!.renderer.domElement.clientHeight,
    },
    clickableObjects,
    linewidth: 3,
  })
  // 外部线缆连接点<<
  const outputBranch1Point = [position.x + 31, 3, position.z + 0]
  deviceConnectionPoints[id].output.push(outputBranch1Point)
  const outputBranch2Point = [position.x + 31, 3, position.z + 0]
  deviceConnectionPoints[id].output.push(outputBranch2Point)
  // 外部线缆连接点>>

  // 外部线缆连接点>>

  // 动态生成输入分支
  const ps = deviceData.ps || []
  const inputCount = ps.length
  const spacing = 30 // 分支间距
  const startZ = -((inputCount - 1) * spacing) / 2 // 计算起始Z坐标，使分支居中

  for (let i = 0; i < inputCount; i++) {
    const zOffset = startZ + i * spacing
    const inputBranch = [
      new Vector3(-31, 3, zOffset),
      new Vector3(0, 3, zOffset),
    ]

    addLine({
      parent: deviceGroup,
      path: inputBranch,
      color: 0x333333,
      resolution: {
        x: core!.renderer.domElement.clientWidth,
        y: core!.renderer.domElement.clientHeight,
      },
      clickableObjects,
      linewidth: 3,
    })

    // 外部线缆连接点<<
    const inputBranchPoint = [position.x - 31, 3, position.z + zOffset]
    deviceConnectionPoints[id].input.push(inputBranchPoint)
    // 外部线缆连接点>>
  }

  core!.scene.add(deviceGroup)

  const state = reactive({
    status: -1,
    loadRate: -1,
    channel: -1,
    inputValue: [
      {
        aStatus: -1,
        bStatus: -1,
        cStatus: -1,
        aVoltage: 0,
        bVoltage: 0,
        cVoltage: 0,
        aCurrent: 0,
        bCurrent: 0,
        cCurrent: 0,
      },
      {
        aStatus: -1,
        bStatus: -1,
        cStatus: -1,
        aVoltage: 0,
        bVoltage: 0,
        cVoltage: 0,
        aCurrent: 0,
        bCurrent: 0,
        cCurrent: 0,
      },
    ],
    outputValue: [
      {
        aStatus: -1,
        bStatus: -1,
        cStatus: -1,
        aVoltage: 0,
        bVoltage: 0,
        cVoltage: 0,
        aCurrent: 0,
        bCurrent: 0,
        cCurrent: 0,
      },
    ],
  })

  const baseBlock = createCampusBlock(
    position.x,
    position.z,
    60,
    60,
    name,
    STATUS_COLORS[state.status],
  )
  core!.scene.add(baseBlock)

  const indicator = createIndicator(
    new Vector3(position.x, 80, position.z),
    { data: state },
    PowerMapIndicatorATS,
    0.35,
  )

  sceneObjects.set(id, {
    ...deviceData,
    orderedKeys,
    state,
    three: { base: baseBlock, model: deviceGroup, indicator: indicator.object },
    vue: { indicatorApp: indicator.app },

    updateState: newState => updateDeviceState(id, newState),
  })
}

/**
 * 创建整流屏设备
 * @param {object} deviceData - 设备数据对象
 * @param {string} deviceData.id - 设备唯一标识符
 * @param {string} deviceData.name - 设备名称
 * @param {object} deviceData.position - 设备位置坐标
 * @param {number} deviceData.position.x - X坐标
 * @param {number} deviceData.position.y - Y坐标
 * @param {number} deviceData.position.z - Z坐标
 * @param {number} deviceData.has_ats - ATS类型 0：内置ATS、1：外置单ATS、2：外置双ATS
 * @param {number} deviceData.module_count - 模组数量
 * @param {number} deviceData.dc_out_branch - 输出支路数
 * @param {number} deviceData.battery_count - 电池数量
 * @param {Array<string>} orderedKeys - 设备属性的有序键名列表
 * @returns {void}
 */
const createDeviceRectifierCabinet = (deviceData, orderedKeys) => {
  const {
    id,
    name,
    position,
    has_ats,
    module_count,
    dc_out_branch,
    battery_count,
    battery,
    dc,
  } = deviceData

  if (!position) {
    console.warn(`设备 ${id} 缺少坐标信息，无法创建。`)
    return
  }

  const deviceGroup = new Group()
  deviceGroup.position.set(position.x, 0, position.z)
  deviceGroup.userData.deviceIds = [id]

  deviceConnectionPoints[id] = {
    input: [],
    output: [],
  }
  if (has_ats === 1) {
    const atsMesh = createGroupInstance(
      'ATS',
      [-40, 10, 0],
      { x: Math.PI / 2, y: 0, z: -Math.PI / 2 },
      id,
      'input_capacity',
    )
    if (atsMesh) deviceGroup.add(atsMesh)
    const inputLine1 = [new Vector3(-60, 3, -10), new Vector3(-40, 3, -10)]
    const inputLine2 = [new Vector3(-60, 3, 10), new Vector3(-40, 3, 10)]
    addLine({
      parent: deviceGroup,
      path: inputLine1,
      color: 0x333333,
      resolution: {
        x: core!.renderer.domElement.clientWidth,
        y: core!.renderer.domElement.clientHeight,
      },
      clickableObjects,
      linewidth: 3,
    })
    addLine({
      parent: deviceGroup,
      path: inputLine2,
      color: 0x333333,
      resolution: {
        x: core!.renderer.domElement.clientWidth,
        y: core!.renderer.domElement.clientHeight,
      },
      clickableObjects,
      linewidth: 3,
    })
    // 外部线缆连接点<<
    const inputPoint1 = [position.x - 60, 3, position.z - 10]
    deviceConnectionPoints[id].input.push(inputPoint1)
    const inputPoint2 = [position.x - 60, 3, position.z + 10]
    deviceConnectionPoints[id].input.push(inputPoint2)
    // 外部线缆连接点>>
  } else {
    const switchMesh = createGroupInstance(
      'acswitch',
      [-40, 4, 0],
      { x: 0, y: Math.PI / 2, z: 0 },
      id,
      'input_capacity',
    )
    if (switchMesh) deviceGroup.add(switchMesh)
    const inputLine = [new Vector3(-60, 3, 0), new Vector3(-40, 3, 0)]
    addLine({
      parent: deviceGroup,
      path: inputLine,
      color: 0x333333,
      resolution: {
        x: core!.renderer.domElement.clientWidth,
        y: core!.renderer.domElement.clientHeight,
      },
      clickableObjects,
      linewidth: 3,
    })
    // 外部线缆连接点<<
    const inputPoint = [position.x - 60, 3, position.z]
    deviceConnectionPoints[id].input.push(inputPoint)
    // 外部线缆连接点>>
  }

  const coordinates: number[][] = []
  const moduleSize = { w: 10, h: 2, d: 6 }
  let x = -10
  const y = 4
  let z = 0
  for (let i = 0; i < module_count; i++) {
    if (i > 29) {
      break
    }
    z = 40 - (i % 10) * (moduleSize.d + 3)
    coordinates.push([x, y, z])
    if ((i + 1) % 10 === 0) {
      x += moduleSize.w + 3
    }
  }

  const modulesMesh = createCubeInstances(
    `${id}_modules`,
    id,
    coordinates,
    moduleSize,
    0x343A40,
    'module_capacity',
  )
  if (modulesMesh) deviceGroup.add(modulesMesh)
  const moduleSizePlane = { w: 41, h: 2, d: 92 }
  coordinates.length = 0
  coordinates.push([3, 2, 0])
  const modulesMeshPlane = createCubeInstances(
    `${id}_plane`,
    id,
    coordinates,
    moduleSizePlane,
    0xFFFFFF,
    '',
  )
  if (modulesMeshPlane) deviceGroup.add(modulesMeshPlane)
  for (let i = 0; i < dc_out_branch; i++) {
    if (i > 5) {
      break
    }
    const switchMesh = createGroupInstance(
      'dcswitch',
      [55, 5, -40 + i * 10],
      { x: -Math.PI / 2, y: Math.PI / 2, z: Math.PI / 2 },
      id,
      'dc_out_capacity',
    )
    if (switchMesh) deviceGroup.add(switchMesh)

    // 外部线缆连接点<<
    const outPoint = [position.x + 60, 3, position.z - 40 + i * 10]
    deviceConnectionPoints[id].output.push(outPoint)
    // 外部线缆连接点>>
  }
  for (let i = 0; i < battery_count; i++) {
    if (i > 1) {
      break
    }
    const switchMesh = createGroupInstance(
      'batfuse',
      [55, 3.8, 30 + i * 10],
      { x: -Math.PI / 2, y: Math.PI / 2, z: Math.PI / 2 },
      id,
      'battery_fuse_capacity',
    )
    if (switchMesh) deviceGroup.add(switchMesh)
    // 外部线缆连接点<<
    const outPoint = [position.x + 55, 3, position.z + 30 + i * 10]
    deviceConnectionPoints[id].output.push(outPoint)
    // 外部线缆连接点>>
  }
  core!.scene.add(deviceGroup)

  const rectifierInputAPath = [
    new Vector3(-40, 3, -3),
    new Vector3(-27, 3, -3),
    new Vector3(-27, 1.5, -3),
    new Vector3(-15, 1.5, -3),
  ]
  const rectifierInputBPath = [
    new Vector3(-40, 3, -1),
    new Vector3(-27, 3, -1),
    new Vector3(-27, 1.5, -1),
    new Vector3(-15, 1.5, -1),
  ]
  const rectifierInputCPath = [
    new Vector3(-40, 3, 1),
    new Vector3(-27, 3, 1),
    new Vector3(-27, 1.5, 1),
    new Vector3(-15, 1.5, 1),
  ]
  const rectifierInputNPath = [
    new Vector3(-40, 3, 3),
    new Vector3(-27, 3, 3),
    new Vector3(-27, 1.5, 3),
    new Vector3(-15, 1.5, 3),
  ]

  addLine({
    parent: deviceGroup,
    path: rectifierInputAPath,
    color: 0xFFCC33,
    resolution: {
      x: core!.renderer.domElement.clientWidth,
      y: core!.renderer.domElement.clientHeight,
    },
    clickableObjects,
    linewidth: 3,
  })
  addLine({
    parent: deviceGroup,
    path: rectifierInputBPath,
    color: 0x33CC66,
    resolution: {
      x: core!.renderer.domElement.clientWidth,
      y: core!.renderer.domElement.clientHeight,
    },
    clickableObjects,
    linewidth: 3,
  })
  addLine({
    parent: deviceGroup,
    path: rectifierInputCPath,
    color: 0xCC3333,
    resolution: {
      x: core!.renderer.domElement.clientWidth,
      y: core!.renderer.domElement.clientHeight,
    },
    clickableObjects,
    linewidth: 3,
  })
  addLine({
    parent: deviceGroup,
    path: rectifierInputNPath,
    color: 0x000000,
    resolution: {
      x: core!.renderer.domElement.clientWidth,
      y: core!.renderer.domElement.clientHeight,
    },
    clickableObjects,
    linewidth: 3,
  })

  const rectifierOutPositivePath = [
    new Vector3(22, 1.5, 0),
    new Vector3(27, 1.5, 0),
    new Vector3(27, 0.1, 0),
    new Vector3(35, 0.1, 0),
  ]
  const positiveBusPath = [new Vector3(35, 0.1, 44), new Vector3(35, 0.1, -44)]

  addLine({
    parent: deviceGroup,
    path: rectifierOutPositivePath,
    color: 0x333333,
    resolution: {
      x: core!.renderer.domElement.clientWidth,
      y: core!.renderer.domElement.clientHeight,
    },
    clickableObjects,
    linewidth: 3,
  })
  addLine({
    parent: deviceGroup,
    path: positiveBusPath,
    color: 0x333333,
    resolution: {
      x: core!.renderer.domElement.clientWidth,
      y: core!.renderer.domElement.clientHeight,
    },
    clickableObjects,
    linewidth: 3,
  })

  for (let i = 0; i < battery_count; i++) {
    if (i > 1) {
      break
    }
    const fuseInputPath = [
      new Vector3(35, 0.1, 40 - i * 10),
      new Vector3(55, 0.1, 40 - i * 10),
    ]

    addLine({
      parent: deviceGroup,
      path: fuseInputPath,
      color: 0x333333,
      resolution: {
        x: core!.renderer.domElement.clientWidth,
        y: core!.renderer.domElement.clientHeight,
      },
      clickableObjects,
      linewidth: 3,
    })
  }
  for (let i = 0; i < dc_out_branch; i++) {
    if (i > 5) {
      break
    }
    const switchInputPath = [
      new Vector3(35, 0.1, -40 + i * 10),
      new Vector3(55, 0.1, -40 + i * 10),
    ]

    addLine({
      parent: deviceGroup,
      path: switchInputPath,
      color: 0x333333,
      resolution: {
        x: core!.renderer.domElement.clientWidth,
        y: core!.renderer.domElement.clientHeight,
      },
      clickableObjects,
      linewidth: 3,
    })
  }

  const state = reactive({
    status: -1,
    rectifiers: Array.from({ length: module_count }, () => -1),
    loadRate: -1,
    standbyTime: -1,
    inputLoadRate: -1,
    outputValue: {
      totalCurrentValue: 0,
      busCurrentStatus: -1,
      busVoltageValue: 0,
      busCurrentValue: 0,
      dcOutLoadValue: [
        { voltage: 53.5, current: 10.1 },
        { voltage: 53.5, current: 12.1 },
        { voltage: 53.5, current: 10.1 },
        { voltage: 53.5, current: 10.1 },
      ],
      batValue: [
        { voltage: 53.5, current: 0.35 },
        { voltage: 53.5, current: 0.65 },
      ],
    },
    dcOutLoadRates: Array.from({ length: dc_out_branch }, () => -1),
    batteryFuseStatuses: Array.from({ length: battery_count }, () => -1),
  })

  const baseBlock = createCampusBlock(0, 0, 120, 100, name, STATUS_COLORS[state.status])
  deviceGroup.add(baseBlock)

  const indicator = createIndicator(
    new Vector3(position.x, 100, position.z),
    { data: state },
    PowerMapIndicatorRec,
    0.35,
  )

  sceneObjects.set(id, {
    ...deviceData,
    orderedKeys,
    state,
    three: { base: null, model: deviceGroup, indicator: indicator.object },
    vue: { indicatorApp: indicator.app },

    updateState: newState => updateDeviceState(id, newState),
  })

  let battery_position_offset = 0
  battery.forEach((deviceFromJson) => {
    const orderedKeys = Object.keys(deviceFromJson)
    const completeDeviceData = {
      ...deviceFromJson,
      ...{
        position: {
          x: position.x - 35 + battery_position_offset * 70,
          y: 0,
          z: position.z + 120,
        },
      },
    }
    createDeviceBattery(completeDeviceData, orderedKeys)
    battery_position_offset++
  })

  let dc_position_offset = 0
  const start_x = position.x + 200
  const start_y = 0
  const start_z = position.z + 50 - (dc_out_branch - 1) * 35
  dc.forEach((deviceFromJson) => {
    const orderedKeys = Object.keys(deviceFromJson)
    const completeDeviceData = {
      ...deviceFromJson,
      ...{ position: { x: start_x, y: start_y, z: start_z + +dc_position_offset * 70 } },
    }
    createDeviceDCDistribution(completeDeviceData, orderedKeys)
    dc_position_offset++
  })
}

/**
 * 创建蓄电池设备
 * @param {object} deviceData - 设备数据对象
 * @param {string} deviceData.id - 设备唯一标识符
 * @param {string} deviceData.name - 设备名称
 * @param {object} deviceData.position - 设备位置坐标
 * @param {number} deviceData.position.x - X坐标
 * @param {number} deviceData.position.y - Y坐标
 * @param {number} deviceData.position.z - Z坐标
 * @param {Array<string>} orderedKeys - 设备属性的有序键名列表
 * @returns {void}
 */
function createDeviceBattery(deviceData, orderedKeys) {
  const { id, name, position } = deviceData

  if (!position) {
    console.warn(`设备 ${id} 缺少坐标信息，无法创建。`)
    return
  }

  const deviceGroup = new Group()
  deviceGroup.position.set(position.x, 0, position.z)
  deviceGroup.userData.deviceIds = [id]

  const batMesh = createGroupInstance(
    'bat',
    [0, 19, 0],
    { x: Math.PI / 2, y: 0, z: Math.PI / 2 },
    id,
    '',
  )
  if (batMesh) deviceGroup.add(batMesh)

  const batLine = [new Vector3(0, 3, 0), new Vector3(0, 3, -40)]
  addLine({
    parent: deviceGroup,
    path: batLine,
    color: 0x333333,
    resolution: {
      x: core!.renderer.domElement.clientWidth,
      y: core!.renderer.domElement.clientHeight,
    },
    clickableObjects,
    linewidth: 3,
  })

  deviceConnectionPoints[id] = {
    input: [],
    output: [],
  }
  // 外部线缆连接点<<
  const outputBranchPoint = [position.x, 3, position.z - 40]
  deviceConnectionPoints[id].output.push(outputBranchPoint)
  const inputBranchPoint = [position.x, 3, position.z - 40]
  deviceConnectionPoints[id].input.push(inputBranchPoint)
  // 外部线缆连接点>>
  core!.scene.add(deviceGroup)

  const state = reactive({ status: -1, chargeState: -1, capacity: 0, totalCapacity: 0 })

  const baseBlock = createCampusBlock(
    position.x,
    position.z,
    60,
    60,
    name,
    STATUS_COLORS[state.status],
  )
  core!.scene.add(baseBlock)

  const indicator = createIndicator(
    new Vector3(position.x, 60, position.z),
    { data: state },
    PowerMapIndicatorBat,
    0.1,
  )

  sceneObjects.set(id, {
    ...deviceData,
    orderedKeys,
    state,
    three: { base: baseBlock, model: deviceGroup, indicator: indicator.object },
    vue: { indicatorApp: indicator.app },
    updateState: newState => updateDeviceState(id, newState),
  })
}

/**
 * 创建直流分配设备
 * @param {object} deviceData - 设备数据对象
 * @param {string} deviceData.id - 设备唯一标识符
 * @param {string} deviceData.name - 设备名称
 * @param {object} deviceData.position - 设备位置坐标
 * @param {number} deviceData.position.x - X坐标
 * @param {number} deviceData.position.y - Y坐标
 * @param {number} deviceData.position.z - Z坐标
 * @param {number} deviceData.dc_out_branch - 模组数量（用于动态创建模型）
 * @param {Array<string>} orderedKeys - 设备属性的有序键名列表
 * @returns {void}
 */
function createDeviceDCDistribution(deviceData, orderedKeys) {
  const { id, name, position, dc_out_branch } = deviceData

  if (!position) {
    console.warn(`设备 ${id} 缺少坐标信息，无法创建。`)
    return
  }

  const deviceGroup = new Group()
  deviceGroup.position.set(position.x, 0, position.z)
  deviceGroup.userData.deviceIds = [id]

  const atsMesh = createGroupInstance(
    'dc',
    [-5, 25, 0],
    { x: Math.PI / 2, y: 0, z: Math.PI / 2 },
    id,
    '',
  )
  if (atsMesh) deviceGroup.add(atsMesh)

  core!.scene.add(deviceGroup)

  deviceConnectionPoints[id] = {
    input: [],
    output: [],
  }
  // 输入线段
  const inputLine = [new Vector3(-25, 3, 0), new Vector3(0, 3, 0)]
  addLine({
    parent: deviceGroup,
    path: inputLine,
    color: 0x333333,
    resolution: {
      x: core!.renderer.domElement.clientWidth,
      y: core!.renderer.domElement.clientHeight,
    },
    clickableObjects,
    linewidth: 3,
  })
  // 外部线缆连接点<<
  const inputPoint = [position.x - 25, 3, position.z]
  deviceConnectionPoints[id].input.push(inputPoint)
  // 外部线缆连接点>>
  // 输出线段
  const BranchOutputPath1 = [
    new Vector3(-5, 1.5, 0),
    new Vector3(5, 1.5, 0),
    new Vector3(5, 0.1, 0),
    new Vector3(15, 0.1, 0),
  ]

  addLine({
    parent: deviceGroup,
    path: BranchOutputPath1,
    color: 0x333333,
    resolution: {
      x: core!.renderer.domElement.clientWidth,
      y: core!.renderer.domElement.clientHeight,
    },
    clickableObjects,
    linewidth: 3,
  })

  const BranchOutputPath3 = [new Vector3(15, 0.1, 0), new Vector3(15, 3, 0)]

  addLine({
    parent: deviceGroup,
    path: BranchOutputPath3,
    color: 0x333333,
    resolution: {
      x: core!.renderer.domElement.clientWidth,
      y: core!.renderer.domElement.clientHeight,
    },
    clickableObjects,
    linewidth: 3,
  })

  const BranchOutputPath2 = [new Vector3(15, 0.1, -24), new Vector3(15, 0.1, 24)]

  addLine({
    parent: deviceGroup,
    path: BranchOutputPath2,
    color: 0x333333,
    resolution: {
      x: core!.renderer.domElement.clientWidth,
      y: core!.renderer.domElement.clientHeight,
    },
    clickableObjects,
    linewidth: 3,
  })
  // 外部线缆连接点<<
  // 根据 dc_out_branch 数量注册多个输出连接点
  const branchCount = dc_out_branch || 1
  for (let i = 0; i < branchCount; i++) {
    const outputPoint = [position.x + 15, 3, position.z]
    deviceConnectionPoints[id].output.push(outputPoint)
  }
  const state = reactive({
    status: -1,
    loadRates: Array.from({ length: dc_out_branch }).fill(-1),
  })

  const baseBlock = createCampusBlock(0, 0, 50, 50, name, STATUS_COLORS[state.status])
  deviceGroup.add(baseBlock)

  const indicator = createIndicator(
    new Vector3(position.x, 80, position.z),
    { data: state },
    PowerMapIndicatorDC,
    0.2,
  )

  sceneObjects.set(id, {
    ...deviceData,
    orderedKeys,
    state,
    three: { base: baseBlock, model: deviceGroup, indicator: indicator.object },
    vue: { indicatorApp: indicator.app },
    updateState: newState => updateDeviceState(id, newState),
  })
}

/**
 * 创建负载设备
 * @param {object} deviceData - 设备数据对象
 * @param {string} deviceData.id - 设备唯一标识符
 * @param {string} deviceData.name - 设备名称
 * @param {object} deviceData.position - 设备位置坐标
 * @param {number} deviceData.position.x - X坐标
 * @param {number} deviceData.position.y - Y坐标
 * @param {number} deviceData.position.z - Z坐标
 * @param {Array<string>} orderedKeys - 设备属性的有序键名列表
 * @returns {void}
 */
const createDeviceElectricLoad = (deviceData, orderedKeys) => {
  const { id, name, position, equipment } = deviceData
  if (!position) return

  const deviceGroup = new Group()
  deviceGroup.position.set(position.x, 0, position.z)
  deviceGroup.userData.deviceIds = [id]

  const racksData: Recordable<any>[] = []
  racksData.push({
    position: new Vector3(0, 2, 0),
    rotation: new Euler(0, 0, 0),
  })

  // 递归创建机柜内部的设备，并注册它们的连接点
  if (Array.isArray(equipment)) {
    equipment.forEach((eq) => {
      // 注意：子设备共享父机柜的3D位置，但有自己的ID
      const eqPosition = { x: position.x, y: position.y, z: position.z }
      deviceConnectionPoints[eq.id] = { input: [], output: [] }
      // 注册PDU的输入点 (根据ps数组数量)
      if (Array.isArray(eq.ps)) {
        eq.ps.forEach(() => {
          // 这里的位置是示意，您可以根据需要调整
          deviceConnectionPoints[eq.id].input.push([eqPosition.x, 3, eqPosition.z])
        })
      }
      const completeEqData = { ...eq, position: eqPosition }
      sceneObjects.set(eq.id, {
        ...completeEqData,
        state: reactive({}),
        three: { base: null, model: null, indicator: null },
        vue: {},
      })
    })
  }

  const racksGroup = createCabinetsInstanced(`${id}_racks`, id, racksData, 'load_info')
  if (racksGroup) {
    deviceGroup.add(racksGroup)
  }
  if (!isLoadPlaneCreated) {
    // 动态计算用电负载区域：中心X偏移需要根据宽度调整
    const areaWidth = dynamicLoadAreaWidth
    const areaCenterX = LOAD_CABINET_CONFIG.baseAreaCenterOffsetX + (areaWidth - LOAD_CABINET_CONFIG.baseAreaWidth) / 2
    const baseBlock = createCampusBlock(areaCenterX, LOAD_CABINET_CONFIG.baseAreaCenterOffsetZ, areaWidth, LOAD_CABINET_CONFIG.baseAreaDepth, '用电负载', STATUS_COLORS[-1])
    deviceGroup.add(baseBlock)
    isLoadPlaneCreated = true
  }

  core!.scene.add(deviceGroup)
  clickableObjects.push(deviceGroup)

  const state = reactive({
    name,
  })

  const indicator = createIndicator(
    new Vector3(position.x, 35, position.z),
    { data: state },
    PowerMapIndicatorLoad,
    0.2,
  )

  sceneObjects.set(id, {
    ...deviceData,
    orderedKeys,
    state,
    three: { base: null, model: deviceGroup, indicator: indicator.object },
    vue: { indicatorApp: indicator.app },

    updateState: newState => updateDeviceState(id, newState),
  })
}

/**
 * 通用设备状态更新函数 (提前定义以修复 used before defined 错误)
 * @param {string} deviceId 要更新的设备ID
 * @param {object} newState 新的状态数据对象
 */
function updateDeviceState(deviceId, newState) {
  const device = sceneObjects.get(deviceId)
  if (!device) {
    console.warn(`尝试更新一个不存在的设备: ${deviceId}`)
    return
  }

  // 更新本地 state 对象
  Object.assign(device.state, newState)

  // 如果状态变化了，就更新3D模型中状态条的颜色
  if (newState.status !== undefined && device.three.base) {
    const statusBar = device.three.base.getObjectByName('statusBar')
    if (statusBar) {
      const color = STATUS_COLORS[device.state.status] ?? STATUS_COLORS[-1]
      statusBar.material.color.set(color)
    }
  }
}

/**
 * 更新外部缆线的状态 (提前定义以修复 used before defined 错误)
 * @param {string} cableId - 要更新的缆线ID
 * @param {object} newState - 新状态 { status, flow }
 * @param {'normal'|'alarm'|'invalid'} [newState.status] - 状态
 * @param {'forward'|'backward'|'none'} [newState.flow] - 电流方向
 */
function updateCableState(cableId, newState) {
  const cable = sceneObjects.get(cableId)
  if (!cable) return

  // ================= 【核心修改区域开始】 =================
  if (newState.status !== undefined && typeof cable.updateState === 'function') {
    // 【修改】根据传入的 status，构造出新的 updateState 函数期望的完整状态对象
    const fullState = {
      status: newState.status,
      // 如果状态是 1 (断电)，则 hasPowerOff 为 true
      hasPowerOff: newState.status === 1,
      // 如果状态是 2 (过载)，则 hasOverload 为 true
      hasOverload: newState.status === 2,
    }
    // 传递完整的状态对象
    cable.updateState(fullState)
  }
  // ================= 【核心修改区域结束】 =================

  if (typeof newState.flow !== 'undefined') {
    const flowMaterial = cable.three.flowMaterial
    if (!flowMaterial) return

    // 0: 无流动
    if (newState.flow === 0) {
      flowMaterial.visible = false
      animatingCables.delete(cableId)
    } else {
      // 1: 向前流动, 2: 向后流动
      flowMaterial.visible = true
      animatingCables.set(cableId, {
        material: flowMaterial,
        // 1 (向前) 对应 direction -1, 2 (向后) 对应 direction 1
        direction: newState.flow === 1 ? -1 : 1,
      })
    }
  }
}

/**
 * 创建连接线缆
 * @param {object} cableData - 线缆数据对象
 * @returns {void}
 */
function createCables(cableData) {
  const sourceId = cableData.source_equipment
  const sourceDevice = sceneObjects.get(sourceId)

  if (sourceDevice && sourceDevice.type === 'DevicePDU') {
    return
  }

  const { id, specifications, source_equipment, end_equipment, source_port, end_port }
    = cableData
  const sourceDevicePoints = deviceConnectionPoints[source_equipment]
  const endDevicePoints = deviceConnectionPoints[end_equipment]

  if (
    !sourceDevicePoints
    || !endDevicePoints
    || !Object.prototype.hasOwnProperty.call(sourceDevicePoints, 'output')
    || !Object.prototype.hasOwnProperty.call(endDevicePoints, 'input')
    || !sourceDevicePoints.output[source_port - 1]
    || !endDevicePoints.input[end_port - 1]
  ) {
    console.warn(`线缆 ${id} 的源或目标设备连接点数据不完整，无法创建。`)
    return
  }

  const startVec = new Vector3(...sourceDevicePoints.output[source_port - 1])
  const endVec = new Vector3(...endDevicePoints.input[end_port - 1])

  let path: Vector3[] = []
  const defaultHeight = 3
  if (sourceDevice && sourceDevice.type === 'DeviceDC') {
    const cableIndex = dcCableGlobalCount
    const corridorStartX = 550
    const laneSpacing = 4.0
    const laneX = corridorStartX + cableIndex * laneSpacing
    const point1_enterLane = new Vector3(laneX, defaultHeight, startVec.z)
    const point2_alignTarget = new Vector3(laneX, defaultHeight, endVec.z)
    path = [startVec, point1_enterLane, point2_alignTarget, endVec]
    dcCableGlobalCount++
  } else if (sourceDevice && (sourceDevice.type === 'DeviceMainsInput' || sourceDevice.type === 'DeviceATS')) {
    // 【逻辑恢复】保持基于全局计数的“分道”逻辑，确保平行时不重叠
    // 但恢复为“贴地”模式（高度 defaultHeight），移除之前的“全程高架”或“拱桥”
    // 具体的跨线（Jump）逻辑将在后面统一处理
    const laneSpacing = 4.0
    const baseOffset = 20
    const offset = baseOffset + mainsCableGlobalCount * laneSpacing
    mainsCableGlobalCount++

    const midPoint1 = new Vector3(startVec.x + offset, defaultHeight, startVec.z)
    const midPoint2 = new Vector3(startVec.x + offset, defaultHeight, endVec.z)
    // 初始路径：贴地，Z字形
    path = [startVec, midPoint1, midPoint2, endVec]
  } else {
    const midPoint1 = new Vector3(startVec.x + 20, defaultHeight, startVec.z)
    const midPoint2 = new Vector3(startVec.x + 20, defaultHeight, endVec.z)
    path = [startVec, midPoint1, midPoint2, endVec]
  }

  const cableRadius = sourceDevice && sourceDevice.type === 'DeviceDC' ? 0.2 : 0.6

  const cableController = createExternalCable({
    id,
    path,
    flowTexture: flowTexture as CanvasTexture,
    specifications,
    radius: cableRadius,
  })

  if (cableController) {
    core!.scene.add(cableController.group)
    clickableObjects.push(...cableController.interactiveObjects.filter(Boolean) as Object3D[])

    const completeCableObject = {
      ...cableData,
      parentLoadCabinetId: cableData.parentLoadCabinetId,
      name: cableData.name || `${id}`,
      orderedKeys: Object.keys(cableData),
      three: {
        base: cableController.group,
        flowMaterial: cableController.flowMaterial,
      },
      // 【核心修改】重写 updateState，使其功能完整
      updateState: (newState) => {
        // 1. 调用 cableController 原始的 updateState 来更新颜色和告警图标
        if (typeof cableController.updateState === 'function') {
          cableController.updateState(newState)
        }

        // 2. 补充管理动画列表的逻辑
        if (typeof newState.status === 'number') {
          const color = CABLE_COLORS[newState.status] ?? CABLE_COLORS[-1]
          const baseTube = cableController.group.children[0] as Mesh
          if (baseTube && baseTube.material) {
            ;(baseTube.material as MeshBasicMaterial).color.set(color)
          }
        }
        if (typeof newState.flow !== 'undefined') {
          const flowMaterial = cableController.flowMaterial
          if (!flowMaterial) return
          if (newState.flow === 0) {
            flowMaterial.visible = false
            animatingCables.delete(id)
          } else {
            flowMaterial.visible = true
            animatingCables.set(id, {
              material: flowMaterial,
              direction: newState.flow === 1 ? -1 : 1,
            })
          }
        }
      },
      setHighlighted: cableController.setHighlighted,
      currentState: cableController.currentState,
    }

    sceneObjects.set(id, completeCableObject)

    // 对于DC类型线缆：记录与机柜的关联，并默认隐藏
    if (sourceDevice && sourceDevice.type === 'DeviceDC') {
      // 使用parentLoadCabinetId来建立正确的机柜关联
      const targetCabinetId = cableData.parentLoadCabinetId
      if (targetCabinetId) {
        if (!dcCabinetCableMap.has(targetCabinetId)) {
          dcCabinetCableMap.set(targetCabinetId, [])
        }
        dcCabinetCableMap.get(targetCabinetId)!.push(id)
      }
      // 设置DC线缆默认不可见
      cableController.group.visible = false
    }
  }
  updateCableState(id, { status: -1, flow: 0 })
}

/**
 * 显示指定机柜关联的DC线缆
 * @param cabinetIds 要显示连线的机柜ID数组
 */
function showDcCablesForCabinets(cabinetIds: string[]) {
  // 先还原之前放大的机柜
  scaledCabinetIds.forEach((cabinetId) => {
    const cabinet = sceneObjects.get(cabinetId)
    if (cabinet?.three?.model) {
      cabinet.three.model.scale.set(1, 1, 1)
    }
  })

  // 先隐藏所有DC线缆
  dcCabinetCableMap.forEach((cableIds) => {
    cableIds.forEach((cableId) => {
      const cable = sceneObjects.get(cableId)
      if (cable?.three?.base) {
        cable.three.base.visible = false
      }
    })
  })

  // 显示指定机柜的DC线缆并放大机柜
  cabinetIds.forEach((cabinetId) => {
    // 放大当前轮询的机柜（1.5倍）
    const cabinet = sceneObjects.get(cabinetId)
    if (cabinet?.three?.model) {
      cabinet.three.model.scale.set(1.5, 1.5, 1.5)
    }

    // 显示线缆
    const cableIds = dcCabinetCableMap.get(cabinetId)
    if (cableIds) {
      cableIds.forEach((cableId) => {
        const cable = sceneObjects.get(cableId)
        if (cable?.three?.base) {
          cable.three.base.visible = true
        }
      })
    }
  })

  // 记录当前放大的机柜
  scaledCabinetIds = [...cabinetIds]
}

/**
 * 启动DC线缆轮询显示
 */
function startDcCablePolling() {
  if (dcCablePollingTimer) return

  const { pollingCabinetIds } = dcCableDisplayConfig
  if (pollingCabinetIds.length === 0) return

  const tick = () => {
    if (hoveredCabinetId.value) return // 有悬停时不轮询

    const { displayCount, pollingCabinetIds } = dcCableDisplayConfig
    const startIdx = dcCableDisplayConfig.currentIndex
    const endIdx = Math.min(startIdx + displayCount, pollingCabinetIds.length)
    const displayIds = pollingCabinetIds.slice(startIdx, endIdx)

    // 如果不足displayCount，从头补充
    if (displayIds.length < displayCount && pollingCabinetIds.length >= displayCount) {
      const remaining = displayCount - displayIds.length
      displayIds.push(...pollingCabinetIds.slice(0, remaining))
    }

    showDcCablesForCabinets(displayIds)

    // 更新索引
    dcCableDisplayConfig.currentIndex = endIdx >= pollingCabinetIds.length ? 0 : endIdx
  }

  tick() // 立即执行一次
  dcCablePollingTimer = window.setInterval(tick, dcCableDisplayConfig.pollingInterval * 1000)
}

/**
 * 停止DC线缆轮询
 */
function stopDcCablePolling() {
  if (dcCablePollingTimer) {
    clearInterval(dcCablePollingTimer)
    dcCablePollingTimer = null
  }
}

/**
 * 配置变更时重启轮询
 */
function onPollingConfigChange() {
  stopDcCablePolling()
  dcCableDisplayConfig.currentIndex = 0
  startDcCablePolling()
}

/**
 * 打开DC配置模态框
 */
function openDcConfigModal() {
  console.warn('[DC Config] 按钮点击，打开模态框')
  dcConfigModalVisible.value = true
}

/**
 * 保存DC配置并关闭模态框
 */
function onDcConfigSave() {
  onPollingConfigChange()
  dcConfigModalVisible.value = false
}

/**
 * 处理抽屉中的电源查询按钮点击
 * @param data - 包含设备类型和ID的数据
 */
function handleOpenPowerQuery(data: { type: string, deviceId: string }) {
  // 构建一个虚拟的trunkData来触发对话框
  if (data.type === 'DeviceDC') {
    // DC设备：起点是当前DC，终点是所有机柜
    selectedTrunkData.value = {
      source_equipment: data.deviceId,
      containedCables: [],
    }
  } else if (data.type === 'DeviceLoad') {
    // 机柜：起点是所有DC，终点是当前机柜
    selectedTrunkData.value = {
      source_equipment: '',
      containedCables: [{ parentLoadCabinetId: data.deviceId }],
    }
  }
  isTrunkModalVisible.value = true
}

/**
 * 创建主干线缆 (重构)
 */
function createTrunkCable(trunkData) {
  const { id, source_equipment, containedCables } = trunkData
  const sourceDevicePoints = deviceConnectionPoints[source_equipment]

  if (!sourceDevicePoints || !Object.prototype.hasOwnProperty.call(sourceDevicePoints, 'output') || sourceDevicePoints.output.length === 0) {
    console.warn(`主干线缆 ${id} 的起点设备连接点不完整。`)
    return
  }

  // 1. 为每条子线缆创建实际的3D线缆对象（连接DC到具体机柜）
  if (Array.isArray(containedCables)) {
    // 先按机柜分组统计线缆数量
    const cabinetCableGroups = new Map<string, any[]>()
    containedCables.forEach((subCable) => {
      const cabinetId = subCable.parentLoadCabinetId
      if (cabinetId) {
        if (!cabinetCableGroups.has(cabinetId)) cabinetCableGroups.set(cabinetId, [])
        cabinetCableGroups.get(cabinetId)!.push(subCable)
      }
    })

    // 为每个机柜的线缆创建3D对象
    cabinetCableGroups.forEach((cables, cabinetId) => {
      const cabinet = sceneObjects.get(cabinetId)
      if (!cabinet?.position) {
        console.warn(`[DC Cable] 机柜 ${cabinetId} 未找到或没有position属性，跳过 ${cables.length} 条线缆`)
        return
      }

      const cabinetX = cabinet.position.x
      const cabinetZ = cabinet.position.z
      const cabinetDepth = 60 // 机柜深度
      const cableCount = cables.length
      const spacing = cabinetDepth / (cableCount + 1) // 平均分布间距

      cables.forEach((subCable, index) => {
        const subId = subCable.id
        const sourcePort = subCable.source_port
        if (!sourceDevicePoints.output[sourcePort - 1]) {
          console.warn(`[DC Cable] 线缆 ${subId} 的源端口 ${sourcePort} 在DC设备中未找到连接点，跳过`)
          const reactiveState = reactive({ status: -1, flow: 0 })
          sceneObjects.set(subId, { ...subCable, currentState: reactiveState, updateState: newState => Object.assign(reactiveState, newState), three: {} })
          return
        }

        const startVec = new Vector3(...sourceDevicePoints.output[sourcePort - 1])

        // 使用全局索引（该机柜已创建的线缆数量）计算Z坐标偏移，避免不同TrunkCable的线缆重叠
        const existingCablesCount = dcCabinetCableMap.has(cabinetId) ? dcCabinetCableMap.get(cabinetId)!.length : 0
        const cableSpacing = 8 // 每条线缆间隔8单位
        const endZ = cabinetZ + (existingCablesCount - 0.5) * cableSpacing // 以机柜中心为基准分布
        const endX = loadAreaBounds.minX - 5 // 负载区域左边界外侧5单位
        const endVec = new Vector3(endX, 3, endZ)

        // 线缆走廊：在DC设备和终点之间，限制最大X值
        const corridorStartX = 550
        const laneSpacing = 4.0
        const maxLaneX = endX - 10 // 确保走廊在终点左侧
        const rawLaneX = corridorStartX + (dcCableGlobalCount % 30) * laneSpacing // 循环使用30条走廊
        const laneX = Math.min(rawLaneX, maxLaneX)
        dcCableGlobalCount++

        const defaultHeight = 3
        const subPath = [startVec, new Vector3(laneX, defaultHeight, startVec.z), new Vector3(laneX, defaultHeight, endVec.z), endVec]
        const subCableController = createExternalCable({ id: subId, path: subPath, flowTexture: flowTexture as CanvasTexture, specifications: subCable.specifications, radius: 0.8 })

        if (subCableController) {
          // 设置线缆userData用于点击识别
          subCableController.group.userData.deviceIds = [subId]
          subCableController.group.userData.cableType = 'DC'
          subCableController.group.userData.sourceDcId = source_equipment
          subCableController.group.userData.targetCabinetId = cabinetId

          core!.scene.add(subCableController.group)
          subCableController.group.visible = false
          clickableObjects.push(subCableController.group)
          sceneObjects.set(subId, { ...subCable, three: { base: subCableController.group, flowMaterial: subCableController.flowMaterial }, updateState: (newState) => { if (typeof subCableController.updateState === 'function') subCableController.updateState(newState) }, setHighlighted: subCableController.setHighlighted, currentState: subCableController.currentState })

          if (!dcCabinetCableMap.has(cabinetId)) dcCabinetCableMap.set(cabinetId, [])
          dcCabinetCableMap.get(cabinetId)!.push(subId)
        }
      })
    })
  }

  // 2. 路径规划
  const startVec = new Vector3(...sourceDevicePoints.output[0])
  const endX = loadAreaBounds.minX
  const endZ = Math.max(loadAreaBounds.minZ, Math.min(startVec.z, loadAreaBounds.maxZ))
  const endVec = new Vector3(endX, 3, endZ)

  const path: Vector3[] = []
  const margin = 50
  const midX = startVec.x + margin

  path.push(startVec)
  if (Math.abs(startVec.z - endVec.z) < 1.0) {
    path.push(new Vector3(midX, 3, startVec.z))
  } else {
    path.push(new Vector3(midX, 3, startVec.z))
    path.push(new Vector3(midX, 3, endVec.z))
  }
  path.push(endVec)

  const cableController = createExternalCable({
    id,
    path,
    flowTexture: flowTexture as CanvasTexture,
    radius: 1.5,
  })

  if (cableController) {
    core!.scene.add(cableController.group)
    clickableObjects.push(...cableController.interactiveObjects.filter(Boolean) as Object3D[])

    const completeTrunkObject = {
      ...trunkData,
      three: {
        base: cableController.group,
        flowMaterial: cableController.flowMaterial,
      },
      updateState: (newState) => {
        Object.assign(cableController.currentState, newState)
        if (typeof newState.status === 'number') {
          const color = CABLE_COLORS[newState.status] ?? CABLE_COLORS[-1]
          const baseTube = cableController.group.children[0] as Mesh
          if (baseTube && baseTube.material) {
            ;(baseTube.material as MeshBasicMaterial).color.set(color)
          }
        }
        if (typeof newState.flow !== 'undefined') {
          const flowMaterial = cableController.flowMaterial
          if (flowMaterial) {
            if (newState.flow === 0) {
              flowMaterial.visible = false
              animatingCables.delete(id)
            } else {
              flowMaterial.visible = true
              animatingCables.set(id, { material: flowMaterial, direction: -1 })
            }
          }
        }
        const overloadTube = cableController.group.getObjectByName(`overload-${id}`)
        const powerOffSprite = cableController.group.getObjectByName(`powerOff-${id}`)
        if (overloadTube) overloadTube.visible = newState.hasOverload === true
        if (powerOffSprite) powerOffSprite.visible = newState.hasPowerOff === true
      },
      setHighlighted: cableController.setHighlighted,
      currentState: cableController.currentState,
    }
    sceneObjects.set(id, completeTrunkObject)
    completeTrunkObject.updateState({ status: -1, flow: 0 })

    // 设置TrunkCable默认不可见（不再与机柜关联，悬停时只显示子线缆细线）
    cableController.group.visible = false
  }
}

/**
 * 创建模型中引入的3D模型文件的实例
 * @param {string} modelKey - 模型的唯一标识符，用于从缓存中获取预加载的模型
 * @param {Array<number>} pos - 位置坐标数组 [x, y, z]
 * @param {object} rot - 旋转角度对象，包含 x, y, z 属性（弧度制）
 * @param {string} deviceId - 设备的唯一标识符，用于关联模型与设备数据
 * @param {string} highlightKey - drawer中需要高亮的字段
 * @returns {THREE.InstancedMesh|null} 创建的实例化网格对象，如果模型不存在则返回null
 */
function createGroupInstance(modelKey, pos, rot, deviceId, highlightKey) {
  const model = cachedModels[modelKey]
  if (!model) return null

  let originalGeometry, originalMaterial
  model.traverse((child: any) => {
    if (child.isMesh) {
      originalGeometry = child.geometry
      originalMaterial = child.material.clone()
    }
  })
  if (!originalGeometry || !originalMaterial) return null

  const instancedMesh = new InstancedMesh(originalGeometry, originalMaterial, 1)
  instancedMesh.name = `${modelKey}_${deviceId}`
  instancedMesh.userData.deviceIds = [deviceId]

  if (highlightKey) {
    instancedMesh.userData.highlightKey = highlightKey
  }

  const dummy = new Object3D()
  dummy.position.set(pos[0], pos[1], pos[2])
  dummy.scale.set(getModelScale(modelKey)[0], getModelScale(modelKey)[1], getModelScale(modelKey)[2])
  dummy.rotation.set(rot.x, rot.y, rot.z)
  dummy.updateMatrix()

  instancedMesh.setMatrixAt(0, dummy.matrix)
  instancedMesh.instanceMatrix.needsUpdate = true

  core!.scene.add(instancedMesh)
  clickableObjects.push(instancedMesh)
  return instancedMesh
}

/**
 * 创建多个立方体实例 (已修改，增加 deviceId 参数)
 * @param {string} name - 实例集合的名称
 * @param {string} deviceId - **新增**：设备的唯一标识符
 * @param {Array<Array<number>>} coordinates - 每个实例的位置坐标 [[x1,y1,z1], [x2,y2,z2], ...]
 * @param {object} size - 立方体的尺寸 {w, h, d}
 * @param {number} color - 立方体的颜色
 * @param {string} highlightKey - drawer中需要高亮的字段
 * @returns {THREE.InstancedMesh|null} 创建的实例化网格对象
 */
function createCubeInstances(name, deviceId, coordinates, size, color, highlightKey) {
  if (!coordinates || coordinates.length === 0) return null

  const count = coordinates.length
  const geometry = new BoxGeometry(size.w, size.h, size.d)
  const material = new MeshStandardMaterial({ color })
  const instancedMesh = new InstancedMesh(geometry, material, count)
  instancedMesh.name = name

  instancedMesh.userData.deviceIds = Array.from({ length: count }).fill(deviceId)

  if (highlightKey) {
    instancedMesh.userData.highlightKey = highlightKey
  }

  const dummy = new Object3D()
  for (let i = 0; i < count; i++) {
    dummy.position.set(coordinates[i][0], coordinates[i][1], coordinates[i][2])
    dummy.updateMatrix()
    instancedMesh.setMatrixAt(i, dummy.matrix)
  }
  instancedMesh.instanceMatrix.needsUpdate = true

  clickableObjects.push(instancedMesh)

  return instancedMesh
}

/**
 * 创建高性能的实例化机柜/PDU模型
 * @param {string} name - 实例集合的名称
 * @param {string} deviceId - 所属的设备ID
 * @param {Array<object>} cabinetsData - 包含每个机柜 {position, rotation, hasPDU} 的数组
 * @param {string} highlightKey - 抽屉中需要高亮的字段
 * @returns {THREE.Group|null} - 包含所有机柜和PDU的Group
 */
function createCabinetsInstanced(name, deviceId, cabinetsData, highlightKey) {
  const count = cabinetsData.length
  if (count === 0) return null

  const group = new Group()
  group.name = name

  const cabinetWidth = 6
  const cabinetDepth = 6
  const cabinetHeight = 20

  const frameMaterial = new MeshStandardMaterial({
    color: 0xADB5BD,
    metalness: 0.6,
    roughness: 0.8,
  })
  const glassMaterial = new MeshStandardMaterial({
    color: 0x111111,
    metalness: 0.9,
    roughness: 0.1,
    transparent: true,
    opacity: 0.35,
  })

  const unitBoxGeometry = new BoxGeometry(1, 1, 1)
  const cabinetInstances = new InstancedMesh(unitBoxGeometry, frameMaterial, count)
  const doorInstances = new InstancedMesh(unitBoxGeometry, glassMaterial, count)

  const interactiveUserData = {
    deviceIds: Array.from({ length: count }).fill(deviceId),
    highlightKey,
  }
  Object.assign(cabinetInstances.userData, interactiveUserData)
  Object.assign(doorInstances.userData, interactiveUserData)

  const dummy = new Object3D()
  for (let i = 0; i < count; i++) {
    const { position, rotation } = cabinetsData[i]

    dummy.position.copy(position).add(new Vector3(0, cabinetHeight / 2, 0))
    dummy.rotation.copy(rotation)
    dummy.scale.set(cabinetWidth, cabinetHeight, cabinetDepth)
    dummy.updateMatrix()
    cabinetInstances.setMatrixAt(i, dummy.matrix)

    const doorScale = new Vector3(cabinetWidth * 0.9, cabinetHeight * 0.95, 1)
    const doorPosition = new Vector3(0, cabinetHeight / 2, cabinetDepth / 2 + 0.5)
      .applyEuler(rotation)
      .add(position)
    dummy.position.copy(doorPosition)
    dummy.rotation.copy(rotation)
    dummy.scale.copy(doorScale)
    dummy.updateMatrix()
    doorInstances.setMatrixAt(i, dummy.matrix)
  }

  cabinetInstances.instanceMatrix.needsUpdate = true
  doorInstances.instanceMatrix.needsUpdate = true

  group.add(cabinetInstances, doorInstances)
  clickableObjects.push(cabinetInstances, doorInstances)

  return group
}

/**
 * 创建模型实例中的下大方形区域、小方形区域（带颜色告警指示）和文字标题
 * @param {number} x - X坐标位置
 * @param {number} z - Z坐标位置
 * @param {number} w - 宽度
 * @param {number} d - 深度
 * @param {string} label - 区块标签文本
 * @param {number} statusColor - 状态颜色（十六进制）
 * @returns {THREE.Group} 包含基础块、边缘线、状态条和文本的组合对象
 */
function createCampusBlock(x, z, w, d, label, statusColor) {
  const group = new Group()
  group.position.set(x, 0, z)

  const base = new Mesh(
    new BoxGeometry(w, 2, d),
    new MeshStandardMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.3 }),
  )
  base.position.y = 1
  group.add(base)

  const statusBar = new Mesh(
    new BoxGeometry(w, 2, 8),
    new MeshStandardMaterial({ color: statusColor }),
  )
  statusBar.position.set(0, 1, d / 2 + 4)
  statusBar.name = 'statusBar'
  group.add(statusBar)

  const textPlane = createTextPlane(label, { planeHeight: 10 }) // Fix: provide options object
  textPlane.rotation.x = -Math.PI / 6
  textPlane.position.set(0, base.position.y + 10, statusBar.position.z + 3)
  group.add(textPlane)

  return group
}

/**
 * 创建带自适应圆角背景的文字标签 (修正版)
 * @param {string} text - 要显示的文字
 * @param {object} options - 配置选项
 * @param {number} [options.fontSize] - 画布上的字体大小，决定了贴图清晰度
 * @param {number} [options.planeHeight] - 最终3D平面在世界中的高度
 * @param {string} [options.textColor] - 文字颜色
 * @param {string} [options.bgColor] - 背景颜色
 * @returns {THREE.Mesh} 创建好的3D文字标签对象
 */
function createTextPlane(text, options: any = {}) {
  const fontSize = options.fontSize || 40
  const planeHeight = options.planeHeight || 10
  const textColor = options.textColor || '#000000'
  const bgColor = options.bgColor || 'rgba(255, 255, 255, 0.8)'
  const padding = 10

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('无法获取2D绘图上下文')

  ctx.font = `bold ${fontSize}px sans-serif`
  const textMetrics = ctx.measureText(text)

  canvas.width = textMetrics.width + padding * 2
  canvas.height = fontSize + padding * 2

  const cornerRadius = 6
  ctx.fillStyle = bgColor
  ctx.beginPath()
  ctx.moveTo(cornerRadius, 0)
  ctx.lineTo(canvas.width - cornerRadius, 0)
  ctx.quadraticCurveTo(canvas.width, 0, canvas.width, cornerRadius)
  ctx.lineTo(canvas.width, canvas.height - cornerRadius)
  ctx.quadraticCurveTo(
    canvas.width,
    canvas.height,
    canvas.width - cornerRadius,
    canvas.height,
  )
  ctx.lineTo(cornerRadius, canvas.height)
  ctx.quadraticCurveTo(0, canvas.height, 0, canvas.height - cornerRadius)
  ctx.lineTo(0, cornerRadius)
  ctx.quadraticCurveTo(0, 0, cornerRadius, 0)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = textColor
  ctx.font = `bold ${fontSize}px sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, canvas.width / 2, canvas.height / 2)

  const texture = new CanvasTexture(canvas)
  texture.minFilter = LinearFilter
  texture.needsUpdate = true

  const aspect = canvas.width / canvas.height
  const planeWidth = planeHeight * aspect

  const geometry = new PlaneGeometry(planeWidth, planeHeight)
  const material = new MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  })

  return new Mesh(geometry, material)
}

/**
 * 创建模型校核结论的指示控件
 * @param {THREE.Vector3} position - 指示器在3D空间中的位置
 * @param {object} props - 传递给Vue组件的属性
 * @param {object} component - 要挂载的Vue组件
 * @param {number} scale - 指示器的缩放比例
 * @returns {object} 包含Vue应用实例和CSS3D对象的对象
 */
function createIndicator(position, props, component, scale) {
  const mountPoint = document.createElement('div')
  const app = createApp(component, props)
  app.mount(mountPoint)
  const cssObject = new CSS3DObject(mountPoint)
  cssObject.position.copy(position)
  cssObject.scale.set(scale, scale, scale)
  core!.scene.add(cssObject)
  return { app, object: cssObject }
}

/**
 * 处理点击事件，弹出显示设备台账信息的drawer
 * @param {MouseEvent} event - 鼠标点击事件对象
 * @returns {void} - 如果点击到可交互对象，则显示信息抽屉
 */
const onClick = (event) => {
  if (event.target.closest('.ant-modal-root') || event.target.closest('.ant-drawer')) {
    return
  }
  if (!core) return
  const rect = core!.renderer.domElement.getBoundingClientRect()
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(mouse, core!.camera)
  const allIntersects = raycaster.intersectObjects(clickableObjects, true)

  // 过滤掉不可见对象的命中（检查对象及其父对象的可见性）
  const intersects = allIntersects.filter((hit) => {
    let obj: any = hit.object
    while (obj) {
      if (obj.visible === false) return false
      obj = obj.parent
    }
    return true
  })

  if (intersects.length > 0) {
    const { object, instanceId } = intersects[0]
    let componentId = null
    let highlightKey = ''

    // 检查是否点击了DC线缆（只有可见的线缆才响应点击）
    let clickedObject: any = object
    while (clickedObject) {
      if (clickedObject.userData?.cableType === 'DC' && clickedObject.visible) {
        // 点击了可见的DC线缆，打开负载电源查询对话框
        const sourceDcId = clickedObject.userData.sourceDcId
        const targetCabinetId = clickedObject.userData.targetCabinetId
        selectedTrunkData.value = {
          source_equipment: sourceDcId,
          containedCables: [{ parentLoadCabinetId: targetCabinetId }],
        }
        isTrunkModalVisible.value = true
        return
      }
      clickedObject = clickedObject.parent
    }

    // 【修正逻辑】优先直接从 userData 获取控制器
    const cableController = object.userData.cableController

    if (cableController) {
      // 如果点击的是线缆或其标签
      componentId = cableController.id
    } else if ((object as any).isInstancedMesh && instanceId !== undefined) {
      // 如果点击的是设备的实例化网格
      componentId = object.userData.deviceIds?.[instanceId]
      highlightKey = object.userData.highlightKey || ''
    }

    if (componentId) {
      const componentInfo = sceneObjects.get(componentId)
      if (componentInfo) {
        // 【修改】判断点击的是否为主干线缆
        if (componentInfo.type === 'TrunkCable') {
          selectedTrunkData.value = componentInfo
          isTrunkModalVisible.value = true
        } else {
          // 保持原有逻辑
          highlightFieldKey.value = highlightKey
          selectedObjectInfo.value = componentInfo
          drawerVisible.value = true
        }
      }
    }
  }
}

/**
 * 处理鼠标移动事件，体现3D模型的选中效果（放大）
 * @param {MouseEvent} event - 鼠标移动事件对象
 * @returns {void} - 处理鼠标悬停高亮效果
 */
const onMouseMove = (event) => {
  if (!core) return
  const rect = core!.renderer.domElement.getBoundingClientRect()
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(mouse, core!.camera)

  // 先重置上一个高亮的物件
  if (currentHighlighted) {
    resetInstancedMesh()
  }

  const intersects = raycaster.intersectObjects(clickableObjects, true)

  if (intersects.length > 0) {
    const intersected = intersects[0]
    const { object, instanceId } = intersected

    // 检查是否悬停在DC线缆上
    let checkObject: any = object
    while (checkObject) {
      if (checkObject.userData?.cableType === 'DC') {
        const cableId = checkObject.userData.deviceIds?.[0]
        if (cableId) {
          const cableInfo = sceneObjects.get(cableId)
          if (cableInfo?.setHighlighted) {
            cableInfo.setHighlighted(true)
            currentHighlighted = { id: cableId, type: 'dcCable' }
          }
        }
        return
      }
      checkObject = checkObject.parent
    }

    // 【修正逻辑】优先直接从被命中物件的 userData 获取控制器
    const cableController = object.userData.cableController

    if (cableController) {
      // 如果是线缆或其标签
      cableController.setHighlighted(true)
      currentHighlighted = { id: cableController.id, type: 'cable' } // 标记为线缆类型
    } else if ((object as any).isInstancedMesh && instanceId !== undefined) {
      // 如果是设备的实例化网格
      const deviceId = object.userData.deviceIds?.[instanceId]
      if (deviceId) {
        highlightInstancedMesh(object, instanceId)
        currentHighlighted = {
          object,
          instanceId,
          id: deviceId,
          type: 'device',
        }

        // 检测是否悬停在负载机柜上，显示该机柜的DC线缆
        const deviceInfo = sceneObjects.get(deviceId)
        if (deviceInfo?.type === 'DeviceLoad') {
          if (hoveredCabinetId.value !== deviceId) {
            hoveredCabinetId.value = deviceId
            showDcCablesForCabinets([deviceId])
          }
        }
      }
    }
  } else {
    // 没有悬停在任何可交互对象上，恢复轮询显示
    if (hoveredCabinetId.value) {
      hoveredCabinetId.value = null
      // 下次轮询tick会自动恢复
    }
  }
}

/**
 * 高亮显示实例化网格中的特定实例（放大）
 * @param {THREE.InstancedMesh} mesh - 实例化网格对象
 * @param {number} instanceId - 要高亮的实例ID
 * @returns {void} - 将当前高亮对象存储在currentHighlighted中
 */
function highlightInstancedMesh(mesh, instanceId) {
  if (!mesh.userData.originalMatrices) {
    mesh.userData.originalMatrices = new Map()
  }

  if (!mesh.userData.originalMatrices.has(instanceId)) {
    const originalMatrix = new Matrix4()
    mesh.getMatrixAt(instanceId, originalMatrix)
    mesh.userData.originalMatrices.set(instanceId, originalMatrix)
  }

  const tempMatrix = new Matrix4()
  mesh.getMatrixAt(instanceId, tempMatrix)

  const scaleMatrix = new Matrix4().makeScale(1.1, 1.1, 1.1)

  tempMatrix.multiply(scaleMatrix)

  mesh.setMatrixAt(instanceId, tempMatrix)
  mesh.instanceMatrix.needsUpdate = true

  currentHighlighted = { object: mesh, instanceId }
}

/**
 * 重置当前高亮（放大）的对象
 * @returns {void} - 恢复高亮对象的原始状态并清除currentHighlighted引用
 */
function resetInstancedMesh() {
  if (!currentHighlighted) return

  const component = sceneObjects.get(currentHighlighted.id)

  if (component && typeof component.setHighlighted === 'function') {
    component.setHighlighted(false)
  } else if (currentHighlighted.type === 'device') {
    const { object, instanceId } = currentHighlighted
    if (object && (object as any).isInstancedMesh && instanceId !== undefined && object.userData.originalMatrices?.has(instanceId)) {
      const originalMatrix = object.userData.originalMatrices.get(instanceId)
      ;(object as InstancedMesh).setMatrixAt(instanceId, originalMatrix)
      ;(object as InstancedMesh).instanceMatrix.needsUpdate = true
    }
  }

  currentHighlighted = null
}

/**
 * 启动Three.js动画循环
 * @returns {void} - 设置渲染循环，更新控制器和指示器朝向
 */
const startAnimation = () => {
  const clock = new Clock()
  const flowSpeed = 0.4 // 您可以在这里调整整体流动速度

  core!.renderer.setAnimationLoop(() => {
    if (isDisposed) return

    const delta = clock.getDelta()
    // 更新 TWEEN 动画
    tweenGroup.update()

    animatingCables.forEach((animData) => {
      // 【恢复】回到最原始、最简单的 offset 递增/递减逻辑
      if (animData.material.map) {
        const offset = animData.direction * flowSpeed * delta
        animData.material.map.offset.x += offset
      }
    })

    core!.controls.update()
    sceneObjects.forEach((device) => {
      if (device.three.indicator) {
        device.three.indicator.quaternion.copy(core!.camera.quaternion)
      }
    })
    core!.renderer.render(core!.scene, core!.camera)
    core!.cssRenderer.render(core!.scene, core!.camera)
  })
}

/**
 * 创建防抖函数
 * @param {Function} func - 要执行的函数
 * @param {number} wait - 等待时间（毫秒）
 * @returns {Function} - 防抖处理后的函数
 */
const debounce = (func, wait) => {
  let timeout
  return (...args) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func.apply(this, args), wait)
  }
}

// 将指定类型的设备 ID 进行分类
const groupDeviceIdsByType = (data) => {
  const groupedDevices = {
    DeviceMainsInput: [],
    DeviceATS: [],
    DeviceRectifier: [],
    DeviceLoad: [],
  }
  data.forEach((device) => {
    const type = device.type
    if (Object.prototype.hasOwnProperty.call(groupedDevices, type)) {
      groupedDevices[type].push(device.id)
    }
  })
  return groupedDevices
}

// 摄像机控制函数
function animateCameraZoom(startDistance, endDistance) {
  if (startDistance === endDistance || !core?.controls) return
  const camera = core.camera
  const controls = core.controls

  const cameraPos = camera.position.clone()
  const targetPos = controls.target.clone()
  const direction = cameraPos.sub(targetPos).normalize()
  const targetVector = direction.multiplyScalar(endDistance)
  const targetCameraPos = targetPos.add(targetVector)
  const start = { x: cameraPos.x, y: cameraPos.y, z: cameraPos.z }
  const end = {
    x: targetCameraPos.x,
    y: targetCameraPos.y,
    z: targetCameraPos.z,
  }
  if (currentZoomTween) {
    currentZoomTween.stop()
  }

  currentZoomTween = new TWEEN.Tween(start, tweenGroup)
    .to(end, 600)
    .easing(TWEEN.Easing.Quadratic.InOut)
    .onUpdate(() => {
      camera.position.set(start.x, start.y, start.z)
    })
    .onComplete(() => {
      currentZoomTween = null
    })
    .start()
}

const zoomIn = () => {
  if (!core?.camera || !core?.controls) return
  const currentDist = core.camera.position.distanceTo(core.controls.target)
  const newDist = Math.max(currentDist * 0.8, core.controls.minDistance)
  animateCameraZoom(currentDist, newDist)
}

const zoomOut = () => {
  if (!core?.camera || !core?.controls) return
  const currentDist = core.camera.position.distanceTo(core.controls.target)
  const newDist = Math.min(currentDist * 1.2, core.controls.maxDistance)
  animateCameraZoom(currentDist, newDist)
}

const resetView = () => {
  if (!core?.camera || !core?.controls) return

  const duration = 1000

  new TWEEN.Tween(core.camera.position, tweenGroup)
    .to(initialCameraPosition, duration)
    .easing(TWEEN.Easing.Cubic.Out)
    .start()

  new TWEEN.Tween(core.controls.target, tweenGroup)
    .to(initialControlsTarget, duration)
    .easing(TWEEN.Easing.Cubic.Out)
    .onUpdate(() => {
      core!.controls.update()
    })
    .start()
}

const init = inject<() => void>('init')
/**
 * 组件挂载生命周期钩子
 * - 初始化Three.js核心
 * - 预加载3D模型
 * - 创建场景中的设备对象
 * - 启动动画循环
 * - 添加事件监听器
 */
onMounted(async () => {
  flowTexture = createFlowTexture()

  // 重置全局计数器，确保每次进入拓扑图都是从0开始计数，避免偏移量无限累加
  mainsCableGlobalCount = 0
  dcCableGlobalCount = 0

  const cameraZoomFactor = 0.4

  const generateGridTexture = (bg, lc, size) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size * 16
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.strokeStyle = lc
    ctx.lineWidth = 2
    const offset = ctx.lineWidth % 2 === 0 ? 0 : 0.5
    ctx.strokeRect(
      offset,
      offset,
      canvas.width - ctx.lineWidth,
      canvas.height - ctx.lineWidth,
    )
    const texture = new CanvasTexture(canvas)
    texture.needsUpdate = true
    texture.wrapS = texture.wrapT = RepeatWrapping
    return texture
  }
  if (sceneContainer.value) {
    core = initCore(sceneContainer.value)
    // 保存初始相机状态
    initialCameraPosition.copy(core.camera.position)
    initialControlsTarget.copy(core.controls.target)
  }

  // 【性能优化】带进度回调的模型预加载
  loadingStatus.value = '正在加载3D模型...'
  cachedModels = await preloadModels((percent, modelName) => {
    loadingProgress.value = Math.floor(percent * 0.3) // 模型加载占总进度的30%
    loadingStatus.value = `正在加载模型: ${modelName} (${loadingProgress.value}%)`
  })

  // 4. 直接使用从 props 传入的数据
  const resourceData = props.initialData

  const originalFloor: any = core!.scene.children.find(
    (obj: any) => obj.isMesh && obj.geometry.type === 'PlaneGeometry' && obj.material.map,
  )
  if (originalFloor) {
    core!.scene.remove(originalFloor)
    if (originalFloor.geometry) originalFloor.geometry.dispose()
    if (originalFloor.material.map) originalFloor.material.map.dispose()
    if (originalFloor.material) originalFloor.material.dispose()
  }

  const groupedIds = groupDeviceIdsByType(resourceData)

  const mains_ac_count = groupedIds.DeviceMainsInput.length
  let start_x = -150
  let start_y = 0
  let start_z = -100 * (mains_ac_count - 1)
  for (let i = 0; i < mains_ac_count; i++) {
    staticDeviceData[groupedIds.DeviceMainsInput[i]] = {
      position: { x: start_x, y: start_y, z: start_z + 200 * i },
    }
  }

  const ats_count = groupedIds.DeviceATS.length
  start_x = 50
  start_y = 0
  start_z = -100 * (ats_count - 1)
  for (let i = 0; i < ats_count; i++) {
    staticDeviceData[groupedIds.DeviceATS[i]] = {
      position: { x: start_x, y: start_y, z: start_z + 200 * i },
    }
  }

  let pos = 300
  if (ats_count === 0) {
    pos = 170
  }
  const rec_count = groupedIds.DeviceRectifier.length
  start_x = pos
  start_y = 0
  start_z = -210 * (rec_count - 1)
  for (let i = 0; i < rec_count; i++) {
    staticDeviceData[groupedIds.DeviceRectifier[i]] = {
      position: { x: start_x, y: start_y, z: start_z + 320 * i },
    }
  }

  const load_count = groupedIds.DeviceLoad.length
  // 【动态计算】根据实际机柜数计算所需列数和区域大小
  const columnCount = Math.ceil(load_count / LOAD_CABINET_CONFIG.cabinetsPerColumn)
  // 更新动态负载区域宽度：每列50单位，基础宽度对应6列
  dynamicLoadAreaWidth = Math.max(LOAD_CABINET_CONFIG.baseAreaWidth, columnCount * LOAD_CABINET_CONFIG.cabinetSpacingX + 40)
  // 更新 loadAreaBounds.maxX 以适应扩展的机柜区域
  const lastColumnX = LOAD_CABINET_CONFIG.startX + (columnCount - 1) * LOAD_CABINET_CONFIG.cabinetSpacingX
  loadAreaBounds.maxX = lastColumnX + 25 // 加上机柜半宽

  start_x = LOAD_CABINET_CONFIG.startX
  start_y = 0
  start_z = LOAD_CABINET_CONFIG.zOffsetBase
  for (let i = 0; i < load_count; i++) {
    staticDeviceData[groupedIds.DeviceLoad[i]] = {
      position: { x: start_x, y: start_y, z: start_z + LOAD_CABINET_CONFIG.cabinetSpacingZ * (i % LOAD_CABINET_CONFIG.cabinetsPerColumn) },
    }
    if ((i + 1) % LOAD_CABINET_CONFIG.cabinetsPerColumn === 0) {
      start_x += LOAD_CABINET_CONFIG.cabinetSpacingX
    }
  }
  // 1. 【新增】为模态框筛选器准备数据
  allDcDevices.value = findAllDevicesByType(resourceData, 'DeviceDC')
  allLoadCabinets.value = findAllDevicesByType(resourceData, 'DeviceLoad')

  // 2. 【性能优化】分批创建设备，避免长时间阻塞
  loadingStatus.value = '正在创建设备...'
  const deviceItems = resourceData.filter(item =>
    item.type === 'DeviceMainsInput'
    || item.type === 'DeviceATS'
    || item.type === 'DeviceRectifier'
    || item.type === 'DeviceLoad',
  )

  const DEVICE_BATCH_SIZE = 5 // 每批处理5个设备
  for (let i = 0; i < deviceItems.length; i += DEVICE_BATCH_SIZE) {
    const batch = deviceItems.slice(i, i + DEVICE_BATCH_SIZE)

    batch.forEach((itemFromJson) => {
      const orderedKeys = Object.keys(itemFromJson)
      const completeData = {
        ...itemFromJson,
        ...(staticDeviceData[itemFromJson.id] || {}),
      }

      if (completeData.type === 'DeviceMainsInput') {
        createDeviceMainsInput(completeData, orderedKeys)
      } else if (completeData.type === 'DeviceATS') {
        createDeviceATS(completeData, orderedKeys)
      } else if (completeData.type === 'DeviceRectifier') {
        createDeviceRectifierCabinet(completeData, orderedKeys)
      } else if (completeData.type === 'DeviceLoad') {
        createDeviceElectricLoad(completeData, orderedKeys)
      }
    })

    // 更新进度（设备创建占30%-60%）
    const deviceProgress = 30 + Math.floor((i / deviceItems.length) * 30)
    loadingProgress.value = deviceProgress
    loadingStatus.value = `正在创建设备 ${Math.min(i + DEVICE_BATCH_SIZE, deviceItems.length)}/${deviceItems.length}...`

    // 让出控制权，避免阻塞UI
    await new Promise(resolve => setTimeout(resolve, 0))
  }

  // 4. 【性能优化】分批创建线缆
  loadingStatus.value = '正在创建线缆...'
  const cableItems = resourceData.filter(item => item.type === 'Cable' || item.type === 'TrunkCable')

  const CABLE_BATCH_SIZE = 10 // 每批处理10条线缆
  for (let i = 0; i < cableItems.length; i += CABLE_BATCH_SIZE) {
    const batch = cableItems.slice(i, i + CABLE_BATCH_SIZE)

    batch.forEach((item) => {
      if (item.type === 'Cable') {
        createCables(item)
      } else if (item.type === 'TrunkCable') {
        createTrunkCable(item)
      }
    })

    // 更新进度（线缆创建占60%-90%）
    const cableProgress = 60 + Math.floor((i / cableItems.length) * 30)
    loadingProgress.value = cableProgress
    loadingStatus.value = `正在创建线缆 ${Math.min(i + CABLE_BATCH_SIZE, cableItems.length)}/${cableItems.length}...`

    // 让出控制权
    await new Promise(resolve => setTimeout(resolve, 0))
  }

  let minZ = Infinity
  let maxZ = -Infinity
  sceneObjects.forEach((device) => {
    if (device.position) {
      const deviceDepth = device.three.base?.geometry?.parameters?.depth || 60
      minZ = Math.min(minZ, device.position.z - deviceDepth / 2)
      maxZ = Math.max(maxZ, device.position.z + deviceDepth / 2)
    }
  })

  // 【性能优化】场景初始化进度更新
  loadingStatus.value = '正在初始化场景...'
  loadingProgress.value = 90

  // 【动态计算】根据负载区域扩展情况调整地板大小
  const baseFloorWidth = 1400
  const baseRightEdge = 700 + 150 // 基础情况下负载区域右边界约850
  const extendedWidth = loadAreaBounds.maxX - baseRightEdge // 超出基础宽度的部分
  const floorWidth = baseFloorWidth + Math.max(0, extendedWidth + 100) // 加上额外的边距
  const centerX = 350 + Math.max(0, extendedWidth) / 2 // 中心点向右偏移以适应扩展

  const centerZ = (minZ + maxZ) / 2
  const sceneDepth = maxZ - minZ
  const padding = 200
  const floorDepth = sceneDepth + padding

  const cellSize = 15
  const texture = generateGridTexture('#cccbc8', '#00668c', cellSize)
  if (texture) {
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.repeat.set(floorWidth / cellSize, floorDepth / cellSize)
    texture.anisotropy = core!.renderer.capabilities.getMaxAnisotropy()

    const plane = new Mesh(
      new PlaneGeometry(floorWidth, floorDepth),
      new MeshBasicMaterial({ map: texture, side: DoubleSide }),
    )
    plane.position.set(centerX, 0, centerZ)
    plane.rotation.x = -Math.PI / 2
    core!.scene.add(plane)
  }

  const sceneOffsetX = -400
  const targetX = centerX + sceneOffsetX
  const targetZ = centerZ

  core!.controls.target.set(targetX, 0, targetZ)
  const maxDim = Math.max(floorWidth, floorDepth)
  core!.camera.position.set(
    targetX,
    maxDim * cameraZoomFactor,
    targetZ + maxDim * cameraZoomFactor,
  )
  core!.controls.update()

  startAnimation()

  // 初始化DC线缆轮询显示
  dcCableDisplayConfig.pollingCabinetIds = groupedIds.DeviceLoad
  startDcCablePolling()

  // 【性能优化】加载完成
  loadingProgress.value = 100
  loadingStatus.value = '加载完成'

  debouncedResize = debounce(
    () => handleResize({ ...core, container: sceneContainer.value }),
    100,
  )
  window.addEventListener('resize', debouncedResize)
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('click', onClick)

  init!()
})

onUnmounted(() => {
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('click', onClick)
})

/**
 * @description 侦听父组件传递的 dataStore 的深度变化，并将变化同步到3D场景
 */
// AFTER (修改后)
watch(
  () => props.dataStore,
  (newDataStore) => {
    if (!newDataStore || newDataStore.size === 0) return

    newDataStore.forEach((updatedItem, id) => {
      const localComponent = sceneObjects.get(id)

      // 如果场景里有对应的3D组件，并且它有 updateState 方法
      if (localComponent && typeof localComponent.updateState === 'function') {
        // 直接把父组件算好的新状态传给它，让它自己更新视觉效果
        localComponent.updateState(updatedItem.state)
      }
    })
  },
  { deep: true },
)
/**
 * 组件卸载前生命周期钩子
 * - 停止动画循环
 * - 移除事件监听器
 * - 释放所有Three.js资源
 * - 销毁Vue组件实例
 */
onBeforeUnmount(() => {
  isDisposed = true

  // 1. 停止动画循环
  if (core && core!.renderer) {
    core!.renderer.setAnimationLoop(null)
  }

  // 1.1 停止DC线缆轮询
  stopDcCablePolling()

  // 2. 移除所有事件监听器
  window.removeEventListener('resize', debouncedResize)
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('click', onClick)

  // 3. 定义一个递归的、通用的资源释放辅助函数
  const disposeObject3D = (obj) => {
    if (!obj) return

    // 释放几何体
    if (obj.geometry && typeof obj.geometry.dispose === 'function') {
      obj.geometry.dispose()
    }

    // 释放材质和材质上的贴图
    if (obj.material) {
      if (Array.isArray(obj.material)) {
        obj.material.forEach((material) => {
          if (material.map) material.map.dispose()
          material.dispose()
        })
      } else {
        if (obj.material.map) obj.material.map.dispose()
        obj.material.dispose()
      }
    }
  }

  // 4. 【优化】遍历整个场景，释放所有物件的 WebGL 资源
  // 这样可以确保地面、灯光等所有直接加入场景的对象都能被正确回收
  if (core && core!.scene) {
    core!.scene.traverse(disposeObject3D)
  }

  // 5. 遍历 sceneObjects 列表，执行特定于应用的清理，例如卸载 Vue 实例
  sceneObjects.forEach((device) => {
    device.vue?.indicatorApp?.unmount()
  })

  // 6. 清理所有 JavaScript 中的引用，以便垃圾回收器回收内存
  sceneObjects.clear()
  clickableObjects.length = 0
  cachedModels = {}
  animatingCables.clear()

  // 7. 【新增】手动释放未被任何材质引用的 flowTexture 原始纹理
  if (flowTexture) {
    flowTexture.dispose()
    flowTexture = null
  }

  // 8. 最后，释放 Three.js 的核心组件
  if (core) {
    // 请确保 disposeCore 函数内部调用了 renderer.dispose() 和 controls.dispose()
    disposeCore(core)
    // core = undefined
  }
})

/**
 * 关闭抽屉，并根据传入的对象id清除选中状态。
 */
const closeDrawer = () => {
  drawerVisible.value = false
  highlightFieldKey.value = ''
}

const beforeUpload = inject<(file: File) => boolean>('beforeUpload')
const uploadResourceDataFile = inject<(info: any) => void>('uploadResourceDataFile')

async function exportFile() {
  try {
    const resp = await jsonToExcel(props.nodeInfo.TreeNodeResData.ResourceData)
    downloadByData(resp, `${props.nodeInfo.TreeNodeName}.xlsx`)
  } catch (err) {
    ErrorHandle(err)
  }
}
</script>

<template>
  <div class="three-network">
    <div class="top-bar">
      <a-upload
        action="/eagle/econf/pwimage/excelToJson"
        name="file"
        accept=".xlsx"
        :headers="{
          Authorization: getToken(),
        }"
        :show-upload-list="false"
        :before-upload="beforeUpload"
        @change="uploadResourceDataFile"
      >
        <a-button type="primary">
          <UploadOutlined />
          上传
        </a-button>
      </a-upload>
      <a-button type="primary" @click="exportFile">
        <DownloadOutlined />
        导出
      </a-button>
      <a-button type="primary" @click="openDcConfigModal">
        <SettingOutlined />
        设置
      </a-button>
    </div>
    <div ref="sceneContainer" class="scene-container">
      <!-- 【性能优化】加载进度遮罩 -->
      <div v-if="loadingProgress < 100" class="loading-overlay">
        <div class="loading-content">
          <a-progress
            :percent="loadingProgress"
            :status="loadingProgress === 100 ? 'success' : 'active'"
            :stroke-color="{
              '0%': '#108ee9',
              '100%': '#87d068',
            }"
          />
          <div class="loading-text">{{ loadingStatus }}</div>
        </div>
      </div>

      <div class="control-bar">
        <button @click="zoomIn">
          <Tooltip title="放大">
            <img src="@/assets/images/放大.svg" alt="放大">
          </Tooltip>
        </button>
        <button @click="zoomOut">
          <Tooltip title="缩小">
            <img src="@/assets/images/缩小.svg" alt="缩小">
          </Tooltip>
        </button>
        <button @click="resetView">
          <Tooltip title="还原">
            <img src="@/assets/images/复原.svg" alt="还原">
          </Tooltip>
        </button>
      </div>
    </div>
    <PowerMapInfoDrawer
      :open="drawerVisible"
      :info="selectedObjectInfo"
      :highlight-key="highlightFieldKey"
      @close="closeDrawer"
      @open-power-query="handleOpenPowerQuery"
    />
    <PowerMapCableTrunkDetailModal
      :visible="isTrunkModalVisible"
      :trunk-data="selectedTrunkData"
      :all-devices-map="sceneObjects"
      :all-dc-devices="allDcDevices"
      :all-load-cabinets="allLoadCabinets"
      @close="isTrunkModalVisible = false"
    />

    <!-- DC线缆配置模态框 -->
    <a-modal
      :visible="dcConfigModalVisible"
      title="DC连线显示设置"
      width="400px"
      wrap-class-name="DefaultModal"
      :mask-closable="false"
      @cancel="dcConfigModalVisible = false"
    >
      <div class="modal-content dc-config-modal-content">
        <div class="filter-form">
          <a-form layout="vertical">
            <a-form-item label="轮询间隔(秒)">
              <a-input-number
                v-model:value="dcCableDisplayConfig.pollingInterval"
                :min="1"
                :max="60"
                style="width: 100%"
              />
            </a-form-item>
            <a-form-item label="同时显示数量">
              <a-input-number
                v-model:value="dcCableDisplayConfig.displayCount"
                :min="1"
                :max="10"
                style="width: 100%"
              />
            </a-form-item>
          </a-form>
        </div>
      </div>

      <template #footer>
        <a-button key="back" type="primary" class="custom-close-btn" @click="onDcConfigSave">
          保 存
        </a-button>
      </template>
    </a-modal>
  </div>
</template>

<style scoped>
.three-network {
  position: relative;
  width: 100%;
  height: 100%;
}
:deep(.ant-drawer) {
  z-index: 10 !important;
}
.scene-container {
  width: 100%;
  height: 100%;
  background-color: #0a264c;
  overflow: hidden;
  position: relative;
}
.top-bar {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 10;
  display: flex;
  gap: 10px;
}
.control-bar {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  display: flex;
  gap: 10px;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
  padding: 5px;
}
.control-bar button {
  background: none;
  border: none;
  color: white;
  font-size: 18px;
  padding: 5px 10px;
  cursor: pointer;
  transition:
    color 0.2s,
    background-color 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}
.control-bar button:hover {
  background-color: rgba(0, 0, 0, 0.3);
  color: #1890ff;
}
.control-bar img {
  width: 20px;
  height: 20px;
  display: block;
}

/* 【性能优化】加载进度遮罩样式 */
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(10, 38, 76, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-content {
  width: 400px;
  padding: 40px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.loading-text {
  margin-top: 16px;
  text-align: center;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
}

/* DC配置模态框内容样式 - 蓝色主题 */
.dc-config-modal-content {
  padding: 8px 0;
}

.dc-config-modal-content .config-item {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.dc-config-modal-content .config-item span {
  font-size: 14px;
  color: #1890ff;
  font-weight: 500;
  min-width: 110px;
}

.dc-config-modal-content .config-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e8e8e8;
}

/* 模态框整体蓝色主题 */
:deep(.ant-modal-header) {
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  border-radius: 8px 8px 0 0;
}

:deep(.ant-modal-title) {
  color: #fff !important;
  font-weight: 600;
}

:deep(.ant-modal-close-x) {
  color: #fff;
}

:deep(.ant-modal-content) {
  border-radius: 8px;
  overflow: hidden;
  background: linear-gradient(180deg, #0a264c 0%, #0d3663 100%);
}

:deep(.ant-modal-body) {
  background: transparent;
}

.dc-config-modal-content .config-item span {
  color: #fff;
}

:deep(.ant-input-number) {
  border-color: #1890ff;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

:deep(.ant-input-number-input) {
  color: #fff;
}

:deep(.ant-input-number:hover),
:deep(.ant-input-number:focus) {
  border-color: #40a9ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}
</style>
