import type { TreeNode } from './type'

export const fieldLabels: Record<string, string> = {
  status: '状态',
  outputLoadRates: '输出负载率',
  inputValue: '输入值',
  outputValue: '输出值',
  loadRate: '负载率',
  loadRates: '负载率',
  channel: '通道',
  rectifiers: '整流模块状态',
  standbyTime: '备电时间',
  inputLoadRate: '输入负载率',
  dcOutLoadRates: '直流输出负载率',
  batteryFuseStatuses: '电池熔丝状态',
  chargeState: '充电状态',
  capacity: '当前容量',
  batteryCurrent: '电池电流',
  totalCapacity: '总容量',

  // AC Branch / Output Value fields
  aStatus: 'A相状态',
  bStatus: 'B相状态',
  cStatus: 'C相状态',
  aVoltage: 'A相电压',
  bVoltage: 'B相电压',
  cVoltage: 'C相电压',
  aCurrent: 'A相电流',
  bCurrent: 'B相电流',
  cCurrent: 'C相电流',
  ampacity: '线缆载流量',

  // Rectifier Output fields
  totalCurrentValue: '总电流',
  busCurrentStatus: '母线电流状态',
  busVoltageValue: '母线电压',
  busCurrentValue: '母线电流',

  // DC Output fields
  voltage: '电压',
  current: '电流',
}

// AC 分支数据结构 (用于 Mains, ATS, Rectifier Output 等)
const acBranchSchema: string[] = [
  'aStatus',
  'bStatus',
  'cStatus',
  'aVoltage',
  'bVoltage',
  'cVoltage',
  'aCurrent',
  'bCurrent',
  'cCurrent',
  'ampacity',
]

// DC 分支数据结构
const dcBranchSchema: string[] = ['voltage', 'current', 'ampacity']

interface ArrayConfig {
  countField: string | ((res: any) => number)
  itemSchema: string[] | null
}

interface ObjectConfig {
  fields?: string[]
  arrays?: Record<string, ArrayConfig>
}

interface DeviceSchemaConfig {
  fields?: string[]
  arrays?: Record<string, ArrayConfig>
  objects?: Record<string, ObjectConfig>
}

// 设备类型结构定义
const deviceSchemas: Record<string, DeviceSchemaConfig> = {
  DeviceMainsInput: {
    fields: ['status'],
    arrays: {
      outputLoadRates: { countField: 'ac_out_branch', itemSchema: null }, // null schema means array of primitives
      outputValue: { countField: 'ac_out_branch', itemSchema: acBranchSchema },
    },
  },
  DeviceATS: {
    fields: ['status', 'loadRate', 'channel'],
    arrays: {
      inputValue: { countField: (res: any) => (res.ps ? res.ps.length : 2), itemSchema: acBranchSchema },
      outputValue: { countField: () => 1, itemSchema: acBranchSchema },
    },
  },
  DeviceRectifier: {
    fields: ['status', 'loadRate', 'standbyTime', 'inputLoadRate'],
    arrays: {
      rectifiers: { countField: 'module_count', itemSchema: null },
      dcOutLoadRates: { countField: 'dc_out_branch', itemSchema: null },
      batteryFuseStatuses: { countField: 'battery_count', itemSchema: null },
    },
    objects: {
      outputValue: {
        fields: ['totalCurrentValue', 'busCurrentStatus', 'busVoltageValue', 'busCurrentValue'],
        arrays: {
          dcOutLoadValue: { countField: 'dc_out_branch', itemSchema: dcBranchSchema },
          batValue: { countField: 'battery_count', itemSchema: dcBranchSchema },
        },
      },
    },
  },
  DeviceBattery: {
    fields: ['status', 'chargeState', 'capacity', 'batteryCurrent'],
  },
  DeviceDC: {
    fields: ['status'],
    arrays: {
      loadRates: { countField: 'dc_out_branch', itemSchema: null },
      outputValue: { countField: 'dc_out_branch', itemSchema: dcBranchSchema },
    },
  },
}

