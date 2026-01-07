<script lang="ts" setup>
import * as echarts from 'echarts'
import {  nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { Fillcolor } from '@/common/common'

const props = defineProps(["nodeInfo", "group", 'QINFO', 'CahrtType'])
let dataArr: any = {
  xdata: [],
  data: [],
  bottomData: [], 
  dataArr: [],
}
const alarmLevel1Color = "rgb(38, 153, 131)" //紧急告警
const alarmLevel6Color = "rgb(150, 194, 78)" //正常
let resizeObserver: ResizeObserver
const chartRef = ref<HTMLElement | null>(null)

const VData = reactive({
  max: 0,
  maxindex: 0,
  min: 0,
  minindex: 0,
  diff: 0,
})

const ZData = reactive({
  max: 0,
  maxindex: 0,
  min: 0,
  minindex: 0,
  diff: 0,
})

const TData = reactive({
  max: 0,
  maxindex: 0,
  min: 0,
  minindex: 0,
  diff: 0,
})

const TitleType = ref()
let chartInstance: echarts.ECharts

onMounted(() => {
  nextTick(() => {
    if (!chartRef.value) return
    chartInstance = echarts.init(chartRef.value as any)
    TitleType.value = props.CahrtType
    InitChart()
  })
  window.addEventListener('resize', resizeChart);
  resizeObserver = new ResizeObserver(() => {
    chartInstance.resize()
  })
  resizeObserver.observe(chartRef.value as any)

})
onBeforeUnmount(() => {
  resizeObserver.disconnect();
  window.removeEventListener('resize', resizeChart);
  chartInstance.clear()
})
function resizeChart() {
  if (chartInstance) {
    chartInstance.resize();
  }
}
watch(
  () => props.QINFO,
  (data) => {
    if (data.length > 0) {
      InitChart()
    }
  },
  { deep: true }
)
async function InitChart() {
  dataArr = {
    xdata: [],
    data: [],
    bottomData: [],
    color: [],
  }
  let option = {}
  if (props.CahrtType == '电压' && props.QINFO && props.QINFO.length > 0) {
    await HaldeBatteryData()
    setTimeout(() => {
      option = InitVOption(dataArr)
      chartInstance.setOption(option, true, false)
    }, 10)
  } else if (props.CahrtType == '内阻' && props.QINFO && props.QINFO.length > 0) {
    await HaldeBatteryData()
    setTimeout(() => {
      option = InitZOption(dataArr)
      chartInstance.setOption(option, true, false)
    }, 10)
  }
  else if (props.CahrtType == '温度' && props.QINFO && props.QINFO.length > 0) {
    await HaldeBatteryData()
    setTimeout(() => {
      option = InitTOption(dataArr)
      chartInstance.setOption(option, true, false)
    }, 10)
  }
}
function HaldeBatteryData() {
  if (props.CahrtType == '电压') {
    let SerchData = props.QINFO.filter((item) => item.NodeType == '遥测' && item.NodesName.includes('节电池电压'))
    SerchData.forEach(async (item, index) => {
      if (item.QuantityValid) {
        dataArr.xdata.push((index + 1) < 10 ? '0' + (index + 1) : (index + 1))
        dataArr.data.push(item.NodesValue)
        dataArr.bottomData.push(1)
        if (item.NodeState !== '正常') {
          if (item.NodeState == '屏蔽') {
            dataArr.color.push([await Fillcolor('屏蔽', item.NodeState), 1])
          } else {
            dataArr.color.push([await Fillcolor('有效', item.NodeState), 1])
          }
        } else {
          dataArr.color.push([await Fillcolor('有效', item.NodeState), 0])
        }
      } else {
        // dataArr.color.push([await Fillcolor('未知/无效',item.NodeState),2])
      }
    });
  } else if (props.CahrtType == '内阻') {
    let SerchData = props.QINFO.filter((item) => item.NodeType == '遥测' && item.NodesName.includes('节电池内阻'))
    SerchData.forEach(async (item, index) => {
      if (item.QuantityValid) {
        dataArr.xdata.push((index + 1) < 10 ? '0' + (index + 1) : (index + 1))
        dataArr.data.push(item.NodesValue)
        dataArr.bottomData.push(1)
        if (item.NodeState !== '正常') {
          if (item.NodeState == '屏蔽') {
            dataArr.color.push([await Fillcolor('屏蔽', item.NodeState), 1])
          } else {
            dataArr.color.push([await Fillcolor('有效', item.NodeState), 1])
          }
        } else {
          dataArr.color.push([await Fillcolor('有效', item.NodeState), 0])
        }
      } else {
        // dataArr.color.push([await Fillcolor('未知/无效',item.NodeState),2])
      }
    });
  }
  else if (props.CahrtType == '温度') {
    const temperatureReg = /第\d+节电池(?:负极极柱)温度$/
    let SerchData = props.QINFO.filter((item) => item.NodeType == '遥测' && temperatureReg.test(item.NodesName))
    SerchData.forEach(async (item, index) => {
      if (item.QuantityValid) {
        dataArr.xdata.push((index + 1) < 10 ? '0' + (index + 1) : (index + 1))
        dataArr.data.push(item.NodesValue)
        dataArr.bottomData.push(1)
        if (item.NodeState !== '正常') {
          if (item.NodeState == '屏蔽') {
            dataArr.color.push([await Fillcolor('屏蔽', item.NodeState), 1])
          } else {
            dataArr.color.push([await Fillcolor('有效', item.NodeState), 1])
          }
        } else {
          dataArr.color.push([await Fillcolor('有效', item.NodeState), 0])
        }
      } else {
        // dataArr.color.push([await Fillcolor('未知/无效',item.NodeState),2])
      }
    });
  }
}
function InitVOption(dataArr) {
  if (isNaN(Math.max(...dataArr.data)) || Math.max(...dataArr.data) == -Infinity || Math.max(...dataArr.data) == Infinity) {
    VData.max = '无效'
  } else {
    VData.max = Math.max(...dataArr.data)
  }

  if (dataArr.data.indexOf(VData.max) !== -1) {
    VData.maxindex = dataArr.data.indexOf(VData.max) + 1
  } else {
    VData.maxindex = 0
  }
  //VData.min = Math.min(...dataArr.data) == -Infinity?0:Math.min(...dataArr.data)
  if (isNaN(Math.min(...dataArr.data)) || Math.min(...dataArr.data) == -Infinity || Math.min(...dataArr.data) == Infinity) {
    VData.min = '无效'
  } else {
    VData.min = Math.min(...dataArr.data)
  }
  if (dataArr.data.indexOf(VData.min) !== -1) {
    VData.minindex = dataArr.data.indexOf(VData.min) + 1
  } else {
    VData.minindex = 0
  }
  if (VData.max == '无效' || VData.min == '无效') {
    VData.diff = '无效'
  } else {
    VData.diff = (VData.max - VData.min).toFixed(2)
  }

  const legend = {
    show: false,
  }
  const grid = { top: 'center', left: '3%', right: '3%', width: "93%", height: "70%", containLabel: true }
  // xAxis
  const xAxis = {
    axisTick: { show: false },
    axisLine: {
      show: false,
    },
    axisLabel: { textStyle: { fontSize: 12, color: '#fff' }, },
    data: dataArr.xdata
  }

  // yAxis
  const yAxis = [{
    splitLine: { lineStyle: { color: 'rgba(255,255,255, .05)' } },
    axisLine: { show: false, },
    axisLabel: { textStyle: { fontSize: 12, color: '#fff' } },
    show: false,
  }, {
    // 双y轴，主要用于折线图，所以不需要显示坐标
    show: false
  }]
  const isSame = Math.max(...dataArr.data) === Math.min(...dataArr.data)
  // series
  const series = [{
    z: 3,
    name: '上部',
    type: 'pictorialBar',
    symbolPosition: 'end',
    data: dataArr.data,
    symbol: 'diamond',
    symbolOffset: ["0%", '-50%'],
    symbolSize: [21, 11],
    itemStyle: {
      color: function (params) {
        if (dataArr.color[params.dataIndex][1] === 0) {
          return "rgb(47,255,164)";
        } else if (dataArr.color[params.dataIndex][1] === 1 || dataArr.color[params.dataIndex][1] === 2) {
          return dataArr.color[params.dataIndex][0]
        }

        //   if (params.value > 2.3 || params.value < 2.0) {//柱子顶部
        //       return "rgb(212, 37, 23)";
        //   }
        //   else {
        //       return "rgb(47,255,164)";
        //   }
      },
    },
    markPoint: {
      data: [
        {
          type: 'max', name: '最大值',
          itemStyle: {
            normal: {
              color: isSame ? '' : alarmLevel1Color,
            },
          },
          symbol: 'pin',
          symbolSize: 60,
        },
        {
          type: 'min', name: '最小值',
          itemStyle: {
            normal: {
              color: alarmLevel6Color,
            },
          },
          symbol: isSame ? 'none' : 'pin',
          symbolSize: 60,
        },
      ],
      label: {
        show: true,
        formatter: function (params) {
          // 获取最大值
          const maxValue = params.value;
          // 自定义显示格式，加上单位
          return `${maxValue}`;
        },
        textStyle: {
          fontSize: 10, // 调整文字大小
        }
      }
    },
    markLine: {
      silent: false, // 是否开启鼠标交互
      label: {
        show: true, // 是否显示标签
        position: 'end', // 标签位置，可选值有 'start'、'middle'、'end'
        formatter: '{c}', // 标签内容格式
        color: '#fff', // 标签颜色
        fontSize: 12, // 标签字体大小
        // ... 其他标签样式配置项
      },
      lineStyle: {
        color: '#fff', // 线的颜色
        type: 'dotted', // 线的类型，可选 'solid'、'dashed'、'dotted'
        width: 1, // 线的宽度
        // ... 其他线样式配置项
      },
      data: [
        { type: 'average', name: '平均值' }
      ]
    }
  }, {
    z: 1,
    type: 'bar',
    name: '',
    barGap: '-100%',
    barWidth: 20,
    data: dataArr.data,
    itemStyle: {
      // borderColor: red,
      //borderWidth: 0,
      color: function (params) {
        if (dataArr.color[params.dataIndex][1] === 0) {
          return {
            type: 'linear',
            x: 0, x2: 1, y: 0, y2: 0,
            colorStops: [{ offset: 0, color: 'rgba(47,255,164,.2)' }, { offset: 0.5, color: 'rgba(47,255,164,.2)' }, { offset: 0.5, color: 'rgba(49,245,160,.7)' }, { offset: 1, color: 'rgba(49,245,160,.2)' }]
          };
        } else if (dataArr.color[params.dataIndex][1] === 1 || dataArr.color[params.dataIndex][1] === 2) {
          return {
            type: 'linear',
            x: 0, x2: 1, y: 0, y2: 0,
            colorStops: [{ offset: 0, color: dataArr.color[params.dataIndex][0] }, { offset: 0.5, color: dataArr.color[params.dataIndex][0] }, { offset: 0.5, color: dataArr.color[params.dataIndex][0] }, { offset: 1, color: dataArr.color[params.dataIndex][0] }]
          };
        }
        //   if (params.value > 2.3 || params.value < 2.0) {
        //       return {
        //           type: 'linear',
        //           x: 0, x2: 1, y: 0, y2: 0,
        //           colorStops: [{ offset: 0, color: 're' }, { offset: 0.5, color: 'rgba(212,37,23,.4)' }, { offset: 0.5, color: 'rgba(212,37,23,.7)' }, { offset: 1, color: 'rgba(212,37,23,.4)' }]
        //       };
        //   }
        //   else {
        //       return {
        //           type: 'linear',
        //           x: 0, x2: 1, y: 0, y2: 0,
        //           colorStops: [{ offset: 0, color: 'rgba(47,255,164,.2)' }, { offset: 0.5, color: 'rgba(47,255,164,.2)' }, { offset: 0.5, color: 'rgba(49,245,160,.7)' }, { offset: 1, color: 'rgba(49,245,160,.2)' }]
        //       };
        //   }
      },
    },
    label: {
      normal: {
        show: true,
        position: 'inside',
        rotate: "80",
        distance: "30%",
        formatter: "{c}",
        color: '#fff',
        //color: 'black',
      }
    },
  }, {
    z: 2,
    name: '底部',
    type: 'pictorialBar',
    data: dataArr.bottomData,
    symbol: 'diamond',
    symbolOffset: ["0%", '50%'],
    symbolSize: [21, 11],
    itemStyle: {
      color: function (params) {
        if (dataArr.color[params.dataIndex][1] === 0) {
          return {
            type: 'linear',
            x: 0, x2: 1, y: 0, y2: 0,
            colorStops: [{ offset: 0, color: 'rgba(47,255,164,.2)' }, { offset: 0.5, color: 'rgba(47,255,164,.2)' }, { offset: 0.5, color: 'rgba(49,245,160,.7)' }, { offset: 1, color: 'rgba(49,245,160,.2)' }]
          };
        } else if (dataArr.color[params.dataIndex][1] === 1 || dataArr.color[params.dataIndex][1] === 2) {
          return {
            type: 'linear',
            x: 0, x2: 1, y: 0, y2: 0,
            colorStops: [{ offset: 0, color: dataArr.color[params.dataIndex][0] }, { offset: 0.5, color: dataArr.color[params.dataIndex][0] }, { offset: 0.5, color: dataArr.color[params.dataIndex][0] }, { offset: 1, color: dataArr.color[params.dataIndex][0] }]
          };
        }
        //   if (dataArr.data[params.dataIndex] > 2.3 || dataArr.data[params.dataIndex] < 2.0) {
        //       return {
        //           type: 'linear',
        //           x: 0, x2: 1, y: 0, y2: 0,
        //           colorStops: [{ offset: 0, color: 'rgba(212,37,23,.7)' }, { offset: 0.5, color: 'rgba(212,37,23,.5)' }, { offset: 0.5, color: 'rgba(212,37,23,.5)' }, { offset: 1, color: 'rgba(212,37,23,.7)' }]
        //       };
        //   }
        //   else {
        //       return {
        //           type: 'linear',
        //           x: 0, x2: 1, y: 0, y2: 0,
        //           colorStops: [{ offset: 0, color: 'rgba(49,245,160,.7)' }, { offset: 0.5, color: 'rgba(49,245,160.5)' }, { offset: 0.5, color: 'rgba(49,245,160,.5)' }, { offset: 1, color: 'rgba(49,245,160,.7)' }]
        //       };
        //   }
      },

    },
  },
  ]
  return { xAxis, yAxis, series, grid, legend, animation: false, }
}
function InitZOption(dataArr) {
  //ZData.max = Math.max(...dataArr.data)== -Infinity?0:Math.max(...dataArr.data)
  if (isNaN(Math.max(...dataArr.data)) || Math.max(...dataArr.data) == -Infinity || Math.max(...dataArr.data) == Infinity) {
    ZData.max = '无效'
  } else {
    ZData.max = Math.max(...dataArr.data)
  }
  if (dataArr.data.indexOf(ZData.max) !== -1) {
    ZData.maxindex = dataArr.data.indexOf(ZData.max) + 1
  } else {
    ZData.maxindex = 0
  }
  //ZData.min = Math.min(...dataArr.data)== -Infinity?0:Math.min(...dataArr.data)
  if (isNaN(Math.min(...dataArr.data)) || Math.min(...dataArr.data) == -Infinity || Math.min(...dataArr.data) == Infinity) {
    ZData.min = '无效'
  } else {
    ZData.min = Math.min(...dataArr.data)
  }
  if (dataArr.data.indexOf(ZData.min) !== -1) {
    ZData.minindex = dataArr.data.indexOf(ZData.min) + 1
  } else {
    ZData.minindex = 0
  }
  if (ZData.max == '无效' || ZData.min == '无效') {
    ZData.diff = '无效'
  } else {
    ZData.diff = (ZData.max - ZData.min).toFixed(2)
  }

  const legend = {
    show: false,
  }
  const grid = { top: 'center', left: '3%', right: '3%', width: "93%", height: "70%", containLabel: true }
  // xAxis
  const xAxis = {
    axisTick: { show: false },
    axisLine: {
      show: false,
    },
    axisLabel: { textStyle: { fontSize: 12, color: '#fff' }, },
    data: dataArr.xdata
  }

  // yAxis
  const yAxis = [{
    splitLine: { lineStyle: { color: 'rgba(255,255,255, .05)' } },
    axisLine: { show: false, },
    axisLabel: { textStyle: { fontSize: 12, color: '#fff' } },
    show: false,
  }, {
    // 双y轴，主要用于折线图，所以不需要显示坐标
    show: false
  }]
  const isSame = Math.max(...dataArr.data) === Math.min(...dataArr.data)
  // series
  const series = [{
    z: 3,
    name: '上部',
    type: 'pictorialBar',
    symbolPosition: 'end',
    data: dataArr.data,
    symbol: 'diamond',
    symbolOffset: ["0%", '-50%'],
    symbolSize: [21, 11],
    itemStyle: {
      color: function (params) {
        if (dataArr.color[params.dataIndex][1] === 0) {
          return "rgb(47,255,164)";
        } else if (dataArr.color[params.dataIndex][1] === 1 || dataArr.color[params.dataIndex][1] === 2) {
          return dataArr.color[params.dataIndex][0]
        }
        //   if (params.value > 0.45) {
        //       return "rgb(212, 37, 23)";
        //   }
        //   else {
        //       return "rgb(47,255,164)";
        //   }
      },
    },
    markPoint: {
      data: [
        {
          type: 'max', name: '最大值',
          itemStyle: {
            normal: {
              color: isSame ? '' : alarmLevel1Color,
            },
          },
          symbol: 'pin',
          symbolSize: 60,
        },
        {
          type: 'min', name: '最小值',
          itemStyle: {
            normal: {
              color: alarmLevel6Color,
            },
          },
          symbol: isSame ? 'none' : 'pin',
          symbolSize: 60,
        },
      ],
      label: {
        show: true,
        formatter: function (params) {
          // 获取最大值
          const maxValue = params.value;
          // 自定义显示格式，加上单位
          return `${maxValue}`;
        },
        textStyle: {
          fontSize: 10, // 调整文字大小
        }
      }
    },
    markLine: {
      silent: false, // 是否开启鼠标交互
      label: {
        show: true, // 是否显示标签
        position: 'end', // 标签位置，可选值有 'start'、'middle'、'end'
        formatter: '{c}', // 标签内容格式
        color: '#fff', // 标签颜色
        fontSize: 12, // 标签字体大小
        // ... 其他标签样式配置项
      },
      lineStyle: {
        color: '#fff', // 线的颜色
        type: 'dotted', // 线的类型，可选 'solid'、'dashed'、'dotted'
        width: 1, // 线的宽度
        // ... 其他线样式配置项
      },
      data: [
        { type: 'average', name: '平均值' }
      ]
    }
  }, {
    z: 1,
    type: 'bar',
    name: '',
    barGap: '-100%',
    barWidth: 20,
    data: dataArr.data,
    itemStyle: {
      // borderColor: red,
      //borderWidth: 0,
      color: function (params) {
        if (dataArr.color[params.dataIndex][1] === 0) {
          return {
            type: 'linear',
            x: 0, x2: 1, y: 0, y2: 0,
            colorStops: [{ offset: 0, color: 'rgba(47,255,164,.2)' }, { offset: 0.5, color: 'rgba(47,255,164,.2)' }, { offset: 0.5, color: 'rgba(49,245,160,.7)' }, { offset: 1, color: 'rgba(49,245,160,.2)' }]
          };
        } else if (dataArr.color[params.dataIndex][1] === 1 || dataArr.color[params.dataIndex][1] === 2) {
          return {
            type: 'linear',
            x: 0, x2: 1, y: 0, y2: 0,
            colorStops: [{ offset: 0, color: dataArr.color[params.dataIndex][0] }, { offset: 0.5, color: dataArr.color[params.dataIndex][0] }, { offset: 0.5, color: dataArr.color[params.dataIndex][0] }, { offset: 1, color: dataArr.color[params.dataIndex][0] }]
          };
        }
      },
    },
    label: {
      normal: {
        show: true,
        position: 'inside',
        rotate: "80",
        top: "center",
        formatter: "{c}",
        color: '#fff',
      }
    },
  }, {
    z: 2,
    name: '底部',
    type: 'pictorialBar',
    data: dataArr.bottomData,
    symbol: 'diamond',
    symbolOffset: ["0%", '50%'],
    symbolSize: [21, 11],
    itemStyle: {
      color: function (params) {
        if (dataArr.color[params.dataIndex][1] === 0) {
          return {
            type: 'linear',
            x: 0, x2: 1, y: 0, y2: 0,
            colorStops: [{ offset: 0, color: 'rgba(47,255,164,.2)' }, { offset: 0.5, color: 'rgba(47,255,164,.2)' }, { offset: 0.5, color: 'rgba(49,245,160,.7)' }, { offset: 1, color: 'rgba(49,245,160,.2)' }]
          };
        } else if (dataArr.color[params.dataIndex][1] === 1 || dataArr.color[params.dataIndex][1] === 2) {
          return {
            type: 'linear',
            x: 0, x2: 1, y: 0, y2: 0,
            colorStops: [{ offset: 0, color: dataArr.color[params.dataIndex][0] }, { offset: 0.5, color: dataArr.color[params.dataIndex][0] }, { offset: 0.5, color: dataArr.color[params.dataIndex][0] }, { offset: 1, color: dataArr.color[params.dataIndex][0] }]
          };
        }
      },

    },
  },
  ]
  return { xAxis, yAxis, series, grid, legend, animation: false, }
}
function InitTOption(dataArr) {
  // mock 数据
  //TData.max = Math.max(...dataArr.data) == -Infinity?0:Math.max(...dataArr.data)
  if (isNaN(Math.max(...dataArr.data)) || Math.max(...dataArr.data) == -Infinity || Math.max(...dataArr.data) == Infinity) {
    TData.max = '无效'
  } else {
    TData.max = Math.max(...dataArr.data)
  }
  if (dataArr.data.indexOf(TData.max) !== -1) {
    TData.maxindex = dataArr.data.indexOf(TData.max) + 1
  } else {
    TData.maxindex = 0
  }
  //TData.min = Math.min(...dataArr.data) == -Infinity?0:Math.min(...dataArr.data)
  if (isNaN(Math.min(...dataArr.data)) || Math.min(...dataArr.data) == -Infinity || Math.min(...dataArr.data) == Infinity) {
    TData.min = '无效'
  } else {
    TData.min = Math.min(...dataArr.data)
  }
  if (dataArr.data.indexOf(TData.min) !== -1) {
    TData.minindex = dataArr.data.indexOf(TData.min) + 1
  } else {
    TData.minindex = 0
  }
  if (TData.max == '无效' || TData.min == '无效') {
    TData.diff = '无效'
  } else {
    TData.diff = (TData.max - TData.min).toFixed(2)
  }


  const legend = {
    show: false,
  }
  const grid = { top: 'center', left: '3%', right: '3%', width: "93%", height: "70%", containLabel: true }
  // xAxis
  const xAxis = {
    axisTick: { show: false },
    axisLine: {
      show: false,
    },
    axisLabel: { textStyle: { fontSize: 12, color: '#fff' }, },
    data: dataArr.xdata
  }

  // yAxis
  const yAxis = [{
    splitLine: { lineStyle: { color: 'rgba(255,255,255, .05)' } },
    axisLine: { show: false, },
    axisLabel: { textStyle: { fontSize: 12, color: '#fff' } },
    show: false,
  }, {
    // 双y轴，主要用于折线图，所以不需要显示坐标
    show: false
  }]
  const isSame = Math.max(...dataArr.data) === Math.min(...dataArr.data)
  // series
  const series = [{
    z: 3,
    name: '上部',
    type: 'pictorialBar',
    symbolPosition: 'end',
    data: dataArr.data,
    symbol: 'diamond',
    symbolOffset: ["0%", '-50%'],
    symbolSize: [21, 11],
    itemStyle: {
      color: function (params) {
        if (dataArr.color[params.dataIndex][1] === 0) {
          return "rgb(47,255,164)";
        } else if (dataArr.color[params.dataIndex][1] === 1 || dataArr.color[params.dataIndex][1] === 2) {
          return dataArr.color[params.dataIndex][0]
        }
      },
    },
    markPoint: {
      data: [
        {
          type: 'max', name: '最大值',
          itemStyle: {
            normal: {
              color: isSame ? '' : alarmLevel1Color,
            },
          },
          symbol: 'pin',
          symbolSize: 60,
        },
        {
          type: 'min', name: '最小值',
          itemStyle: {
            normal: {
              color: alarmLevel6Color,
            },
          },
          symbol: isSame ? 'none' : 'pin',
          symbolSize: 60,
        },
      ],
      label: {
        show: true,
        formatter: function (params) {
          // 获取最大值
          const maxValue = params.value;
          // 自定义显示格式，加上单位
          return `${maxValue}`;
        },
        textStyle: {
          fontSize: 10, // 调整文字大小
        }
      }
    },
    markLine: {
      silent: false, // 是否开启鼠标交互
      label: {
        show: true, // 是否显示标签
        position: 'end', // 标签位置，可选值有 'start'、'middle'、'end'
        formatter: '{c}', // 标签内容格式
        color: '#fff', // 标签颜色
        fontSize: 12, // 标签字体大小
        // ... 其他标签样式配置项
      },
      lineStyle: {
        color: '#fff', // 线的颜色
        type: 'dotted', // 线的类型，可选 'solid'、'dashed'、'dotted'
        width: 1, // 线的宽度
        // ... 其他线样式配置项
      },
      data: [
        { type: 'average', name: '平均值' }
      ]
    }
  }, {
    z: 1,
    type: 'bar',
    name: '',
    barGap: '-100%',
    barWidth: 20,
    data: dataArr.data,
    itemStyle: {
      // borderColor: red,
      //borderWidth: 0,
      color: function (params) {
        if (dataArr.color[params.dataIndex][1] === 0) {
          return {
            type: 'linear',
            x: 0, x2: 1, y: 0, y2: 0,
            colorStops: [{ offset: 0, color: 'rgba(47,255,164,.2)' }, { offset: 0.5, color: 'rgba(47,255,164,.2)' }, { offset: 0.5, color: 'rgba(49,245,160,.7)' }, { offset: 1, color: 'rgba(49,245,160,.2)' }]
          };
        } else if (dataArr.color[params.dataIndex][1] === 1 || dataArr.color[params.dataIndex][1] === 2) {
          return {
            type: 'linear',
            x: 0, x2: 1, y: 0, y2: 0,
            colorStops: [{ offset: 0, color: dataArr.color[params.dataIndex][0] }, { offset: 0.5, color: dataArr.color[params.dataIndex][0] }, { offset: 0.5, color: dataArr.color[params.dataIndex][0] }, { offset: 1, color: dataArr.color[params.dataIndex][0] }]
          };
        }
      },
    },
    label: {
      normal: {
        show: true,
        position: 'inside',
        rotate: "80",
        top: "center",
        formatter: "{c}",
        color: '#fff',
      }
    },
  }, {
    z: 2,
    name: '底部',
    type: 'pictorialBar',
    data: dataArr.bottomData,
    symbol: 'diamond',
    symbolOffset: ["0%", '50%'],
    symbolSize: [21, 11],
    itemStyle: {
      color: function (params) {
        if (dataArr.color[params.dataIndex][1] === 0) {
          return {
            type: 'linear',
            x: 0, x2: 1, y: 0, y2: 0,
            colorStops: [{ offset: 0, color: 'rgba(47,255,164,.2)' }, { offset: 0.5, color: 'rgba(47,255,164,.2)' }, { offset: 0.5, color: 'rgba(49,245,160,.7)' }, { offset: 1, color: 'rgba(49,245,160,.2)' }]
          };
        } else if (dataArr.color[params.dataIndex][1] === 1 || dataArr.color[params.dataIndex][1] === 2) {
          return {
            type: 'linear',
            x: 0, x2: 1, y: 0, y2: 0,
            colorStops: [{ offset: 0, color: dataArr.color[params.dataIndex][0] }, { offset: 0.5, color: dataArr.color[params.dataIndex][0] }, { offset: 0.5, color: dataArr.color[params.dataIndex][0] }, { offset: 1, color: dataArr.color[params.dataIndex][0] }]
          };
        }
      },

    },
  },
  ]
  return { xAxis, yAxis, series, grid, legend, animation: false, }
}
</script>

<template>
  <div class="Title">
    <div class="Echartitle" v-if="TitleType === '电压'">
      <span />
      <span>电池电压(V)</span>
      <span><span class="dot1" />最大节电压:{{ VData.max }}V(第{{ VData.maxindex }}节)</span>
      <span><span class="dot2" />最小节电压:{{ VData.min }}V(第{{ VData.minindex }}节)</span>
      <span><span class="dot3" />最大电压差:{{ VData.diff }}V</span>
      <span />
    </div>
    <div class="Echartitle" v-if="TitleType === '内阻'">
      <span />
      <span>电池内阻(mΩ)</span>
      <span><span class="dot1" />最大节内阻:{{ ZData.max }}mΩ(第{{ ZData.maxindex }}节)</span>
      <span><span class="dot2" />最小节内阻:{{ ZData.min }}mΩ(第{{ ZData.minindex }}节)</span>
      <span><span class="dot3" />最大内阻差:{{ ZData.diff }}mΩ</span>
      <span />
    </div>
    <div class="Echartitle" v-if="TitleType === '温度'">
      <span />
      <span>电池温度(℃)</span>
      <span><span class="dot1" />最大节温度:{{ TData.max }}℃(第{{ TData.maxindex }}节)</span>
      <span><span class="dot2" />最小节温度:{{ TData.min }}℃(第{{ TData.minindex }}节)</span>
      <span><span class="dot3" />最大温度差:{{ TData.diff }}℃</span>
      <span />
    </div>
    <div ref="chartRef" class="chart" />
  </div>
</template>

<style scoped>
.Title {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.Echartitle {
  /* width: 15vw;
    height: 2vh; */
  width: 100%;
  height: 21px;
  display: flex;
  justify-content: space-between;
  /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
  border-radius: 3px;
  color: #fff;
  font-size: 16px;

  background: linear-gradient(to bottom, #0a264d, #409eff);
  transition: background-color 0.5s ease;
  /* 背景色过渡效果 */
}

.Echartitle:hover {
  background: linear-gradient(to top, #0a264d, #40aeff);
}

.chart {
  width: 100%;
  height: calc(100% - 21px);

  align-items: center;
  /* 垂直居中 */
  border-radius: 5px;
  background-color: rgba(255, 255, 255, 0.05);
}

.dot1 {
  height: 10px;
  width: 10px;
  background-color: rgb(38, 153, 131);
  border-radius: 50%;
  /* 圆形 */
  display: inline-block;
  /* 使其可以与其他元素水平排列 */
  margin-right: 5px;
}

.dot2 {
  height: 10px;
  width: 10px;
  background-color: rgb(150, 194, 78);
  border-radius: 50%;
  /* 圆形 */
  display: inline-block;
  /* 使其可以与其他元素水平排列 */
  margin-right: 5px;
}

.dot3 {
  height: 10px;
  width: 10px;
  background-color: rgb(34, 162, 195);
  border-radius: 50%;
  /* 圆形 */
  display: inline-block;
  /* 使其可以与其他元素水平排列 */
  margin-right: 5px;
}
</style>
