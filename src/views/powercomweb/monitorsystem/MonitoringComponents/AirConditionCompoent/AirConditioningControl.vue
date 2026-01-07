<template>
  <div class="siteCount" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>空调控制</span>
      <span></span>
    </div>
    <div class="EcharContainer">
      <div ref="EchartRef" class="chart"></div>
      <div  class="AirCotrl">
        <div class="AirCotrlDiv"></div>
        <div class="AirCotrlDiv" @click="WDKZ">
          <span />
          <img src="../images/controlAirConditionTemperature.svg" class="imgBtn"  />
          <span class="span">温度调节</span>
          <span />
          <span />
        </div>
        <div class="AirCotrlDiv" @click="KGKZ">
          <span />
          <img src="../images/controlAirConditionState.svg" class="imgBtn" />
          <span class="span">开关控制</span>
          <span />
          <span />
        </div>
        <div class="AirCotrlDiv" @click="MSKZ">
          <span />
          <img src="../images/controlAirConditionMode.svg" class="imgBtn"/>
          <span class="span">模式调节</span>
          <span />
          <span />
        </div>
        <div class="AirCotrlDiv"></div>


      </div>
    </div>
    
  </div>
  <AMRemoteYTYK
    @register="registerAMRemoteYTYK"
    :YTYKInfo="YTYKInfo"
    :YKYType="YKYType"
  ></AMRemoteYTYK>
