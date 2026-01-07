<template>
  <div class="siteCount" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>温湿度曲线和极值({{WSDlocation}})</span>
      <span></span>
    </div>
    <div class="EchartContainer">
      <div class="EchartContainerTop" style="margin-top: 1%;">
        <a-range-picker class="alarmRangePicker" @ok="DateChange"  v-model:value="timeValue" show-time format="YYYY-MM-DD HH:mm:ss" :placeholder="['选择开始时间', '选择结束时间']" />
        <a-button @click="dayjsfun(dayjs(), 1, 3)" :class="Bt1?'rangeButtonSelect':'rangeButton'" style="margin-left:1%;">当天</a-button>
        <a-button @click="dayjsfun(dayjs(), 1, 4)" :class="Bt2?'rangeButtonSelect':'rangeButton'" style="margin-left:1%;">三天</a-button>
        <a-button @click="dayjsfun(dayjs(), 1, 5)" :class="Bt3?'rangeButtonSelect':'rangeButton'" style="margin-left:1%">一周</a-button>
        <a-button @click="dayjsfun(dayjs(), 1, 6)" :class="Bt4?'rangeButtonSelect':'rangeButton'" style="margin-left:1%">一月</a-button>
        <a-button @click="CXHIS" class="rangeButtonSelect" style="margin-left:1%">查询</a-button>
      </div>
      <div class="EchartContainerbootm">
        <div ref="WDref" style="height:48%"></div>
        <div ref="SDref" style="height:48%"></div>
      </div>
    </div>
    
  </div>
</template>
<script lang="ts">
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
import * as echarts from 'echarts';
import dayjs, { Dayjs } from 'dayjs';
import { AmcfgStore } from '@/store/modules/amconfigStore';
import { message } from 'ant-design-vue';
import{ ErrorHandle,DelMilliseconds} from '@/common/common'

