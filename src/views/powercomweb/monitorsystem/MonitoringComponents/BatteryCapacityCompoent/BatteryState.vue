<template>
  <div  class="Title" :style="Style" ref="EchartRef" style="background-color: rgba(255, 255, 255, 0.05);border-radius: 5px;"></div>
</template>
<script lang="ts">
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick, inject} from 'vue'
import {BatteryWorkState} from '@/common/common'
import * as echarts from 'echarts';
export default defineComponent({
  props:["width","height","nodeInfo","group",'Qinfo'],
  setup(props) {
    let workState = [0,0,0,0,0,0, 0]
    let CurrentNodeInfo = '' as any
    const EchartRef = ref(null) as any;
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    let resizeObserver = null as any;
    let Chart = null as any;
    onMounted(()=>{
      nextTick(()=>{
        Chart = echarts.init(EchartRef.value)
        Style.value = `width:${Width.value};height:${Height.value}`
        CurrentNodeInfo = props.nodeInfo
        window.addEventListener('resize', resizeChart);
        resizeObserver = new ResizeObserver(entries => {
            const {width} = entries[0].contentRect;
            const prevWidth = Chart.getWidth();
            Chart.resize();
       
        })
        resizeObserver.observe(EchartRef.value);
        })
      
    })
    onBeforeUnmount(() => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', resizeChart);
      Chart.clear()
    });
    watch(
      ()=>props.Qinfo,
      (data)=>{
         workState = [0,0,0,0,0,0, 0]
         const z = [0, 0]
          if(data.length > 0){
            if(props.group === 1){
                let item = data.filter((it)=>it.NodesName.indexOf('第1组通信蓄电池远程核容系统工作状态') !== -1 && it.NodeType === '遥测')[0]
                if(item && item.QuantityValid){
                    z[0] = item.QuantityValue
                    workState = BatteryWorkState(item.QuantityValue)
                }else{
                    workState = BatteryWorkState(10)//无效
                }
                InitStaionEchartGroup1()
            }else if(props.group === 2){
                let item = data.filter((it)=>it.NodesName.indexOf('第2组通信蓄电池远程核容系统工作状态') !== -1 && it.NodeType === '遥测')[0]
                if(item && item.QuantityValid){
                    z[1] = item.QuantityValue
                    workState = BatteryWorkState(item.QuantityValue)
                }else{
                    workState = BatteryWorkState(10)//无效
                }
                InitStaionEchartGroup2()
            }
          } else{
            InitStaionEchartGroup1()
            InitStaionEchartGroup2()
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
    function resizeChart() {
      let chart= echarts.init(EchartRef.value);
      if (chart) {
        chart.resize();
      }
    }
    //蓄电池组一
    function InitStaionEchartGroup1(){
      //let Chart = echarts.init(EchartRef.value)
      let option = InitOptionGroup1()
      Chart.setOption(option,true,false)
      Chart.resize()
    }
    function InitOptionGroup1(){
      let option = {} as any;
      return option = {
        animation: false,
         title: [
        {
            textStyle: {
                fontWeight: 400,
                fontSize: 16,
                color: "#ffffff",
            },
            left: "center",
            top: 5,
            text: "工作状态",
            show:true,
        },
        ],
        radar: [
          {

            indicator: [{
                text: '在线浮充',
                max: 100
            },
            {
                text: '预充',
                max: 100
            },
            {
                text: '核容放电',
                max: 100
            },
            {
                text: '停电放电',
                max: 100
            },
            {
                text: 'KD测试',
                max: 100
            },
            {
                text: '停电保护',
                max: 100
            },
            {
                text: '核容暂停',
                max: 100
            },
            {
                text: '内阻测试',
                max: 100
            }
            ],

            textStyle: {
                color: 'red'
            },
            center: ['50%', '50%'],
            radius: "38%",
            startAngle: 90,
            splitNumber: 3,
            orient: 'horizontal', // 图例列表的布局朝向,默认'horizontal'为横向,'vertical'为纵向.
            name: {
              formatter: '{value}',
              textStyle: {
                  fontSize: 12, //外圈标签字体大小
                  color: '#fff' //外圈标签字体颜色
              }
            },
            splitArea: { // 坐标轴在 grid 区域中的分隔区域，默认不显示。
              show: true,
              areaStyle: { // 分隔区域的样式设置。
                  color: ['#141c42', '#141c42'], // 分隔区域颜色。分隔区域会按数组中颜色的顺序依次循环设置颜色。默认是一个深浅的间隔色。
              }
            },

            axisLine: { //指向外圈文本的分隔线样式
                lineStyle: {
                    color: '#153269'
                }
            },
            splitLine: {
                lineStyle: {
                    color: '#113865', // 分隔线颜色
                    width: 1, // 分隔线线宽
                }
            },
          },
            
        ],
        series: [{
            name: '雷达图',
            type: 'radar',
            itemStyle: {
              emphasis: {
                  lineStyle: {
                      width: 4
                  }
              }
            },
            data: [
              {
                name: 'background',
                value: [100, 100, 100, 100, 100,100, 100, 100],
                areaStyle: {
                    normal: { // 单项区域填充样式
                        color: {
                            type: 'linear',
                            x: 0, //右
                            y: 0, //下
                            x2: 1, //左
                            y2: 1, //上
                            colorStops: [{
                                offset: 0,
                                color: '#00c2ff'
                            }, {
                                offset: 0.5,
                                color: 'rgba(0,0,0,0)'
                            }, {
                                offset: 1,
                                color: '#00c2ff'
                            }],
                            globalCoord: false
                        },
                        opacity: 1 // 区域透明度
                    }
                },
                symbolSize: 2.5, // 单个数据标记的大小，可以设置成诸如 10 这样单一的数字，也可以用数组分开表示宽和高，例如 [20, 10] 表示标记宽为20，高为10。
                label: {                    // 单个拐点文本的样式设置                            
                    normal: {
                        show: true,             // 单个拐点文本的样式设置。[ default: false ]
                        position: 'top',        // 标签的位置。[ default: top ]
                        distance: 2,            // 距离图形元素的距离。当 position 为字符描述值（如 'top'、'insideRight'）时候有效。[ default: 5 ]
                        color: '#6692e2',          // 文字的颜色。如果设置为 'auto'，则为视觉映射得到的颜色，如系列色。[ default: "#fff" ]
                        fontSize:14,           // 文字的字体大小
                        formatter: function (params) {
                            return '';
                        }
                    }
                },
                itemStyle: {
                    normal: { //图形悬浮效果
                        borderColor: '#00c2ff',
                        borderWidth: 2.5
                    }
                },
              },
              {
                  name: 'state',
                  value:workState,
                  symbolSize: 2.5,
                  itemStyle: {
                      normal: {
                          borderColor: '#f9cf67',
                          borderWidth: 2.5,
                      }
                  },
                  areaStyle: {
                      normal: { // 单项区域填充样式
                          color: {
                              type: 'linear',
                              x: 0, //右
                              y: 0, //下
                              x2: 1, //左
                              y2: 1, //上
                              colorStops: [{
                                  offset: 0,
                                  color: '#f9cf67'
                              }, {
                                  offset: 0.5,
                                  color: 'rgba(0,0,0,0)'
                              }, {
                                  offset: 1,
                                  color: '#f9cf67'
                              }],
                              globalCoord: false
                          },
                          opacity: 1 // 区域透明度
                      }
                  },
                  // lineStyle: {
                  //     normal: {
                  //         opacity: 0.5// 图形透明度
                  //     }
                  // }
              },
            ]
        },],
      };
    }

    //蓄电池组二
    function InitStaionEchartGroup2(){
      //let Chart = echarts.init(EchartRef.value)
      let option = InitOptionGroup2()
      Chart.setOption(option,true,false)
      Chart.resize()
    }
    function InitOptionGroup2(){
      let option = {} as any;
      return option = {
        animation: false,
         title: [
        {
            textStyle: {
                fontWeight: 400,
                fontSize: 16,
                color: "#ffffff",
            },
            left: "center",
            top: 5,
            text: "工作状态",
            show:true,
        },
        ],
        radar: [{

            indicator: [{
                text: '在线浮充',
                max: 100
            },
            {
                text: '预充',
                max: 100
            },
            {
                text: '核容放电',
                max: 100
            },
            {
                text: '停电放电',
                max: 100
            },
            {
                text: 'KD测试',
                max: 100
            },
            {
                text: '停电保护',
                max: 100
            },
            {
                text: '核容暂停',
                max: 100
            },
            {
                text: '内阻测试',
                max: 100
            }
            ],

            textStyle: {
                color: 'red'
            },
            center: ['50%', '50%'],
            radius: "38%",
            startAngle: 90,
            splitNumber: 3,
            orient: 'horizontal', // 图例列表的布局朝向,默认'horizontal'为横向,'vertical'为纵向.

            name: {
                formatter: '{value}',
                textStyle: {
                    fontSize: 12, //外圈标签字体大小
                    color: '#fff' //外圈标签字体颜色
                }
            },
            splitArea: { // 坐标轴在 grid 区域中的分隔区域，默认不显示。
                show: true,
                areaStyle: { // 分隔区域的样式设置。
                    color: ['#141c42', '#141c42'], // 分隔区域颜色。分隔区域会按数组中颜色的顺序依次循环设置颜色。默认是一个深浅的间隔色。
                }
            },

            axisLine: { //指向外圈文本的分隔线样式
                lineStyle: {
                    color: '#153269'
                }
            },
            splitLine: {
                lineStyle: {
                    color: '#113865', // 分隔线颜色
                    width: 1, // 分隔线线宽
                }
            }
        },],
        series: [{
            name: '雷达图',
            type: 'radar',
            itemStyle: {
                emphasis: {
                    lineStyle: {
                        width: 4
                    }
                }
            },
            data: [{
                name: 'background',
                value: [100, 100, 100, 100, 100,100, 100, 100],
                areaStyle: {
                    normal: { // 单项区域填充样式
                        color: {
                            type: 'linear',
                            x: 0, //右
                            y: 0, //下
                            x2: 1, //左
                            y2: 1, //上
                            colorStops: [{
                                offset: 0,
                                color: '#00c2ff'
                            }, {
                                offset: 0.5,
                                color: 'rgba(0,0,0,0)'
                            }, {
                                offset: 1,
                                color: '#00c2ff'
                            }],
                            globalCoord: false
                        },
                        opacity: 1 // 区域透明度
                    }
                },
                symbolSize: 2.5, // 单个数据标记的大小，可以设置成诸如 10 这样单一的数字，也可以用数组分开表示宽和高，例如 [20, 10] 表示标记宽为20，高为10。
                label: {                    // 单个拐点文本的样式设置                            
                    normal: {
                        show: true,             // 单个拐点文本的样式设置。[ default: false ]
                        position: 'top',        // 标签的位置。[ default: top ]
                        distance: 2,            // 距离图形元素的距离。当 position 为字符描述值（如 'top'、'insideRight'）时候有效。[ default: 5 ]
                        color: '#6692e2',          // 文字的颜色。如果设置为 'auto'，则为视觉映射得到的颜色，如系列色。[ default: "#fff" ]
                        fontSize: 14,           // 文字的字体大小
                        formatter: function (params) {
                            return '';
                        }
                    }
                },
                itemStyle: {
                    normal: { //图形悬浮效果
                        borderColor: '#00c2ff',
                        borderWidth: 2.5
                    }
                },
            },
            {
                name: 'state',
                value:workState,
                symbolSize: 2.5,
                itemStyle: {
                    normal: {
                        borderColor: '#f9cf67',
                        borderWidth: 2.5,
                    }
                },
                areaStyle: {
                    normal: { // 单项区域填充样式
                        color: {
                            type: 'linear',
                            x: 0, //右
                            y: 0, //下
                            x2: 1, //左
                            y2: 1, //上
                            colorStops: [{
                                offset: 0,
                                color: '#f9cf67'
                            }, {
                                offset: 0.5,
                                color: 'rgba(0,0,0,0)'
                            }, {
                                offset: 1,
                                color: '#f9cf67'
                            }],
                            globalCoord: false
                        },
                        opacity: 1 // 区域透明度
                    }
                },
                // lineStyle: {
                //     normal: {
                //         opacity: 0.5// 图形透明度
                //     }
                // }
            },]
        },]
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
   border-radius: 5px;
   display: flex;
   flex-direction: column;
   background-color: rgba(255, 255, 255, 0.05);
 }

</style>