interface ResourceItem {
  id: string
  name?: string
  type?: string
  equipment?: ResourceItem[]
  battery?: ResourceItem[]
  dc?: ResourceItem[]
  ps?: any[]
  ac_out_branch?: number
  dc_out_branch?: number
  battery_count?: number
  module_count?: number
  [key: string]: any
}

/**
 * 扁平化 resourceData，生成 id -> device 的映射
 */
function flattenResources(resourceData: ResourceItem[]): Record<string, ResourceItem> {
  const map: Record<string, ResourceItem> = {}
  const traverse = (items?: ResourceItem[]) => {
    if (!items) return
    items.forEach((item) => {
      if (item.id) map[item.id] = item
      if (item.equipment) traverse(item.equipment)
      if (item.battery) traverse(item.battery)
      if (item.dc) traverse(item.dc)
    })
  }
  traverse(resourceData)
  return map
}

/**
 * 将 resourceData 转换为 Tree 格式
 * @param {Array} resourceData 原始资源数据
 * @returns {Array} TreeData
 */
export function transformResourceToTree(resourceData: ResourceItem[]): TreeNode[] {
  const resourceMap = flattenResources(resourceData)
  const treeData: TreeNode[] = []

  const makeNode = (opts: TreeNode): TreeNode => ({
    ...opts,
    disabled: opts.disabled ?? true,
    isLeaf: opts.isLeaf ?? false,
  })

  const safeCount = (countField: string | ((res: any) => number), device: ResourceItem): number => {
    const raw = typeof countField === 'function' ? countField(device) : device[countField]
    const n = Number(raw ?? 0)
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
  }

  const pushFieldLeaf = (parentChildren: TreeNode[], deviceId: string, field: string) => {
    parentChildren.push(
      makeNode({
        key: `${deviceId}_${field}`,
        title: fieldLabels[field] || field,
        isLeaf: true,
        disabled: false,
      }),
    )
  }

  const pushArrayNodes = (
    parentChildren: TreeNode[],
    device: ResourceItem,
    deviceId: string,
    arrayKey: string,
    config: ArrayConfig,
  ) => {
    const count = safeCount(config.countField, device)

    for (let i = 0; i < count; i++) {
      const idx = i + 1
      const indexKey = `${arrayKey}-${idx}`
      const titlePrefix = fieldLabels[arrayKey] || arrayKey

      if (config.itemSchema?.length) {
        // object-like array item
        const arrayNodeChildren: TreeNode[] = []
        config.itemSchema.forEach((subField) => {
          arrayNodeChildren.push(
            makeNode({
              key: `${deviceId}_${indexKey}_${subField}`,
              title: fieldLabels[subField] || subField,
              isLeaf: true,
              disabled: false,
            }),
          )
        })
        parentChildren.push(
          makeNode({
            key: `${deviceId}_${indexKey}`,
            title: `${titlePrefix}${idx}`,
            children: arrayNodeChildren,
          }),
        )
      } else {
        // primitive item
        parentChildren.push(
          makeNode({
            key: `${deviceId}_${arrayKey}_${idx}`,
            title: `${titlePrefix}${idx}`,
            isLeaf: true,
            disabled: false,
          }),
        )
      }
    }
  }

  const pushObjectNodes = (parentChildren: TreeNode[], device: ResourceItem, deviceId: string, objKey: string, objConfig: ObjectConfig) => {
    const objNodeChildren: TreeNode[] = []

    if (objConfig.fields) {
      objConfig.fields.forEach((field) => {
        objNodeChildren.push(
          makeNode({
            key: `${deviceId}_${objKey}_${field}`,
            title: fieldLabels[field] || field,
            isLeaf: true,
            disabled: false,
          }),
        )
      })
    }

    if (objConfig.arrays) {
      Object.entries(objConfig.arrays).forEach(([arrayKey, arrayConfig]) => {
        pushArrayNodes(objNodeChildren, device, `${deviceId}_${objKey}`, arrayKey, arrayConfig)
      })
    }

    parentChildren.push(
      makeNode({
        key: `${deviceId}_${objKey}`,
        title: fieldLabels[objKey] || objKey,
        children: objNodeChildren,
      }),
    )
  }

  Object.values(resourceMap).forEach((device) => {
    if (!device.id || !device.type) return
    const schema = deviceSchemas[device.type]
    if (!schema) return

    const deviceId = device.id
    const deviceNodeChildren: TreeNode[] = []

    if (schema.fields) {
      schema.fields.forEach(field => pushFieldLeaf(deviceNodeChildren, deviceId, field))
    }

    if (schema.arrays) {
      Object.entries(schema.arrays).forEach(([arrayKey, config]) =>
        pushArrayNodes(deviceNodeChildren, device, deviceId, arrayKey, config),
      )
    }

    if (schema.objects) {
      Object.entries(schema.objects).forEach(([objKey, objConfig]) =>
        pushObjectNodes(deviceNodeChildren, device, deviceId, objKey, objConfig),
      )
    }

    treeData.push(
      makeNode({
        key: deviceId,
        title: device.name || device.id,
        children: deviceNodeChildren.length ? deviceNodeChildren : undefined,
      }),
    )
  })

  return treeData
}

