<template>
  <div class="siteCount" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>电源告警统计</span>
      <span></span>
    </div>
    <div ref="EchartRef" class="chart"></div>
    </div>
</template>
<script lang="ts">
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
import { MoreOutlined } from '@ant-design/icons-vue';
import * as echarts from 'echarts';
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute';
export default defineComponent({
  components:{MoreOutlined} as any,
  props:["width","height","nodeInfo"],
  setup(props) {
    let CurrentAlarmList = [] as any
    let CurrentNodeInfo = '' as any
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    TreeMenuRouteStore.$onAction(({ name, args }) => {//告警监听
      if (name == 'setAlarmlist' && args.length == 1) { 
          setTimeout(() => {
            HandleEchartData()
          },50);
      }else if (name == 'setCoordinateNode' && args.length == 1) { 
        setTimeout(() => {
          CurrentNodeInfo = TreeMenuRouteStore.getCoordinateNode
          HandleEchartData()
        },10);
      }
    });
    let chartPart4Color = "rgb(255, 97, 99)";

    
    const EchartRef = ref(null) as any;
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    let seriesAlarmData = [] as any
    let Xdata = [] as any;
    let resizeObserver = null as any;
    let chart = null as any;
    onMounted(()=>{
      nextTick(()=>{
        Style.value = `width:${Width.value};height:${Height.value}`
        CurrentNodeInfo = props.nodeInfo
        chart= echarts.init(EchartRef.value);
        HandleEchartData()
      })
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        const {width} = entries[0].contentRect;
        //let chart= echarts.init(EchartRef.value);
        // const prevWidth = chart.getWidth();
        //if (prevWidth !== width) {
          chart?.resize({ width });
       // } 
      })
      resizeObserver.observe(EchartRef.value);
    })
    onBeforeUnmount(() => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', resizeChart);
      if (chart) {
        chart.clear();
      }
    });
    function resizeChart() {
      //let chart= echarts.init(EchartRef.value);
      if (chart) {
        chart.resize();
      }
    }
    watch(()=>[props.width, props.height], ([newWidth, newHeight]) => {
      if(newWidth != undefined && newHeight != undefined){
        Width.value = newWidth.indexOf('%')!==-1?newWidth:`${newWidth}px`
        Height.value = newHeight.indexOf('%')!==-1?newHeight:`${newHeight}px`
        Style.value = `width:${Width.value};height:${Height.value}`
      }
     
    }, { immediate: true });
    async function InitStaionEchart(){
      let stationChart = echarts.init(EchartRef.value)
      let option = {} as any
      // seriesAlarmData = [100, 50, 20, 100, 50, 20, 110];//模拟数据
      // Xdata=["交流", "整流", "直流", "蓄电池", "开关", "熔丝", "线缆"]
      // 站点名称数组，用于 x 轴标签
     
      option = InitOption(seriesAlarmData,Xdata)
      stationChart.setOption(option);
      setTimeout(()=>{
        resizeChart()
      },0)
      
    }
    function InitOption(SeriesData,Xdata){
      let option = {} as any;
      return  option ={
        animation: false,
        tooltip: { show: false, transitionDuration: 0},
        color: [chartPart4Color],
        xAxis: {
          show: true,
          type: "category",
          data: Xdata,
          axisLabel: {
            // 文本样式
            color: "#fff", // 文本颜色
            fontSize: 11, // 文本字体大小
            rotate: 30,
            margin: 20, //刻度标签与轴线之间的距离
          },
          axisLine: {
            show: false,
          },
          axisTick: {
              show: false // 隐藏轴刻度
          }
        },
        yAxis: {
          show: false,
          type: "value",
        },
        grid: {
          width: "95%",
          height: "85%",
          top: "30px",
          left: "center",
          containLabel: true,
        },
        series: [
          {
            name: '上方圆',
            type: 'pictorialBar',
            symbolSize: [18, 9],
            symbolOffset: [0, -5],
            z: 12,
            symbolPosition: 'end',
            data: SeriesData
          }, 
          {
            name: '下方圆',
            type: 'pictorialBar',
            symbolSize: [18, 9],
            symbolOffset: [0, 5],
            z: 12,
            data: SeriesData
         }, 
         {
            name: '下圈1',
            type: 'pictorialBar',
            symbolSize: [25, 15],
            symbolOffset: [0, 15],
            z: 11,
            itemStyle: {
              normal: {
                color: 'transparent',
                borderColor: chartPart4Color,
                borderWidth: 20
              }
            },
            data: SeriesData
        }, 
        {
            name: '下圈2',
            type: 'pictorialBar',
            symbolSize: [32, 20],
            symbolOffset: [0, 15],
            z: 10,
            itemStyle: {
                normal: {
                    color: 'transparent',
                    borderColor: chartPart4Color,
                    borderType: 'dashed',
                    borderWidth: 10
                }
            },
            data: SeriesData
        }, 
        {
            type: 'bar',
            itemStyle: {
                normal: {
                    opacity: 0.8
                }
            },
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
            data: SeriesData
        }]
      };
    }
    function HandleEchartData(){
      //seriesAlarmData = [0, 0, 0, 0, 0, 0, 0];
      seriesAlarmData = [0, 0, 0, 0];
      CurrentAlarmList = []
      Xdata=["交流", "整流", "直流", "蓄电池"]
       if(CurrentNodeInfo.TreeNodeType == "ntRoot"){//根节点
        CurrentAlarmList = TreeMenuRouteStore.getalarmList
      }else{//区域  站  设备
        // CurrentAlarmList = TreeMenuRouteStore.getalarmList.filter((item)=>
        //   item.TreeNodeID === props.nodeInfo.TreeNodeID ||
        //   item.areaId === props.nodeInfo.TreeNodeID ||
        //   item.deviceId === props.nodeInfo.TreeNodeID ||
        //   item.roomId === props.nodeInfo.TreeNodeID ||
        //   item.siteId === props.nodeInfo.TreeNodeID 
        // )
        TreeMenuRouteStore.getalarmList.forEach((item)=>{
          if(CurrentNodeInfo.TreeNodeID.length < item.TreeNodeID.length ){
            if(CurrentNodeInfo.TreeNodeID === item.TreeNodeID.substring(0, CurrentNodeInfo.TreeNodeID.length)){
              CurrentAlarmList.push(item)
            } 
          }else{
            if(item.TreeNodeID === CurrentNodeInfo.TreeNodeID ||
              item.areaId === CurrentNodeInfo.TreeNodeID ||
              item.deviceId === CurrentNodeInfo.TreeNodeID ||
              item.roomId === CurrentNodeInfo.TreeNodeID ||
              item.siteId === CurrentNodeInfo.TreeNodeID ){
              CurrentAlarmList.push(item)
            }
          }
        })
      }
      CurrentAlarmList.forEach((item)=>{
        if(item.deviceType.indexOf('电源') != -1){
          if(item.QuantityName.indexOf('交流') != -1){
            seriesAlarmData[0] = seriesAlarmData[0] + 1
          }else if(item.QuantityName.indexOf('整流') != -1){
            seriesAlarmData[1] = seriesAlarmData[1] + 1
          }else if(item.QuantityName.indexOf('直流') != -1){
            seriesAlarmData[2] = seriesAlarmData[2] + 1
          }else if(item.QuantityName.indexOf('蓄电池') != -1){
            seriesAlarmData[3] = seriesAlarmData[3] + 1
          }
          // else if(item.QuantityName.indexOf('开机') != -1 || item.QuantityName.indexOf('关机') != -1){
          //   seriesAlarmData[4] = seriesAlarmData[4] + 1
          // }else if(item.QuantityName.indexOf('熔丝') != -1){
          //   seriesAlarmData[5] = seriesAlarmData[5] + 1
          // }else if(item.QuantityName.indexOf('线缆') != -1){
          //   seriesAlarmData[6] = seriesAlarmData[6] + 1
          // }
        }
      })
      InitStaionEchart()
    }
    return{
     Style,
     EchartRef,
    }
    
  },
})
</script>
<style scoped>
 .siteCount{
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
    font-weight: bold;
    background: linear-gradient(to left, #409eff, #0a264d);
    transition: background-color 0.5s ease;
    /* 背景色过渡效果 */
  }
  .Echartitle:hover {
    background: linear-gradient(to right, #409eff, #0a264d);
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
</style>
