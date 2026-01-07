<script lang="ts" setup>
import * as echarts from 'echarts'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import batteryAlarm from '../images/capacity/batteryAlarm.svg'
import batteryInvalid from '../images/capacity/batteryInvalid.svg'
import batteryNormal from '../images/capacity/batteryNormal.svg'
import contactorsDiode from '../images/capacity/contactorsDiode.svg'
import contactorsDiodeInvalid from '../images/capacity/contactorsDiodeInvalid.svg'
import contactorsHorizontalClose from '../images/capacity/contactorsHorizontalClose.svg'
import contactorsHorizontalOpen from '../images/capacity/contactorsHorizontalOpen.svg'
import contactorsHorizontalOpenInvalid from '../images/capacity/contactorsHorizontalOpenInvalid.svg'
import contactorsVerticalClose from '../images/capacity/contactorsVerticalClose.svg'
import contactorsVerticalCloseInvalid from '../images/capacity/contactorsVerticalCloseInvalid.svg'
import contactorsVerticalOpen from '../images/capacity/contactorsVerticalOpen.svg'
import dcdc from '../images/capacity/dcdc.svg'
import dcdcInvalid from '../images/capacity/dcdcInvalid.svg'
import load from '../images/capacity/load.svg'
import rec from '../images/capacity/rec.svg'
import recAlarm from '../images/capacity/recAlarm.svg'
import 'echarts-gl'

// eslint-disable-next-line vue/prop-name-casing
const props = defineProps(['width', 'height', 'nodeInfo', 'group', 'Qinfo'])
let groupCount = 0
let workState1 = 1
let workState2 = 2
const echartsRef = ref<HTMLElement | null>(null)
// 接收容器宽高
const width = ref<string | number>('100%')
const height = ref<string | number>('100%')
const style = ref('')
let resizeObserver: ResizeObserver
let chart: echarts.ECharts

onMounted(() => {
  nextTick(() => {
    chart = echarts.init(echartsRef.value)
    style.value = `width:${width.value};height:${height.value}`
    InitEchart()
    window.addEventListener('resize', resizeChart)
    resizeObserver = new ResizeObserver(() => {
      // const { width, height } = entries[0].contentRect
      // const prevWidth = chart.getWidth()
      chart.resize()
    })
    resizeObserver.observe(echartsRef.value as Element)
    if (props.Qinfo.length === 0) {
      workState1 = 100
      workState2 = 100
      groupCount = 2
      setBatteryCapacityState(BatteryState(), groupCount.toString())
    }
  })
})
onBeforeUnmount(() => {
  chart.clear()
  resizeObserver.disconnect()
  window.removeEventListener('resize', resizeChart)
})

watch(
  () => [props.width, props.height],
  ([newWidth, newHeight]) => {
    if (newWidth !== undefined && newHeight !== undefined) {
      width.value = newWidth.includes('%') ? newWidth : `${newWidth}px`
      height.value = newHeight.includes('%') ? newHeight : `${newHeight}px`
      style.value = `width:${width.value};height:${height.value}`
    }
  },
  { immediate: true },
)
function resizeChart() {
  if (chart) {
    chart.resize()
  }
}
const batteryStates = computed(() => {
  let state1 = 100
  let state2 = 100
  let count = 0

  for (const item of props.Qinfo) {
    if (item.NodesName.includes('第1组通信蓄电池远程核容系统工作状态') && item.QuantityValid) {
      state1 = item.QuantityValue
      count++
    }
    if (item.NodesName.includes('第2组通信蓄电池远程核容系统工作状态') && item.QuantityValid) {
      state2 = item.QuantityValue
      count++
    }
  }

  // 默认 count = 2 如果没有数据
  if (props.Qinfo.length === 0) {
    count = 2
  }

  return { state1, state2, count }
})
const oldState = ref({ state1: 100, state2: 100 })
watch(batteryStates, async (newVal) => {
  if (newVal.state1 === oldState.value.state1 && newVal.state2 === oldState.value.state2) {
    return
  }
  oldState.value = { state1: newVal.state1, state2: newVal.state2 }
  InitEchart()
  workState1 = newVal.state1
  workState2 = newVal.state2
  groupCount = newVal.count
  const state = await BatteryState()
  await setBatteryCapacityState(state, groupCount.toString())
})

function BatteryState() {
  // 0:在线浮充 1:预充 2:核容放电 3:停电放电 4:内阻测试 5:KD测试 6:停电保护 7:核容暂停
  if ((workState1 === 0 || workState1 === 4) && (workState2 === 0 || workState2 === 4)) {
    return '1'
  } else if ((workState1 === 0 || workState1 === 4) && workState2 === 1) {
    return '5'
  } else if ((workState1 === 0 || workState1 === 4) && workState2 === 2) {
    return '3'
  } else if ((workState1 === 0 || workState1 === 4) && workState2 === 100) {
    return '7'
  } else if (workState1 === 2 && (workState2 === 0 || workState2 === 4)) {
    return '2'
  } else if (workState1 === 2 && workState2 === 100) {
    return '2'
  } else if (workState1 === 1 && (workState2 === 0 || workState2 === 4)) {
    return '4'
  } else if (workState1 === 1 && workState2 === 100) {
    return '4'
  } else if (workState1 === 3 && workState2 === 3) {
    return '6'
  } else if (workState1 === 3 && workState2 === 100) {
    return '6'
  } else if (workState1 === 100 && (workState2 === 0 || workState2 === 4)) { // 组1无效
    return '9'
  } else if (workState1 === 7 && (workState2 === 0 || workState2 === 4)) {
    return '10'
  } else if ((workState1 === 0 || workState1 === 4) && workState2 === 7) {
    return '11'
  } else if (workState1 === 6 && workState2 === 3) { // 2组停电放电，1组停电保护
    return '12'
  } else if (workState1 === 3 && workState2 === 6) { // 1组停电放电，2组停电保护
    return '13'
  } else if (workState1 === 7 && workState2 === 100) {
    return '14'
  } else if (workState1 === 3 && workState2 === 7) { // 1组停电放电，2组核容暂停
    return '15'
  } else if (workState1 === 7 && workState2 === 3) { // 1组核容暂停，2组停电放电
    return '16'
  } else {
    return '8'
  }
}

