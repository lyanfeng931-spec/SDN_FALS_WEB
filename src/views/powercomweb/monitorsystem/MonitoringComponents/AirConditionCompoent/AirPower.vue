<template>
  <div class="siteCount" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>空调电源</span>
      <span></span>
    </div>
    <div ref="EchartRef" class="chart"></div>
  </div>
</template>
<script lang="ts">
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
import * as echarts from 'echarts';
export default defineComponent({
  props:["width","height","nodeInfo","QuanitiyInfo"],
  setup(props) {
    const EchartRef = ref(null) as any;
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    let resizeObserver = null as any;
    onMounted(()=>{
      Style.value = `width:${Width.value};height:${Height.value}`
      nextTick(()=>{
        InitEchart()
      })
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        const {width} = entries[0].contentRect;
        let chart= echarts.init(EchartRef.value);
        const prevWidth = chart.getWidth();
        //if (prevWidth !== width) {
          chart.resize();
        //} 
      })
      resizeObserver.observe(EchartRef.value);
    })
    onBeforeUnmount(() => {
       resizeObserver.disconnect();
      window.removeEventListener('resize', resizeChart);
    });
    watch(
      ()=>props.QuanitiyInfo,
      (data)=>{
        HandleData(data)
      },
      {deep:true}
    )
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
    async function InitEchart(voltageA=0,voltageB=0,voltageC=0){
      let Echart = echarts.init(EchartRef.value)
      let option = InitOption(voltageA,voltageB,voltageC)
      Echart.setOption(option,true,false)
    }
    function InitOption(voltageA,voltageB,voltageC){
      let scaleData = [{
          'name': 'A相电压',
          'value': voltageA,
          'radius1': ['34%', '34%'],
          'radius2': '50%',
      }, {
          'name': 'B相电压',
          'value': voltageB,
          'radius1': ['44%', '44%'],
          'radius2': '60%',
      }, {
          'name': 'C相电压',
          'value': voltageC,
          'radius1': ['54%', '54%'],
          'radius2': '70%',
      },
      ];
      let placeHolderStyle = {
          normal: {
              label: {
                  show: false
              },
              labelLine: {
                  show: false
              },
              color: 'rgba(0, 0, 0, 0)',
              borderColor: 'rgba(0, 0, 0, 0)',
              borderWidth: 0
          }
      };
      let seriesObj = [] as any;
      let color = ['#FF647C', '#FFBE75', '#3EE2A5', '#6C77FD']
      for (let i = 0; i < scaleData.length; i++) {
          seriesObj.push({
              name: '',
              type: 'pie',
              radius: scaleData[i].radius1,
              center: ['70%', '50%'],
              hoverAnimation: false,
              itemStyle: {
                  normal: {
                      label: {
                          show: false,
                          color: '#ddd',
                      },
                  }
              },
              data: [{
                  value: scaleData[i].value,
                  name: scaleData[i].name,
                  itemStyle: {
                      normal: {
                          borderWidth: 5,
                          borderColor: color[i]
                      }
                  }
              }, {
                  value: 70,
                  name: '',
                  itemStyle: placeHolderStyle
              }]
          }, {
              name: '',
              type: 'gauge',
              detail: false,
              splitNumber: 10, //刻度数量
              radius: scaleData[i].radius2, //图表尺寸
              center: ['70%', '50%'],
              startAngle: 0, //开始刻度的角度
              endAngle: -356, //结束刻度的角度
              axisLine: {
                  show: false,
                  lineStyle: {
                      width: 0,
                      shadowBlur: 0,
                  }
              },
              axisTick: {
                  show: true,
                  lineStyle: {
                      color: 'rgba(220,220,220,0.5)',
                      width: 5
                  },
                  length: 5,
                  splitNumber: 5
              },
              splitLine: {
                  show: false,
                  length: 5,
                  lineStyle: {
                      color: 'rgba(220,220,220,0.1)',
                  }
              },
              axisLabel: {
                  show: false
              },
          });
      }
      return {
          color: color,
          tooltip: {
              show: false
          },
          legend: {
              orient: 'vertical',
              left: '10%',
              top: 'center',
              itemGap: 60,
              icon: 'circle', // 设置图例图标为圆圈
              itemWidth: 20, // 图例图标的宽度
              itemHeight: 20, // 图例图标的高度
              data: ['A相电压', 'B相电压', 'C相电压'],
              show: true,
              textStyle: {
                  color: '#fff',
                  fontSize: 16,
              },
              formatter: function (name) {
                  if (name === 'A相电压') {
                      return ' ' + name + ': ' + voltageA + ' V';
                  }
                  else if (name === 'B相电压') {
                      return ' ' + name + ': ' + voltageB + ' V';
                  }
                  else {
                      return ' ' + name + ': ' + voltageC + ' V';
                  }
              },
          },
          toolbox: {
              show: false
          },
          series: seriesObj
      }
    }
    function HandleData(data){
        let V1 = data.find(item => item.NodesName.indexOf(`A相电压`) !== -1 && item.QuantityTypeString == '遥测')
        let V2 =  data.find(item => item.NodesName.indexOf(`B相电压`) !== -1 && item.QuantityTypeString == '遥测')
        let V3 =   data.find(item =>item.NodesName.indexOf(`C相电压`) !== -1 && item.QuantityTypeString == '遥测') 
        let A = '无效' as any; let B = '无效' as any;let C = '无效' as any;
        if(V1 && V1.QuantityValid){
          A = V1.Block + V1.NodesValue
        }
        if(V2 && V2.QuantityValid){
          B = V2.Block + V2.NodesValue
        }
        if(V3 && V3.QuantityValid){
          C= V3.Block + V3.NodesValue
        }
        InitEchart(A,B,C)
      
      // for(let i=0;i<100;i++){
      //   if(
      //     data.find(item => item.NodesName === `空调交流屏交流输入${i+1}路A相电压`) &&
      //     data.find(item => item.NodesName === `空调交流屏交流输入${i+1}路B相电压`) &&
      //     data.find(item => item.NodesName === `空调交流屏交流输入${i+1}路C相电压`) 
      //   ){
      //     if(
      //       data.find(item => item.NodesName === `空调交流屏交流输入${i+1}路A相电压`).NodesValue !==0 &&
      //       data.find(item => item.NodesName === `空调交流屏交流输入${i+1}路B相电压`).NodesValue !==0 && 
      //       data.find(item => item.NodesName === `空调交流屏交流输入${i+1}路C相电压`).NodesValue !==0 
      //     ){
      //       let A = data.find(item => item.NodesName === `空调交流屏交流输入${i+1}路A相电压`).NodesValue
      //       let B = data.find(item => item.NodesName === `空调交流屏交流输入${i+1}路B相电压`).NodesValue
      //       let C = data.find(item => item.NodesName === `空调交流屏交流输入${i+1}路C相电压`).NodesValue
      //       InitEchart(A,B,C)
      //       break;

      //     }
      //   }
      // }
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

