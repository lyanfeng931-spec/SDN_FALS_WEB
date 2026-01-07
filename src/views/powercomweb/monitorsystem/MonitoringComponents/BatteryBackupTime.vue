<script lang="ts" setup>
import * as echarts from 'echarts'
import { floor } from 'es-toolkit/compat'
import { ref, onMounted, watch, onBeforeUnmount, nextTick } from 'vue'
import { getDeviceBatteryDurationTime } from '@/api/sys/graphtree'
import { GetCurrentNodeID, ErrorHandle, SearchRoute, isNumber } from '@/common/common'
import { flattenTree } from '@/store/modules/handlemanagecfgdata'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'

const props = defineProps(["width", "height", "nodeInfo", 'Qinfo'])
let InterTimer
let CurrentNodeInfo: any
const TreeMenuRouteStore = getTreeMenuRouteStore()
TreeMenuRouteStore.$onAction(({ name, args }) => {
  if (name == 'setCoordinateNode' && args.length == 1) {
    setTimeout(() => {
      CurrentNodeInfo = TreeMenuRouteStore.getCoordinateNode
      clearInterval(InterTimer)
      AllID = GetCurrentNodeID(CurrentNodeInfo)
      InitChart()
    }, 10)
  }
})
const mainBackgroundColor = "rgba(10, 38, 76,1)"
const alarmLevel1Color = "rgb(212, 37, 23)" //紧急告警
const alarmLevel3Color = "rgb(252, 140, 35)" //次要告警
const alarmLevel6Color = "rgb(150, 194, 78)" //正常


const EchartRef = ref<HTMLElement | null>(null)
const EchartRef1 = ref<HTMLElement | null>(null)
//接收容器宽高
const Width = ref("100%") as any
const Height = ref("100%") as any
const Style = ref()
let siteData = [] as any
let LoadData = []
let resizeObserver: ResizeObserver
let AllID: string[] = []
let siteAllData: any[] = []
let flattenTreeInfo: any[] = []
let chart: echarts.ECharts
let chart1: echarts.ECharts

