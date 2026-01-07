import { message } from 'ant-design-vue'
import dayjs, { Dayjs } from 'dayjs'
import { nextTick, ref } from 'vue'
import { router } from '@/router'
import { useUserStore } from '@/store/modules/user'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'

export function useDefer(maxValue = Infinity) {
  let rafId
  const count = ref(0)
  function update() {
    if (count.value >= maxValue) {
      cancelAnimationFrame(rafId) // 达到最大值，停止递增
      return
    }
    count.value = count.value + 3
    rafId = requestAnimationFrame(update) // 每一帧递增渲染数量
  }
  update()
  return function (n) {
    return count.value >= n
  }
}
export function setBorder(option: any, chart: any, setting: any) {
  setting = setting || {}
  let type: string = setting.type || 'left'
  // console.log(option, chart, setting);
  let pad: number = setting.pad || 4 // 必须大于小圆点的半径
  let corner: number = setting.corner || 15 // 转角的大小
  let x_extend: number = setting.x_extend || 60 // 粗线的延长 x 轴
  let y_extend: number = setting.y_extend || 30 // 粗线的延长 y 轴

  // title上横线的长度 小于1时按相对比例 大于1时按绝对值
  let split: number = setting.title_width || 0.3
  let title_width: number = split < 1 ? Math.floor(chart.getWidth() * split) : split
  let splitm: number = setting.middle_width || 0.125
  let middle_width: number = splitm < 1 ? Math.floor(chart.getWidth() * splitm) : splitm

  let width: number = chart.getWidth()
  let height: number = chart.getHeight()
  let half_width: number = Math.floor(chart.getWidth() * 0.5)

  let borderColor: string = setting.borderColor || '#00b9f1'
  function newLine(): any {
    let border1: any = {}
    border1.type = 'polyline'
    border1.info = {}
    border1.style = {
      // 其他不可修改
      stroke: borderColor, // 颜色
      lineWidth: 2, // 宽度
    }
    border1.shape = {}
    return border1
  }

  function newCircle(): any {
    let border1: any = {}
    border1.type = 'circle'
    border1.info = {}
    border1.style = {
      fill: borderColor,
      lineWidth: 2,
    }
    border1.shape = {}
    return border1
  }

  let GlobalPath: number[][] = []
  let lineSplit: number[][] = []
  let extendControl: number[][] = []
  if (type == 'center') {
    GlobalPath = [
      [pad, pad + corner],
      [pad + corner, pad],

      [half_width - middle_width - corner, pad],
      [half_width - middle_width, pad],
      [half_width + middle_width, pad],
      [half_width + middle_width + corner, pad],

      [width - (pad + corner), pad],
      [width - pad, pad + corner],
      [width - pad, height - (pad + corner)],
      [width - (pad + corner), height - pad],
      [pad + corner, height - pad],
      [pad, height - (pad + corner)],
      [pad, pad + 2 * corner],
    ]

    // 每个子数组代表的是
    // 开始点的index 结束点的index。取自GlobalPath
    lineSplit = [
      [0, 2],
      [6, 8],
      [8, 10],
      [10, 12],
    ]
    // 每个子数组代表的是
    // 开始点的x延伸，y延伸，结束点的x延伸，y延伸
    extendControl = [
      [0, 1, 1, 0],
      [-1, 0, 0, 1],
      [0, -1, -1, 0],
      [1, 0, 0, -1],
    ]
  }
  else if (type == 'right') {
    GlobalPath = [
      [pad, pad + 2 * corner],
      [pad + corner, pad + corner],
      [width - title_width, pad + corner],
      [width - title_width + corner, pad],

      [width - (pad + corner), pad],
      [width - pad, pad + corner],

      [width - pad, height - (pad + corner)],
      [width - (pad + corner), height - pad],

      [pad + corner, height - pad],
      [pad, height - (pad + corner)],

      [pad, pad + 2 * corner],
    ]
    lineSplit = [
      [0, 2],
      [2, 6],
      [6, 8],
      [8, 10],
    ]
    extendControl = [
      [0, 1, 1, 0],
      [-1, 0, 0, 1],
      [0, -1, -1, 0],
      [1, 0, 0, -1],
    ]
  }
  else {
    GlobalPath = [
      [pad, pad + corner],
      [pad + corner, pad],
      [title_width, pad],
      [title_width + corner, pad + corner],

      [width - (pad + corner), pad + corner],
      [width - pad, pad + corner + corner],

      [width - pad, height - (pad + corner)],
      [width - (pad + corner), height - pad],

      [pad + corner, height - pad],
      [pad, height - (pad + corner)],

      [pad, pad + corner],
    ]
    lineSplit = [
      [0, 4],
      [4, 6],
      [6, 8],
      [8, 10],
    ]
    extendControl = [
      [0, 1, 1, 0],
      [-1, 0, 0, 1],
      [0, -1, -1, 0],
      [1, 0, 0, -1],
    ]
  }

  let group: any[] = []

  let border = newLine()
  border.style.lineWidth = 0.5
  border.shape.points = GlobalPath
  group.push(border)

  function lineAndCircle() {
    lineSplit.map((value: number[], index: number) => {
      // 分段的点
      let line = GlobalPath.slice(value[0], value[1])
      // 控制边的延长
      let control = extendControl[index]

      let start = line[0]
      let end = line[line.length - 1]
      let start_extend = [start[0] + x_extend * control[0], start[1] + y_extend * control[1]]
      let end_extend = [end[0] + x_extend * control[2], end[1] + y_extend * control[3]]

      line.push(end_extend)
      line.unshift(start_extend)

      let border1 = newLine()
      border1.shape.points = line
      group.push(border1)

      let c0 = newCircle()
      c0.shape = { cx: start_extend[0], cy: start_extend[1], r: 3 }
      group.push(c0)

      let c1 = newCircle()
      c1.shape = { cx: end_extend[0], cy: end_extend[1], r: 3 }
      group.push(c1)
    })
  }
  lineAndCircle()
  option.graphic = group
}
// 去毫秒数
export function DelMilliseconds(originalTime) {
  // // 将时间字符串转换为 Date 对象
  if (originalTime == '' || originalTime == null || originalTime == undefined) {
    return ''
  }
  if (originalTime == '启用时间') {
    return '启用时间'
  }
  // const date = new Date(originalTime)
  // // 检查是否为有效的日期
  // if (isNaN(date.getTime())) {
  //   // 如果不是有效的日期，返回原始字符串
  //   return originalTime
  // }

  // // 判断是否包含毫秒数
  // if (date.getMilliseconds() !== 0) {
  //   // 如果有毫秒数，去掉毫秒部分
  //   date.setMilliseconds(0)
  // }
  // // 获取日期时间的各个部分
  // const year = date.getFullYear()
  // const month = String(date.getMonth() + 1).padStart(2, '0')
  // const day = String(date.getDate()).padStart(2, '0')
  // const hours = String(date.getHours()).padStart(2, '0')
  // const minutes = String(date.getMinutes()).padStart(2, '0')
  // const seconds = String(date.getSeconds()).padStart(2, '0')
  // // 构建指定格式的时间字符串
  // const formattedTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
  const isValid = dayjs(originalTime).isValid()
  return isValid ? dayjs(originalTime).format('YYYY-MM-DD HH:mm:ss') : originalTime
}
// 接口超时提示
export function ErrorHandle(err, inter = '') {
  if (err.code === 'ECONNABORTED' || err.message.includes('timeout')) {
    message.error({ content: `${err.config.url}请求超时,请刷新页面重试!`, duration: 3, key: '1' })
  }
  else if (err.message.includes('Network Error')) {
    message.error({ content: '网络异常，请检查您的网络连接是否正常!', duration: 2, key: '1' })
  }
  else {
    if (err.response != undefined) {
      if (err.response.status == 602 || err.response.status == 603) {
        message.error({ content: '下载失败', duration: 3, key: '1' })
        console.log(err?.response?.data?.message)
      }
      else if (err.response.status == 500) {
        if (err?.response?.data?.message == '') {
          // message.error({content:"未知错误",duration:3,key:'1'})
          console.log(err?.response?.data?.message)
        }
        else {
          message.error({ content: err?.response?.data?.message, duration: 3, key: '1' })
          console.log(err?.response?.data?.message)
        }
      }
      else if (err.response.status == 401) {
        if (err?.response?.data?.message) {
          message.error({ content: err?.response?.data?.message, duration: 3, key: '1' })
          console.log(err?.response?.data?.message)
        }
        else {
          message.error({ content: '登录已过期，请重新登录', duration: 3, key: '1' })
          const userStore = useUserStore()
          setTimeout(() => {
            userStore.logout(true)
          }, 2000)
        }
      }
      else if (err.response.status == 400) {
        message.error({ content: err?.message, duration: 3, key: '1' })
      }
      else if (err.response.status == 403) {
        if (err?.response?.data?.message) {
          console.log(err?.response?.data?.message)
          message.error({ content: err?.response?.data?.message, duration: 3, key: '1' })
        }
        else {
          message.error({ content: '您的权限不够,请联系管理员开启权限', duration: 3, key: '1' })
        }
      }
      else if (err.response.status == 404) {
        message.error({ content: '资源请求失败,请检查服务是否启动或者是否配置正确', duration: 3, key: '1' })
      }
    }
    else {
      // message.error({content:`未知错误`,duration:3,key:'1'})
    }
  }
}
// 定义一个函数来计算新的字体大小
export function autoFontSize(ref) {
  let width = ref.offsetWidth // 获取容器宽度
  let newFontSize = Math.round(width / 26) // 根据容器宽度计算新的字体大小
  return newFontSize // 返回新的字体大小
}
export function autoFontSize1(ref) {
  let width = ref.offsetWidth // 获取容器宽度
  let newFontSize = Math.round(width / 20) // 根据容器宽度计算新的字体大小
  return newFontSize // 返回新的字体大小
}
// 视频设备
export const VideoType = {
  HikVisionDevice: '海康设备',
}
export const VideoType1 = {
  海康设备: 'HikVisionDevice',
}
// 设备类型定义
export const DeviceTypeMap = {
  700: '整流电源',
  701: '蓄电池组',
  702: '太阳能电源',
  703: '交流配电屏',
  704: '交直流配电屏',
  705: '直流配电屏',
  706: 'UPS电源',
  707: '直流变换电源',
  708: '其他电源设备',
  211: '机房辅助设备',
  710: '监控设备',
  711: '整流模块',
  712: 'UPS模块',
  713: 'DC/DC 模块',
  714: '蓄电池单体',
  715: '其他电源模块',
  800: '空调',
  801: '视频',
  802: '核容',
  803: '环境',
  0: '其他',
}
export const MangeDeviceType = [
  { value: '700', label: '700|整流电源' },
  { value: '701', label: '701|蓄电池组' },
  { value: '702', label: '702|太阳能电源' },
  { value: '703', label: '703|交流配电屏' },
  { value: '704', label: '704|交直流配电屏' },
  { value: '705', label: '705|直流配电屏' },
  { value: '706', label: '706|UPS电源' },
  { value: '707', label: '707|直流变换电源' },
  { value: '708', label: '708|其他电源设备' },
  { value: '211', label: '211|机房辅助设备' },
  { value: '710', label: '710|监控设备' },
  { value: '711', label: '711|整流模块' },
  { value: '712', label: '712|UPS模块' },
  { value: '713', label: '713|DC/DC 模块' },
  { value: '714', label: '714|蓄电池单体' },
  { value: '715', label: '715|其他电源模块' },
  { value: '800', label: '800|空调' },
  { value: '801', label: '801|视频' },
  { value: '802', label: '802|核容' },
  { value: '803', label: '803|环境' },
  { value: '0', label: '其他' },
]
export const MangeDeviceTmsType = [
  { value: '700', label: '700|整流电源' },
  { value: '701', label: '701|蓄电池组' },
  { value: '702', label: '702|太阳能电源' },
  { value: '703', label: '703|交流配电屏' },
  { value: '704', label: '704|交直流配电屏' },
  { value: '705', label: '705|直流配电屏' },
  { value: '706', label: '706|UPS电源' },
  { value: '707', label: '707|直流变换电源' },
  { value: '708', label: '708|其他电源设备' },
  { value: '211', label: '211|机房辅助设备' },
  { value: '710', label: '710|监控设备' },
  { value: '711', label: '711|整流模块' },
  { value: '712', label: '712|UPS模块' },
  { value: '713', label: '713|DC/DC 模块' },
  { value: '714', label: '714|蓄电池单体' },
  { value: '715', label: '715|其他电源模块' },
  // { value: '0', label: '其他' },
]
// 站电压等级定义
export const StationVoltageLevel = [
  { value: 'vlUltraHigh', label: '特高压变电站' },
  { value: 'vl500kV', label: '500kV变电站' },
  { value: 'vl220kV', label: '220kV变电站' },
  { value: 'vl110kV', label: '110kV变电站' },
  { value: 'vl35kV', label: '35kV变电站' },
  { value: 'vlPowerPlant', label: '电厂通信站' },
  { value: 'vlIndividual', label: '独立通信站' },
  { value: 'vlPhotovoltaic', label: '光伏站' },
  { value: 'vlWindPlant', label: '风电站' },
  { value: 'vlLocal', label: '县局' },
  { value: 'vlUserStation', label: '用户站' },
  { value: 'VlNULL', label: '其他' },
]
export const optionsStationVoltageLevel = {
  vlUltraHigh: '特高压变电站',
  vl500kV: '500kV变电站',
  vl500KV: '500kV变电站',
  vl220kV: '220kV变电站',
  vl220KV: '220kV变电站',
  vl110kV: '110kV变电站',
  vl35kV: '35kV变电站',
  vl35KV: '35kV变电站',
  vlPowerPlant: '电厂通信站',
  vlIndividual: '独立通信站',
  vlPhotovoltaic: '光伏站',
  vlWindPlant: '风电站',
  vlLocal: '县局',
  vlUserStation: '用户站',
  VlNULL: '其他',
}
// 获取当前节点本身以及子节点的所有节点ID
export function GetCurrentNodeID(node) {
  let result = [] as any
  // 检查当前节点是否存在，并获取它的ID
  if (node && node.TreeNodeID) {
    result.push(node.TreeNodeID)
  }
  // 如果当前节点有子节点，则递归处理每个子节点
  if (node && node.children && node.children.length > 0) {
    node.children.forEach((childNode) => {
      // 递归调用，合并子节点的ID数组
      result = result.concat(GetCurrentNodeID(childNode))
    })
  }
  // 返回包含所有ID的数组
  return result
}
// 自定义通用饼图toolip
export function renderEchartsTooltip(SeriesData, unit) {
  return {
    trigger: 'item',
    transitionDuration: 0,
    position: 'right',
    appendToBody: true,
    backgroundColor: '#0a264d', // 背景色
    textStyle: {
      color: 'white', // 字体颜色
    },
    borderWidth: 1, // 边框宽度
    borderColor: '#0a264d', // 边框颜色
    formatter(params) {
      return EchartToolip(SeriesData, unit)
    },
  }
}
function EchartToolip(SeriesData, unit) {
  SeriesData.sort((a, b) => {
    return b.value - a.value
  })
  let result = [] as any
  SeriesData.forEach((item) => {
    result.push(item.value)
  })
  const sum = result.reduce((accumulator, currentValue) => accumulator + currentValue, 0)
  let htr = ''
  htr += '<div class=\'EchartToolip\'>'

  SeriesData.forEach((item) => {
    htr += '<div style=\'margin-top:2%;display: flex;\'>'
    htr += '<div class=\'EchartToolipName\'>'
    htr += item.name
    htr += '</div>'
    htr += '<div>'
    htr += (sum != 0) ? `${item.value + unit}(${((item.value / sum) * 100).toFixed(2)}%)` : item.value + unit
    htr += '</div>'
    htr += '</div>'
  })
  htr += '</div>'
  return htr
}
export function SearchRoute(TreeInfo, ID) {
  for (let i = 0; i < TreeInfo.length; i++) {
    if (TreeInfo[i].TreeNodeID == ID) {
      router.push(TreeInfo[i].path)
      break
    }
    else {
      if (TreeInfo[i].ChildTreeNodeExInfos && TreeInfo[i].ChildTreeNodeExInfos.length > 0) {
        SearchRoute(TreeInfo[i].ChildTreeNodeExInfos, ID)
      }
    }
  }
}
// 告警时间查询
export function dayjsfun(eid) {
  const stime = dayjs().format('YYYY-MM-DD 00:00:00')
  const etime = dayjs().format('YYYY-MM-DD HH:mm:ss')
  const eidMap = {
    3: [dayjs(stime), dayjs(etime)] as any,
    4: [dayjs().add(-3, 'days'), dayjs(etime)] as any,
    5: [dayjs().add(-7, 'days'), dayjs(etime)] as any,
    6: [dayjs().add(-30, 'days'), dayjs(etime)] as any,
  }
  let valuedby = eidMap[eid]
  return valuedby
}
// 蓄电池工作状态
export function BatteryWorkState(e) {
  // 0:在线浮充
  // 1:预充
  // 2:核容放电
  // 3:停电放电
  // 4:内阻测试
  // 5:KD测试
  // 6:停电保护
  // 7:核容暂停
  let result = [0, 0, 0, 0, 0, 0, 0, 0]
  switch (Number.parseInt(e)) {
    case 0:// 浮充
      result = [100, 50, 50, 50, 50, 50, 50, 50]
      break
    case 1:// 预充电
      result = [50, 100, 50, 50, 50, 50, 50, 50]
      break
    case 2:// '核容测试'
      result = [50, 50, 100, 50, 50, 50, 50, 50]
      break
    case 3:// '停电放电'
      result = [50, 50, 50, 100, 50, 50, 50, 50]
      break
    case 5:// 'KD测试'
      result = [50, 50, 50, 50, 100, 50, 50, 50]
      break
    case 6:// '停电保护'
      result = [50, 50, 50, 50, 50, 100, 50, 50]
      break
    case 7:// '核容暂停'
      result = [50, 50, 50, 50, 50, 50, 100, 50]
      break
    case 4:// '内阻测试'
      result = [50, 50, 50, 50, 50, 50, 50, 100]
      break
    default:
      result = [0, 0, 0, 0, 0, 0, 0, 0]
      break
  }
  return result
}
export const WorkStateMap = {
  0: '在线浮充',
  1: '预充电',
  2: '核容测试',
  3: '停电放电',
  4: '内阻测试',
  5: 'K1/D1测试',
  6: '停电不放电',
  无效: '无效',
}
// 量类型
export const QuantityTypeMap = {
  DO: '遥控',
  AO: '遥调',
  AI: '遥测',
  DI: '遥信',
}
export const QuantityTypeMap1 = {
  遥控: 'DO',
  遥调: 'AO',
  遥测: 'AI',
  遥信: 'DI',
}
// 告警颜色
export async function AlarmColorMap() {
  const datacfgInstance = datacfgStore() // 实例化，获取颜色
  let colorMap = {} as any
  // 获取系统配置信息
  const res = datacfgInstance.getSystemConfigInfos
  const SystemColor = res.result.Colors
  // 填充颜色映射
  colorMap = {
    '未知/无效': { background: SystemColor[0].TreeNodeStateColor },
    '屏蔽': { background: SystemColor[2].TreeNodeStateColor },
    '有效': {
      '正常': { background: SystemColor[1].TreeNodeStateColor },
      '告警恢复': { background: SystemColor[1].TreeNodeStateColor },
      '提示告警/已确认': { background: SystemColor[3].TreeNodeStateColor },
      '次要告警/已确认': { background: SystemColor[4].TreeNodeStateColor },
      '主要告警/已确认': { background: SystemColor[5].TreeNodeStateColor },
      '紧急告警/已确认': { background: SystemColor[6].TreeNodeStateColor },
      '提示告警': { background: SystemColor[7].TreeNodeStateColor },
      '次要告警': { background: SystemColor[8].TreeNodeStateColor },
      '主要告警': { background: SystemColor[9].TreeNodeStateColor },
      '紧急告警': { background: SystemColor[10].TreeNodeStateColor },
    },
  }
  return colorMap
}
export async function Fillcolor(key1, key2 = '') {
  try {
    let map = await AlarmColorMap()
    if (key1 === '未知/无效' || key1 == '屏蔽') {
      return map[key1].background
    }
    else {
      return map[key1][key2].background
    }
  }
  catch (error) {
    return null
  }
}
// 核容终止原因
export const HRStopReson = {
  0: '设备掉电终止',
  1: '手动终止',
  2: '放电时间到终止',
  3: '放电容量到终止',
  4: '单体电压下限到终止',
  5: '单体温度上限终止',
  6: '组端电压下限到终止',
  7: '市电中断终止',
  8: '单体模块通信异常终止',
  9: '存储数据满终止',
  10: '机内温度异常终止',
  11: '放电电流异常终止',
  12: '后台通信中断终止',
  13: '内部程序异常终止',
  14: '电源电压高终止',
  15: '协转通信异常',
  16: '其他',
  17: '外部输入干接点终止',
  18: '核容一键暂停终止',
  无效: '无效',
}
// 获取config配置项
export function GetConfig(name) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('GET', './config.json', true)
    xhr.onreadystatechange = function () {
      if (xhr.readyState === 4) {
        if (xhr.status === 200) {
          try {
            const data = JSON.parse(xhr.responseText)
            resolve(data[name])
          }
          catch (e) {
            reject(new Error('Failed to parse JSON'))
          }
        }
        else {
          reject(new Error('Failed to fetch data'))
        }
      }
    }
    xhr.send()
  })
}
export function isNumber(value) {
  return /^[-+]?(?:\d+(?:\.\d+)?|\.\d+)(e[-+]?\d+)?$/i.test(value)
}
// Tab键控制
let handleKeydownWithParams // 在外部作用域中定义
export function TabKeyKZ(visible: boolean, FirstInput) {
  if (visible) {
    // 只在可见时添加事件监听器
    handleKeydownWithParams = e => handleKeydown(e, FirstInput)
    window.addEventListener('keydown', handleKeydownWithParams)

    // 确保在组件销毁时或对话框关闭时移除事件监听器
    nextTick(() => {
      FirstInput.value.focus()
    })
  }
  else {
    // 移除事件监听器
    if (handleKeydownWithParams) {
      window.removeEventListener('keydown', handleKeydownWithParams)
      handleKeydownWithParams = null // 清空引用
    }
  }
}