export default defineComponent({
  props:["width","height","QuanitiyInfo",'WSDinfo'],
  setup(props) {
    const Bt1 = ref(true)
    const Bt2 = ref(false)
    const Bt3 = ref(false)
    const Bt4 = ref(false)
    const Bt5 = ref(false)
    let mainBackgroundColor = "rgba(10, 38, 76,1)";
    let alarmLevel1Color = "rgb(212, 37, 23)"; //紧急告警
    let alarmLevel6Color = "rgb(150, 194, 78)"; //正常
    let resizeObserver = null as any;
    const WSDlocation = ref('') as any;
    const Hisdata = AmcfgStore();
    const timeValue = ref([]) as any;
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    const WDref = ref(null) as any;
    let WDX = [] as any;
    let WDSeriesData = [] as any;
    const SDref = ref(null) as any;
    let SDX = [] as any;
    let SDSeriesData = [] as any;
    onMounted(()=>{
      Bt1.value = true;Bt2.value = false;Bt3.value = false;Bt4.value = false;Bt5.value = false;
      dayjsfun(dayjs(), 1, 3)
      Style.value = `width:${Width.value};height:${Height.value}`
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        let chart= echarts.init(WDref.value);
        let chart1 = echarts.init(SDref.value);
        chart.resize();
        chart1.resize()
      })
      resizeObserver.observe(WDref.value);
    })
    onBeforeUnmount(() => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', resizeChart);
    });
    function resizeChart() {
      let chart = echarts.init(WDref.value);
      let chart1 = echarts.init(SDref.value);
      if (chart) {
        chart.resize();
      }
      if (chart1) {
        chart1.resize();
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
      ()=>props.WSDinfo,
      (data)=>{
        WSDlocation.value = data.location
        GetHistroyLine()
      },
      {deep:true}
    )
    function dayjsfun(mrtime, pdid, eid) {
        Bt5.value = false;
        if(eid == 3){
          Bt1.value = true;Bt2.value = false;Bt3.value = false;Bt4.value = false;
        }else if(eid == 4){
          Bt1.value = false;Bt2.value = true;Bt3.value = false;Bt4.value = false;
        }else if(eid == 5){
          Bt1.value = false;Bt2.value = false;Bt3.value = true;Bt4.value = false;
        }else if(eid == 6){
          Bt1.value = false;Bt2.value = false;Bt3.value = false;Bt4.value = true;
        }
        const stime = mrtime.format('YYYY-MM-DD 00:00:00');
        const etime = mrtime.format('YYYY-MM-DD HH:mm:ss');
        const eidMap = {
          3: [dayjs(stime), dayjs(etime)],
          4: [dayjs().add(-3, 'days'), dayjs(etime)],
          5: [dayjs().add(-7, 'days'), dayjs(etime)],
          6: [dayjs().add(-30, 'days'), dayjs(etime)],
        };
        let valuedby = eidMap[eid];

        const valuedMap = {
          1: timeValue,
        };
        valuedMap[pdid].value = valuedby;
        //undefined 代表全部
        GetHistroyLine()
      }
      function GetHistroyLine(){
        if(timeValue.value[0] && timeValue.value[1] && props.WSDinfo){
          const {CUID,DeviceID,WDID,SDID} = props.WSDinfo;
          let paramsWD = {
            CUID,
            DeviceID,
            QuantityID:WDID,
            StartTime:timeValue.value[0].format('YYYY-MM-DD HH:mm:ss')+'.000',
            EndTime:timeValue.value[1].format('YYYY-MM-DD HH:mm:ss')+'.000',
          };
          let paramsSD = {
            CUID,
            DeviceID,
            QuantityID:SDID,
            StartTime:timeValue.value[0].format('YYYY-MM-DD HH:mm:ss')+'.000',
            EndTime:timeValue.value[1].format('YYYY-MM-DD HH:mm:ss')+'.000',
          };

          Hisdata.GetHisDataInfos(paramsWD).then((result) => {
              if(result.result.length > 0){
                let LastTime = ''
                WDX = [];
                WDSeriesData = [];
                WDX.push(timeValue.value[0].format('YYYY-MM-DD HH:mm:ss'))
                WDSeriesData.push(
                  {name:timeValue.value[0].format('YYYY-MM-DD HH:mm:ss'),value:[timeValue.value[0].format('YYYY-MM-DD HH:mm:ss'),null]},
                )
                let Hinfo = result.result
                Hinfo.forEach((item,index)=>{
                  if(index == 0){
                    LastTime = DelMilliseconds(item.QuantityValueTime) 
                  }else{
                    let time = getMiddleTime(LastTime, item.QuantityValueTime) 
                    LastTime = DelMilliseconds(item.QuantityValueTime)
                    if(time){
                      WDX.push(time)
                      WDSeriesData.push(
                        {
                          name:time,
                          value:[time,null]
                        }
                      )
                    }
                  }
                  WDX.push(DelMilliseconds(item.QuantityValueTime))
                  WDSeriesData.push(
                    {
                      name:DelMilliseconds(item.QuantityValueTime),
                      value:[DelMilliseconds(item.QuantityValueTime),parseFloat(item.QuantityValue)]
                    }
                  )
                  if(index == result.result.length - 1){
                    WDX.push(timeValue.value[1].format('YYYY-MM-DD HH:mm:ss'))
                    WDSeriesData.push(
                     {name:timeValue.value[1].format('YYYY-MM-DD HH:mm:ss'),value:[timeValue.value[1].format('YYYY-MM-DD HH:mm:ss'),null]},
                    )
                    WDX.sort(function(a, b) {//x轴时间刻度排序
                      return new Date(a) - new Date(b);
                    });
                    WDSeriesData.sort(function(a, b) {//具体数据根据里面的时间排序
                      const dateA = new Date(a.name).getTime();
                      const dateB = new Date(b.name).getTime();
                      return dateA - dateB;
                    });
                    WDChart()
                  }
                })
          
              }
            }).catch((err)=>{
              ErrorHandle(err)
            })
          Hisdata.GetHisDataInfos(paramsSD).then((result) => {
            if(result.result.length > 0){
              let LastTime = ''
              SDX = [];
              SDSeriesData = [];
              SDX.push(timeValue.value[0].format('YYYY-MM-DD HH:mm:ss'))
              WDSeriesData.push(
                {name:timeValue.value[0].format('YYYY-MM-DD HH:mm:ss'),value:[timeValue.value[0].format('YYYY-MM-DD HH:mm:ss'),null]},
              )
              let Hinfo = result.result
              Hinfo.forEach((item,index)=>{
                if(index == 0){
                  LastTime = DelMilliseconds(item.QuantityValueTime) 
                }else{
                  let time = getMiddleTime(LastTime, item.QuantityValueTime) 
                  LastTime = DelMilliseconds(item.QuantityValueTime)
                  if(time){
                    SDX.push(time)
                    SDSeriesData.push(
                      {
                        name:time,
                        value:[time,null]
                      }
                    )
                  }
                }
                SDX.push(DelMilliseconds(item.QuantityValueTime))
                SDSeriesData.push(
                  {
                    name:DelMilliseconds(item.QuantityValueTime),
                    value:[DelMilliseconds(item.QuantityValueTime),parseFloat(item.QuantityValue)]
                  }
                )
                if(index == result.result.length - 1){
                  SDX.push(timeValue.value[1].format('YYYY-MM-DD HH:mm:ss'))
                  SDSeriesData.push(
                    {
                      name:DelMilliseconds(item.QuantityValueTime),
                      value:[DelMilliseconds(item.QuantityValueTime),parseFloat(item.QuantityValue)]
                    }
                  )
                  SDX.sort(function(a, b) {//x轴时间刻度排序
                    return new Date(a) - new Date(b);
                  });
                  SDSeriesData.sort(function(a, b) {//具体数据根据里面的时间排序
                    const dateA = new Date(a.name).getTime();
                    const dateB = new Date(b.name).getTime();
                    return dateA - dateB;
                  });

                  SDChart()
                }
              })

            }
          }).catch((err)=>{
            ErrorHandle(err)
          })
        }else{
          message.info('请先选择查询时间')
        }
      }
      function WDChart(){
        let Echart = echarts.init(WDref.value)
        let option = WDOption()
        Echart.setOption(option)
      }
      function WDOption(){
        let Ydata = WDSeriesData.map((item)=>item.value).map((item1)=>item1[1])
        const isSame = Math.max(...Ydata) === Math.min(...Ydata)
        return {
          tooltip: {
              trigger: 'axis',
              backgroundColor: mainBackgroundColor, // 提示框背景色
              borderWidth: "0",
              textStyle: {
                  color: '#fff' // 提示框文字颜色
              },
              formatter: function (params) {
                  // 获取 x 轴的值
                  const xValue = params[0].value[0];

                  // 获取第一个 y 轴的值
                  const y1Value = params[0].value[1];
                  if(params[0].value[1]){
                    // 自定义显示格式，你可以根据需要修改
                    return `时间:${xValue}<br/>温度: ${y1Value}℃`;
                  }else{
                    return ''
                  } 
              }
          },
          grid: {
              left: 'center',
              top: '15%',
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
              axisLine: {
                lineStyle: {
                    color: '#40aeff',
                    opacity: "0.7",
                },
                onZero: false, // 坐标轴与负刻度对齐
              },
              axisTick: {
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
                interval: Math.floor(WDX.length / 10),
              },
              min:WDX[0],
              max:WDX[WDX.length - 1],
              data:WDX
          },
          yAxis:
              [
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
                      min: (Math.min(...Ydata.filter(val => val !== null)) - 5).toFixed(2), // 过滤 null
                      max: Math.max(...Ydata.filter(val => val !== null)),
                      position: 'left',
                  },
          ],
          dataZoom: [
            {
              type: "inside",
              start: 0,
              end: 100
            },
          ],
          series: [
              {
                  name: '温度',
                  type: 'line',
                  symbolSize: 0,
                  yAxisIndex: 0, // 指定使用左侧Y轴
                  itemStyle: {
                      normal: {
                          color: '#fff',
                      },
                  },
                  lineStyle: {
                      color: '#40aeff',
                      width: '1',
                  },
                  data: WDSeriesData,
                  markPoint: {
                      data: [
                          {
                              type: 'max', name: '最大值',
                              itemStyle: {
                                  normal: {
                                      color: isSame ? '' : alarmLevel1Color,
                                  },
                              },
                              symbol: 'pin',
                          },
                          {
                              type: 'min', name: '最小值',
                              itemStyle: {
                                  normal: {
                                      color: alarmLevel6Color,
                                  },
                              },
                              symbol: isSame ? 'none' : 'pin',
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
                          position: 'end', // 标签位置，可选值有 'start'、'middle'、'end'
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
          ]
        };
      }
      function SDChart(){
        let Echart = echarts.init(SDref.value)
        let option = SDOption()
        Echart.setOption(option)
      }
      function SDOption(){
        let Ydata = SDSeriesData.map((item)=>item.value).map((item1)=>item1[1])
        const isSame = Math.max(...Ydata) === Math.min(...Ydata)
        return {
          tooltip: {
              trigger: 'axis',
              backgroundColor: mainBackgroundColor, // 提示框背景色
              borderWidth: "0",
              textStyle: {
                  color: '#fff' // 提示框文字颜色
              },
              formatter: function (params) {
                // 获取 x 轴的值
                const xValue = params[0].value[0];

                // 获取第一个 y 轴的值
                const y1Value = params[0].value[1];
                if(params[0].value[1]){
                  // 自定义显示格式，你可以根据需要修改
                  return `时间:${xValue}<br/>湿度: ${y1Value}%`;
                }else{
                  return ''
                } 
              }
          },
          grid: {
              left: 'center',
              top: '15%',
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
                  onZero: false,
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
                interval: Math.floor(SDX.length / 10),
              },
              data:SDX,
              min:SDX[0],
              max:SDX[SDX.length - 1],
          },
          yAxis:
              [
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
                          formatter: '{value}%'
                      },
                      name: '湿度(%)',
                      min: (Math.min(...Ydata.filter(val => val !== null)) - 5).toFixed(2), // 过滤 null
                      max: Math.max(...Ydata.filter(val => val !== null)),
                      position: 'left',
                  },
          ],
          dataZoom: [
            {
              type: "inside",
              start: 0,
              end: 100
            },
          ],
          series: [
              {
                  name: '湿度',
                  type: 'line',
                  symbolSize: 0,
                  yAxisIndex: 0, // 指定使用左侧Y轴
                  itemStyle: {
                      normal: {
                          color: '#fff',
                      },
                  },
                  lineStyle: {
                      color: '#40aeff',
                      width: '1',
                  },
                  data: SDSeriesData,
                  markPoint: {
                      data: [
                          {
                              type: 'max', name: '最大值',
                              itemStyle: {
                                  normal: {
                                      color: isSame ? '' : alarmLevel1Color,
                                  },
                              },
                              symbol: 'pin',
                          },
                          {
                              type: 'min', name: '最小值',
                              itemStyle: {
                                  normal: {
                                      color: alarmLevel6Color,
                                  },
                              },
                              symbol: isSame ? 'none': 'pin',
                          },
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
                          position: 'end', // 标签位置，可选值有 'start'、'middle'、'end'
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
          ]
        };
      }
      function CXHIS(){
        Bt5.value = true
        GetHistroyLine()
      }
      function DateChange(e){
        if(e.length > 1){
          timeValue.value = e
          if(timeValue.value){
          Bt1.value = false;Bt2.value = false;Bt3.value = false;Bt4.value = false;
          }
        }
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
        DateChange,
        Style,
        timeValue,
        dayjsfun,
        dayjs,
        WSDlocation,
        WDref,
        SDref,
        GetHistroyLine,
        Bt1,
        Bt2,
        Bt3,
        Bt4,
        Bt5,
        CXHIS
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
  .EchartContainer{
    width: 100%;
    height: calc(100% - 21px);
    display: flex;
    border-radius: 5px;
    background-color: rgba(255, 255, 255, 0.05);
    flex-direction: column;
  }
  :deep(.alarmRangePicker) {
    background-color: #0a264c !important;
    color: #fff !important;
    border: 1px solid #40aeff !important;
    border-radius: 5px;
    margin-left: 2%;
  }
  :deep(.alarmRangePicker .ant-picker-input>input) {
    color: #fff !important;
  }
  :deep(.alarmRangePicker .ant-picker-input>input::placeholder){
    color: #fff !important;
  }
  .rangeButton{
    background-color: #0a264c !important;
    color: #fff !important;
    border: 1px solid #40aeff !important;
    border-radius: 5px;
  }
  .rangeButtonSelect{
    background-color: #40aeff !important;
    color: #fff !important;
    border: 1px solid #40aeff !important;
    border-radius: 5px;
  }
  .EchartContainerTop{
    width:100%;
    height: 5%;
  }
  .EchartContainerbootm{
    width:100%;
    height: 95%;
    display: flex;
    flex-direction: column;
  }
</style>