onMounted(() => {
  nextTick(() => {
    chart = echarts.init(EchartRef.value as any)
    chart1 = echarts.init(EchartRef1.value as any)
    Style.value = `width:${Width.value};height:${Height.value}`
    flattenTreeInfo = flattenTree([props.nodeInfo], 'ChildTreeNodeExInfos').filter((item) => item.TreeNodeType === "ntDevice")
    CurrentNodeInfo = props.nodeInfo
    AllID = GetCurrentNodeID(CurrentNodeInfo)
    InitChart()
  })
  window.addEventListener('resize', resizeChart)
  resizeObserver = new ResizeObserver(() => {
    chart.resize()
    chart1.resize()
  })
  resizeObserver.observe(EchartRef.value as any)
})
onBeforeUnmount(() => {
  resizeObserver.disconnect();
  window.removeEventListener('resize', resizeChart);
  clearInterval(InterTimer)
  if (chart) {
    chart.clear() // 销毁 ECharts 实例
    chart1.clear() // 销毁 ECharts 实例
  }
});
watch(
  () => props.Qinfo,
  async (data, oldData) => {
    if (data.length > 0) {
      let Soc: any[] = []
      let Edrl : any[]= []
      let FloadA: any[] = []
      let BackUptime = -1
      siteAllData = []
      for (let i = 0; i < data.length; i++) {
        if (data[i].NodesName.indexOf('SOC') !== -1 && data[i].QuantityValid) {
          Soc.push(data[i])
        }
        if (data[i].NodesName.indexOf('额定容量') !== -1 && data[i].QuantityValid) {
          Edrl.push(data[i])
        }
        if (data[i].NodesName.indexOf('整流屏 负载电流') !== -1 && data[i].QuantityValid) {
          FloadA.push(data[i])
        }
        if (i === data.length - 1) {
          if (Soc.length > 0 && Edrl.length > 0 && FloadA.length > 0) {
            for (let j = 0; j < Soc.length; j++) {
              for (let k = 0; k < Edrl.length; k++) {
                if (Soc[j].QuantityLocationDescription == Edrl[k].QuantityLocationDescription) {
                  BackUptime = ((parseFloat(Soc[j].NodesValue) / 100) * parseInt(Edrl[j].NodesValue)) / parseFloat(FloadA[0].NodesValue);
                  if (!isNumber(BackUptime)) {
                    BackUptime = 0
                  } else {
                    BackUptime = BackUptime.toFixed(3)
                  }
                  siteAllData.push(
                    {
                      "DataSetID": CurrentNodeInfo.DataSetID,
                      "StationTreeNodeID": CurrentNodeInfo.TreeNodeID,
                      "StationTreeNodeName": CurrentNodeInfo.TreeNodeName,
                      "DeviceTreeNodeID": CurrentNodeInfo.TreeNodeID,
                      "DeviceTreeNodeName": CurrentNodeInfo.TreeNodeName,
                      "BatteryDurationTimeCUID": Soc[j].CUID,
                      "BatteryDurationTimeDeviceID": Soc[j].DeviceID,
                      "BatteryDurationTimeQuantityID": Soc[j].QuantityID,
                      "BatteryDurationTimeQuantityName": "备电时间",
                      "BatteryDurationTime": BackUptime,
                      "BatteryDurationTimeUnit": "h",
                      "BatteryDurationTimeValid": true
                    }
                  )
                  break;
                }
              }
              if (j === Soc.length - 1) {
                await InitLoadEchart()
                await initLoadCountChart()
              }
            }
          }
        }
      }
    }
  },
  { deep: true }
)
function resizeChart() {
  //let chart= echarts.init(EchartRef.value);
  // let chart1= echarts.init(EchartRef1.value);
  if (chart) {
    chart.resize();
    chart1.resize();
  }
}
watch(() => [props.width, props.height], ([newWidth, newHeight]) => {
  if (newWidth != undefined && newHeight != undefined) {
    Width.value = newWidth.indexOf('%') !== -1 ? newWidth : `${newWidth}px`
    Height.value = newHeight.indexOf('%') !== -1 ? newHeight : `${newHeight}px`
    Style.value = `width:${Width.value};height:${Height.value}`
  }

}, { immediate: true });
function InitChart() {
  if (InterTimer) {
    clearInterval(InterTimer);
  }
  //先请求数据
  GetStorageBatteryStateCount()
  InterTimer = setInterval(() => {
    InitChart()
  }, 60 * 1000)
}
//获取备电时间
async function GetStorageBatteryStateCount() {
  try {
    let res = await getDeviceBatteryDurationTime(props.nodeInfo.DataSetID)
    siteAllData = res.result
    let flag = false;
    for (let i = 0; i < siteAllData.length; i++) {
      if (AllID.includes(siteAllData[i].StationTreeNodeID)) {
        flag = true;
        break;
      }
    }
    if (flag) {
      await InitLoadEchart()
      await initLoadCountChart()
    }
  } catch (err) {
    siteAllData = []
    ErrorHandle(err)
    // InitLoadEchart()
    // initLoadCountChart()

  }
}
async function InitLoadEchart() {
  siteData = []
  let loadEchart = echarts.init(EchartRef.value as any)
  let option = {} as any
  siteAllData.forEach(item => {
    if (AllID.includes(item.StationTreeNodeID)) {
      let node = flattenTreeInfo.find((it) => it.TreeNodeID === item.DeviceTreeNodeID)
      if (node) {
        let index = node.TreeNodeResData?.EpolicyResourceinfo?.PowerKey || ''
        if (index === '') {
          siteData.push(
            { name: item.StationTreeNodeName, value: item.BatteryDurationTime, StationTreeNodeID: item.DeviceTreeNodeID },
          )
        } else {
          siteData.push(
            { name: `${item.StationTreeNodeName}(${index})`, value: item.BatteryDurationTime, StationTreeNodeID: item.DeviceTreeNodeID },
          )
        }
      } else {
        siteData.push(
          { name: item.StationTreeNodeName, value: item.BatteryDurationTime, StationTreeNodeID: item.DeviceTreeNodeID },
        )
      }

    }
  })
  siteData.sort(function (a, b) {
    return b.value - a.value;
  })
  // 站点名称数组，用于 x 轴标签
  let siteNames = siteData.map(function (_, index) {
    return _.name;
  })
  // 空
  let siteNothing = siteData.map(function (_, index) {
    return "";
  })
  // 外框1
  let siteFrame1 = siteData.map(function (_, index) {
    // return siteData[0].value - 0.1;
    return _.value//siteData[0].value;
  })
  // 外框2
  let siteFrame2 = siteData.map(function (_, index) {
    return _.value//siteData[0].value;
  })
  // 外框3
  let siteFrame3 = siteData.map(function (_, index) {
    return 0;
  })//
  let end = 100 - (5 / siteData.length) * 100;
  option = InitOption(siteData, siteNames, siteNothing, siteFrame1, siteFrame2, siteFrame3, end)
  loadEchart.setOption(option, true, false);
  // 监听鼠标滚轮事件
  // 监听鼠标滚轮事件
  loadEchart.getZr().on('mousewheel', function (event) {
    //event.preventDefault();
    let zoomOption = loadEchart.getOption().dataZoom[0];
    let delta = event.wheelDelta > 0 ? 5 : -5;
    let rangeSize = zoomOption.end - zoomOption.start;
    let newStart = Math.max(0, zoomOption.start + delta);
    let newEnd = newStart + rangeSize;
    if (newEnd > 100) {
      newEnd = 100;
      newStart = newEnd - rangeSize;
      if (newStart < 0) {
        newStart = 0;
      }
    }
    // 更新 dataZoom 的 start 和 end
    loadEchart.setOption({
      dataZoom: [{
        start: newStart,
        end: newEnd
      }],
      animation: false // 禁用动画，以避免缩放时的突兀效果
    });
  });
  BarChartClick(loadEchart)
}
function InitOption(SeriesData, siteNames, siteNothing, siteFrame1, siteFrame2, siteFrame3, end) {
  return {
    animation: false,
    tooltip: {
      show: false,
      transitionDuration: 0
    },
    grid: {
      width: "80%",
      height: "95%",
      left: '5%',
      top: '2%',
      right: '2%',
      containLabel: true,
    },
    xAxis: [{
      show: false,
      type: "value",
      max: Math.max(...SeriesData.map(item => item.value))
    }],
    yAxis: [{
      type: "category",
      axisTick: 'none',
      axisLine: 'none',
      offset: '15',
      axisLabel: {
        textStyle: {
          color: '#fff',
          fontSize: '12',
        },
        rotate: 20,
      },
      data: siteNames
    }, {
      type: "category",
      axisTick: 'none',
      axisLine: 'none',
      axisLabel: {
        textStyle: {
          color: '#fff',
          fontSize: '12',
        }
      },
      data: siteNothing
    }, {
      type: "category",
      nameGap: '50',
      nameTextStyle: {
        color: '#ffffff',
        fontSize: '16',
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(0,0,0,0)'
        }
      },
      data: siteNothing,
    }],
    dataZoom: [
      {
        type: 'slider',  // 使用滑动条样式 slider
        yAxisIndex: [0, 1, 2], // 控制X轴
        end: end,  // 初始时左侧在0%的位置
        start: 100, // 根据数据长度和每页显示数量计算初始结束位置
        right: "1%", // 组件离容器左侧的距离
        top: "8%",
        width: "2%", // 组件的宽度
        height: "80%",
        zoomLock: true, // 是否锁定选择区域（即只能选择，不可拖动手柄来调整选择区域的大小）
        brushSelect: false, // 禁止刷选功能，可能影响拖动行为
        show: true, // 是否显示该组件
      },
    ],
    series: [
      {
        name: '条',
        type: 'bar',
        yAxisIndex: 0,
        data: SeriesData,
        label: {
          normal: {
            show: true,
            position: 'right',
            offset: [6, 0], // 在右侧偏移 10px，0px 是垂直偏移
            textStyle: {
              color: '#fff',
              fontSize: '12',
            },
            formatter: function (params) {
              if (params.value !== 0) {
                return floor(params.value, 3) + "小时";
              } else {
                return params.value + `(无负载电流)`
              }

            },
          },
        },
        barWidth: 8,
        itemStyle: {
          normal: {
            color: function (params) {
              if (params.value >= 8) {
                return alarmLevel6Color;
              } else if (params.value >= 4 && params.value < 8) {
                return alarmLevel3Color;
              }
              else {
                return alarmLevel1Color;
              }
            },
          }
        },
        z: 2
      },
      {
        name: '白框',
        type: 'bar',
        yAxisIndex: 1,
        barGap: '-100%',
        data: siteFrame1,
        barWidth: 15,
        itemStyle: {
          normal: {
            color: mainBackgroundColor,
            barBorderRadius: 5,
          }
        },
        z: 1
      },
      {
        name: '外框',
        type: 'bar',
        yAxisIndex: 2,
        barGap: '-100%',
        data: siteFrame2,
        barWidth: 17,
        itemStyle: {
          normal: {
            color: function (params) {
              if (SeriesData[params.dataIndex].value >= 8) {
                return alarmLevel6Color;
              } else if (SeriesData[params.dataIndex].value >= 4 && SeriesData[params.dataIndex].value < 8) {
                return alarmLevel3Color;
              }
              else {
                return alarmLevel1Color;
              }
            },
            barBorderRadius: 5,
          }
        },
        z: 0
      },
      {
        name: '外圆',
        type: 'scatter',
        hoverAnimation: false,
        data: siteFrame3,
        yAxisIndex: 2,
        symbolSize: 20,
        itemStyle: {
          normal: {
            color: function (params) {
              if (SeriesData[params.dataIndex].value >= 8) {
                return alarmLevel6Color;
              } else if (SeriesData[params.dataIndex].value >= 4 && SeriesData[params.dataIndex].value < 8) {
                return alarmLevel3Color;
              }
              else {
                return alarmLevel1Color;
              }
            },
            opacity: 1,
          }
        },
        z: 2
      }
    ]
  };
}
async function initLoadCountChart() {
  LoadData = [0, 0, 0]
  siteData.forEach((item) => {
    //if(item.value !== 0){
    if (item.value < 4) {
      LoadData[0] = LoadData[0] + 1
    } else if (item.value >= 4 && item.value < 8) {
      LoadData[1] = LoadData[1] + 1
    } else {
      LoadData[2] = LoadData[2] + 1
    }
    //}
  })
  let loadEchart = echarts.init(EchartRef1.value)
  let option = InitLoadOption(LoadData);
  loadEchart.setOption(option, true, false);
}
function InitLoadOption(SeriesData) {
  return {
    animation: false,
    tooltip: { show: false, },
    xAxis: {
      show: true,
      type: "category",
      data: ["电量不足", "电量中等", "电量充足"],
      axisLabel: {
        // 文本样式
        color: "#fff", // 文本颜色
        fontSize: 11, // 文本字体大小
        margin: 20, //刻度标签与轴线之间的距离
        rotate: 20,
      },
      axisLine: {
        show: false,
      },
      axisTick: {
        show: false // 隐藏轴刻度
      },
    },
    yAxis: {
      show: false,
      type: "value",
    },
    grid: {
      width: "90%",
      height: "80%",
      top: "15%",
      left: "12%",
      containLabel: true,

    },
    series: [{
      name: '上方圆',
      type: 'pictorialBar',
      symbolSize: [18, 9],
      symbolOffset: [0, -5],
      z: 12,
      symbolPosition: 'end',
      data: SeriesData,
      itemStyle: {
        color: function (params) {
          let colors = [alarmLevel1Color, alarmLevel3Color, alarmLevel6Color];
          return colors[params.dataIndex];
        }
      },
    }, {
      name: '下方圆',
      type: 'pictorialBar',
      symbolSize: [18, 9],
      symbolOffset: [0, 5],
      z: 12,
      data: SeriesData,
      itemStyle: {
        color: function (params) {
          let colors = [alarmLevel1Color, alarmLevel3Color, alarmLevel6Color];
          return colors[params.dataIndex];
        }
      },
    }, {
      name: '下圈1',
      type: 'pictorialBar',
      symbolSize: [25, 15],
      symbolOffset: [0, 15],
      z: 11,
      data: SeriesData,
      itemStyle: {
        normal: {
          color: 'transparent',
          borderColor: "#fff",
          borderWidth: 20,
        },
      },
    }, {
      name: '下圈2',
      type: 'pictorialBar',
      symbolSize: [32, 20],
      symbolOffset: [0, 15],
      z: 10,
      data: SeriesData,
      itemStyle: {
        normal: {
          color: 'transparent',
          borderColor: "#fff",
          borderType: 'dashed',
          borderWidth: 10,
        },
      },

    }, {
      type: 'bar',
      label: {
        show: true, // 显示标签
        position: "top", // 标签位置
        textStyle: {
          // 文本样式
          color: "#fff", // 文本颜色
          fontWeight: 800,
          fontSize: 16, // 文本字体大小
        },
      },
      silent: true,
      barWidth: 18,
      barGap: '-100%', // Make series be overlap
      data: SeriesData,
      itemStyle: {
        normal: {
          opacity: 0.7,
          color: function (params) {
            let colors = [alarmLevel1Color, alarmLevel3Color, alarmLevel6Color];
            return colors[params.dataIndex];
          },
        },
      },
    }]
  };
}
//柱状图点击事件
function BarChartClick(loadEchart) {
  loadEchart.on('click', function (params) {
    if (params.componentType === 'series' && params.seriesType === 'scatter') {
      let index = params.dataIndex
      let TreeInfo = TreeMenuRouteStore.getMengageTreeNodeInfos;
      SearchRoute(TreeInfo, siteData[index].StationTreeNodeID)
    }
  });
}
</script>

<template>
  <div class="siteCount">
    <div class="Echartitle">
      <span />
      <span>蓄电池备电时间</span>
      <span />
    </div>
    <div class="chart">
      <div ref="EchartRef" class="chartC1" />
      <div ref="EchartRef1" class="chartC2" />
    </div>
  </div>
</template>

<style scoped>
.siteCount {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.Echartitle {
  /* width: 15vw;
    height: 2vh; */
  width: 100%;
  /* height: 10%; */
  height: 21px;
  display: flex;
  justify-content: space-between;
  /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
  border-radius: 3px;
  color: #fff;
  font-size: 16px;
  font-weight: bold;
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
  /* width: 15vw;
    height: 22vh; */
  display: flex;
  justify-content: center;
  /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
  border-radius: 5px;
  background-color: rgba(255, 255, 255, 0.05);
}

.chartC1 {
  width: 70%;
  height: 100%;
  /* display: flex;
    justify-content: center;
    align-items: center; */
}

.chartC2 {
  width: 30%;
  height: 100%;
  /* display: flex;
    justify-content: center;
    align-items: center; */
}
</style>