</template>
<script lang="ts">
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
import * as echarts from 'echarts';
import { useModal ,BasicModal} from '@/components/Modal';
import AMRemoteYTYK from '@/views/powercomweb/datacfg/AMconfig/components/AMRemoteYTYK.vue';
import { message } from 'ant-design-vue';
export default defineComponent({
  props:["width","height","nodeInfo","QuanitiyInfo"],
  components:{AMRemoteYTYK},
  setup(props) {
    const YKYType = ref('') as any;
    const YTYKInfo = ref(null) as any;
    const [registerAMRemoteYTYK, { openModal: openAMRemoteYTYK }] = useModal();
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
    watch(
      ()=>props.QuanitiyInfo,
      (data)=>{
        if(data && data.length > 0){
          data.forEach(item => {
            if(item.NodesName.indexOf("室内温度")!= -1 && item.NodeType == "遥测"){
              InitEchart(item.NodesValue,item.Block)
              return;
            }
          });
        }
      },
      {deep:true}
    )
    async function InitEchart(demoValue=0,Block=""){
      let Echart = echarts.init(EchartRef.value)
      let option = InitOption(demoValue,Block)
      Echart.setOption(option)
    }
    function InitOption(demoValue,Block){
      return {
          title: {
              text: '室内温度',
              textStyle: {
                fontSize: 15,
                color: '#fff',
              },
              left: 'center',
              bottom: '10%',
          },
          series: (function () {
            let result = [] as any;
            result.push(
              {
                  name: '背景圈',
                  type: 'gauge',
                  radius: '65%',
                  startAngle: 220,
                  endAngle: -40,
                  axisLine: { // 坐标轴线
                      lineStyle: { // 属性lineStyle控制线条样式
                          color: [
                              [
                                  1, new echarts.graphic.LinearGradient(
                                      0, 1, 0, 0, [{
                                          offset: 0,
                                          color: 'rgba(2,37,51,0)',
                                      }, {
                                          offset: 0.3,
                                          color: 'rgba(2,37,51,0.5)',
                                      },
                                      {
                                          offset: 1,
                                          color: 'rgba(2,37,51,0.8)',
                                      }
                                  ]
                                  )
                              ],
                          ],
                          width: 110
                      }

                  },
                  splitLine: { //分隔线样式
                      show: false,
                  },
                  axisLabel: { //刻度标签
                      show: false,
                  },
                  pointer: {
                      show: false,
                  },
                  axisTick: { //刻度样式
                      show: false,
                  },
                  detail: {
                      show: false
                  }
              },
              {
                  name: '刻度',
                  type: 'gauge',
                  radius: '55%',
                  min: 0,
                  max: 60,
                  splitNumber: 6, //刻度数量
                  startAngle: 220,
                  endAngle: -40,
                  axisLine: {
                      show: true,
                      lineStyle: {
                          width: 1,
                          color: [
                              [1, 'rgba(0,0,0,0)']
                          ]
                      }
                  }, //仪表盘轴线
                  axisLabel: {
                      show: true,
                      color: 'aqua',
                      distance: 30
                  }, //刻度标签。
                  axisTick: {
                      show: true,
                      splitNumber: 5, //刻度的段落数
                      lineStyle: {
                          color: '#fff',
                          width: 1
                      },
                      length: -5
                  }, //刻度样式
                  splitLine: {
                      show: true,
                      length: -15,
                      lineStyle: {
                          color: '#fff'
                      }
                  }, //分隔线样式
                  detail: {
                      show: false
                  },
                  pointer: {
                      show: false
                  }
              },
              {
                  name: '',
                  type: 'gauge',
                  radius: '70%',
                  startAngle: 220,
                  endAngle: -45,
                  min: 0,
                  max: 60,
                  axisLine: {
                      show: true,
                      lineStyle: {
                          width: 10,
                          color: [
                              [
                                  demoValue / 60, new echarts.graphic.LinearGradient(
                                      0, 1, 1, 0, [
                                      {
                                          offset: 0,
                                          color: 'rgba(19,226,103,0)',
                                      },
                                      {
                                          offset: 0.65,
                                          color: 'rgba(239,232,17,1)',
                                      },
                                      {
                                          offset: 1,
                                          color: 'rgba(255,0,0,1)',
                                      },
                                      {
                                          offset: 1,
                                          color: 'rgba(255,0,0,1)',
                                      }
                                  ]
                                  )
                              ],
                              [
                                  1, 'rgba(255,255,255,.0)'
                              ]
                          ]
                      }
                  },
                  axisTick: {
                      show: 0,
                  },
                  splitLine: {
                      show: 0,
                  },
                  axisLabel: {
                      show: 0
                  },
                  pointer: {
                      show: false,
                  },
                  detail: {
                      show: true,
                      offsetCenter: [0, '10%'],
                      textStyle: {
                          fontSize: 17,
                          color: 'lightgreen',
                      },
                      formatter: function (value) {
                          return value + " ℃";
                      },
                  },
                  itemStyle: {
                      color: 'rgba(255, 36, 74,.3)',
                  },
                  data: [{
                      value: Block + demoValue
                  }]
              });
            return result;
          })()
      };
    }
    function WDKZ(){
      YKYType.value = ''
      if((props.QuanitiyInfo.find(item=>item.NodesName.indexOf('温度') !== -1 && item.NodeType === "遥调"))){
        YTYKInfo.value = props.QuanitiyInfo.find(item=>item.NodesName.indexOf('温度') !== -1 && item.NodeType === "遥调")
        if (YTYKInfo.value.QuantityValid) {
          YKYType.value = 'YT'
          openAMRemoteYTYK(true);
        } else {
          message.error('量无效，无法遥控遥调')
        }
      } else {
        message.info('未关联遥调量')
      }
     
    }
    function MSKZ(){
      YKYType.value = ''
      if((props.QuanitiyInfo.find(item=>item.NodesName.indexOf('运行模式') !== -1 && item.NodeType === "遥调"))){
        YTYKInfo.value = props.QuanitiyInfo.find(item=>item.NodesName.indexOf('运行模式') !== -1 && item.NodeType === "遥调")
        if (YTYKInfo.value.QuantityValid) {
          YKYType.value = 'YT'
          openAMRemoteYTYK(true);
        } else {
          message.error('量无效，无法遥控遥调')
        }
      } else {
        message.info('未关联遥调量')
      }
    }
    function KGKZ(){
      YKYType.value = ''
      // if((props.QuanitiyInfo.find(item=>item.NodesName.indexOf('开关机') !== -1 && item.NodeType === "遥控" && item.NodesID.indexOf('@02') !== -1))){
      //   YTYKInfo.value = props.QuanitiyInfo.find(item=>item.NodesName.indexOf('开关机') !== -1 && item.NodeType === "遥控" && item.NodesID.indexOf('@02') !== -1)
      //   YKYType.value = 'YK'
      //   openAMRemoteYTYK(true);
      // }
      if((props.QuanitiyInfo.find(item=>item.NodeType === "遥控"))){
        YTYKInfo.value = props.QuanitiyInfo.find(item=>item.NodeType === "遥控")
        if (YTYKInfo.value.QuantityValid) {
          YKYType.value = 'YK'
          openAMRemoteYTYK(true);
        } else {
          message.error('量无效，无法遥控遥调')
        }
      } else {
        message.info('未关联遥控量')
      }
    }
    
    return{
     Style,
     EchartRef,
     WDKZ,
     registerAMRemoteYTYK,
     YKYType,
     YTYKInfo,
     KGKZ,
     MSKZ,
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
  .EcharContainer{
    width: 100%;
    height: calc(100% - 21px);
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 5px;
   background-color: rgba(255, 255, 255, 0.05);
  }
  .chart{
   width: 50%;
   height: 100%;
  }
  .AirCotrl{
    width: 50%;
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .AirCotrlDiv{
    width: 100%;
    height: 20%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 16px;
    color: #fff;
  }
  .imgBtn {
    border: 2px solid transparent;
    outline: none;
    width: 15%;
  }

  .imgBtn:active {
    border: 12px solid rgba(0, 0, 0, 0);
  }
</style>
