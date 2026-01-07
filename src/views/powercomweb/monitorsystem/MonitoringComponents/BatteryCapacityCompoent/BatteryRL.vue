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
    let Group1oprion = {} as any;
    let Group2oprion = {} as any;
    let BackUptime = '' as any
    let FCLoadA = '' as any//负载电流
    let dataValue = '无效' as any;//输入数据
    let CRatedCapacity1 = '' as any;
    let CRatedCapacity2 = '' as any;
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
        InitData()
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
      async (data)=>{
        if(data.length > 0){
          InitData()
          HandleEchartGroup12(data)
          
        }else{
          InitData()
          await InitStaionEchartGroup1()
          Group1oprion.title[1].text = '无效(h:m)'

          await InitStaionEchartGroup2()
          Group2oprion.title[1].text = '无效(h:m)'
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
    //初始化变量
    function InitData(){
      if(props.group === 1){
          dataValue = '无效'
          BackUptime = '无效'
          FCLoadA = '无效'
          CRatedCapacity1 = '无效'
        //InitStaionEchartGroup1()
      }else if(props.group === 2){
        dataValue = '无效'
        BackUptime = '无效'
        FCLoadA = '无效'
        CRatedCapacity2 = '无效'
        //InitStaionEchartGroup2()
      }
    }
    async function HandleEchartGroup12(data){
      let SerchNum1 = 0;let SerchNum2 = 0;
      const isNumber = value => typeof value === 'number' && !isNaN(value);
      for(let i=0;i<data.length;i++){
        let item = data[i] 
        if(props.group === 1){
            if(item.NodesName.indexOf('第1组电池组SOC')!==-1  && item.NodeType == '遥测'){
              if(item.QuantityValid){
                dataValue = item.NodesValue
              }else{
                dataValue = '无效'
              }
              SerchNum1++
            }
            if(item.NodesName.indexOf('负载电流')!==-1  && item.NodeType == '遥测'){
              if(item.QuantityValid){
                FCLoadA = item.NodesValue
              }else{
                FCLoadA = '无效'
              }
              SerchNum1++
            }
            if(item.NodesName.indexOf('第1组电池组额定容量')!==-1  && item.NodeType == '遥测'){
              if(item.QuantityValid){
                CRatedCapacity1 = item.NodesValue
              }else{
                CRatedCapacity1 = '无效'
              }
              SerchNum1++
            }
            if(SerchNum1 === 3){//如果三个量都关联了
              await InitStaionEchartGroup1()
              if(isNumber(dataValue) && isNumber(FCLoadA) && isNumber(CRatedCapacity1)){
                BackUptime = ((parseFloat(dataValue)/100)*parseInt(CRatedCapacity1))/parseFloat(FCLoadA);
                if(Group1oprion){
                  if(FCLoadA == 0 && dataValue == 0 && CRatedCapacity1 == 0){
                    Group1oprion.title[1].text = '00h:00m'
                  }else if(FCLoadA == 0 && CRatedCapacity1 !== '无效' && dataValue !== '无效'){
                    Group1oprion.title[1].text = '>24H'
                  } else{
                    Group1oprion.title[1].text = await changeTime(BackUptime)
                  }
                  // if(FCLoadA == 0 || dataValue == 0 || CRatedCapacity1 == 0){
                  //   Group1oprion.title[1].text = '>24H'
                  // }else{
                  //   Group1oprion.title[1].text = await changeTime(BackUptime)
                  // }
                  Chart.setOption(Group1oprion,true,false)
                }
              }else{
                BackUptime = -1
                if(Group1oprion){
                  if(FCLoadA == 0){
                    Group1oprion.title[1].text = '>24H'//'无效(h:m)''>24H'
                  }else{
                    Group1oprion.title[1].text = await changeTime(BackUptime)
                  }
                  Chart.setOption(Group1oprion,true,false)
                }
              }
              break;
            }else{
              if(i == data.length -1 && SerchNum1 !== 3){
                BackUptime = -1
                await InitStaionEchartGroup1()
                if(Group1oprion){
                  // if(FCLoadA == 0){
                  //   Group1oprion.title[1].text = '无效(h:m)'//'>24H'
                  // }else{
                  //   Group1oprion.title[1].text = await changeTime(BackUptime)
                  // }
                  
                  Chart.setOption(Group1oprion,true,false)
                }
              }
              
            }
        }else if(props.group === 2){
            if(item.NodesName.indexOf('第2组电池组SOC')!==-1 && item.NodeType == '遥测'){
              if(item.QuantityValid){
                dataValue = item.NodesValue
              }else{
                dataValue = '无效'
              }
              SerchNum2++
            }
            if(item.NodesName.indexOf('负载电流')!==-1  && item.NodeType == '遥测'){
              if(item.QuantityValid){
                FCLoadA = item.NodesValue
              }else{
                FCLoadA = '无效'
              }
              SerchNum2++
            }
            if(item.NodesName.indexOf('第2组电池组额定容量')!==-1 && item.NodeType == '遥测'){
              if(item.QuantityValid){
                CRatedCapacity2 = item.NodesValue
              }else{
                CRatedCapacity2 = '无效'
              }
              SerchNum2++
            }
            if(SerchNum2 === 3){
              await InitStaionEchartGroup2()
              if(isNumber(dataValue) && isNumber(FCLoadA) && isNumber(CRatedCapacity2)){
                BackUptime = ((parseFloat(dataValue)/100)*parseInt(CRatedCapacity2))/parseFloat(FCLoadA);
                if(Group2oprion){
                  if(FCLoadA === 0  && dataValue == 0 && CRatedCapacity2 == 0){
                    Group2oprion.title[1].text = '00h:00m'
                  }else if(FCLoadA == 0 && CRatedCapacity2 !== '无效' && dataValue !== '无效'){
                    Group2oprion.title[1].text = '>24H'//'无效(h:m)'
                  }else{
                    Group2oprion.title[1].text = await changeTime(BackUptime)
                  }
                  // if(FCLoadA == 0 || dataValue == 0 || CRatedCapacity2 == 0){
                  //   Group2oprion.title[1].text = '>24H'
                  // }else{
                  //   Group2oprion.title[1].text = await changeTime(BackUptime)
                  // }
                  Chart.setOption(Group2oprion,true,false)
                }
              }else{
                BackUptime = -1
                if(Group2oprion){
                  if(FCLoadA == 0){
                    Group2oprion.title[1].text = '>24H'//'无效(h:m)'//'>24H'
                  }else{
                    Group2oprion.title[1].text = await changeTime(BackUptime)
                  }
                  Chart.setOption(Group2oprion,true,false)
                }
              }
              break;
            }else{
              if(i == data.length - 1 && SerchNum2 !== 3){
                BackUptime = -1
                await InitStaionEchartGroup2()
                if(Group2oprion){
                  Group2oprion.title[1].text = '无效(h:m)'
                  // if(FCLoadA == 0){
                  //   Group2oprion.title[1].text = '无效(h:m)'//'>24H'
                  // }else{
                  //   Group2oprion.title[1].text = await changeTime(BackUptime)
                  // }
                  Chart.setOption(Group2oprion,true,false)
                }
              }
            }
          
        }
      }
    }
    //蓄电池组一
    function InitStaionEchartGroup1(){
      //let Chart = echarts.init(EchartRef.value)
      Group1oprion = InitOptionGroup1()
      Chart.setOption(Group1oprion,true,false)
      Chart.resize()
    }
    function InitOptionGroup1(){
      var data = [] as any; 
      data.push(dataValue/100);
      return {
        animation: false,
        title: [ 
            {
                textStyle: {
                    fontWeight: 400,
                    fontSize: 16,
                    color: "#ffffff",
                },
                left: "center",
                top: "5",
                text: "剩余容量",
            },
            {
                textStyle: {
                    fontWeight: 400,
                    fontSize: 20,
                    color: "#ffffff",
                },
                left: "center",
                top: "55%",
                text: "无效(h:m)",
            },
        ],
        series: [{
            type: 'liquidFill',
            radius: '65%',
            center: ["50%", "50%"],
            backgroundStyle: {
                borderWidth: 1,
                color: 'transparent'
            },
            data: data,
            // label: {
            //     normal: {
            //         // textStyle: {
            //         color: 'yellow',
            //         insideColor: '#fff',
            //         fontSize: 30
            //     }
            // }
            label: {
                //水球图里面的文字喝字体等设置
                normal: {
                  formatter: function (value) {
                    if(dataValue == '无效'|| dataValue == '')  return '无效'
                    if (!Number.isInteger(dataValue)) {
                      return dataValue.toFixed(2) + '%';  // 保留两位小数
                    }
                    return dataValue + '%';
                  },
                  textStyle: {
                    fontSize: 20,
                    color: 'white',
                  },
                },
              },
        }]
      };
    }
    //蓄电池组二
    function InitStaionEchartGroup2(){
      //let Chart = echarts.init(EchartRef.value)
      Group2oprion = InitOptionGroup2()
      Chart.setOption(Group2oprion,true,false)
      Chart.resize()
    }
    function InitOptionGroup2(){
      var data = [] as any; 
      //data.push(dataValue / 100);
      // var tempData = dataValue / 100.0;
      // for (var i = 0; i < 1; i++) {
      //     tempData = tempData - 0.1;
      //     if (tempData > 0) {
      //         data.push(tempData);
      //     }
      // }
      return {
        animation: false,
        title: [
            {
                textStyle: {
                    fontWeight: 400,
                    fontSize: 16,
                    color: "#ffffff",
                },
                left: "center",
                top: "5",
                text: "剩余容量",
            },
            {
                textStyle: {
                    fontWeight: 400,
                    fontSize: 20,
                    color: "#ffffff",
                },
                left: "center",
                top: "55%",
                text: "无效(h:m)",
            },
        ],
        series: [{
            type: 'liquidFill',
            radius: '65%',
            center: ["50%", "50%"],
            backgroundStyle: {
                borderWidth: 1,
                color: 'transparent'
            },
            data: [parseFloat(dataValue) / 100],
            label: {
                //水球图里面的文字喝字体等设置
                normal: {
                  formatter: function (value) {
                    if(dataValue == '无效'|| dataValue == '')  return '无效'
                    if (!Number.isInteger(dataValue)) {
                      return dataValue.toFixed(2) + '%';  // 保留两位小数
                    }
                    return dataValue + '%';
                  },
                  textStyle: {
                    fontSize: 20,
                    color: 'white',
                  },
                },
              },
            // label: {
            //     normal: {
            //         // textStyle: {
            //         color: 'yellow',
            //         insideColor: '#fff',
            //         fontSize: 30
            //     }
            // }
        }]
      };
    }
     //时间转换
    function changeTime(data){
      if(data == "00:00"){
        return data
      }
      if(data === Infinity || data === -Infinity){
        return '无效(h:m)'
      }
      let FinallTime = null as any;
      if(data >= 0){
        let hours = Math.floor(data); // 获取整数部分作为小时
        let minutes = Math.round((data - hours) * 60); // 获取分钟（四舍五入到最接近的整数）
        if(hours > 24){
          FinallTime ='>24H'
        }else{
          if(hours < 10){
            if(minutes < 10){
              FinallTime = '0'+hours+'h:0'+minutes + 'm'
            }else if(minutes == 60){
              if(parseInt(hours+1) >= 10){
                FinallTime = parseInt(hours+1)+"h:00m"
              }else{
                FinallTime = "0"+parseInt(hours+1)+"h:00m"
              }
            }else{
              FinallTime = '0'+hours+'h:'+minutes+'m'
            }
          }else{
            if(minutes < 10){
              FinallTime = hours+'h:0'+minutes + 'm'
            }else if(minutes == 60){
              if(parseInt(hours+1) > 24){
                FinallTime ='>24H'
              }else{
                FinallTime = parseInt(hours+1)+"h:00m";
              }
            }else{
              FinallTime = hours+'h:'+minutes +'m'
            }
          }
        }
        
      }else{
        FinallTime='无效(h:m)'
      }
      return FinallTime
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
