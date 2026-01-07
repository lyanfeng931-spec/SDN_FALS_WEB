<template>
  <div class="siteCount">
    <div class="Echartitle">
      <span></span>
      <span>负载率</span>
      <span></span>
    </div>
    <div  class="chart">
      <div ref="EchartRef" class="chartC1"></div>
      <div ref="EchartRef1" class="chartC2"></div>
    </div> 
  </div>
</template>
<script lang="ts">
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
import { MoreOutlined } from '@ant-design/icons-vue';
import * as echarts from 'echarts';
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute';
import {GetCurrentNodeID,ErrorHandle,SearchRoute} from '@/common/common'
import {getDeviceLoadRate} from '@/api/sys/graphtree'
import {flattenTree} from '@/store/modules/handlemanagecfgdata';
import { floor } from 'es-toolkit/compat';
export default defineComponent({
  components:{MoreOutlined} as any,
  props:["width","height","nodeInfo"],
  setup(props) {
    let InterTimer = null as any;
    let CurrentNodeInfo = '' as any
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    TreeMenuRouteStore.$onAction(({ name, args }) => {
      if (name == 'setCoordinateNode' && args.length == 1) { 
        setTimeout(() => {
          CurrentNodeInfo = TreeMenuRouteStore.getCoordinateNode
          clearInterval(InterTimer)
          AllID = GetCurrentNodeID(CurrentNodeInfo)
          InitChart()
        },10);
      }
    });
    let mainBackgroundColor = "rgba(10, 38, 76,1)";
    let alarmLevel1Color = "rgb(212, 37, 23)"; //紧急告警
    let alarmLevel2Color = "rgb(240, 74, 58)"; //主要告警
    let alarmLevel3Color = "rgb(252, 140, 35)"; //次要告警
    let alarmLevel4Color = "rgb(190, 201, 54)"; //提示告警
    let alarmLevel5Color = "rgb(34, 162, 195)"; //通道告警
    let alarmLevel6Color = "rgb(150, 194, 78)"; //正常

    
    const EchartRef = ref(null) as any;
    const EchartRef1 = ref(null) as any;
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    let siteData = [] as any
    let LoadData = [] as any;
    let resizeObserver = null as any;
    let AllID = [] as any;
    let siteAllData = [] as any;
    let flattenTreeInfo = [] as any;
    let chart= null as any;
    let chart1= null as any;
    onMounted(()=>{
      nextTick(()=>{
        Style.value = `width:${Width.value};height:${Height.value}`
        flattenTreeInfo = flattenTree([props.nodeInfo]).filter((item)=>item.TreeNodeType === "ntDevice")
        CurrentNodeInfo = props.nodeInfo
        chart = echarts.init(EchartRef.value);
        chart1= echarts.init(EchartRef1.value);
        AllID = GetCurrentNodeID(CurrentNodeInfo)
        InitChart()
      })
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        const {width} = entries[0].contentRect;
        const prevWidth = chart.getWidth();
        //if (prevWidth !== width) {
          chart.resize();
          chart1.resize();
        //} 
      })
      resizeObserver.observe(EchartRef.value);
    })
    onBeforeUnmount(() => {
      clearInterval(InterTimer)
      resizeObserver.disconnect();
      window.removeEventListener('resize', resizeChart);
       if (chart) {
        chart.clear(); // 销毁 ECharts 实例
        chart1.clear(); // 销毁 ECharts 实例
      }
    });
    function resizeChart() {
      //let chart= echarts.init(EchartRef.value);
      //let chart1= echarts.init(EchartRef1.value);
      if (chart) {
        chart.resize();
        chart1.resize();
      }
    }
    watch(()=>[props.width, props.height], ([newWidth, newHeight]) => {
      if(newWidth != undefined && newHeight != undefined){
        Width.value = newWidth.indexOf('%')!==-1?newWidth:`${newWidth}px`
        Height.value = newHeight.indexOf('%')!==-1?newHeight:`${newHeight}px`
        Style.value = `width:${Width.value};height:${Height.value}`
      }
      
    }, { immediate: true });
    function InitChart(){
      if (InterTimer) {
        clearInterval(InterTimer);
      }
      GetStationLoadRate()
      InterTimer = setInterval(()=>{
        InitChart()
      },60 * 1000)
    }
    //获取负载率
    async function GetStationLoadRate(){
      try{
        let res = await getDeviceLoadRate(props.nodeInfo.DataSetID)
        siteAllData = res.result || []
        // if(siteAllData.length > 0){
        //   InitLoadEchart()
        //   initLoadCountChart()
        // }
        let flag = false;
        for(let i=0;i<siteAllData.length;i++){
          if(AllID.includes(siteAllData[i].StationTreeNodeID)){
            flag = true;
            break;
          }
        }                                                                                                                           
        if(flag){
          await InitLoadEchart()
          await initLoadCountChart()
        }
        
      }catch(err){
        siteAllData = []
        ErrorHandle(err)
        // InitLoadEchart()
        // initLoadCountChart()
      }
    }
    async function InitLoadEchart(){
      siteData = []
      let loadEchart = echarts.init(EchartRef.value)
      let option = {} as any
      siteAllData.forEach(item => {
        if(AllID.includes(item.StationTreeNodeID)){
          let node = flattenTreeInfo.find((it)=>it.TreeNodeID === item.DeviceTreeNodeID)
          if(node){
            let index = node.TreeNodeResData?.EpolicyResourceinfo?.PowerKey || ''
            if(index === ''){
              siteData.push(
                { name:item.StationTreeNodeName, value: item.LoadRate,StationTreeNodeID:item.DeviceTreeNodeID },
              )
            }else{
              siteData.push(
                { name:`${item.StationTreeNodeName}(${index})`, value: item.LoadRate,StationTreeNodeID:item.DeviceTreeNodeID },
              )
            }
          }else{
            siteData.push(
              { name:item.StationTreeNodeName, value: item.LoadRate,StationTreeNodeID:item.DeviceTreeNodeID },
            )
          }
          
        }
      });
      siteData.sort(function (a, b) {
        return a.value - b.value;
      });
      // 站点名称数组，用于 x 轴标签
      let siteNames = siteData.map(function (_, index) {
          return _.name;
      });
      // 空
      let siteNothing = siteData.map(function (_, index) {
          return "";
      });
      // 外框1
      let siteFrame1 = siteData.map(function (_, index) {
        //return siteData[siteData.length-1].value;
        //return siteData[siteData.length-1].value - 0.1;
        return _.value//99.5;
      });
      // 外框2
      let siteFrame2 = siteData.map(function (_, index) {
        //return siteData[siteData.length-1].value;
        return _.value//100;
      });
      // 外框3
      let siteFrame3 = siteData.map(function (_, index) {
          return 0;
      });
      let end = 100 - (5 / siteData.length) * 100;
      option = InitOption(siteData,siteNames,siteNothing,siteFrame1,siteFrame2,siteFrame3,end)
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
    function InitOption(SeriesData,siteNames,siteNothing,siteFrame1,siteFrame2,siteFrame3,end){
      return {
        animation: false,
        grid: {
            width: "80%",
            height: "95%",
            left: '5%',
            top: '5%',
            right: "2%",
            containLabel: true,
        },
        xAxis: [{
            show: false,
            max: 100
        }],
        yAxis: [{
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
            type: 'slider',  // 使用滑动条样式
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
        series: [{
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
                        return floor(params.value, 3) + "%";
                    }
                }
            },
            barWidth: 8,
            itemStyle: {
                normal: {
                    color: function (params) {
                        if (params.value >= 80) {
                            return alarmLevel1Color;
                        } else if (params.value >= 60) {
                            return alarmLevel3Color;
                        }
                        else {
                            return alarmLevel6Color;
                        }
                    },
                }
            },
            z: 2
        }, {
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
        }, {
            name: '外框',
            type: 'bar',
            yAxisIndex: 2,
            barGap: '-100%',
            data: siteFrame2,
            barWidth: 17,
            itemStyle: {
              normal: {
                color: function (params) {
                    if (SeriesData[params.dataIndex].value >= 80) {
                        return alarmLevel1Color;
                    } else if (SeriesData[params.dataIndex].value >= 60) {
                        return alarmLevel3Color;
                    }
                    else {
                        return alarmLevel6Color;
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
                      if (SeriesData[params.dataIndex].value >= 80) {
                          return alarmLevel1Color;
                      } else if (SeriesData[params.dataIndex].value >= 60) {
                          return alarmLevel3Color;
                      }
                      else {
                          return alarmLevel6Color;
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
      LoadData = [0,0,0] 
      siteData.forEach((item)=>{
        if(item.value <= 60){
          LoadData[2] = LoadData[2] + 1
        }else if(item.value > 60 && item.value <= 80){
          LoadData[1] = LoadData[1] + 1
        }else{
          LoadData[0] = LoadData[0] + 1
        }
      })
      // if(siteData.length == 2 && siteData[0].name == "站点0"){
      //   LoadData = [0,0,0] 
      // }else{
      //   siteData.forEach((item)=>{
      //     if(item.value <= 60){
      //       LoadData[2] = LoadData[2] + 1
      //     }else if(item.value > 60 && item.value <= 80){
      //       LoadData[1] = LoadData[1] + 1
      //     }else{
      //       LoadData[0] = LoadData[0] + 1
      //     }
      //   })
      // }
      let loadEchart = echarts.init(EchartRef1.value)
      let option = InitLoadOption(LoadData);
      loadEchart.setOption(option, true, false);
      setTimeout(()=>{
        resizeChart()
      },0)
    }
    function InitLoadOption(SeriesData){
      let option = {}
      return option = {
          animation: false,
          tooltip: { show: false,
           transitionDuration: 0
          },
          xAxis: {
              show: true,
              type: "category",
              data: ["重度负载", "中度负载", "轻度负载"],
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
              top: "17%",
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
                      var colors = [alarmLevel1Color, alarmLevel3Color, alarmLevel6Color];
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
                      var colors = [alarmLevel1Color, alarmLevel3Color, alarmLevel6Color];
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
                          var colors = [alarmLevel1Color, alarmLevel3Color, alarmLevel6Color];
                          return colors[params.dataIndex];
                      },
                  },
              },
          }]
      };
    }
    function BarChartClick(loadEchart){
      loadEchart.on('click', function(params) {
        if (params.componentType === 'series' && params.seriesType === 'scatter') {
          let index = params.dataIndex
          let TreeInfo = TreeMenuRouteStore.getMengageTreeNodeInfos;
          SearchRoute(TreeInfo,siteData[index].StationTreeNodeID)
        }
      });
    }
    return{
     Style,
     EchartRef,
     EchartRef1
    }
    
  },
})
</script>
<style scoped>
 .siteCount{
   display: flex;
   flex-direction: column;
   width: 100%;
   height: 100%;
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
    font-weight: bold;
    background: linear-gradient(to bottom, #0a264d, #409eff);
    transition: background-color 0.5s ease;
    /* 背景色过渡效果 */
  }
  .Echartitle:hover {
   background: linear-gradient(to top, #0a264d, #40aeff);
  }
  .chart{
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
  .chartC1{
    width: 70%;
    height: 100%;
    display: flex;
    justify-content: center;
    /* 水平居中 */
    align-items: center;
  }

  .chartC2{
    width: 30%;
    height: 100%;
    display: flex;
    justify-content: center;
    /* 水平居中 */
    align-items: center;
  }
</style>
