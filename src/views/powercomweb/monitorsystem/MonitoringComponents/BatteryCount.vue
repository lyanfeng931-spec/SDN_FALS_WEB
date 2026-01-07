<template> 
  <div class="siteCount" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>蓄电池统计</span>
      <a-dropdown-button class="dropdownButton" :getPopupContainer="trigger => trigger.parentNode">
          <template #overlay>
            <a-menu  style="background-color: #0a264c;">
              <a-menu-item key="1" class="custom-menu-item">
                <a-checkbox v-model:checked="checked1" disabled></a-checkbox>
                <sapn @click="handleMenuClick('1')">按照品牌</sapn>
              </a-menu-item>
              <a-menu-item key="2" class="custom-menu-item">
                  <a-checkbox v-model:checked="checked2" disabled></a-checkbox>
                  <sapn @click="handleMenuClick('2')">按照工作状态</sapn>
              </a-menu-item>
              <a-menu-item key="3" class="custom-menu-item">
                  <a-checkbox v-model:checked="checked3" disabled></a-checkbox>
                  <sapn @click="handleMenuClick('3')">按照电压</sapn>
              </a-menu-item>
            </a-menu>
          </template>
          <template #icon>
            <MoreOutlined class="MoreOutlined" />
          </template>
      </a-dropdown-button>
    </div>
    <div ref="EchartRef" class="chart"></div>
    </div>