/**
 * @description 根据转换后的 TreeData 和外部数据源，重构设备数据
 * @param {Array} treeData 树形数据结构
 * @param {Map} quantityMap treeData 中 key 到 QuantityID 的映射
 * @param {object} valueSource 外部数据源 {id: value}
 * @returns {object} 设备数据对象，key 为 deviceId，value 为设备属性数据
 */
export function reconstructDeviceData(
  treeData: TreeNode[],
  quantityMap: Map<string, string>,
  valueSource: Recordable<any>,
): Recordable<any> {
  const result: Record<string, any> = {}

  const setDeepValue = (obj: any, parts: string[], value: any) => {
    let current = obj
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]
      const isLast = i === parts.length - 1

      const arrayMatch = part.match(/^(.+)-(\d+)$/)
      if (arrayMatch) {
        const key = arrayMatch[1]
        const idx = Number(arrayMatch[2]) - 1

        if (!current[key]) current[key] = []
        if (!current[key][idx]) current[key][idx] = {}

        if (isLast) {
          current[key][idx] = value
        } else {
          current = current[key][idx]
        }
        continue
      }

      if (!Number.isNaN(Number(part))) {
        const idx = Number(part) - 1
        if (isLast) {
          current[idx] = value
        } else {
          if (!current[idx]) current[idx] = {}
          current = current[idx]
        }
        continue
      }

      if (isLast) {
        current[part] = value
      } else {
        const nextPart = parts[i + 1]
        const nextIsNumber = !Number.isNaN(Number(nextPart))
        if (!current[part]) {
          current[part] = nextIsNumber ? [] : {}
        }
        current = current[part]
      }
    }
  }

  const processNode = (node: TreeNode, deviceId: string) => {
    if (node.isLeaf) {
      if (node.key.startsWith(`${deviceId}_`)) {
        const relativeKey = node.key.slice(deviceId.length + 1)
        const parts = relativeKey.split('_')

        let value = -1
        const qtyData = quantityMap.get(node.key)
        if (qtyData != null && valueSource[qtyData] != null) {
          const sourceItem = valueSource[qtyData]
          // 【修改】增强值的提取逻辑，兼容纯数字和对象结构，并检查有效性
          if (typeof sourceItem === 'object' && sourceItem !== null && 'QuantityValue' in sourceItem) {
            // 如果是对象结构，检查 QuantityValid
            // 注意：检查是否明确为 false
            if (sourceItem.QuantityValid === false) {
              value = -1 // 量无效，返回 -1
            } else {
              value = sourceItem.QuantityValue
            }
          } else if (typeof sourceItem === 'number') {
            // 兼容旧的纯数字格式
            value = sourceItem
          }
        }

        if (!result[deviceId]) result[deviceId] = {}
        setDeepValue(result[deviceId], parts, value)
      }
    }

    if (node.children) {
      node.children.forEach(child => processNode(child, deviceId))
    }
  }

  treeData.forEach(root => processNode(root, root.key))

  return result
}
