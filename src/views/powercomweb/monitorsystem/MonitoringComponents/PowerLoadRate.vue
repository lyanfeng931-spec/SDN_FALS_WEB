<template>
  <div class="siteCount" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>电源负载率</span>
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
import "echarts-liquidfill";
import { floor } from 'es-toolkit/compat';
export default defineComponent({
  components:{MoreOutlined} as any,
  props:["width","height","nodeInfo","Qinfo"],
  setup(props) { 
    let dataValue = '无效' as any;
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    const checked1 = ref(true);
    const checked2 = ref(false);
    const EchartRef = ref(null) as any;
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    let seriesVoltageLevel = [] as any

    let resizeObserver = null as any;
    let chart = null as any;
    onMounted(()=>{
      nextTick(()=>{
        Style.value = `width:${Width.value};height:${Height.value}`
        InitStaionEchart()
        chart= echarts.init(EchartRef.value);
      })
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        const {width} = entries[0].contentRect;
        //let chart= echarts.init(EchartRef.value);
        // const prevWidth = chart?.getWidth();
        //if (prevWidth !== width) {
          chart?.resize({ width });
        //} 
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
    watch(
      ()=>[props.width, props.height],
      ([newWidth, newHeight]) => {
       
      if(newWidth != undefined && newHeight != undefined){
        Width.value = newWidth.indexOf('%')!==-1?newWidth:`${newWidth}px`
        Height.value = newHeight.indexOf('%')!==-1?newHeight:`${newHeight}px`
        Style.value = `width:${Width.value};height:${Height.value}`
      }
    }, { immediate: true });
    watch(
      ()=>props.Qinfo,
      (data)=>{
        if(data && data.length > 0){
          dataValue = '无效'
          let SOCArr = [] as any;let SOCArrindex = [] as any; let JZarr = [] as any;let JZarrindex = [] as any;
          for(let i=0;i<data.length;i++){
            let item = data[i]
            if(item.NodesName.indexOf('SOC') !== -1 && item.QuantityValid){//&& item.QuantityValid
              SOCArr.push(item.NodesValue)
              SOCArrindex.push(i)
            }
            if(item.NodesName.indexOf('负载率') !== -1 && item.QuantityValid){
              JZarr.push(item.NodesValue)
              JZarrindex.push(i)
            }
            if(i == data.length - 1){
              if(SOCArr.length > 0){//优先显示SOC找一个最大值
                if(Math.max(...SOCArr) === Infinity || Math.max(...SOCArr) === -Infinity || isNaN(Math.max(...SOCArr))){
                  dataValue = '无效'
                }else{
                  let index = SOCArrindex[SOCArr.indexOf(Math.max(...SOCArr))]
                  dataValue = data[index].Block +  Math.max(...SOCArr)
                }
              }else{//负载率找一个最大值
                if(Math.max(...JZarr) === Infinity || Math.max(...JZarr) === -Infinity || isNaN(Math.max(...JZarr))){
                  dataValue = '无效'
                }else{
                  let index = JZarrindex[JZarr.indexOf(Math.max(...JZarr))]
                  dataValue = data[index].Block + Math.max(...JZarr)
                }
              }
            }
          }
          //SOCArr = data.filter((item)=>item.NodesName.indexOf('SOC') !== -1).map((item)=>item. NodesValue && item.QuantityValid)
          //JZarr = data.filter((item)=>item.NodesName.indexOf('负载率') !== -1).map((item)=>item. NodesValue && item.QuantityValid)
          InitStaionEchart()
        }
      },
      {deep:true}
    )
    function handleMenuClick(event){
      const {key} = event
      if(key == "1"){
        checked1.value = true;
        checked2.value = false;
        InitStaionEchart()
      }else if(key == "2"){//按照电压等级
        checked1.value = false;
        checked2.value = true;
      }
    }
    async function InitStaionEchart(){
      let stationChart = echarts.init(EchartRef.value)
      let option = {} as any
      seriesVoltageLevel = []
      option = InitOption(seriesVoltageLevel)
      stationChart.setOption(option,true,false);
    }
    function InitOption(SeriesData){
      let option = {} as any;
      return option = {
        animation: false,
        series: [
          {
            type: 'liquidFill',
            radius: '68%',
            center: ['50%', '50%'],
            color: ['#10B9FF', '#10B9FF', '#10B9FF'], //水波
            data: (dataValue === '无效')?[0,0,0]:[dataValue / 100, dataValue / 100, dataValue / 100], // data个数代表波浪数
            backgroundStyle: {
                borderWidth: 1,
                color: 'transparent'
            },
            label: {
              //fontSize: 25,
              normal: {
                  formatter: function (value) {
                    if(dataValue === '' || dataValue === '无效'){
                      return '无效';
                    }else{
                      if(dataValue.indexOf('♦') !== -1){
                        dataValue = dataValue.replace('♦','')
                        return '♦' + floor(dataValue, 3) + '%';
                      }else{
                        return floor(dataValue, 3) + '%';
                      }
                      
                    }
                  },
                  textStyle: {
                    fontSize: 16,
                  },
                },
            },
            outline: {
              show: true,
              itemStyle: {
                  borderColor: '#10B9FF',
                  borderWidth: 2
              },
              borderDistance: 3
            }
          },
          {
            name: '外层细环',
            type: 'pie',
            radius: ['74%', '74.5%'],
            center: ["50%", "50%"],
            hoverAnimation: false,
            itemStyle: {
                normal: {
                    label: {
                        show: false,
                    },
                }
            },
            data: [{
                value: 100,
                itemStyle: {
                    normal: {
                        color: "#10B9FF",
                    }
                }
            }]
          },
          {
            name: '外层粗环',
            type: 'pie',
            radius: ['72%', '76.5%'],//使得细环位于粗环中间
            center: ["50%", "50%"],
            hoverAnimation: false,
            itemStyle: {
              normal: {
                label: {
                    show: false,
                },
              }
            },
            data: [{
                value: (dataValue === '无效')?'无效':dataValue,
                itemStyle: {
                  normal: {
                    color: "#10B9FF"
                  }
                }
            },
            {
              value:(dataValue === '无效')?'无效':100 - dataValue,
              itemStyle: {
                normal: {
                    color: 'transparent',
                }
              }
            }
            ]
          },
        ]
      };
    }
    return{
     Style,
     EchartRef,
     checked1,
     checked2,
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
    /* height: 90%; */
    height: calc(100% - 21px);
    /* width: 15vw;
    height: 22vh; 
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