</template>
<script lang="ts">
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick,} from 'vue'
import { MoreOutlined } from '@ant-design/icons-vue';
import * as echarts from 'echarts';
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute';
import {DeviceTypeMap,ErrorHandle,renderEchartsTooltip} from '@/common/common'
import {flattenTree} from '@/store/modules/handlemanagecfgdata';
export default defineComponent({
  components:{MoreOutlined} as any,
  props:["width","height","nodeInfo"],
  setup(props) {
    let CurrentNodeInfo = '' as any
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    TreeMenuRouteStore.$onAction(({ name, args }) => {
      if (name == 'setCoordinateNode' && args.length == 1) { 
        setTimeout(() => {
          CurrentNodeInfo = TreeMenuRouteStore.getCoordinateNode
          InitStaionEchart()
        },10);
      }
    });
    let chartPart1Color = "rgb(116, 193, 207)"; // 替换为亮青色（Bright Cyan）
    let chartPart2Color = "rgb(248, 222, 126)"; // 替换为杏黄色（Apricot Yellow）
    let chartPart3Color = "rgb(255, 255, 114)"; // 替换为柠檬黄（Lemon Yellow）
    let chartPart4Color = "rgb(255, 97, 99)";  // 替换为海棠红（Begonia Red）
    let chartPart5Color = "rgb(0, 188, 212)";  // 替换为天蓝色（Sky Blue）
    let chartPart6Color = "rgb(127, 255, 0)";  // 替换为鲜绿色（Fresh Green
    const checked1 = ref(true);
    const checked2 = ref(false);
    const checked3 = ref(false);
    const EchartRef = ref(null) as any;
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    let seriesBand = [] as any//品牌

    let seriesWorkState = [] as any;//工作状态

    let seriesVleve = [] as any;//电压等级
    let resizeObserver = null as any;
    onMounted(()=>{
      nextTick(()=>{
        Style.value = `width:${Width.value};height:${Height.value}`
        CurrentNodeInfo = props.nodeInfo
        InitStaionEchart()
      })
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        const {width} = entries[0].contentRect;
        let chart= echarts.init(EchartRef.value);
        const prevWidth = chart.getWidth();
        //if (prevWidth !== width) {
          chart.resize({ width });
        //} 
      })
      resizeObserver.observe(EchartRef.value);
    })
    onBeforeUnmount(() => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', resizeChart);
      let chart= echarts.init(EchartRef.value);
      if (chart) {
        chart.clear(); // 销毁 ECharts 实例
      }
    });
    function resizeChart() {
      let chart= echarts.init(EchartRef.value);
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
    function handleMenuClick(key){
      //const {key} = event
      if(key == "1"){//按照地区
        checked1.value = true;
        checked2.value = false;
        checked3.value = false;
      }else if(key == "2"){//按照电压等级
        checked1.value = false;
        checked2.value = true;
        checked3.value = false;
      }else if(key == "3"){
        checked1.value = false;
        checked2.value = false;
        checked3.value = true;
      }
      InitStaionEchart()
    }
    async function InitStaionEchart(){
      let TreeInfo = flattenTree([CurrentNodeInfo]).filter((item)=>item.TreeNodeType === "ntDevice")
      let stationChart = echarts.init(EchartRef.value)
      let option = {} as any
      if(checked1.value){//默认按照品牌
        seriesBand = []
        let BrandArray = [] as any
        TreeInfo.forEach(item => {
          if(item.TreeNodeResData !== undefined && item.TreeNodeResData !== null && item.TreeNodeResData !== ''){
            if(item.TreeNodeResData.EpolicyResourceinfo !== undefined && item.TreeNodeResData.EpolicyResourceinfo !== null && item.TreeNodeResData.EpolicyResourceinfo !== ''){
              if(item.TreeNodeResData.EpolicyResourceinfo.DeviceType && item.TreeNodeResData.EpolicyResourceinfo.DeviceType === "701"){
                if(item.TreeNodeResData.EpolicyResourceinfo.DeviceBand && item.TreeNodeResData.EpolicyResourceinfo.DeviceBand !== ''){
                  BrandArray.push(item.TreeNodeResData.EpolicyResourceinfo.DeviceBand)
                }
                // else{
                //   BrandArray.push('其他')
                // }  
              }
            }
          }
        });
        seriesBand = ResultCount(BrandArray)
        option = InitOption(seriesBand)
        stationChart.setOption(option);
      }else if(checked2.value){//没有接口
        seriesWorkState =[]
        TreeMenuRouteStore.GetStorageBatteryStateCount(CurrentNodeInfo.DataSetID,CurrentNodeInfo.TreeNodeID).then((res)=>{
          if(res.result.length > 0){
            for(let i=0;i<res.result.length;i++){
              seriesWorkState.push(
                {
                  value: res.result[i].StateCount, name: res.result[i].StateTypeString
                }
              )
              if( i== res.result.length - 1){
                option = InitOption(seriesWorkState)
                stationChart.setOption(option);
              }
            }
          }else{
            seriesWorkState =[]
            option = InitOption(seriesWorkState)
            stationChart.setOption(option);
          }
        }).catch((err)=>{
          ErrorHandle(err)
          seriesWorkState =[]
          option = InitOption(seriesWorkState)
          stationChart.setOption(option);
        })
       
      }else if(checked3.value){//电压等级
        seriesVleve = []
        let TypeArray = [] as any
        TreeInfo.forEach(item => {
          if(item.TreeNodeResData !== undefined && item.TreeNodeResData !== null && item.TreeNodeResData !== ''){
            if(item.TreeNodeResData.EpolicyResourceinfo !== undefined && item.TreeNodeResData.EpolicyResourceinfo !== null && item.TreeNodeResData.EpolicyResourceinfo !== ''){
              if(item.TreeNodeResData.EpolicyResourceinfo.DeviceType && item.TreeNodeResData.EpolicyResourceinfo.DeviceType === "701"){
                if(item.TreeNodeResData.EpolicyResourceinfo.DeviceBatteryVlevel && item.TreeNodeResData.EpolicyResourceinfo.DeviceBatteryVlevel !== ''){
                  TypeArray.push(item.TreeNodeResData.EpolicyResourceinfo.DeviceBatteryVlevel)
                }
                // else{
                //   TypeArray.push('其他')
                // }  
              }
            }
          }
        });
        seriesVleve = ResultCount(TypeArray)
        option = InitOption(seriesVleve)
        stationChart.setOption(option);
      }
      
      setTimeout(()=>{
        resizeChart()
      },0)
    }
    function InitOption(SeriesData){
      let option = {} as any;
      return option = {
          animation: false,
          tooltip:renderEchartsTooltip(SeriesData,'套'),
          color: [chartPart1Color, chartPart2Color, chartPart3Color, chartPart4Color, chartPart5Color, chartPart6Color,],
          legend: {
            orient: "vertical",
            left: "left",
            top: "center",
            show: false,
          },
          series: [
            {
              type: "pie",
              radius: "70%",
              data: SeriesData,
              label: {
                show: true, // 显示标签
                textStyle: {
                  // 文本样式
                  color: "#fff", // 文本颜色
                  fontSize: 12, // 文本字体大小
                },
              },
            },
          ],
      };
    }
     function ResultCount(names){
      const countMap = names.reduce((acc, name) => {
        if (acc[name]) {
          acc[name]++;
        } else {
          acc[name] = 1;
        }
        return acc;
      }, {});
      // 将计数结果转换为所需的格式
      const result = Object.keys(countMap).map(key => {
        return { value: countMap[key], name: key };
      });
      return result
    }
    return{
     Style,
     EchartRef,
     checked1,
     checked2,
     checked3,
     handleMenuClick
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

    background: linear-gradient(to right, #409eff, #0a264d);
    transition: background-color 0.5s ease;
    /* 背景色过渡效果 */
  }
  .Echartitle:hover {
    background: linear-gradient(to left, #409eff, #0a264d);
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
  :deep(.dropdownButton .ant-btn ){
    border: none; 
    background-color: transparent;
  }
  :deep(.custom-menu-item){
    color: #fff !important;
    background-color: #0a264c !important;
  }
  :deep(.ant-checkbox-wrapper-disabled .ant-checkbox-inner) {
    background-color: #0960bd;
    border-color: #0960bd;
  } 
  :deep(.ant-checkbox-wrapper-disabled .ant-checkbox-checked .ant-checkbox-inner::after) {
    border-color: white !important; /* 覆盖对钩的颜色 */
  }
</style>
