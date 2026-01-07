<template>
  <div class="siteCount" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>告警级别统计</span>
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
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg';
import { isArray } from '@/utils/is';
import { AficationStore } from '@/components/Application/src/AlarmDistribution';
import{ ErrorHandle} from '@/common/common'
import { getQuantityAlarmCount } from '@/api/econf/econf';
import { useRoute } from 'vue-router';
import { transformPathToId } from '@/utils/pathIdTransform';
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
    const datacfgInstance = datacfgStore(); //实例化
    datacfgInstance.$onAction(({ name, args }) => {
      if (name == 'setSystemConfigInfos' && args.length == 1) {
        setTimeout(() => {
          HadleData()
        }, 10);
      }
    });
    const aficationStore = AficationStore()
    aficationStore.$onAction(({name,args}) => {
      if( name == 'setAlarmglobalconfig'){
        setTimeout(()=>{
         InitStaionEchart()
        },50)
      }
    })
    let alarmLevel1Color = "rgb(212, 37, 23)"; //紧急告警
    let alarmLevel2Color = "rgb(240, 74, 58)"; //主要告警
    let alarmLevel3Color = "rgb(252, 140, 35)"; //次要告警
    let alarmLevel4Color = "rgb(190, 201, 54)"; //提示告警
    let alarmLevel5Color = "rgb(34, 162, 195)"; //通道告警

    
    const EchartRef = ref(null) as any;
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    let seriesAlarmData = [] as any
    let resizeObserver = null as any;
    let chart = null as any;
    onMounted(()=>{
      nextTick(()=>{
        Style.value = `width:${Width.value};height:${Height.value}`
        CurrentNodeInfo = props.nodeInfo
        chart = echarts.init(EchartRef.value);
        HadleData()
      })
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        const {width} = entries[0].contentRect;
        //let chart= echarts.init(EchartRef.value);
        // const prevWidth = chart.getWidth();
        //if (prevWidth !== width) {
          chart?.resize();
        //} 
      })
      resizeObserver.observe(EchartRef.value);
    })
    async function HadleData(){
      await SetChartColor()
      await HandleEchartData()
    }
    onBeforeUnmount(() => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', resizeChart);
      if(chart){
        chart.clear()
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
      seriesAlarmData = [];
      let stationChart = echarts.init(EchartRef.value)
      let option = {} as any
      //告警数据统计
      await AlarmCount()
      // 站点名称数组，用于 x 轴标签
      let siteNames = seriesAlarmData.map(function (_, index) {
        return _.name;
      });
      // 空
      let siteNothing = seriesAlarmData.map(function (_, index) {
        return "";
      });
      // 外框3
      let siteFrame3 = seriesAlarmData.map(function (_, index) {
        return 0;
      });
      option = InitOption(seriesAlarmData,siteNames,siteNothing,siteFrame3)
      stationChart.setOption(option); 
    }
    const route = useRoute()
    async function AlarmCount(){
      let nsCriticalNum = 0;let nsMajorNum = 0;let nsMinorNum = 0;let nsHintNum = 0;
      // const {result} = await getQuantityAlarmCount({GroupID: localStorage.getItem('GroupID'),TreeNodeID: transformPathToId(route.path)})
      const {result} = await getQuantityAlarmCount({DataSetID: localStorage.getItem('DataSetID'),TreeNodeID: transformPathToId(route.path)})
      // CurrentAlarmList.forEach(item => {
      //   if(item.QuantityState === 'nsCritical' || item.QuantityState === 'nsCriticalAck'){
          nsCriticalNum = result.TNCriticalCount + result.TNCriticalAckCount
      //   }else if(item.QuantityState === 'nsMajor' || item.QuantityState === 'nsMajorAck'){
          nsMajorNum = result.TNMajorCount + result.TNMajorAckCount
          nsMinorNum = result.TNMinorCount + result.TNMinorAckCount
          nsHintNum = result.TNHintCount + result.TNHintAckCount
      //   }else if(item.QuantityState === 'nsMinor' || item.QuantityState === 'nsMinorAck'){
      //     nsMinorNum++
      //   }else if(item.QuantityState === 'nsHint' || item.QuantityState === 'nsHintAck'){
      //     nsHintNum++
      //   }
      // });
      let AlarmLevel = localStorage.getItem('IsAL')
      if(!AlarmLevel ){
        seriesAlarmData = [
          // { name: "通道告警", value: 0 },
          { name: "提示告警", value: nsHintNum },
          { name: "次要告警", value: nsMinorNum },
          { name: "主要告警", value:nsMajorNum },
          { name: "紧急告警", value: nsCriticalNum },
        ]
      }else{
        if(AlarmLevel === '紧急'){
          seriesAlarmData = [
            { name: "紧急告警", value: nsCriticalNum },
          ]
        }else if(AlarmLevel === "主要"){
          seriesAlarmData = [
            { name: "主要告警", value:nsMajorNum },
            { name: "紧急告警", value: nsCriticalNum },
          ]
        }else if(AlarmLevel === "次要"){
          seriesAlarmData = [
            { name: "次要告警", value: nsMinorNum },
            { name: "主要告警", value:nsMajorNum },
            { name: "紧急告警", value: nsCriticalNum },
          ]
        }else if(AlarmLevel === "提示"){
          seriesAlarmData = [
            // { name: "通道告警", value: 0 },
            { name: "提示告警", value: nsHintNum },
            { name: "次要告警", value: nsMinorNum },
            { name: "主要告警", value:nsMajorNum },
            { name: "紧急告警", value: nsCriticalNum },
          ]
        }
      }
     
    }
    function InitOption(SeriesData,siteNames,siteNothing,siteFrame3){
      let AlarmLevel = localStorage.getItem('IsAL')
      let option = {} as any;
      let color = [] as any;
      if(!AlarmLevel){
        color = [alarmLevel4Color, alarmLevel3Color, alarmLevel2Color, alarmLevel1Color];
      }else if(AlarmLevel === '紧急'){
        color = [ alarmLevel1Color];
      }else if(AlarmLevel === '主要'){
        color = [alarmLevel2Color, alarmLevel1Color];
      }else if(AlarmLevel === '次要'){
        color = [alarmLevel3Color, alarmLevel2Color, alarmLevel1Color];
      }else if(AlarmLevel === '提示'){
        color = [alarmLevel4Color, alarmLevel3Color, alarmLevel2Color, alarmLevel1Color];
      }
      
      return option = {
        animation: false,
        tooltip: {
          show:false,
          transitionDuration: 0
        },
        grid: {
          width: "85%",
          height: "100%",
          left: '8%',
          top: '10%',
          containLabel: true,
        },
        xAxis: [{
          show: false,
          type: "value",
        }],
        yAxis: [
          {
            type: "category",
            axisTick: 'none',
            axisLine: 'none',
            offset: '20',
            axisLabel: {
              textStyle: {
                  color: '#fff',
                  fontSize: '12',
              },
            },
            data: siteNames
          }, 
          {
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
          }, 
          {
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
          }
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
                  offset: [4, 0], // 在右侧偏移 10px，0px 是垂直偏移
                  textStyle: {
                      color: '#fff',
                      fontSize: '12',
                  },
                  formatter: function (params) {
                     if(params.value === 0){
                      return '';
                     }else{
                      return params.value;
                     }
                      
                  },
              },
            },
            barWidth: 10,
            itemStyle: {
              normal: {
                color: function (params) {
                    return color[params.dataIndex];
                },
                barBorderRadius: 5,
                opacity: 0.8,
              }
            },
            //z: 2
          },
          {
            name: '外圆',
            type: 'scatter',
            hoverAnimation: false,
            data: siteFrame3,
            yAxisIndex: 2,
            symbolSize: 17,
            itemStyle: {
              normal: {
                color: function (params) {
                    return color[params.dataIndex];
                },
                opacity: 0.9,
              }
            },
            //z: 2
          }
        ]
    };
    }
    function HandleEchartData(){
      if(CurrentNodeInfo.TreeNodeType == "ntRoot"){//根节点
        CurrentAlarmList = TreeMenuRouteStore.getalarmList
        InitStaionEchart()
      }else{//区域  站  设备  有问题如果统计不对需要得调接口  先使用过滤
        CurrentAlarmList = []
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
        InitStaionEchart()
      }
    }
   async  function SetChartColor(){
      if(isArray(datacfgInstance.getSystemConfigInfos)){
        
      }else{
        const {result} = datacfgInstance.getSystemConfigInfos
        alarmLevel1Color = result.Colors[10].TreeNodeStateColor
        alarmLevel2Color = result.Colors[9].TreeNodeStateColor
        alarmLevel3Color = result.Colors[8].TreeNodeStateColor
        alarmLevel4Color = result.Colors[7].TreeNodeStateColor
       
      }
      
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
