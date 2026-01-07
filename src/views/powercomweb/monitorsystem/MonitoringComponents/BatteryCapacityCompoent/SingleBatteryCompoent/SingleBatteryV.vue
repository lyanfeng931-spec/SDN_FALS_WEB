<template>
   <div class="Title" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>组电压</span>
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
    let dataArr = 0 as any; //模拟数据
    let dataMax = 60; //满量程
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
        Style.value = `width:${Width.value};height:${Height.value}`
        CurrentNodeInfo = props.nodeInfo
        InitChart()
      })
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        const {width} = entries[0].contentRect;
        //let chart= echarts.init(EchartRef.value);
        //const prevWidth = chart.getWidth();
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
            let reg = /(?=.*电池组)(?=.*电压)/
            
            const fun = (item) => {
                if (reg.test(item.NodesName) && item.NodeType === '遥测') {
                    if(item.QuantityValid){
                        dataArr = item.NodesValue;
                        console.log('🚀 ~ fun ~ item.NodesValue:', item.NodesValue)
                        dataMax = Math.ceil(parseInt(item.NodesValue) / 10) * 10;
                    }else{
                        dataArr = '无效'
                        dataMax = 300
                    }
                }
            }

            for (const item of props.QINFO) {
                if (item.QuantityName.includes('总电压')) {
                    reg = /(?=.*电池组)(?=.*总电压)/
                    fun(item)
                    break
                } else {
                    fun(item)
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
      let colorSet = {
          color: '#22B95E'
      };
      let color1 = {
          type: "linear",
          x: 0,
          y: 0,
          x2: 1,
          y2: 1,
          colorStops: [
              {
                  offset: 0,
                  color: "rgba(255,255,255,0.1)"
              },
              {
                  offset: 1,
                  color: "rgba(255,255,255,0.3)"
              }
          ],
          global: false
      }
      let color2 = {
          type: "linear",
          x: 0,
          y: 0,
          x2: 1,
          y2: 1,
          colorStops: [
              {
                  offset: 0,
                  color: "#30DBBA"
              },
              {
                  offset: 1,
                  color: "#2DE696"
              }
          ],
          global: false
      }
      return {
        animation: false,
        series: [
          {
              name: "内部进度条",
              type: "gauge",
              radius: '65%',
              min: 0, //最小刻度
              max: dataMax, //最大刻度
              splitNumber: 6,
              axisLine: {
                  lineStyle: {
                      color: [
                          [dataArr / dataMax, colorSet.color],
                          [1, colorSet.color]
                      ],
                      width: 2
                  }
              },
              axisLabel: {
                  show: false,
              },
              axisTick: {
                  show: false,

              },
              splitLine: {
                  show: false,
              },
              itemStyle: {
                  color: "#ffffff"
              },

              title: { //标题
                  show: false,
                  offsetCenter: [0, 46], // x, y，单位px
                  textStyle: {
                      color: "rgba(0,0,0,0)",
                      fontSize: 14, //表盘上的标题文字大小
                  }
              },
              data: [{
                  name: "",
                  value: dataArr,
              }],
              pointer: {
                  show: true,
                  length: '90%',
                  radius: '20%',
                  width: 3, //指针粗细
              },
              detail: {
                  show: false
              }

          },
          {
              name: "内部阴影",
              type: "gauge",
              radius: '55%',
              min: 0, //最小刻度
              max: dataMax, //最大刻度
              splitNumber: 6,
              axisLine: {
                  lineStyle: {
                      color: [
                          [dataArr / dataMax, new echarts.graphic.LinearGradient(
                              0, 1, 0, 0, [{
                                  offset: 0,
                                  color: 'rgba(45,230,150,0)',
                              }, {
                                  offset: 0.5,
                                  color: 'rgba(45,230,150,0.2)',
                              },
                              {
                                  offset: 1,
                                  color: 'rgba(45,230,150,1)',
                              }
                          ]
                          )],
                          [
                              1, 'rgba(28,128,245,0)'
                          ]
                      ],
                      width: 100

                  },
              },
              axisLabel: {
                  show: false,
              },
              axisTick: {
                  show: false,

              },
              splitLine: {
                  show: false,
              },
              itemStyle: {
                  show: false,
              },
              detail: {
                  show: false
              }
          },
          {
              name: "内部小圆",
              type: "gauge",
              radius: '56%',
              min: 0, //最小刻度
              max: dataMax, //最大刻度
              splitNumber: 6,
              axisLine: {
                  lineStyle: {
                      color: [
                          [dataArr / dataMax, color2],
                          [1, "rgba(0,0,0,0)"]
                      ],
                      width: 10
                  }
              },
              axisLabel: {
                  show: false,
              },
              axisTick: {
                  show: false,

              },
              splitLine: {
                  show: false,
              },
              itemStyle: {
                  show: false,
              },
          },
          {
              name: '外部刻度',
              type: 'gauge',
              //  center: ['20%', '50%'],
              radius: '60%',
              min: 0, //最小刻度
              max: dataMax, //最大刻度
              splitNumber: 6, //刻度数量
              startAngle: 225,
              endAngle: -45,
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
                  color: '#ffffff',
                  fontSize: 14,
                  fontWeight: 'bold',
                  // position: "top",
                  distance: -25,
                  formatter: function (v) {
                      switch (v + '') {
                          case '0':
                              return '0';
                          case '10':
                              return '10';
                          case '20':
                              return '20';
                          case '30':
                              return '30';
                          case '40':
                              return '40';
                          case '50':
                              return '50';
                          case '60':
                              return '60';
                      }
                  }
              }, //刻度标签。
              axisTick: {
                  show: true,
                  splitNumber: 6,
                  lineStyle: {
                      color: color1, //用颜色渐变函数不起作用
                      width: 1,
                  },
                  length: -9
              }, //刻度样式
              splitLine: {
                  show: true,
                  length: -15,
                  lineStyle: {
                      color: color1, //用颜色渐变函数不起作用
                  }
              }, //分隔线样式
              detail: {
                  show: false
              }
          },
          {
              name: "内部进度条",
              type: "gauge",
              radius: '30%',
              min: 0, //最小刻度
              max: dataMax, //最大刻度
              splitNumber: 6,
              axisLine: {
                  lineStyle: {
                      color: [
                          [dataArr / dataMax, colorSet.color],
                          [1, colorSet.color]
                      ],
                      width: 1
                  }
              },
              axisLabel: {
                  show: false,
              },
              axisTick: {
                  show: false,

              },
              splitLine: {
                  show: false,
              },
              itemStyle: {
                  color: "#ffffff"
              },
              detail: {
                  formatter: function (value) {
                    if(dataArr == '无效'){
                        return dataArr + "V";
                    }else{
                        if (value !== 0) {
                            return value + "V";
                        } else {
                            return 0;
                        }
                    }
                      
                  },
                  offsetCenter: [0, 90],
                  textStyle: {
                      padding: [0, 0, 0, 0],
                      fontSize: 18,
                      color: "#fff"
                  }
              },
              title: { //标题
                  show: true,
                  offsetCenter: [0, 60], // x, y，单位px
                  textStyle: {
                      color: function () {
                          if (dataArr > 55) {
                              return "red";
                          } else {
                              return "green";
                          }
                      },
                      fontSize: 18, //表盘上的标题文字大小
                      fontWeight: 400,
                  }
              },
              data: [{
                  name: "组电压",
                  value: dataArr,
              }],
          },
          { //指针上的圆
              type: 'pie',
              tooltip: {
                  show: false
              },
              hoverAnimation: false,
              legendHoverLink: false,
              radius: ['0%', '6%'],
              center: ['50%', '50%'],
              label: {
                  normal: {
                      show: false
                  }
              },
              labelLine: {
                  normal: {
                      show: false
                  }
              },
              data: [{
                  value: dataMax,
                  itemStyle: {
                      normal: {
                          color: "#ffffff",
                      },
                  }
              }]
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
