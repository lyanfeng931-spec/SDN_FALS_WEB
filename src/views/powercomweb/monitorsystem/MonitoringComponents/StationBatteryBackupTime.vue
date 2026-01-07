<template>
  <div class="siteCount" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>蓄电池备电时间</span>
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
import {autoFontSize,autoFontSize1} from '@/common/common'
import "echarts-liquidfill";
import dayjs, { Dayjs } from 'dayjs';
import { floor } from 'es-toolkit/compat';
export default defineComponent({
  components:{MoreOutlined} as any,
  props:["width","height","nodeInfo",'Qinfo'],
  setup(props) {
    let params = [
          {
            groupId: 0,
            percent: 0.0,
            hour: "无效",
          },
          {
            groupId: 1,
            percent: 0.0,
            hour: "无效",
          },
          {
            groupId: 2,
            percent: 0.0,
            hour: "无效",
          },
          {
            groupId: 3,
            percent: 0.0,
            hour: "无效",
          },
        ]as any;
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    const checked1 = ref(true);
    const checked2 = ref(false);
    const EchartRef = ref(null) as any;
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    let voltagelevelarr = [] as any;
    let seriesVoltageLevel = [] as any

    let seriesArea = [] as any;
    let resizeObserver = null as any;
    let chart = null as any;
    onMounted(()=>{
      nextTick(()=>{
        Style.value = `width:${Width.value};height:${Height.value}`
        chart= echarts.init(EchartRef.value);
        InitStaionEchart()
      })
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        const {width} = entries[0].contentRect;
        //let chart= echarts.init(EchartRef.value);
        
        // const prevWidth = chart.getWidth();
        //if (prevWidth !== width) {
          chart?.resize();
          UpdateFont(chart)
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
        UpdateFont(chart)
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
          let fzl = [] as any;
          let bdsj = [] as any;
          let Soc = [] as any;
          let Edrl = [] as any;
          let FloadA = [] as any;
          let BackUptime = - 1;
          for(let i=0;i<data.length;i++){
            if(data[i].NodesName.indexOf('备电时间') !== -1){
              // if(data[i].QuantityValid){
              //   bdsj.push(data[i])
              // }else{
              //   bdsj.push('无效')
              // }
              bdsj.push(data[i])
            }
            if(data[i].NodesName.indexOf('负载率') !== -1){
              // if(data[i].QuantityValid){
              //   fzl.push(data[i])
              // }else{
              //   fzl.push('无效')
              // }
              fzl.push(data[i])
            }
            if(data[i].NodesName.indexOf('SOC') !== -1 && data[i].QuantityValid){
              Soc.push(data[i])
            }
            if(data[i].NodesName.indexOf('额定容量') !== -1 && data[i].QuantityValid){
              Edrl.push(data[i])
            }
            if(data[i].NodesName.indexOf('整流屏 负载电流') !== -1 && data[i].QuantityValid){
              FloadA.push(data[i])
            }
            if(i == data.length - 1){
              if(Soc.length > 0 && Edrl.length > 0 && FloadA.length > 0){
                for(let j = 0;j < Soc.length;j++){
                  for(let k = 0;k<Edrl.length;k++){
                    if(Soc[j].QuantityLocationDescription == Edrl[k].QuantityLocationDescription){
                        BackUptime = ((parseFloat(Soc[j].NodesValue)/100)*parseInt(Edrl[j].NodesValue))/parseFloat(FloadA[0].NodesValue);
                        params[j].percent = Soc[j].BLock + Soc[j].NodesValue
                        params[j].hour = changeTime(BackUptime)
                        //params[j].title = (JQtitle(FloadA[j].QuantityLocationDescription).length) <= 5?'   '+JQtitle(FloadA[j].QuantityLocationDescription):JQtitle(FloadA[j].QuantityLocationDescription)
                        params[j].title = JQtitle(Soc[j].QuantityLocationDescription)
                      break;
                    }
                  }
                  if(j === Soc.length - 1){
                    InitStaionEchart()
                  }
                }
              }else{
                if(bdsj.length > 0 && fzl.length > 0){
                  for(let j = 0;j < bdsj.length;j++){
                    for(let k = 0;k<fzl.length;k++){
                      if(bdsj[j].DeviceID == fzl[k].DeviceID){
                        if(fzl[k].NodesValue == '无效'){
                          params[j].percent = '无效'
                        }else{
                          params[j].percent = fzl[k].Block + floor(fzl[k].NodesValue, 3) 
                        }
                        if(bdsj[j].NodesValue == '无效'){
                          params[j].hour = '无效'
                        }else{
                          params[j].hour = bdsj[j].Block +  bdsj[j].NodesValue + bdsj[j].QuantityUnit// bdsj[j].NodesValue
                        }
                        params[j].title = JQtitle(bdsj[j].QuantityLocationDescription) 
                        break;
                      }
                    }
                    if(j === bdsj.length - 1){
                      InitStaionEchart()
                    }
                  }
                }else{
                  InitStaionEchart()
                }
              }
              
            }
          }
          //layout.value = UpdateLayout()
        },
        {deep:true}
    )
    function formatTimeWithMinutes(time) {
      const hours = time; // 示例小时数，可以替换为实际的数据
      const hoursInt = Math.floor(hours); // 获取整数小时部分
      const minutes = Math.round((hours - hoursInt) * 60); // 计算分钟部分，先算出小数部分换算成分钟并四舍五入
      const formattedTime = `${String(hoursInt).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`; // 格式化输出
      return formattedTime
    }
    function JQtitle(str){
      const match = str.match(/\[([^\]]+)\]$/); // 匹配最后一对方括号内的内容
      if (match) {
        const extractedText: string = match[1]; // 提取方括号内的文本
        // 提取其中的三个字
        return extractedText.split('-').at(-1)
        // const result = extractedText.slice(3,extractedText.length); // 截取最后三个字
        // if(extractedText.length <= 3){
        //   return '       '+extractedText
        // }else if(extractedText.length <= 5){
        //   return '   '+extractedText
        // }else{
        //   return extractedText
        // }
        
      }
    }
    function UpdateFont(chart){
      chart.setOption({
            title: [
                {
                    textStyle: {
                        fontSize: autoFontSize(EchartRef.value) // 更新标题字体大小
                    }
                },
                {
                    textStyle: {
                        fontSize: autoFontSize(EchartRef.value) // 更新标题字体大小
                    }
                },
                {
                    textStyle: {
                        fontSize: autoFontSize(EchartRef.value) // 更新标题字体大小
                    }
                },
                {
                    textStyle: {
                        fontSize: autoFontSize(EchartRef.value) // 更新标题字体大小
                    }
                },
                {
                    textStyle: {
                        fontSize: autoFontSize(EchartRef.value) // 更新标题字体大小
                    }
                },
                {
                    textStyle: {
                        fontSize: autoFontSize(EchartRef.value) // 更新标题字体大小
                    }
                },
                {
                    textStyle: {
                        fontSize: autoFontSize(EchartRef.value) // 更新标题字体大小
                    }
                },
                {
                    textStyle: {
                        fontSize: autoFontSize(EchartRef.value) // 更新标题字体大小
                    }
                }, 
                {
                  textStyle: {
                    fontSize: autoFontSize(EchartRef.value) // 更新标题字体大小
                  }
                },
                {
                    textStyle: {
                        fontSize: autoFontSize(EchartRef.value) // 更新标题字体大小
                    }
                },
                {
                    textStyle: {
                        fontSize: autoFontSize(EchartRef.value) // 更新标题字体大小
                    }
                },
                {
                    textStyle: {
                        fontSize: autoFontSize(EchartRef.value) // 更新标题字体大小
                    }
                },],
           });
    }
    let option = {} as any
    async function InitStaionEchart(){
      let stationChart = echarts.init(EchartRef.value)
      seriesVoltageLevel = []
      setTimeout(()=>{
        resizeChart()
      },0)
      option = InitOption(seriesVoltageLevel)
      await params.forEach((item)=>{
        SetHour(item)
      })
      await stationChart.setOption(option);
    }
    function InitOption(SeriesData){
      let option = {} as any;
      return option = {
        animation: false,
        title: [
          {
            textStyle: {
                fontSize: autoFontSize(EchartRef.value),
                color: "#fff",
                width: 120,
                overflow: 'break'
            },
            left: "5%",
            top: "38%",
            text: "电池组01",
            padding: [0, 0, 10, 0]
          },
          {
            textStyle: {
                fontSize: autoFontSize(EchartRef.value),
                color: "#fff",
                 width: 120,
                overflow: 'break'
            },
            left: "50%",
            top: "38%",
            text: "电池组02",
             padding: [0, 0, 10, 0]
          },
          {
            textStyle: {
                fontSize: autoFontSize(EchartRef.value),
                color: "#fff",
                 width: 120,
                overflow: 'break'
            },
            left: "5%",
            top: "75%",
            text: "电池组03",
          },
          {
            textStyle: {
              fontSize: autoFontSize(EchartRef.value),
              color: "#fff",
               width: 120,
                overflow: 'break'
            },
            left: "50%",
            top: "75%",
            text: "电池组04",
          },
          {
            textStyle: {
                fontSize: autoFontSize1(EchartRef.value),
                color: "#000",
                opacity: 0.7,
            },
            left: "14%",
            top: "15%",
            text: "08:15",
          },
          {
            textStyle: {
              fontSize: autoFontSize1(EchartRef.value),
              color: "#000",
              opacity: 0.7,
            },
            left: "64%",
            top: "15%",
            text: "08:15",
          },
          {
            textStyle: {
                fontSize: autoFontSize1(EchartRef.value),
                color: "#000",
                opacity: 0.7,
            },
            left: "14%",
            top: "53%",
            text: "08:15",
          },
          {
            textStyle: {
              fontSize: autoFontSize1(EchartRef.value),
              color: "#000",
              opacity: 0.7,
            },
            left: "64%",
            top: "53%",
            text: "08:15",
          },
          {
            textStyle: {
              fontSize: autoFontSize1(EchartRef.value),
              color: "#000",
              opacity: 0.7,
            },
            left: "14%",
            top: "24%",
            text: "100%",
          },
          {
            textStyle: {
              fontSize: autoFontSize1(EchartRef.value),
              color: "#000",
              opacity: 0.7,
            },
            left: "64%",
            top: "24%",
            text: "100%",
          },
          {
            textStyle: {
              fontSize: autoFontSize1(EchartRef.value),
              color: "#000",
              opacity: 0.7,
            },
            left: "14%",
            top: "62%",
            text: "100%",
          },
          {
            textStyle: {
              fontSize: autoFontSize1(EchartRef.value),
              color: "#000",
              opacity: 0.7,
            },
            left: "64%",
            top: "62%",
            text: "100%",
          },
        ],
        grid: {
          borderWidth: 0,
          width: "100%",
          height: "80%",
          left: "center",
          top: "center",
          textStyle: {
              color: "#fff",
          },
        },
        xAxis: {
          type: "category",
          //data: hours,
          splitArea: {
              show: true,
          },
          show: false,
        },
        yAxis: {
          type: "category",
          //data: days,
          splitArea: {
            show: true,
          },
          show: false,
        },
        visualMap: {
          show: false,
          min: 0,
          max: 6000,
          inRange: {
            color: ["rgba(255, 255, 255, 0)", "#FFF933", "#E24E65", "#07C172"],
          },
        },
        series: [
          {
            type: "heatmap",
            data: (function () {
              var data = []  as any;
              for (var i = 0; i < 20; ++i) {
                for (var j = 0; j < 30; ++j) {
                  if (j >= 6 && j <= 14) {
                    if ((i >= 3 && i <= 6) || (i >= 13 && i <= 16)) {
                        data.push([i, j, 6000]);
                    } else {
                        data.push([i, j, 0]);
                    }
                  } else if (j >= 20 && j <= 28) {
                      if ((i >= 3 && i <= 6) || (i >= 13 && i <= 16)) {
                          data.push([i, j, 6000]);
                      } else {
                          data.push([i, j, 0]);
                      }
                  } else {
                      data.push([i, j, 0]);
                  }
                }
              }
              return data;
            })(),
            label: {
                show: false,
            },
            emphasis: {
                itemStyle: {
                    calculable: true,
                    shadowBlur: 10,
                    shadowColor: "rgba(255,255,255,1)",
                    borderColor: "rgba(41,52,65,0.7)",
                    borderWidth: 1,
                },
            },
            itemStyle: {
                borderColor: "rgba(41,52,65,0.2)",
                borderWidth: 0.8,
            },
          },
        ],
      };
    }
    //测试数据>>
    function SetHour(params) {
        var stateValue = 6000;
        if (params.percent > 80) {
            if (params.percent > 100) {
                params.percent = 100;
            }
            stateValue = 5000;
        } else if (params.percent <= 80 && params.percent >= 60) {
            stateValue = 2000;
        } else if (params.percent <= 60 || params.percent == '无效') {
            stateValue = 4000;
        }
        if (params.groupId < 0 || params.groupId > 3) return;
        option.title[params.groupId].text = params.title
        option.title[params.groupId + 4].text = params.hour;
        if(params.percent == 0 || params.percent == '无效'){
          if(params.percent == '无效'){
            option.title[params.groupId + 8].text = '无效';
          }else{
            option.title[params.groupId + 8].text = params.percent + '%'
          }
          params.percent = 0
        }else{
          option.title[params.groupId + 8].text = params.percent + '%';
        }
        var remainCutBlockNum = ~~(params.percent / 2.778 + 0.5);
        var cutBlockNum = 36 - remainCutBlockNum;
        var cutColNum = ~~(cutBlockNum % 4); //非整行的个数 控制ij值cut
        var cutRowNum = ~~(cutBlockNum / 4); //整行的行数   控制j值cut
        if (params.groupId == 0) {
            var index = 0;
            //I-1组
            //option.title[0].text = "电池组01(" + params.percent + "%)";
            for (var i = 0; i < 20; ++i) {//列
              for (var j = 0; j < 30; ++j) {//行
                if (j >= 20 && j <= 28 && i >= 3 && i <= 6) {
                    if (
                        j > 28 - cutRowNum ||
                        (j == 28 - cutRowNum && i < 3 + cutColNum)
                    ) {
                        //裁切掉整行
                        option.series[0].data[index][2] = stateValue;
                    } else {
                        option.series[0].data[index][2] = 6000;
                    }
                }
                index = index + 1;
              }
            }
        } else if (params.groupId == 1) {
            //I-2组
            //option.title[1].text = "电池组02(" + params.percent + "%)";
            var index = 0;
            for (var i = 0; i < 20; ++i) {
                for (var j = 0; j < 30; ++j) {
                    if (j >= 20 && j <= 28 && i >= 13 && i <= 16) {
                        if (
                            j > 28 - cutRowNum ||
                            (j == 28 - cutRowNum && i < 13 + cutColNum)
                        ) {
                            //裁切掉整行
                            option.series[0].data[index][2] = stateValue;
                        } else {
                            option.series[0].data[index][2] = 6000;
                        }
                    }
                    index = index + 1;
                }
            }
        } else if (params.groupId == 2) {
            //II-2组
            //option.title[2].text = "电池组03(" + params.percent + "%)";
            var index = 0;
            for (var i = 0; i < 20; ++i) {
                for (var j = 0; j < 30; ++j) {
                    if (j >= 6 && j <= 14 && i >= 3 && i <= 6) {
                        if (
                            j > 14 - cutRowNum ||
                            (j == 14 - cutRowNum && i < 3 + cutColNum)
                        ) {
                            //裁切掉整行
                            option.series[0].data[index][2] = stateValue;
                        } else {
                            option.series[0].data[index][2] = 6000;
                        }
                    }
                    index = index + 1;
                }
            }
        } else if (params.groupId == 3) {
            //II-2组
            //option.title[3].text = "电池组04(" + params.percent + "%)";
            var index = 0;
            for (var i = 0; i < 20; ++i) {
                for (var j = 0; j < 30; ++j) {
                    if (j >= 6 && j <= 14 && i >= 13 && i <= 16) {
                        if (
                            j > 14 - cutRowNum ||
                            (j == 14 - cutRowNum && i < 13 + cutColNum)
                        ) {
                            //裁切掉整行
                            option.series[0].data[index][2] = stateValue;
                        } else {
                            option.series[0].data[index][2] = 6000;
                        }
                    }
                    index = index + 1;
                }
            }
        } else {
        }
    };
      //时间转换
    function changeTime(data){
        if(data == "00:00"){
          return data
        }
        if(data === Infinity){
          return '无效'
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
                FinallTime = '0'+hours+':0'+minutes
              }else if(minutes == 60){
                if(parseInt(hours+1) >= 10){
                  FinallTime = parseInt(hours+1)+":00"
                }else{
                  FinallTime = "0"+parseInt(hours+1)+":00"
                }
              }else{
                FinallTime = '0'+hours+':'+minutes
              }
            }else{
              if(minutes < 10){
                FinallTime = hours+':0'+minutes
              }else if(minutes == 60){
                if(parseInt(hours+1) > 24){
                  FinallTime ='>24H'
                }else{
                  FinallTime = parseInt(hours+1)+":00";
                }
              }else{
                FinallTime = hours+':'+minutes
              }
            }
          }
          
        }else{
          FinallTime='无效'
        }
        return FinallTime
    }
    return{
     Style,
     EchartRef,
     checked1,
     checked2,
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
