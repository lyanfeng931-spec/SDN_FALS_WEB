<template>
  <div class="siteCount" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>动力电源运行状态</span>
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
import jl from './images/交流.svg'
import ATSALARM from './images/ATS_告警.svg'
import zl from './images/直流.svg'
import load from './images/负载.svg'
export default defineComponent({
  components:{MoreOutlined} as any,
  props:["width","height","nodeInfo"],
  setup(props) {
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    const EchartRef = ref(null) as any;
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    let siteData = [] as any
    let LoadData = [] as any;
    let resizeObserver = null as any;
    onMounted(()=>{
      Style.value = `width:${Width.value};height:${Height.value}`
      nextTick(()=>{
        InitLoadEchart()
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
    async function InitLoadEchart(){
      siteData = []
      let loadEchart = echarts.init(EchartRef.value)
      let option = {} as any
      let nodes = [
        {
        x: 50,
        y: 50,
        nodeName: '市电输入1',
        img: jl,
        symbolSize: 50,

        }, 
        {
        x: 50,
        y: 250,
        nodeName: '市电输入2',
        img: jl,
        symbolSize: 50,
        },
        {
          x: 200,
          y: 150,
          nodeName: 'ATS',
          img:ATSALARM,
          symbolSize: 50,

        }, 
        {
            x: 350,
            y: 0,
            nodeName: '电源1交流输入1',
            img: jl,
            symbolSize: 40,
        },
        {
            x: 350,
            y: 100,
            nodeName: '电源1交流输入2',
            img: jl,
            symbolSize: 40,
        },
        {
            x: 350,
            y: 200,
            nodeName: '电源2交流输入1',
            img: jl,
            symbolSize: 40,
        },
        {
            x: 350,
            y: 300,
            nodeName: '电源2交流输入2',
            img: jl,
            symbolSize: 40,
        },
        {
            x: 500,
            y: 50,
            nodeName: '直流输出1',
            img:zl,
            symbolSize: 50,
        },
        {
            x: 500,
            y: 250,
            nodeName: '直流输出2',
            img:zl,
            symbolSize: 50,
        },
        {
            x: 650,
            y: 150,
            nodeName: '负载',
            img: load,
            symbolSize: 50,
        },
      ]
      var charts = {
        nodes: [],
        linesData: [
            {
                coords: [
                    [50, 50],
                    [200, 150],
                ]
            },
            {
                coords: [
                    [50, 250],
                    [200, 150],
                ]
            },

            {
                coords: [
                    [200, 150],
                    [350, 0],
                ]
            },
            {
                coords: [
                    [200, 150],
                    [350, 100],
                ]
            },
            {
                coords: [
                    [200, 150],
                    [350, 200],
                ]
            },
            {
                coords: [
                    [200, 150],
                    [350, 300],
                ]
            },

            {
                coords: [
                    [350, 0],
                    [500, 50],
                ]
            },
            {
                coords: [
                    [350, 100],
                    [500, 50],
                ]
            },

            {
                coords: [
                    [350, 200],
                    [500, 250],
                ]
            },
            {
                coords: [
                    [350, 300],
                    [500, 250],
                ]
            },

            {
                coords: [
                    [500, 50],
                    [650, 150],
                ]
            },
            {
                coords: [
                    [500, 250],
                    [650, 150],
                ]
            },
        ]
      } as any
      for (var j = 0; j < nodes.length; j++) {
        const {
            x,
            y,
            nodeName,
            img,
            symbolSize
        } = nodes[j];
        var node = {
            nodeName,
            value: [x, y],
            symbolSize: symbolSize || 50,
            symbol: 'image://' + img,
            itemStyle: {
              color: 'orange',
            }
        }
        charts.nodes.push(node)
      }
      option = InitOption(charts)
      loadEchart.setOption(option);
      setTimeout(()=>{
        resizeChart()
      },0)
    }
    function InitOption(charts){
      let option = {} as any;
      return option = {
        xAxis: {
            min: 0,
            max: 700,
            show: false,
            type: 'value'
        },
        yAxis: {
            min: 0,
            max: 300,
            show: false,
            type: 'value'
        },
        grid: {
            width: "100%",
            height: "70%",
            left: "center",
            top: "center",
        },
        series: [{
            type: 'graph',
            coordinateSystem: 'cartesian2d',
            label: {
                show: true,
                position: 'bottom',
                distance: 1,
                color: '#fff',//文字颜色
                formatter: function (item) {
                    return item.data.nodeName
                }
            },
            data: charts.nodes,
            z: 100,
        }, {
            type: 'lines',
            polyline: true,
            coordinateSystem: 'cartesian2d',
            lineStyle: {
                type: 'dashed',
                width: 2,
                color: '#175064',//虚线颜色
                curveness: 0.3

            },
            effect: {
                show: true,
                trailLength: 0.1,
                symbol: 'arrow',
                color: '#fff',//箭头颜色
                symbolSize: 6
            },
            data: charts.linesData
        }]
    };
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
