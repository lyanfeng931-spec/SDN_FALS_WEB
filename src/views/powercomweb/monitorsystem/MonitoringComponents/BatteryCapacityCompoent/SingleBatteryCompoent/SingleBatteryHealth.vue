<template>
   <div class="Title" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>健康度</span>
      <span></span>
    </div>
    <div ref="EchartRef" class="chart"></div>
  </div>
</template>
<script lang="ts">
import * as echarts from 'echarts';
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
export default defineComponent({
  props:["width","height","nodeInfo","group",'QINFO'],
  setup(props) {
    let dataValue = 0 as any
    let resizeObserver = null as any;
    let CurrentNodeInfo = '' as any
    const EchartRef = ref(null) as any;
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    let Chart = null as any;
    onMounted(()=>{
      nextTick(()=>{
        Chart = echarts.init(EchartRef.value)
        dataValue = 0
        Style.value = `width:${Width.value};height:${Height.value}`
        CurrentNodeInfo = props.nodeInfo
        InitChart()
      })
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        const {width} = entries[0].contentRect;
        //let chart= echarts.init(EchartRef.value);
        const prevWidth = Chart.getWidth();
        //if (prevWidth !== width) {
          Chart.resize();
        //} 
      })
      resizeObserver.observe(EchartRef.value);
     
    })
    onBeforeUnmount(() => {
     resizeObserver.disconnect();
      window.removeEventListener('resize', resizeChart);
      //let chart= echarts.init(EchartRef.value);
      Chart.clear()
    });
    function resizeChart() {
      //let chart= echarts.init(EchartRef.value);
      if (Chart) {
        Chart.resize();
      }
    }
    watch(
      ()=>props.QINFO,
      (data)=>{
          if(data.length > 0){
            dataValue = 0;
            for (const item of props.QINFO) {
              if (item.NodesName.indexOf('电池组SOH') !== -1 && item.NodeType === '遥测') {
                if(item.QuantityValid){
                  dataValue = item.NodesValue;
                }else{
                  dataValue = '无效';
                }
                
                break; // 退出循环
              }
            }
            InitChart()
          } 
      },
      {deep:true}
    )
    watch(
      ()=>[props.width, props.height],
      ([newWidth, newHeight]) => {
       
      if(newWidth != undefined && newHeight != undefined){
        Width.value = newWidth.indexOf('%')!==-1?newWidth:`${newWidth}px`
        Height.value = newHeight.indexOf('%')!==-1?newHeight:`${newHeight}px`
        Style.value = `width:${Width.value};height:${Height.value}`
      }
    }, { immediate: true });
    function InitChart(){
      //let Chart = echarts.init(EchartRef.value)
      let option = InitOption()
      Chart.setOption(option,true,false)

    }
    function InitOption(){
      let liquidColor = '#10B9FF'
      if(dataValue >=80){
        liquidColor = '#10B9FF'
      }else if(dataValue < 80 && dataValue >=60){
        liquidColor = 'orange'
      }else{
        liquidColor = 'red'
      }
      return {
        animation: false,
        series: [
          {
              type: 'liquidFill',
              radius: '58%',
              center: ['50%', '50%'],
              color: [liquidColor, liquidColor, liquidColor], //水波
              data:(dataValue === '无效')?[0,0,0]:[dataValue / 100, dataValue / 100, dataValue / 100], // data个数代表波浪数
              backgroundStyle: {
                borderWidth: 1,
                color: 'transparent'
              },
              label: {
                normal: {
                  // textStyle: {
                  color: 'yellow',
                  insideColor: '#fff',
                  fontSize: 20,
                  formatter: function (value) {
                    if(dataValue == '' || dataValue == '无效') return '无效'
                    if (!Number.isInteger(dataValue)) {
                        return dataValue.toFixed(2) + '%';  // 保留两位小数
                      }
                    return dataValue + '%';
                  },

                }
              },
              outline: {
                show: true,
                itemStyle: {
                    borderColor: liquidColor,
                    borderWidth: 2
                },
                borderDistance: 3
              }
          },
          {
              name: '外层细环',
              type: 'pie',
              radius: ['66%', '68%'],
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
                          color: liquidColor,
                      }
                  }
              }]
          },
          {
              name: '外层粗环',
              type: 'pie',
              radius: ['65%', '69%'],//使得细环位于粗环中间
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
                  value:(dataValue === '无效')?'无效':dataValue,
                  itemStyle: {
                      normal: {
                          color: liquidColor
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
      EchartRef
     
      

    }
    
  },
})
</script>
<style scoped>
.Title{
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
   
    align-items: center;
    /* 垂直居中 */
    border-radius: 5px;
    background-color: rgba(255, 255, 255, 0.05);
  }
</style>