function InitEchart() {
  const option = InitOption()
  chart.setOption(option, true, false)
}
function InitOption() {
  const nodes = [
    // DCDC模块 0
    {
      x: 100,
      y: 370,
      nodeName: 'DC/DC',
      img: dcdc,
      symbolSize: [55, 35],
    },
    // 常开接触器2 1
    {
      x: 300,
      y: 350,
      nodeName: '',
      img: contactorsHorizontalOpen,
      symbolSize: [50, 31],
    },
    // 常开接触器1 2
    {
      x: 300,
      y: 389,
      nodeName: '',
      img: contactorsHorizontalOpen,
      symbolSize: [50, 31],
    },
    // 常闭接触器1 3
    {
      x: 500,
      y: 590,
      nodeName: 'K1',
      img: contactorsVerticalClose,
      symbolSize: [31, 50],
    },
    // 常闭接触器2 4
    {
      x: 700,
      y: 590,
      nodeName: 'K2',
      img: contactorsVerticalClose,
      symbolSize: [31, 50],

    },
    // 二极管1 5
    {
      x: 600,
      y: 590,
      nodeName: 'D1',
      img: contactorsDiode,
      symbolSize: 40,
    },
    // 二极管2 6
    {
      x: 800,
      y: 590,
      nodeName: 'D2',
      img: contactorsDiode,
      symbolSize: 40,
    },

    // 蓄电池1 7
    {
      x: 500,
      y: 150,
      nodeName: '第一组',
      img: batteryNormal,
      symbolSize: 55,
    },
    // 蓄电池2 8
    {
      x: 700,
      y: 150,
      nodeName: '第二组',
      img: batteryNormal,
      symbolSize: 55,

    },
    // 整流屏 9
    {
      x: 1000,
      y: 370,
      nodeName: '整流屏',
      img: rec,
      symbolSize: [55, 35],

    },
    // 工作负载 10
    {
      x: 1150,
      y: 370,
      nodeName: '工作负载',
      img: load,
      symbolSize: [55, 35],

    },

  ]
  const charts = {
    nodes: [] as any[],
  }
  for (let j = 0; j < nodes.length; j++) {
    const { x, y, nodeName, img, symbolSize } = nodes[j]
    const node = {
      nodeName,
      value: [x, y],
      symbolSize: symbolSize || 50,
      symbol: `image://${img}`,
      itemStyle: {
        color: 'orange',
      },
    }
    charts.nodes.push(node)
  }

  return {
    animation: false,
    xAxis: {
      min: 0,
      max: 1250,
      show: false,
      type: 'value',
    },
    yAxis: {
      min: 0,
      max: 740,
      show: false,
      type: 'value',
    },
    grid: {
      width: '100%',
      height: '100%',
      left: 'center',
      top: 'center',
    },
    series: [
      {
        type: 'graph',
        coordinateSystem: 'cartesian2d',
        label: {
          show: true,
          position: 'left',
          formatter(item) {
            if (item.data.nodeName.length > 2) {
              return item.data.nodeName.split('').join('\n\n')
            }
            else {
              return item.data.nodeName
            }
          },
          align: 'center',
          verticalAlign: 'middle',
          distance: 15,
          color: '#fff',
          fontSize: 14,
        },
        data: charts.nodes,
        z: 1000,
      },
    ],
  }
}
function setBatteryCapacityState(capacityState = '1', groupCount = '2') {
  // 在线浮充 电池组1浮充 电池组2浮充
  const linesData1 = [
    {
      id: 'bat1FloatingCharge',
      coords: [ // 电池组1浮充
        [1000, 370],
        [1000, 690],
        [500, 690],
        [500, 590],
        [500, 150],
        [500, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'bat2FloatingCharge',
      coords: [ // 电池组2浮充
        [1000, 370],
        [1000, 690],
        [700, 690],
        [700, 590],
        [700, 150],
        [700, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'loadPowerSupply',
      coords: [ // 母线给负载供电
        [1000, 370],
        [1000, 690],
        [1150, 690],
        [1150, 370],
        [1150, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'D1Normal',
      coords: [ // 二极管D1连接线
        [600, 690],
        [600, 590],
        [600, 490],
        [500, 490],
      ],
    },
    {
      id: 'D2Normal',
      coords: [ // 二极管D2连接线
        [800, 690],
        [800, 590],
        [800, 490],
        [700, 490],
      ],
    },
    {
      id: 'dcToMainNormal',
      coords: [ // DCDC母线
        [500, 690],
        [100, 690],
        [100, 370],
        [100, 50],
        [500, 50],
      ],
    },
    {
      id: 'dcToBat1Normal1',
      coords: [ // DCDC到电池1
        [100, 390],
        [277, 390],
      ],
    },
    {
      id: 'dcToBat1Normal2',
      coords: [ // DCDC到电池2
        [320, 390],
        [500, 390],
      ],
    },
    {
      id: 'dcToBat2Normal1',
      coords: [ // DCDC到电池2
        [100, 350],
        [277, 350],
      ],
    },
    {
      id: 'dcToBat2Normal2',
      coords: [ // DCDC到电池2
        [320, 350],
        [700, 350],
      ],
    },
  ]
  // 第一组放电 电池组2浮充
  const linesData2 = [
    {
      id: 'bat2FloatingCharge',
      coords: [ // 电池组2浮充
        [1000, 370],
        [1000, 690],
        [700, 690],
        [700, 590],
        [700, 150],
        [700, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'loadPowerSupply',
      coords: [ // 母线给负载供电
        [1000, 370],
        [1000, 690],
        [1150, 690],
        [1150, 370],
        [1150, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'bat1Capacity',
      coords: [ // 电池组1放电回路
        [500, 150],
        [500, 390],
        [100, 390],
        [100, 690],
        [1150, 690],
        [1150, 50],
        [500, 50],
        [500, 150],
      ],
    },
    {
      id: 'D1Normal',
      coords: [ // 二极管D1连接线
        [600, 690],
        [600, 590],
        [600, 490],
        [500, 490],
      ],
    },
    {
      id: 'D2Normal',
      coords: [ // 二极管D2连接线
        [800, 690],
        [800, 590],
        [800, 490],
        [700, 490],
      ],
    },
    {
      id: 'dcToMainNormal',
      coords: [ // DCDC母线
        [100, 370],
        [100, 50],
        [500, 50],
      ],
    },

    {
      id: 'dcToBat2Normal1',
      coords: [ // DCDC到电池2
        [100, 350],
        [277, 350],
      ],
    },
    {
      id: 'dcToBat2Normal2',
      coords: [ // DCDC到电池2
        [320, 350],
        [700, 350],
      ],
    },

    {
      id: 'K1Line1',
      coords: [
        [500, 390],
        [500, 567],
      ],
    },
    {
      id: 'K1Line2',
      coords: [
        [500, 613],
        [500, 690],
      ],
    },
  ]
  // 第二组放电 电池组1浮充
  const linesData3 = [
    {
      id: 'bat1FloatingCharge',
      coords: [ // 电池组1浮充
        [1000, 370],
        [1000, 690],
        [500, 690],
        [500, 590],
        [500, 150],
        [500, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'loadPowerSupply',
      coords: [ // 母线给负载供电
        [1000, 370],
        [1000, 690],
        [1150, 690],
        [1150, 370],
        [1150, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'bat2Capacity',
      coords: [ // 电池组1放电回路
        [700, 150],
        [700, 350],
        [100, 350],
        [100, 690],
        [1150, 690],
        [1150, 50],
        [700, 50],
        [700, 150],
      ],
    },
    {
      id: 'D1Normal',
      coords: [ // 二极管D1连接线
        [600, 690],
        [600, 590],
        [600, 490],
        [500, 490],
      ],
    },
    {
      id: 'D2Normal',
      coords: [ // 二极管D2连接线
        [800, 690],
        [800, 590],
        [800, 490],
        [700, 490],
      ],
    },
    {
      id: 'dcToMainNormal',
      coords: [ // DCDC母线
        [100, 370],
        [100, 50],
        [500, 50],
      ],
    },

    {
      id: 'dcToBat1Normal1',
      coords: [ // DCDC到电池1
        [100, 390],
        [277, 390],
      ],
    },
    {
      id: 'dcToBat1Normal2',
      coords: [ // DCDC到电池2
        [320, 390],
        [500, 390],
      ],
    },

    {
      id: 'K2Line1',
      coords: [
        [700, 350],
        [700, 567],
      ],
    },
    {
      id: 'K2Line2',
      coords: [
        [700, 613],
        [700, 690],
      ],
    },
  ]
  // 第一组预充 电池组2浮充
  const linesData4 = [
    {
      id: 'bat2FloatingCharge',
      coords: [ // 电池组2浮充
        [1000, 370],
        [1000, 690],
        [700, 690],
        [700, 590],
        [700, 150],
        [700, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'loadPowerSupply',
      coords: [ // 母线给负载供电
        [1000, 370],
        [1000, 690],
        [1150, 690],
        [1150, 370],
        [1150, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'bat1Charge',
      coords: [ // 电池组1放电回路
        [1000, 370],
        [1000, 690],
        [100, 690],
        [100, 390],
        [500, 390],
        [500, 150],
        [500, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'D1Normal',
      coords: [ // 二极管D1连接线
        [600, 690],
        [600, 590],
        [600, 490],
        [500, 490],
      ],
    },
    {
      id: 'D2Normal',
      coords: [ // 二极管D2连接线
        [800, 690],
        [800, 590],
        [800, 490],
        [700, 490],
      ],
    },
    {
      id: 'dcToMainNormal',
      coords: [ // DCDC母线
        [100, 370],
        [100, 50],
        [500, 50],
      ],
    },

    {
      id: 'dcToBat2Normal1',
      coords: [ // DCDC到电池2
        [100, 350],
        [277, 350],
      ],
    },
    {
      id: 'dcToBat2Normal2',
      coords: [ // DCDC到电池2
        [320, 350],
        [700, 350],
      ],
    },

    {
      id: 'K1Line1',
      coords: [
        [500, 390],
        [500, 567],
      ],
    },
    {
      id: 'K1Line2',
      coords: [
        [500, 613],
        [500, 690],
      ],
    },
  ]
  // 第二组预充 电池组1浮充
  const linesData5 = [
    {
      id: 'bat1FloatingCharge',
      coords: [ // 电池组1浮充
        [1000, 370],
        [1000, 690],
        [500, 690],
        [500, 590],
        [500, 150],
        [500, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'loadPowerSupply',
      coords: [ // 母线给负载供电
        [1000, 370],
        [1000, 690],
        [1150, 690],
        [1150, 370],
        [1150, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'bat2Charge',
      coords: [ // 电池组1放电回路
        [1000, 370],
        [1000, 690],
        [100, 690],
        [100, 350],
        [700, 350],
        [700, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'D1Normal',
      coords: [ // 二极管D1连接线
        [600, 690],
        [600, 590],
        [600, 490],
        [500, 490],
      ],
    },
    {
      id: 'D2Normal',
      coords: [ // 二极管D2连接线
        [800, 690],
        [800, 590],
        [800, 490],
        [700, 490],
      ],
    },
    {
      id: 'dcToMainNormal',
      coords: [ // DCDC母线
        [100, 370],
        [100, 50],
        [500, 50],
      ],
    },

    {
      id: 'dcToBat1Normal1',
      coords: [ // DCDC到电池1
        [100, 390],
        [277, 390],
      ],
    },
    {
      id: 'dcToBat1Normal2',
      coords: [ // DCDC到电池2
        [320, 390],
        [500, 390],
      ],
    },

    {
      id: 'K2Line1',
      coords: [
        [700, 350],
        [700, 567],
      ],
    },
    {
      id: 'K2Line2',
      coords: [
        [700, 613],
        [700, 690],
      ],
    },
  ]
  // 停电放电
  const linesData6 = [
    {
      id: 'bat1Discharge',
      coords: [ // 电池组1浮充
        [500, 150],
        [500, 690],
        [1150, 690],
        [1150, 50],
        [500, 50],
        [500, 150],
      ],
    },
    {
      id: 'bat2Discharge',
      coords: [ // 电池组2浮充
        [700, 150],
        [700, 690],
        [1150, 690],
        [1150, 50],
        [700, 50],
        [700, 150],
      ],
    },
    {
      id: 'loadPowerSupply',
      coords: [ // 母线给负载供电
        [1000, 370],
        [1000, 690],
        [1150, 690],
        [1150, 370],
        [1150, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'D1Normal',
      coords: [ // 二极管D1连接线
        [600, 690],
        [600, 590],
        [600, 490],
        [500, 490],
      ],
    },
    {
      id: 'D2Normal',
      coords: [ // 二极管D2连接线
        [800, 690],
        [800, 590],
        [800, 490],
        [700, 490],
      ],
    },
    {
      id: 'dcToMainNormal',
      coords: [ // DCDC母线
        [500, 690],
        [100, 690],
        [100, 370],
        [100, 50],
        [500, 50],
      ],
    },
    {
      id: 'dcToBat1Normal1',
      coords: [ // DCDC到电池1
        [100, 390],
        [277, 390],
      ],
    },
    {
      id: 'dcToBat1Normal2',
      coords: [ // DCDC到电池2
        [320, 390],
        [500, 390],
      ],
    },
    {
      id: 'dcToBat2Normal1',
      coords: [ // DCDC到电池2
        [100, 350],
        [277, 350],
      ],
    },
    {
      id: 'dcToBat2Normal2',
      coords: [ // DCDC到电池2
        [320, 350],
        [700, 350],
      ],
    },
  ]
  const linesData7 = [
    {
      id: 'bat1FloatingCharge',
      coords: [ // 电池组1浮充
        [1000, 370],
        [1000, 690],
        [500, 690],
        [500, 590],
        [500, 150],
        [500, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'bat2FloatingCharge',
      coords: [ // 电池组2浮充
        [1000, 370],
        [1000, 690],
        [700, 690],
        [700, 590],
        [700, 150],
        [700, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'loadPowerSupply',
      coords: [ // 母线给负载供电
        [1000, 370],
        [1000, 690],
        [1150, 690],
        [1150, 370],
        [1150, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'D1Normal',
      coords: [ // 二极管D1连接线
        [600, 690],
        [600, 590],
        [600, 490],
        [500, 490],
      ],
    },
    {
      id: 'D2Normal',
      coords: [ // 二极管D2连接线
        [800, 690],
        [800, 590],
        [800, 490],
        [700, 490],
      ],
    },
    {
      id: 'dcToMainNormal',
      coords: [ // DCDC母线
        [500, 690],
        [100, 690],
        [100, 370],
        [100, 50],
        [500, 50],
      ],
    },
    {
      id: 'dcToBat1Normal1',
      coords: [ // DCDC到电池1
        [100, 390],
        [277, 390],
      ],
    },
    {
      id: 'dcToBat1Normal2',
      coords: [ // DCDC到电池2
        [320, 390],
        [500, 390],
      ],
    },
    {
      id: 'dcToBat2Normal1',
      coords: [ // DCDC到电池2
        [100, 350],
        [277, 350],
      ],
    },
    {
      id: 'dcToBat2Normal2',
      coords: [ // DCDC到电池2
        [320, 350],
        [700, 350],
      ],
    },
  ]

  const linesData8 = [
    {
      id: 'bat1FloatingCharge',
      coords: [ // 电池组1浮充
        [1000, 370],
        [1000, 690],
        [500, 690],
        [500, 590],
        [500, 150],
        [500, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'bat2FloatingCharge',
      coords: [ // 电池组2浮充
        [1000, 370],
        [1000, 690],
        [700, 690],
        [700, 590],
        [700, 150],
        [700, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'loadPowerSupply',
      coords: [ // 母线给负载供电
        [1000, 370],
        [1000, 690],
        [1150, 690],
        [1150, 370],
        [1150, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'D1Normal',
      coords: [ // 二极管D1连接线
        [600, 690],
        [600, 590],
        [600, 490],
        [500, 490],
      ],
    },
    {
      id: 'D2Normal',
      coords: [ // 二极管D2连接线
        [800, 690],
        [800, 590],
        [800, 490],
        [700, 490],
      ],
    },
    {
      id: 'dcToMainNormal',
      coords: [ // DCDC母线
        [500, 690],
        [100, 690],
        [100, 370],
        [100, 50],
        [500, 50],
      ],
    },
    {
      id: 'dcToBat1Normal1',
      coords: [ // DCDC到电池1
        [100, 390],
        [277, 390],
      ],
    },
    {
      id: 'dcToBat1Normal2',
      coords: [ // DCDC到电池2
        [320, 390],
        [500, 390],
      ],
    },
    {
      id: 'dcToBat2Normal1',
      coords: [ // DCDC到电池2
        [100, 350],
        [277, 350],
      ],
    },
    {
      id: 'dcToBat2Normal2',
      coords: [ // DCDC到电池2
        [320, 350],
        [700, 350],
      ],
    },
  ]

  const linesData9 = [
    {
      id: 'bat2FloatingCharge',
      coords: [ // 电池组2浮充
        [1000, 370],
        [1000, 690],
        [700, 690],
        [700, 590],
        [700, 150],
        [700, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'loadPowerSupply',
      coords: [ // 母线给负载供电
        [1000, 370],
        [1000, 690],
        [1150, 690],
        [1150, 370],
        [1150, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'bat1Capacity',
      coords: [ // 电池组1放电回路
        [500, 150],
        [500, 390],
        [100, 390],
        [100, 690],
        [1150, 690],
        [1150, 50],
        [500, 50],
        [500, 150],
      ],
    },
    {
      id: 'D1Normal',
      coords: [ // 二极管D1连接线
        [600, 690],
        [600, 590],
        [600, 490],
        [500, 490],
      ],
    },
    {
      id: 'D2Normal',
      coords: [ // 二极管D2连接线
        [800, 690],
        [800, 590],
        [800, 490],
        [700, 490],
      ],
    },
    {
      id: 'dcToMainNormal',
      coords: [ // DCDC母线
        [100, 370],
        [100, 50],
        [500, 50],
      ],
    },
    {
      id: 'dcToBat2Normal1',
      coords: [ // DCDC到电池2
        [100, 350],
        [277, 350],
      ],
    },
    {
      id: 'dcToBat2Normal2',
      coords: [ // DCDC到电池2
        [320, 350],
        [700, 350],
      ],
    },

    {
      id: 'K1Line1',
      coords: [
        [500, 390],
        [500, 567],
      ],
    },
    {
      id: 'K1Line2',
      coords: [
        [500, 613],
        [500, 690],
      ],
    },
  ]
  // 第二组放电 电池组1浮充
  const linesData10 = [
    {
      id: 'bat1FloatingCharge',
      coords: [ // 电池组1浮充
        [1000, 370],
        [1000, 690],
        [500, 690],
        [500, 590],
        [500, 150],
        [500, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'loadPowerSupply',
      coords: [ // 母线给负载供电
        [1000, 370],
        [1000, 690],
        [1150, 690],
        [1150, 370],
        [1150, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'bat1Capacity',
      coords: [ // 电池组1放电回路
        [700, 150],
        [700, 350],
        [100, 350],
        [100, 690],
        [1150, 690],
        [1150, 50],
        [700, 50],
        [700, 150],
      ],
    },
    {
      id: 'D1Normal',
      coords: [ // 二极管D1连接线
        [600, 690],
        [600, 590],
        [600, 490],
        [500, 490],
      ],
    },
    {
      id: 'D2Normal',
      coords: [ // 二极管D2连接线
        [800, 690],
        [800, 590],
        [800, 490],
        [700, 490],
      ],
    },
    {
      id: 'dcToMainNormal',
      coords: [ // DCDC母线
        [100, 370],
        [100, 50],
        [500, 50],
      ],
    },

    {
      id: 'dcToBat1Normal1',
      coords: [ // DCDC到电池1
        [100, 390],
        [277, 390],
      ],
    },
    {
      id: 'dcToBat1Normal2',
      coords: [ // DCDC到电池2
        [320, 390],
        [500, 390],
      ],
    },

    {
      id: 'K2Line1',
      coords: [
        [700, 350],
        [700, 567],
      ],
    },
    {
      id: 'K2Line2',
      coords: [
        [700, 613],
        [700, 690],
      ],
    },
  ]

  const linesData11 = [
    {
      id: 'bat1Discharge',
      coords: [ // 电池组1浮充
        [500, 560],
        [500, 50],
        [1150, 50],
        [1150, 690],
        [500, 690],
        [500, 620],
      ],
    },
    {
      id: 'bat2Discharge',
      coords: [ // 电池组2浮充
        [700, 150],
        [700, 690],
        [1150, 690],
        [1150, 50],
        [700, 50],
        [700, 150],
      ],
    },
    {
      id: 'loadPowerSupply',
      coords: [ // 母线给负载供电
        [1000, 370],
        [1000, 690],
        [1150, 690],
        [1150, 370],
        [1150, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'D1Normal',
      coords: [ // 二极管D1连接线
        [600, 690],
        [600, 590],
        [600, 490],
        [500, 490],
      ],
    },
    {
      id: 'D2Normal',
      coords: [ // 二极管D2连接线
        [800, 690],
        [800, 590],
        [800, 490],
        [700, 490],
      ],
    },
    {
      id: 'dcToMainNormal',
      coords: [ // DCDC母线
        [500, 690],
        [100, 690],
        [100, 370],
        [100, 50],
        [500, 50],
      ],
    },
    {
      id: 'dcToBat1Normal1',
      coords: [ // DCDC到电池1
        [100, 390],
        [277, 390],
      ],
    },
    {
      id: 'dcToBat1Normal2',
      coords: [ // DCDC到电池2
        [320, 390],
        [500, 390],
      ],
    },
    {
      id: 'dcToBat2Normal1',
      coords: [ // DCDC到电池2
        [100, 350],
        [277, 350],
      ],
    },
    {
      id: 'dcToBat2Normal2',
      coords: [ // DCDC到电池2
        [320, 350],
        [700, 350],
      ],
    },
  ]

  const linesData12 = [
    {
      id: 'bat1Discharge',
      coords: [ // 电池组1浮充
        [500, 150],
        [500, 690],
        [1150, 690],
        [1150, 50],
        [500, 50],
        [500, 150],
      ],
    },
    {
      id: 'bat2Discharge',
      coords: [ // 电池组2浮充
        [700, 560],
        [700, 50],
        [1150, 50],
        [1150, 690],
        [700, 690],
        [700, 620],
      ],
    },
    {
      id: 'loadPowerSupply',
      coords: [ // 母线给负载供电
        [1000, 370],
        [1000, 690],
        [1150, 690],
        [1150, 370],
        [1150, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'D1Normal',
      coords: [ // 二极管D1连接线
        [600, 690],
        [600, 590],
        [600, 490],
        [500, 490],
      ],
    },
    {
      id: 'D2Normal',
      coords: [ // 二极管D2连接线
        [800, 690],
        [800, 590],
        [800, 490],
        [700, 490],
      ],
    },
    {
      id: 'dcToMainNormal',
      coords: [ // DCDC母线
        [500, 690],
        [100, 690],
        [100, 370],
        [100, 50],
        [500, 50],
      ],
    },
    {
      id: 'dcToBat1Normal1',
      coords: [ // DCDC到电池1
        [100, 390],
        [277, 390],
      ],
    },
    {
      id: 'dcToBat1Normal2',
      coords: [ // DCDC到电池2
        [320, 390],
        [500, 390],
      ],
    },
    {
      id: 'dcToBat2Normal1',
      coords: [ // DCDC到电池2
        [100, 350],
        [277, 350],
      ],
    },
    {
      id: 'dcToBat2Normal2',
      coords: [ // DCDC到电池2
        [320, 350],
        [700, 350],
      ],
    },
  ]

  // 第二组放电 电池组1浮充
  const linesData13 = [
    {
      id: 'bat2FloatingCharge',
      coords: [ // 电池组1浮充
        [500, 620],
        [500, 690],
        [1000, 690],
        [1000, 50],
        [500, 50],
        [500, 560],
      ],
    },
    {
      id: 'loadPowerSupply',
      coords: [ // 母线给负载供电
        [1000, 370],
        [1000, 690],
        [1150, 690],
        [1150, 370],
        [1150, 50],
        [1000, 50],
        [1000, 370],
      ],
    },
    {
      id: 'bat2Capacity',
      coords: [ // 电池组1放电回路
        [270, 350],
        [100, 350],
        [100, 690],
        [700, 690],
        [700, 50],
        [500, 50],
        [500, 350],
        [330, 350],
      ],
    },
    {
      id: 'D1Normal',
      coords: [ // 二极管D1连接线
        [600, 690],
        [600, 590],
        [600, 490],
        [500, 490],
      ],
    },
    {
      id: 'D2Normal',
      coords: [ // 二极管D2连接线
        [800, 690],
        [800, 590],
        [800, 490],
        [700, 490],
      ],
    },
    {
      id: 'dcToMainNormal',
      coords: [ // DCDC母线
        [100, 370],
        [100, 50],
        [500, 50],
      ],
    },

    {
      id: 'dcToBat1Normal1',
      coords: [ // DCDC到电池1
        [100, 390],
        [277, 390],
      ],
    },
    {
      id: 'dcToBat1Normal2',
      coords: [ // DCDC到电池2
        [320, 390],
        [500, 390],
      ],
    },

    {
      id: 'K2Line1',
      coords: [
        [700, 350],
        [700, 567],
      ],
    },
    {
      id: 'K2Line2',
      coords: [
        [700, 613],
        [700, 690],
      ],
    },
  ]

  const option = chart.getOption() as any

  // 判断是一组还是两组，如果是一组置第二组电池图标状态为灰色无效
  switch (capacityState) {
    // option.series[0] 是那些图标   其余的series 是画的线
    case '1': // 在线浮充
      option.series = [option.series[0]]
      for (let i = 0; i < linesData1.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 10,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
            z: 30,
          },
          data: [linesData1[i]],
        }

        if (linesData1[i].id === 'D1Normal'
          || linesData1[i].id === 'D2Normal'
          || linesData1[i].id === 'dcToMainNormal'
          || linesData1[i].id === 'dcToBat1Normal1'
          || linesData1[i].id === 'dcToBat2Normal1'
          || linesData1[i].id === 'dcToBat1Normal2'
          || linesData1[i].id === 'dcToBat2Normal2'

        ) {
          lines.effect.show = false
        }

        if (groupCount !== '2') {
          if (linesData1[i].id === 'bat2FloatingCharge') {
            lines.effect.show = false
          }
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[3].symbol = `image://${contactorsVerticalClose}`
      option.series[0].data[7].symbol = `image://${batteryNormal}`
      option.series[0].data[9].symbol = `image://${rec}`
      if (groupCount === '2') {
        option.series[0].data[1].symbol = `image://${contactorsHorizontalOpen}`
        option.series[0].data[4].symbol = `image://${contactorsVerticalClose}`
        option.series[0].data[6].symbol = `image://${contactorsDiode}`
        option.series[0].data[8].symbol = `image://${batteryNormal}`
      }
      else {
        option.series[0].data[1].symbol = `image://${contactorsHorizontalOpenInvalid}`
        option.series[0].data[4].symbol = `image://${contactorsVerticalCloseInvalid}`
        option.series[0].data[6].symbol = `image://${contactorsDiodeInvalid}`
        option.series[0].data[8].symbol = `image://${batteryInvalid}`
      }
      break
    case '2': // 第一组放电
      option.series = [option.series[0]]
      for (let i = 0; i < linesData2.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
            z: 100,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 10,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢

          },
          z: 300,
          data: [linesData2[i]],
        }
        if (linesData2[i].id === 'bat1Capacity') {
          lines.effect.color = 'red'
          lines.lineStyle.color = 'rgba(255,0,0,1)'
          lines.lineStyle.width = 3
          lines.z = 999
        }
        if (linesData2[i].id === 'D1Normal'
          || linesData2[i].id === 'D2Normal'
          || linesData2[i].id === 'dcToMainNormal'
          || linesData2[i].id === 'bat2FloatingCharge'
          || linesData2[i].id === 'dcToBat2Normal1'
          || linesData2[i].id === 'dcToBat2Normal2'
          || linesData2[i].id === 'K1Line1'
          || linesData2[i].id === 'K1Line2'
        ) {
          lines.effect.show = false
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[2].symbol = `image://${contactorsHorizontalClose}`
      option.series[0].data[3].symbol = `image://${contactorsVerticalOpen}`
      option.series[0].data[7].symbol = `image://${batteryAlarm}`
      option.series[0].data[9].symbol = `image://${rec}`
      if (groupCount === '2') {
        option.series[0].data[1].symbol = `image://${contactorsHorizontalOpen}`
        option.series[0].data[4].symbol = `image://${contactorsVerticalClose}`
        option.series[0].data[6].symbol = `image://${contactorsDiode}`
        option.series[0].data[8].symbol = `image://${batteryNormal}`
      }
      else {
        option.series[0].data[1].symbol = `image://${contactorsHorizontalOpenInvalid}`
        option.series[0].data[4].symbol = `image://${contactorsVerticalCloseInvalid}`
        option.series[0].data[6].symbol = `image://${contactorsDiodeInvalid}`
        option.series[0].data[8].symbol = `image://${contactorsDiodeInvalid}`
      }
      break
    case '3': // 第二组放电
      option.series = [option.series[0]]
      for (let i = 0; i < linesData3.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 10,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
          },
          data: [linesData3[i]],
          z: 0,
        }
        if (linesData3[i].id === 'bat2Capacity') {
          lines.effect.color = 'red'
          lines.lineStyle.color = 'rgba(255,0,0,1)'
          lines.lineStyle.width = 3
          lines.z = 999
        }
        if (linesData3[i].id === 'D1Normal'
          || linesData3[i].id === 'D2Normal'
          || linesData3[i].id === 'dcToMainNormal'
          || linesData3[i].id === 'bat1FloatingCharge'
          || linesData3[i].id === 'dcToBat1Normal1'
          || linesData3[i].id === 'dcToBat1Normal2'
          || linesData3[i].id === 'K2Line1'
          || linesData3[i].id === 'K2Line2'
        ) {
          lines.effect.show = false
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[1].symbol = `image://${contactorsHorizontalClose}`
      option.series[0].data[2].symbol = `image://${contactorsHorizontalOpen}`
      option.series[0].data[3].symbol = `image://${contactorsVerticalClose}`
      option.series[0].data[4].symbol = `image://${contactorsVerticalOpen}`
      option.series[0].data[6].symbol = `image://${contactorsDiode}`
      option.series[0].data[7].symbol = `image://${batteryNormal}`
      option.series[0].data[8].symbol = `image://${batteryAlarm}`
      option.series[0].data[9].symbol = `image://${rec}`
      break
    case '4': // 第一组预充
      option.series = [option.series[0]]
      for (let i = 0; i < linesData4.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
            z: 100,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 10,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
            z: 30,
          },
          data: [linesData4[i]],
          z: 0,
        }
        if (linesData4[i].id === 'bat1Charge') {
          lines.effect.color = 'lightgreen'
          lines.lineStyle.color = 'lightgreen'
          lines.lineStyle.width = 3
          lines.z = 999
        }
        if (linesData4[i].id === 'D1Normal'
          || linesData4[i].id === 'D2Normal'
          || linesData4[i].id === 'dcToMainNormal'
          || linesData4[i].id === 'bat2FloatingCharge'
          || linesData4[i].id === 'dcToBat2Normal1'
          || linesData4[i].id === 'dcToBat2Normal2'
          || linesData4[i].id === 'K1Line1'
          || linesData4[i].id === 'K1Line2'
        ) {
          lines.effect.show = false
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[2].symbol = `image://${contactorsHorizontalClose}`
      option.series[0].data[3].symbol = `image://${contactorsVerticalOpen}`
      option.series[0].data[4].symbol = `image://${contactorsVerticalClose}`
      option.series[0].data[9].symbol = `image://${rec}`
      if (groupCount === '2') {
        option.series[0].data[1].symbol = `image://${contactorsHorizontalOpen}`
        option.series[0].data[4].symbol = `image://${contactorsVerticalClose}`
        option.series[0].data[6].symbol = `image://${contactorsDiode}`
        option.series[0].data[8].symbol = `image://${batteryNormal}`
      }
      else {
        option.series[0].data[1].symbol = `image://${contactorsHorizontalOpenInvalid}`
        option.series[0].data[4].symbol = `image://${contactorsVerticalCloseInvalid}`
        option.series[0].data[6].symbol = `image://${contactorsDiodeInvalid}`
        option.series[0].data[8].symbol = `image://${batteryInvalid}`
      }
      break
    case '5': // 第二组预充
      option.series = [option.series[0]]
      for (let i = 0; i < linesData5.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 10,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
          },
          data: [linesData5[i]],
          z: 0,
        }
        if (linesData5[i].id === 'bat2Charge') {
          lines.effect.color = 'lightgreen'
          lines.lineStyle.color = 'lightgreen'
          lines.lineStyle.width = 3
          lines.z = 999
        }
        if (linesData5[i].id === 'D1Normal'
          || linesData5[i].id === 'D2Normal'
          || linesData5[i].id === 'dcToMainNormal'
          || linesData5[i].id === 'bat1FloatingCharge'
          || linesData5[i].id === 'dcToBat1Normal1'
          || linesData5[i].id === 'dcToBat1Normal2'
          || linesData5[i].id === 'K2Line1'
          || linesData5[i].id === 'K2Line2'
        ) {
          lines.effect.show = false
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[1].symbol = `image://${contactorsHorizontalClose}`
      option.series[0].data[2].symbol = `image://${contactorsHorizontalOpen}`
      option.series[0].data[3].symbol = `image://${contactorsVerticalClose}`
      option.series[0].data[4].symbol = `image://${contactorsVerticalOpen}`
      option.series[0].data[6].symbol = `image://${contactorsDiode}`
      option.series[0].data[7].symbol = `image://${batteryNormal}`
      option.series[0].data[8].symbol = `image://${batteryNormal}`
      option.series[0].data[9].symbol = `image://${rec}`
      break
    case '6': // 停电放电
      option.series = [option.series[0]]
      for (let i = 0; i < linesData6.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 12,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
            z: 100,
          },
          data: [linesData6[i]],
        }

        if (linesData6[i].id === 'D1Normal'
          || linesData6[i].id === 'D2Normal'
          || linesData6[i].id === 'dcToMainNormal'
          || linesData6[i].id === 'dcToBat1Normal1'
          || linesData6[i].id === 'dcToBat2Normal1'
          || linesData6[i].id === 'dcToBat1Normal2'
          || linesData6[i].id === 'dcToBat2Normal2'
          || linesData6[i].id === 'loadPowerSupply'

        ) {
          lines.effect.show = false
        }

        if (linesData6[i].id === 'bat1Discharge' || linesData6[i].id === 'bat2Discharge') {
          lines.effect.color = 'red'
        }
        if (groupCount !== '2') {
          if (linesData6[i].id === 'bat2Discharge') {
            lines.effect.show = false
          }
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[2].symbol = `image://${contactorsHorizontalOpen}`
      option.series[0].data[3].symbol = `image://${contactorsVerticalClose}`
      option.series[0].data[7].symbol = `image://${batteryAlarm}`
      option.series[0].data[9].symbol = `image://${recAlarm}`
      if (groupCount === '2') {
        option.series[0].data[1].symbol = `image://${contactorsHorizontalOpen}`
        option.series[0].data[4].symbol = `image://${contactorsVerticalClose}`
        option.series[0].data[6].symbol = `image://${contactorsDiode}`
        option.series[0].data[8].symbol = `image://${batteryAlarm}`
      }
      else {
        option.series[0].data[1].symbol = `image://${contactorsHorizontalOpenInvalid}`
        option.series[0].data[4].symbol = `image://${contactorsVerticalCloseInvalid}`
        option.series[0].data[6].symbol = `image://${contactorsDiodeInvalid}`
        option.series[0].data[8].symbol = `image://${batteryInvalid}`
      }
      break
    case '7':// 组一浮充组2无效
      option.series = [option.series[0]]
      for (let i = 0; i < linesData7.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 10,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
            z: 30,
          },
          data: [linesData7[i]],
        }

        if (linesData7[i].id === 'D1Normal'
          || linesData7[i].id === 'bat2FloatingCharge'
          || linesData7[i].id === 'D2Normal'
          || linesData7[i].id === 'dcToMainNormal'
          || linesData7[i].id === 'dcToBat1Normal1'
          || linesData7[i].id === 'dcToBat2Normal1'
          || linesData7[i].id === 'dcToBat1Normal2'
          || linesData7[i].id === 'dcToBat2Normal2'

        ) {
          lines.effect.show = false
        }

        if (groupCount !== '2') {
          if (linesData7[i].id === 'bat2FloatingCharge') {
            lines.effect.show = false
          }
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[8].symbol = `image://${batteryInvalid}`
      // }
      break
    case '8': // 无效
      option.series = [option.series[0]]
      for (let i = 0; i < linesData1.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 10,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
            z: 30,
          },
          data: [linesData1[i]],
        }
        if (linesData1[i].id === 'D1Normal'
          || linesData1[i].id === 'bat1FloatingCharge'
          || linesData1[i].id === 'bat2FloatingCharge'
          || linesData1[i].id === 'D2Normal'
          || linesData1[i].id === 'dcToMainNormal'
          || linesData1[i].id === 'dcToBat1Normal1'
          || linesData1[i].id === 'dcToBat2Normal1'
          || linesData1[i].id === 'dcToBat1Normal2'
          || linesData1[i].id === 'dcToBat2Normal2'

        ) {
          lines.effect.show = false
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[7].symbol = option.series[0].data[8].symbol = `image://${batteryInvalid}`
      break
    case '9':// 组2浮充组1无效
      option.series = [option.series[0]]
      for (let i = 0; i < linesData8.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 10,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
            z: 30,
          },
          data: [linesData8[i]],
        }

        if (linesData8[i].id === 'D1Normal'
          || linesData8[i].id === 'bat1FloatingCharge'
          || linesData8[i].id === 'D2Normal'
          || linesData8[i].id === 'dcToMainNormal'
          || linesData8[i].id === 'dcToBat1Normal1'
          || linesData8[i].id === 'dcToBat2Normal1'
          || linesData8[i].id === 'dcToBat1Normal2'
          || linesData8[i].id === 'dcToBat2Normal2'

        ) {
          lines.effect.show = false
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[7].symbol = `image://${batteryInvalid}`
      option.series[0].data[9].symbol = `image://${rec}`
      option.series[0].data[1].symbol = `image://${contactorsHorizontalOpen}`
      option.series[0].data[4].symbol = `image://${contactorsVerticalClose}`
      option.series[0].data[6].symbol = `image://${contactorsDiode}`
      option.series[0].data[8].symbol = `image://${batteryNormal}`
      break
    case '10': // 第一组核容暂停
      option.series = [option.series[0]]
      for (let i = 0; i < linesData9.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
            z: 10,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 10,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢

          },
          z: 300,
          data: [linesData9[i]],
        }
        if (linesData9[i].id === 'D1Normal'
          || linesData9[i].id === 'D2Normal'
          || linesData9[i].id === 'dcToMainNormal'
          || linesData9[i].id === 'dcToBat2Normal1'
          || linesData9[i].id === 'dcToBat2Normal2'
          || linesData9[i].id === 'K1Line1'
          || linesData9[i].id === 'K1Line2'
          || linesData9[i].id === 'bat1Capacity'
        ) {
          lines.effect.show = false
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[0].symbol = `image://${dcdcInvalid}`
      option.series[0].data[2].symbol = `image://${contactorsHorizontalClose}`
      option.series[0].data[3].symbol = `image://${contactorsVerticalOpen}`
      break
    case '11': // 第二组放电
      option.series = [option.series[0]]
      for (let i = 0; i < linesData10.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 10,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
            z: 30,
          },
          data: [linesData10[i]],
        }
        if (linesData10[i].id === 'D1Normal'
          || linesData10[i].id === 'D2Normal'
          || linesData10[i].id === 'dcToMainNormal'
          || linesData10[i].id === 'dcToBat1Normal1'
          || linesData10[i].id === 'dcToBat1Normal2'
          || linesData10[i].id === 'K2Line1'
          || linesData10[i].id === 'K2Line2'
          || linesData9[i].id === 'bat1Capacity'
        ) {
          lines.effect.show = false
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[0].symbol = `image://${dcdcInvalid}`
      option.series[0].data[1].symbol = `image://${contactorsHorizontalClose}`
      option.series[0].data[4].symbol = `image://${contactorsVerticalOpen}`
      break
    case '12': // 2组停电放电，1组停电保护
      option.series = [option.series[0]]
      for (let i = 0; i < linesData11.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 12,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
            z: 100,
          },
          data: [linesData11[i]],
          z: 0,
        }

        if (linesData11[i].id === 'D1Normal'
          || linesData11[i].id === 'D2Normal'
          || linesData11[i].id === 'dcToMainNormal'
          || linesData11[i].id === 'dcToBat1Normal1'
          || linesData11[i].id === 'dcToBat2Normal1'
          || linesData11[i].id === 'dcToBat1Normal2'
          || linesData11[i].id === 'dcToBat2Normal2'
          || linesData11[i].id === 'loadPowerSupply'
          || linesData11[i].id === 'bat1Discharge'
        ) {
          lines.effect.show = false
        }

        if (linesData11[i].id === 'bat2Discharge') {
          lines.effect.color = 'red'
          lines.z = 999
        }
        if (groupCount !== '2') {
          if (linesData11[i].id === 'bat2Discharge') {
            lines.effect.show = false
          }
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[3].symbol = `image://${contactorsVerticalOpen}`
      option.series[0].data[8].symbol = `image://${batteryAlarm}`
      option.series[0].data[9].symbol = `image://${recAlarm}`
      break
    case '13': // 1组停电放电，2组停电保护
      option.series = [option.series[0]]
      for (let i = 0; i < linesData12.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 12,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
            z: 100,
          },
          data: [linesData12[i]],
          z: 0,
        }

        if (linesData12[i].id === 'D1Normal'
          || linesData12[i].id === 'D2Normal'
          || linesData12[i].id === 'dcToMainNormal'
          || linesData12[i].id === 'dcToBat1Normal1'
          || linesData12[i].id === 'dcToBat2Normal1'
          || linesData12[i].id === 'dcToBat1Normal2'
          || linesData12[i].id === 'dcToBat2Normal2'
          || linesData12[i].id === 'loadPowerSupply'
          || linesData12[i].id === 'bat2Discharge'
        ) {
          lines.effect.show = false
        }

        if (linesData12[i].id === 'bat1Discharge') {
          lines.effect.color = 'red'
          lines.z = 999
        }
        if (groupCount !== '2') {
          if (linesData12[i].id === 'bat1Discharge') {
            lines.effect.show = false
          }
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[4].symbol = `image://${contactorsVerticalOpen}`
      option.series[0].data[7].symbol = `image://${batteryAlarm}`
      option.series[0].data[9].symbol = `image://${recAlarm}`
      break
    case '14':
      option.series = [option.series[0]] // 清除其他状态线
      for (let i = 0; i < linesData13.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 10,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
            z: 30,
          },
          data: [linesData13[i]],
        }
        if (linesData13[i].id === 'D1Normal'
          || linesData13[i].id === 'D2Normal'
          || linesData13[i].id === 'bat1FloatingCharge'
          || linesData13[i].id === 'bat2FloatingCharge'
          || linesData13[i].id === 'dcToMainNormal'
          || linesData13[i].id === 'dcToBat1Normal1'
          || linesData13[i].id === 'dcToBat1Normal2'
          || linesData13[i].id === 'K2Line1'
          || linesData13[i].id === 'K2Line2'
          || linesData13[i].id === 'bat2Capacity'
        ) {
          lines.effect.show = false
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[0].symbol = `image://${dcdcInvalid}`
      option.series[0].data[2].symbol = `image://${contactorsHorizontalClose}`
      option.series[0].data[3].symbol = `image://${contactorsVerticalOpen}`
      option.series[0].data[8].symbol = `image://${batteryInvalid}`
      break
    case '15': // 1组停电放电，2组核容暂停
      option.series = [option.series[0]] // 清除其他状态线
      for (let i = 0; i < linesData12.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 12,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
            z: 100,
          },
          data: [linesData12[i]],
          z: 0,
        }

        if (linesData12[i].id === 'D1Normal'
          || linesData12[i].id === 'D2Normal'
          || linesData12[i].id === 'dcToMainNormal'
          || linesData12[i].id === 'dcToBat1Normal1'
          || linesData12[i].id === 'dcToBat2Normal1'
          || linesData12[i].id === 'dcToBat1Normal2'
          || linesData12[i].id === 'dcToBat2Normal2'
          || linesData12[i].id === 'loadPowerSupply'
          || linesData12[i].id === 'bat2Discharge'
        ) {
          lines.effect.show = false
        }

        if (linesData12[i].id === 'bat1Discharge') {
          lines.effect.color = 'red'
          lines.z = 999
        }
        if (groupCount !== '2') {
          if (linesData12[i].id === 'bat1Discharge') {
            lines.effect.show = false
          }
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[4].symbol = `image://${contactorsVerticalOpen}`
      option.series[0].data[0].symbol = `image://${dcdcInvalid}`
      option.series[0].data[1].symbol = `image://${contactorsHorizontalClose}`
      option.series[0].data[7].symbol = `image://${batteryAlarm}`
      option.series[0].data[9].symbol = `image://${recAlarm}`
      break
    case '16': // 1组核容暂停，2组停电放电
      option.series = [option.series[0]] // 清除其他状态线
      for (let i = 0; i < linesData11.length; i++) {
        // 初始化 lines 对象
        const lines = {
          type: 'lines',
          polyline: true,
          coordinateSystem: 'cartesian2d',
          lineStyle: {
            type: 'solid',
            width: 2,
            color: 'rgba(255,255,255,1)',
            curveness: 0.3,
            opacity: 1,
          },
          effect: {
            show: true,
            trailLength: 0.05,
            symbol: 'circle',
            color: 'lightgreen',
            symbolSize: 12,
            period: 10, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
            z: 100,
          },
          data: [linesData11[i]],
          z: 0,
        }

        if (linesData11[i].id === 'D1Normal'
          || linesData11[i].id === 'D2Normal'
          || linesData11[i].id === 'dcToMainNormal'
          || linesData11[i].id === 'dcToBat1Normal1'
          || linesData11[i].id === 'dcToBat2Normal1'
          || linesData11[i].id === 'dcToBat1Normal2'
          || linesData11[i].id === 'dcToBat2Normal2'
          || linesData11[i].id === 'loadPowerSupply'
          || linesData11[i].id === 'bat1Discharge'
        ) {
          lines.effect.show = false
        }

        if (linesData11[i].id === 'bat2Discharge') {
          lines.effect.color = 'red'
          lines.z = 999
        }
        if (groupCount !== '2') {
          if (linesData11[i].id === 'bat2Discharge') {
            lines.effect.show = false
          }
        }
        // 将 lines 对象推入 series 数组
        option.series.push(lines)
      }
      option.series[0].data[3].symbol = `image://${contactorsVerticalOpen}`
      option.series[0].data[0].symbol = `image://${dcdcInvalid}`
      option.series[0].data[2].symbol = `image://${contactorsHorizontalClose}`
      option.series[0].data[8].symbol = `image://${batteryAlarm}`
      option.series[0].data[9].symbol = `image://${recAlarm}`
      break
  }
  chart.setOption(option, true, false)
  chart.resize()
}
</script>

<template>
  <div ref="echartsRef" class="chart" />
</template>

<style scoped>
.chart {
  border-radius: 5px;
  background-color: rgba(255, 255, 255, 0.05);
  width: 100%;
  height: 100%;
}
</style>
