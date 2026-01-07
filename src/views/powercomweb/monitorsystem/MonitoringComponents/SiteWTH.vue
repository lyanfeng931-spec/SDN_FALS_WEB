<template>
  <div class="siteCount" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>站室温湿度</span>
      <a-dropdown-button class="dropdownButton" :getPopupContainer="trigger => trigger.parentNode">
          <template #overlay>
            <a-menu style="background-color: #0a264c;">
              <a-menu-item class="custom-menu-item" v-for="(item,index) in WSDmenu" :key='item.id' @click="handleMenuClick(item,index,'checked')">
                <a-checkbox v-model:checked="item.checked" disabled></a-checkbox>
                {{item.name}}
              </a-menu-item>
            </a-menu>
          </template>
          <template #icon>
            <MoreOutlined class="MoreOutlined" />
          </template>
      </a-dropdown-button>
    </div>
    <div ref="EchartRef" class="chart"></div>
    </div>
</template>
<script lang="ts">
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
import { MoreOutlined } from '@ant-design/icons-vue';
import * as echarts from 'echarts';
import {isEqual} from 'es-toolkit';
import dayjs, { Dayjs } from 'dayjs';
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute';
import { AmcfgStore } from '@/store/modules/amconfigStore';
import {ErrorHandle,DelMilliseconds} from '@/common/common'
export default defineComponent({
  components:{MoreOutlined} as any,
  props:["width","height","nodeInfo",'Qinfo'],
  setup(props) {
    const Hisdata = AmcfgStore();
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    const checked1 = ref(true);
    const checked2 = ref(false);
    const WSDmenu = ref([]) as any;
    let Xdata = [] as any;
    let WdseriesData = [] as any;
    let SdseriesData = [] as any;
    let RecordWDinfo = [] as any;let RecordSDinfo = [] as any;
    let timer = null as any
    const EchartRef = ref(null) as any;
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    let voltagelevelarr = [] as any;
    let seriesBand = [] as any

    let seriesType = [] as any;
    let resizeObserver = null as any;
    let chart= null as any;
    onMounted(()=>{
      nextTick(()=>{
        Style.value = `width:${Width.value};height:${Height.value}`
        chart = echarts.init(EchartRef.value);
        InitStaionEchart()
      })
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        const {width} = entries[0].contentRect;
        //let chart= echarts.init(EchartRef.value);
        // const prevWidth = chart.getWidth();
        //if (prevWidth !== width) {
          chart?.resize();
        //} 
      })
      resizeObserver.observe(EchartRef.value);
    })
    onBeforeUnmount(() => {
      clearInterval(timer)
      resizeObserver.disconnect();
      window.removeEventListener('resize', resizeChart);
      if (chart) {
        chart.clear(); // 销毁 ECharts 实例
      }
    });
    function resizeChart() {
      //let chart= echarts.init(EchartRef.value);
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
      ()=>props.Qinfo,
      (data,Oldata)=>{
        if(!Oldata || Oldata.length  === 0){
          handledata(data)
        }else{
          let dataMap = data.map((item)=>{
            if((item.NodesName.indexOf('温度') !== -1 || item.NodesName.indexOf('湿度') !== -1) && item.NodeType == '遥测'){
              return item.NodesID
            }
          }).filter((item)=>item!=undefined)
          let olddataMap = Oldata.map((item)=>{
            if((item.NodesName.indexOf('温度') !== -1 || item.NodesName.indexOf('湿度') !== -1) && item.NodeType == '遥测'){
              return item. NodesID
            }
          }).filter((item)=>item!=undefined)
          if(!isEqual(dataMap,olddataMap)){
            handledata(data)
          }
        }
        
      },
      {deep:true,immediate:true}
    )
    function handledata(data){
      if(data && data.length > 0){
        for(let i=0;i<data.length;i++){
          if(data[i].NodeType === "遥测"){
            if(data[i].NodesName.indexOf('温度') != -1){
              RecordWDinfo.push(data[i])
            }else if(data[i].NodesName.indexOf('湿度') != -1){
              RecordSDinfo.push(data[i])
            }
          }
          if(i == data.length - 1){
            FillWSDmenu()
          }
        }
      }
    }
    function FillWSDmenu(){
      WSDmenu.value = [];
      let flag = true;
      for(let i=0;i<RecordWDinfo.length;i++){
        if(i==0){
          flag = true;
        }else{
          flag = false;
        }
        let WDNAME = RecordWDinfo[i].NodesName.replace("温度", "")
        for(let j=0;j<RecordSDinfo.length;j++){
          let SDNAME = RecordSDinfo[j].NodesName.replace("湿度", "")
          if(WDNAME === SDNAME){
            WSDmenu.value.push(
              {
                id:RecordWDinfo[i].NodesID + ',' + RecordSDinfo[i].NodesID,
                checked:flag,
                name:RecordWDinfo[i].NodesName.replace("湿度", "").replace("温度", "")+'温湿度',
                WDID:RecordWDinfo[i].NodesID,
                SDID:RecordSDinfo[j].NodesID,
                CUID:RecordSDinfo[j].CUID,
                DeviceID:RecordSDinfo[j].DeviceID
              }
            )
            break;
          }
        }
        if( i == RecordWDinfo.length - 1){
          Gethistroycure(WSDmenu.value[0])
        }
      }
    }
    function handleMenuClick(item, index,type){
      if(WSDmenu.value.length > 0){
        for(let i=0;i<WSDmenu.value.length;i++){
          if( i !== index){
            WSDmenu.value[i][type] = false
          }else{
            WSDmenu.value[index][type] = true
            Gethistroycure(WSDmenu.value[index])
          }
        }
      }
      
    }
    async function Gethistroycure(qinfo){
      if(timer){
        clearInterval(timer)
      }
      Xdata = [];
      WdseriesData = [];
      SdseriesData = [];
      const now = dayjs();
      const twelveHoursAgo = now.subtract(12, 'hour');
      const {CUID,DeviceID,WDID,SDID} = qinfo;
      let paramsWD = {
        CUID,
        DeviceID,
        QuantityID:WDID,
        StartTime:twelveHoursAgo.format('YYYY-MM-DD HH:mm:ss')+'.000',
        EndTime:dayjs().format('YYYY-MM-DD HH:mm:ss')+'.000',
      };
      let paramsSD = {
        CUID,
        DeviceID,
        QuantityID:SDID,
        StartTime:twelveHoursAgo.format('YYYY-MM-DD HH:mm:ss')+'.000',
        EndTime:dayjs().format('YYYY-MM-DD HH:mm:ss')+'.000',
      };
      try{
        let resWD = await Hisdata.GetHisDataInfos(paramsWD)
        if(resWD.result.length > 0){
          let LastTime = ''
          for(let i=0;i<resWD.result.length;i++){
            // Xdata.push(resWD.result[i].QuantityValueTime)
            // WdseriesData.push(resWD.result[i].QuantityValue)
            let item = resWD.result[i]
            if(i==0){
              LastTime = DelMilliseconds(item.QuantityValueTime) 
            }else{
              let time = getMiddleTime(LastTime, item.QuantityValueTime) 
              LastTime = DelMilliseconds(item.QuantityValueTime)
              if(time){
                Xdata.push(time)
                WdseriesData.push(
                  {
                    name:time,
                    value:[time,null]
                  }
                )
              }
            }
            Xdata.push(DelMilliseconds(item.QuantityValueTime))
            WdseriesData.push(
              {
                name:DelMilliseconds(item.QuantityValueTime),
                value:[DelMilliseconds(item.QuantityValueTime),parseFloat(item.QuantityValue)]
              }
            )
          }
        }
      }catch(err){
        ErrorHandle(err,'')
      }
      try{
        let resSD = await Hisdata.GetHisDataInfos(paramsSD)
        if(resSD.result.length > 0){
          let LastTime = ''
          for(let i=0;i<resSD.result.length;i++){
            // Xdata.push(resSD.result[i].QuantityValueTime)
            // SdseriesData.push(resSD.result[i].QuantityValue)
            let item = resSD.result[i]
            if(i==0){
              LastTime = DelMilliseconds(item.QuantityValueTime) 
            }else{
              let time = getMiddleTime(LastTime, item.QuantityValueTime) 
              LastTime = DelMilliseconds(item.QuantityValueTime)
              if(time){
                Xdata.push(time)
                SdseriesData.push(
                  {
                    name:time,
                    value:[time,null]
                  }
                )
              }
            }
            Xdata.push(DelMilliseconds(item.QuantityValueTime))
            SdseriesData.push(
              {
                name:DelMilliseconds(item.QuantityValueTime),
                value:[DelMilliseconds(item.QuantityValueTime),parseFloat(item.QuantityValue)]
              }
            )
          }
        }
      }catch(err){
        ErrorHandle(err,'')
      }
      Xdata = [...new Set(Xdata)]
      Xdata.sort(function(a, b) {//x轴时间刻度排序
        return new Date(a) - new Date(b);
      });
      WdseriesData.sort(function(a, b) {//具体数据根据里面的时间排序
        const dateA = new Date(a.name).getTime();
        const dateB = new Date(b.name).getTime();
        return dateA - dateB;
      });
      SdseriesData.sort(function(a, b) {//具体数据根据里面的时间排序
        const dateA = new Date(a.name).getTime();
        const dateB = new Date(b.name).getTime();
        return dateA - dateB;
      });
      InitStaionEchart()
      timer = setInterval(()=>{
        Gethistroycure(qinfo)
      },60 * 1000)

    }
    async function InitStaionEchart(){
      if(!EchartRef.value) return;
      let stationChart = echarts.init(EchartRef.value)
      let option = {} as any
      seriesBand = []
      option = InitOption(seriesBand)
      stationChart.setOption(option,true,false);
    }
    let mainBackgroundColor = "rgba(10, 38, 76,1)";
    let alarmLevel1Color = "rgb(212, 37, 23)"; //紧急告警
    let alarmLevel6Color = "rgb(150, 194, 78)"; //正常
    function InitOption(SeriesData){
      let Ydata = WdseriesData.map((item)=>item.value).map((item1)=>item1[1])
      let option = {} as any;
      const isSame = Math.max(...Ydata) === Math.min(...Ydata)
      return option = {
        animation: false,
        tooltip: {
          trigger: 'axis',
          backgroundColor: mainBackgroundColor, // 提示框背景色
          borderWidth: "0",
          textStyle: {
              color: '#fff' // 提示框文字颜色
          },
          formatter: function (params) {
              // 获取 x 轴的值
              const xValue = params[0].name;

              // 获取第一个 y 轴的值
              const y1Value = params[0].value[1];

              // 获取第二个 y 轴的值
              const y2Value = params[1].value[1];

              // 自定义显示格式，你可以根据需要修改
              return `时间:${xValue}<br/>温度: ${y1Value}℃<br/>湿度: ${y2Value}%`;
          }
        },
        grid: {
          left: 'center',
          top: '20%',
          width: "90%",
          height: "70%",
          containLabel: true
        },
        xAxis: {
          type: 'time',
          boundaryGap: false,
          splitLine: {
            show: false
          },
          "axisLine": {
              lineStyle: {
                  color: '#40aeff',
                  opacity: "0.7",
              },
              onZero: false, // 坐标轴与负刻度对齐
          },
          "axisTick": {
              "show": false
          },
          axisLabel: {
                textStyle: {
                    color: '#40aeff',
                    opacity: "0.7",
                },
                inside: false,
                formatter: function (value) {
                  function padding(num, length) {
                    return (Array(length).join('0') + num).slice(-length);
                  }
                  const date = new Date(value);
                  const ret =
                    padding(date.getMonth() + 1, 2) +
                    '-' +
                    padding(date.getDate(), 2) +
                    '\n' +
                    padding(date.getHours(), 2) +
                    ':' +
                    padding(date.getMinutes(), 2);
                  return ret;
                },
                //rotate: 45,
                fontSize: 10,
                interval: Math.floor(Xdata.length / 10),
              },
          data:Xdata
          // data: ['00:00', '01:00', '02:00', '03:00', '04:00', '05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00', '00:00']
        },
        yAxis:[
          {
            type: 'value',
            axisLine: {
                show: false,
                lineStyle: {
                    color: '#40aeff',
                    width: "1",
                }
            },
            axisTick: {
                show: false
            },
            splitLine: {
                show: false
            },
            axisLabel: {
              textStyle: {
                  color: '#40aeff'
              },
              formatter: '{value}℃'
            },
            name: '温度(℃)',
            // min: parseInt(Math.min(...WdseriesData))-5,
            // max: parseInt(Math.max(...WdseriesData))+1,
            min: (Math.min(...Ydata.filter(val => val !== null)) - 5).toFixed(2), // 过滤 null
            max: Math.max(...Ydata.filter(val => val !== null)),
            position: 'left',
          },
          {
            type: 'value',
            axisLine: {
              show: false,
              lineStyle: {
                color: '#40aeff',
                width: '1',
              }
            },
            axisTick: {
                show: false
            },
            splitLine: {
                show: false
            },
            axisLabel: {
              textStyle: {
                  color: '#40aeff'
              },
              formatter: '{value}%'
            },
            name: '湿度(%)',
            min: 0,
            max: 100,
            position: 'right',
              
          },
        ],

        series: [
          {
            name: '温度',
            type: 'line',
            yAxisIndex: 0, // 指定使用左侧Y轴
            symbolSize: 0,
            itemStyle: {
              normal: {
                  color: '#fff',
              },
            },
            // lineStyle: {
            //   color: '#40aeff',
            //   width: '1',
            // },
           lineStyle: {
              normal: {
                  width: 2,
                  color: "rgba(25,163,223,1)", // 线条颜色
              },
              borderColor: 'rgba(0,0,0,.4)',
            },
            data:WdseriesData,
            //data: [22.4, 18.5, 23.2, 19.9, 22.1, 30.5, 22.6, 22.3, 22.6, 30.1, 17.7, 25.1, 24.4, 25.5, 26.6, 30.5, 22.6, 22.3, 22.6, 30.1, 17.7, 25.1, 24.4, 25.5, 26.6],
            markPoint: {
              data: [
                {
                    type: 'max', name: '最大值',
                    itemStyle: {
                        normal: {
                            color: isSame ? '' : alarmLevel1Color,
                        },
                    },
                },
                {
                    type: 'min', name: '最小值',
                    itemStyle: {
                        normal: {
                            color: alarmLevel6Color,
                        },
                    },
                    symbol: isSame ? 'none' : 'pin'
                },
              ],
              label: {
                  show: true,
                  formatter: function (params) {
                      // 获取最大值
                      const maxValue = params.value;
                      // 自定义显示格式，加上单位
                      return `${maxValue}℃`;
                  },
                  textStyle: {
                      fontSize: 10, // 调整文字大小
                  }
              }
            },
            markLine: {
              silent: false, // 是否开启鼠标交互
              label: {
                  show: true, // 是否显示标签
                  // position: 'end', // 标签位置，可选值有 'start'、'middle'、'end'
                  position: 'middle', // 标签位置，可选值有 'start'、'middle'、'end'
                  formatter: '{c}℃', // 标签内容格式
                  color: '#fff', // 标签颜色
                  fontSize: 12, // 标签字体大小
                  // ... 其他标签样式配置项
              },
              lineStyle: {
                  color: '#fff', // 线的颜色
                  type: 'dotted', // 线的类型，可选 'solid'、'dashed'、'dotted'
                  width: 1, // 线的宽度
                  // ... 其他线样式配置项
              },
              data: [
                { type: 'average', name: '平均值' }
              ]
            },
            areaStyle: { //区域填充样式
              origin: 'start',
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                  offset: 0,
                  color: "rgba(25,163,223,.3)"


              },
              {
                  offset: 1,
                  color: "rgba(25,163,223, 0)"
              }
              ], false),
              // normal: {
              //     //线性渐变，前4个参数分别是x0,y0,x2,y2(范围0~1);相当于图形包围盒中的百分比。如果最后一个参数是‘true’，则该四个值是绝对像素位置。
              //     color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
              //         offset: 0,
              //         color: "rgba(25,163,223,.3)"


              //     },
              //     {
              //         offset: 1,
              //         color: "rgba(25,163,223, 0)"
              //     }
              //     ], false),
              //     shadowColor: 'rgba(25,163,223, 0.5)', //阴影颜色
              //     shadowBlur: 20 //shadowBlur设图形阴影的模糊大小。配合shadowColor,shadowOffsetX/Y, 设置图形的阴影效果。
              // }
            },
          },
          {
            name: '湿度',
            type: 'line',
            yAxisIndex: 1, // 指定使用左侧Y轴
            symbolSize: 0,
            // itemStyle: {
            //     normal: {
            //         color: '#fff',
            //         opcity: "0.7",
            //     },
            // },
            itemStyle: {
                color: "rgba(10,219,250,1)",
                borderColor: "#646ace",
                borderWidth: 2

            },
            // lineStyle: {
            //     color: '#40aeff',
            //     width: '1',
            // },
              lineStyle: {
                normal: {
                    width: 2,
                    color: "rgba(10,219,250,1)", // 线条颜色
                },
                borderColor: 'rgba(0,0,0,.4)',
            },
            data:SdseriesData,
            //data: [31, 40, 96, 51, 86, 93, 40, 81, 90, 96, 81, 86, 93, 90, 100, 31, 40, 96, 51, 86, 93, 40, 81, 90, 96],
            markPoint: {
                data: [
                    {
                        type: 'max', name: '最大值',
                        itemStyle: {
                            normal: {
                                color: isSame ? '' : alarmLevel1Color,
                            },
                        },
                    },
                    {
                        type: 'min', name: '最小值',
                        itemStyle: {
                            normal: {
                                color: alarmLevel6Color,
                            },
                        },
                        symbol: isSame ? 'none' : 'pin'
                    }
                ],
                label: {
                    show: true,
                    formatter: function (params) {
                        // 获取最大值
                        const maxValue = params.value;
                        // 自定义显示格式，加上单位
                        return `${maxValue}%`;
                    },
                    textStyle: {
                        fontSize: 10, // 调整文字大小
                    }
                }
            },
            markLine: {
                silent: false, // 是否开启鼠标交互
                label: {
                    show: true, // 是否显示标签
                    // position: 'end', // 标签位置，可选值有 'start'、'middle'、'end'
                    position: 'middle', // 标签位置，可选值有 'start'、'middle'、'end'
                    formatter: '{c}%', // 标签内容格式
                    color: '#fff', // 标签颜色
                    fontSize: 12, // 标签字体大小
                    // ... 其他标签样式配置项
                },
                lineStyle: {
                    color: '#fff', // 线的颜色
                    type: 'dotted', // 线的类型，可选 'solid'、'dashed'、'dotted'
                    width: 1, // 线的宽度
                    // ... 其他线样式配置项
                },
                data: [
                    { type: 'average', name: '平均值' }
                ]
            },
            areaStyle: { //区域填充样式
                origin: 'start',
                 color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                      offset: 0,
                      color: "rgba(25,163,223,.3)"
                  },
                  {
                      offset: 1,
                      color: "rgba(25,163,223, 0)"
                  }
                  ], false),
            // normal: {
                //     //线性渐变，前4个参数分别是x0,y0,x2,y2(范围0~1);相当于图形包围盒中的百分比。如果最后一个参数是‘true’，则该四个值是绝对像素位置。
                //     color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                //         offset: 0,
                //         color: "rgba(10,219,250,.3)"
                //     },
                //     {
                //         offset: 1,
                //         color: "rgba(10,219,250, 0)"
                //     }
                //     ], false),
                //     shadowColor: 'rgba(10,219,250, 0.5)', //阴影颜色
                //     shadowBlur: 20 //shadowBlur设图形阴影的模糊大小。配合shadowColor,shadowOffsetX/Y, 设置图形的阴影效果。
                // }
            },
          }
        ]
    };
    }
    function getMiddleTime(startTime, endTime) {
        // 将时间字符串转换为 Date 对象
      const start = new Date(startTime) as any;
      const end = new Date(endTime) as any;
      // 计算时间差，单位：毫秒
      const timeDiff = end - start;
      // 判断是否超过一小时（3600000 毫秒）
      if (timeDiff > 3600000) {
        // 计算中间时间戳
        const middleTime = new Date(start.getTime() + timeDiff / 2);
        // 获取年月日时分秒的格式（手动格式化）
        const year = middleTime.getFullYear();
        const month = String(middleTime.getMonth() + 1).padStart(2, '0');
        const day = String(middleTime.getDate()).padStart(2, '0');
        const hours = String(middleTime.getHours()).padStart(2, '0');
        const minutes = String(middleTime.getMinutes()).padStart(2, '0');
        const seconds = String(middleTime.getSeconds()).padStart(2, '0');
        const milliseconds = String(middleTime.getMilliseconds()).padStart(3, '0');
        // 返回格式化后的时间字符串，去掉 T 和 Z
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}`;
      } 
    }
    return{
     Style,
     EchartRef,
     checked1,
     checked2,
     handleMenuClick,
     WSDmenu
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
    /* background: linear-gradient(to right, #409eff, #0a264d); */
    background: linear-gradient(to bottom, #0a264d, #409eff);
    transition: background-color 0.5s ease;
    /* 背景色过渡效果 */
  }
  .Echartitle:hover {
    background: linear-gradient(to top, #0a264d, #40aeff);
    /* background: linear-gradient(to left, #409eff, #0a264d); */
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