// 处理 Tab 键事件的函数
function handleKeydown(e, FirstInput) {
  if (e.key === 'Tab') {
    if (!e.target.getAttribute('tabindex')) {
      e.preventDefault() // 阻止默认的 Tab 行为
      setTimeout(() => {
        FirstInput.value.focus()
      }, 10)
    }
  }
}
// 采集管理 设备层  设备类型
export const CUDeviceType = {
  蓄电池: '116',
  UPS: '117',
  烟感: '119',
  温湿度传感器: '120',
  空调: '136',
  通信电源: '151',
  水浸: '154',
  列头柜: '171',
  其他: '其他',
}
export const CUDeviceType1 = {
  116: '蓄电池',
  117: 'UPS',
  119: '烟感',
  120: '温湿度传感器',
  136: '空调',
  151: '通信电源',
  154: '水浸',
  171: '列头柜',
  其他: '其他',
}
export function HanlldeIP(record) {
  let NewRecordValue = (record.NodesValue).toString()
  if (NewRecordValue.length == 12) { // 12位
    const groups = NewRecordValue.match(/.{1,3}/g)
    let ip = groups.join('.')
    return ip.split('.').map(section => Number.parseInt(section, 10)).join('.')
  }
  else if (NewRecordValue.length == 11) { // 11 位
    let newResult = `0${NewRecordValue}` as any
    const groups = newResult.match(/.{1,3}/g)
    let ip = groups.join('.')// 字符串
    return ip.split('.').map(section => Number.parseInt(section, 10)).join('.')
  }
  else if (NewRecordValue.length == 10) { // 10 位
    let newResult = `00${NewRecordValue}` as any
    const groups = newResult.match(/.{1,3}/g)
    let ip = groups.join('.')// 字符串
    return ip.split('.').map(section => Number.parseInt(section, 10)).join('.')
  }
}
