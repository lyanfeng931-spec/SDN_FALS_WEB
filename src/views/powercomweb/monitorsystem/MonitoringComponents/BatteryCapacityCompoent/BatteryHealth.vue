<template>
   <div class="Title" :style="Style" ref="EchartRef">
  </div>
</template>
<script lang="ts">
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
import * as echarts from 'echarts';
import "echarts-liquidfill";
export default defineComponent({
  props:["width","height","nodeInfo","group",'Qinfo'],
  setup(props) {
    let dataValue = '无效' as any;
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
            let chart= echarts.init(EchartRef.value);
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
        dataValue = '无效'
        let SerchNum1 = 0;
        let SerchNum2 = 0;
        if(data.length > 0){
            for(let i=0;i<data.length;i++){
                let item = data[i]
                if(props.group === 1){
                    if(item.NodesName.indexOf('第1组电池组SOH')!==-1 && item.NodeType == '遥测'){
                        SerchNum1++
                     if(item.QuantityValid){
                        dataValue = item.NodesValue
                     }else{
                        dataValue = '无效'
                     }
                     InitStaionEchartGroup1()
                     break;
                   }
                   if(SerchNum1 == 0 && i == data.length-1){
                      InitStaionEchartGroup1()
                   }
                }else if(props.group === 2){
                   if(item.NodesName.indexOf('第2组电池组SOH')!==-1  && item.NodeType == '遥测'){
                     SerchNum2++
                     if(item.QuantityValid){
                        dataValue = item.NodesValue
                     }else{
                        dataValue = '无效'
                     }
                     InitStaionEchartGroup2()
                     break
                   }
                   if(SerchNum2 == 0 && i == data.length-1){
                      InitStaionEchartGroup1()
                   }
                  
                }
            }
         
        }else{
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
      let liquidColor = '#10B9FF'
      if(dataValue >=80){
        liquidColor = '#10B9FF'
      }else if(dataValue < 80 && dataValue >=60){
        liquidColor = 'orange'
      }else{
        liquidColor = 'red'
      }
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
            text: "健康度",
            show:true,
        },
        ],
        series: [
            {
                type: 'liquidFill',
                radius: '58%',
                center: ['50%', '50%'],
                color: [liquidColor, liquidColor, liquidColor], //水波
                data: (dataValue === '无效')?[0,0,0]:[dataValue / 100, dataValue / 100, dataValue / 100], // data个数代表波浪数
                backgroundStyle: {
                    borderWidth: 1,
                    color: 'transparent'
                },
                label: {
                    normal: {
                        // textStyle: {
                        color:(dataValue === '' || dataValue === '无效')?"grey":'yellow',
                        insideColor:'#fff', //(dataValue === '' || dataValue === '无效')?"grey":'yellow',//'#fff',
                        fontSize:20,
                        formatter: function (value) {
                            if(dataValue === '' || dataValue === '无效'){
                             return '无效';
                            }else{
                                if (!Number.isInteger(dataValue)) {
                                    return dataValue.toFixed(2) + '%';  // 保留两位小数
                                }
                               return dataValue + '%';
                            }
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
                    value: (dataValue === '无效')?'无效':100 - dataValue,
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

    //蓄电池组二
    function InitStaionEchartGroup2(){
      //let Chart = echarts.init(EchartRef.value)
      let option = InitOptionGroup2()
      Chart.setOption(option,true,false)
      Chart.resize()
    }
    function InitOptionGroup2(){
      let liquidColor = '#10B9FF'
      if(dataValue >=80){
        liquidColor = '#10B9FF'
      }else if(dataValue < 80 && dataValue >=60){
        liquidColor = 'orange'
      }else{
        liquidColor = 'red'
      }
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
            text: "健康度",
        },
        ],
        series: [
            {
                type: 'liquidFill',
                radius: '58%',
                center: ['50%', '50%'],
                color: [liquidColor, liquidColor, liquidColor], //水波
                data: (dataValue === '无效')?[0,0,0]:[dataValue / 100, dataValue / 100, dataValue / 100], // data个数代表波浪数
                backgroundStyle: {
                    borderWidth: 1,
                    color: 'transparent'
                },
                label: {
                    normal: {
                        // textStyle: {
                        color:(dataValue === '' || dataValue === '无效')?"grey":'yellow',
                        insideColor:'#fff',//(dataValue === '' || dataValue === '无效')?"grey":'yellow',
                        fontSize: 20,
                        formatter: function (value) {
                            if(dataValue === '' || dataValue === '无效'){
                             return '无效';
                            }else{
                             if (!Number.isInteger(dataValue)) {
                                    return dataValue.toFixed(2) + '%';  // 保留两位小数
                             }
                               return dataValue + '%';
                            }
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
                    value: (dataValue === '无效')?'无效':100 - dataValue,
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
   border-radius: 5px;
   display: flex;
   flex-direction: column;
   background-color: rgba(255, 255, 255, 0.05);
 }

 

</style>
