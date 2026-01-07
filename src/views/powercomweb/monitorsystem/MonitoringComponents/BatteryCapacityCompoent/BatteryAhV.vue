<template>
   <div class="Title">
    <div class="Echartitle"> 
      <span></span>
      <span><slot></slot></span>
      <span></span>
    </div>
    <div ref="EchartRef" class="chart"></div>
  </div>
</template>
<script lang="ts">
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
import * as echarts from 'echarts';
import dayjs, { Dayjs } from 'dayjs';
import { AmcfgStore } from '@/store/modules/amconfigStore';
import {isEqual} from 'es-toolkit';
import {DelMilliseconds} from '@/common/common'
export default defineComponent({
  props:["width","height","nodeInfo","group",'Qinfo','nodetype'],
  setup(props) {
    const Hisdata = AmcfgStore();
    let CurrentNodeInfo = '' as any
    const EchartRef = ref(null) as any;
    let xLabelgroup1 = [] as any
    let data1group1 = [] as any
    let data2group1 = [] as any
    let BarreryRLgroup1 = null as any
    let TimerGroup1 = null as any

    let xLabelgroup2 = [] as any
    let data1group2 = [] as any
    let data2group2 = [] as any
    let BarreryRLgroup2 = null as any
    let TimerGroup2 = null as any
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
        HandleData(props.Qinfo)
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
      clearInterval(TimerGroup1)
      clearInterval(TimerGroup2)
      Chart.clear()
    });
    watch(
        ()=>props.Qinfo,
        (data,olData)=>{
            if(data.length > 0){
                HandleData(data,olData=null)
            }
            
        },
        {deep:true,}
    )
    function HandleData(data,olData=null){
        if(props.nodetype[0] === "Batterynuclearcapacity"){
        if(!isEqual(data,olData)){
            if(props.group === 1){
                InitStaionEchartGroup1()
            }else if(props.group === 2){
                InitStaionEchartGroup2()
            }
        }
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
    function resizeChart() {
      let chart= echarts.init(EchartRef.value);
      if (chart) {
        chart.resize();
      }
    }
    //蓄电池组一
    let Condition1 = false;let Condition2 = false;let Condition3 = false;
    async function InitStaionEchartGroup1(){
        clearInterval(TimerGroup1)
        xLabelgroup1 = []
        data1group1 = []
        data2group1 = []
        BarreryRLgroup1 = null
       if(!props.Qinfo){ 
           //let Chart = echarts.init(EchartRef.value)
           let option =  InitOptionGroup1()
           Chart.setOption(option)
           Chart.resize()
        }else{
        let paramsSoc = {}
        Condition1 = false;Condition2 = false;Condition3 = false;
        const now = dayjs();
        // 计算前12个小时的时间
        const twelveHoursAgo = now.subtract(12, 'hour');
        // 输出结果
        let Socparm = props.Qinfo.find((item)=>item.NodesName.indexOf('第1组电池组SOC') !== -1)
        let BarreryRL1 = props.Qinfo.find((item)=>item.NodesName.indexOf('第1组电池组额定容量') !== -1)
        let Vparm = props.Qinfo.find((item)=>item.NodesName =='第1组电池组电压')
        //电压无效或者未关联
        if( !Vparm || !Vparm.QuantityValid){
            if( Socparm &&  Socparm.QuantityValid &&  BarreryRL1 &&BarreryRL1.QuantityValid){//容量有效
                Condition1 = true //蓄电池组电压量未关联或者电压无效 容量正常
                BarreryRLgroup1 = BarreryRL1.QuantityValue
                paramsSoc = {
                    QuantityIDs:[
                        {
                            CUID:Socparm.CUID,
                            DeviceID:Socparm.DeviceID,
                            QuantityID:Socparm.QuantityID,
                        },
                    ],
                    StartTime:twelveHoursAgo.format('YYYY-MM-DD HH:mm:ss')+'.000',
                    EndTime:dayjs().format('YYYY-MM-DD HH:mm:ss')+'.000',
                };
                await GetHisdataSOCGroup1(paramsSoc,Socparm.QuantityID,'')
            }  
        }
        //容量 SOC无效或者未关联
        if(!Socparm || !Socparm.QuantityValid || !BarreryRL1 || !BarreryRL1.QuantityValid){//容量无效
            if(Vparm && Vparm.QuantityValid){//电压正常
                Condition2 = true
                BarreryRLgroup1 = "无效"
                paramsSoc = {
                    QuantityIDs:[
                        {
                            CUID:Vparm.CUID,
                            DeviceID:Vparm.DeviceID,
                            QuantityID: Vparm.QuantityID
                        },
                    ],
                    StartTime:twelveHoursAgo.format('YYYY-MM-DD HH:mm:ss')+'.000',
                    EndTime:dayjs().format('YYYY-MM-DD HH:mm:ss')+'.000',
                };
                await GetHisdataSOCGroup1(paramsSoc,'',Vparm.QuantityID)
            }
        }
        if( Socparm && 
            Socparm.QuantityValid &&
            BarreryRL1 && 
            BarreryRL1.QuantityValid && 
            Vparm && 
            Vparm.QuantityValid
        )
        {
            Condition3 = true   
            BarreryRLgroup1 = BarreryRL1.QuantityValue
            paramsSoc = {
                QuantityIDs:[
                    {
                        CUID:Socparm.CUID,
                        DeviceID:Socparm.DeviceID,
                        QuantityID:Socparm.QuantityID,
                    },
                    {
                       CUID:Vparm.CUID,
                       DeviceID:Vparm.DeviceID,
                       QuantityID: Vparm.QuantityID
                    }
                ],
                StartTime:twelveHoursAgo.format('YYYY-MM-DD HH:mm:ss')+'.000',
                EndTime:dayjs().format('YYYY-MM-DD HH:mm:ss')+'.000',
            };
            await GetHisdataSOCGroup1(paramsSoc,Socparm.QuantityID,Vparm.QuantityID)  
        }
        if((!Socparm && !BarreryRL1 && !Vparm) || (!Socparm?.QuantityValid && !BarreryRL1?.QuantityValid && !Vparm?.QuantityValid)) {
            xLabelgroup1 = []
            BarreryRLgroup1 = null
            data1group1 = []
            data2group1 = []
            let option =  InitOptionGroup1()
            Chart.setOption(option,true,false)
        }
        
        TimerGroup1 = setInterval(()=>{
            InitStaionEchartGroup1()
        },60 * 1000)
       }
    }
   
    function InitOptionGroup1(){
        let IntervalTime = null as any;
        // if (xLabelgroup1.length == 2) {
        //   IntervalTime = 3 * 3600 * 1000; 
        // } else if (xLabelgroup1.length <= 24) {
        //   IntervalTime = 30 * 60 * 1000;
        // } else if (xLabelgroup1.length > 24 && xLabelgroup1.length <= 72) {
        //   IntervalTime = 3 * 3600 * 1000; // 最小刻度跨度为三小时
        // } else if (xLabelgroup1.length > 72) {
        //   IntervalTime = 3 * 3600 * 1000;
        // }
      let Ydata1 = data1group1.map((item)=>item.value).map((item1)=>item1[1])
      let Ydata2 = data2group1.map((item)=>item.value).map((item1)=>item1[1])
      let option = {} as any;
      return option = {
        animation: false,
        tooltip: {
          trigger: 'axis',
          backgroundColor: '#0a264c', // 背景色
          borderColor: 'transparent', // 边框颜色设置为透明
          textStyle: {
              border: "none",
              color: '#fff' // 文字颜色
          },
          formatter: function (params) {
            var res = '时间: ' + params[0].axisValueLabel + '<br/>';
            if(Condition1){
                params.forEach(function (item) {
                    res += item.seriesName + ': ' + item.value[1].toFixed(3) + (item.seriesName === '剩余容量' ? ' Ah' : ' V') + '<br/>';
                    res += '电池组电压: ' + '无效 V' + '<br/>';
                });
            }else if(Condition2){
                params.forEach(function (item) {
                    res += '剩余容量: ' + '无效 Ah' + '<br/>';
                    res += item.seriesName + ': ' + item.value[1].toFixed(3) + (item.seriesName === '剩余容量' ? ' Ah' : ' V') + '<br/>';
                });
            }else if(Condition3){
                params.forEach(function (item) {
                  res += item.seriesName + ': ' + item.value[1].toFixed(3) + (item.seriesName === '剩余容量' ? ' Ah' : ' V') + '<br/>';
                });
            }
            return res;
          }
        },
        grid: {
          top: '15%',
          left: "5%",
          width: "88%",
          height: "70%",
          containLabel: true,
        },
        xAxis: [{
            type: 'time',
            boundaryGap: false,
            axisLine: { //坐标轴轴线相关设置。数学上的x轴
                show: true,
                lineStyle: {
                    // color: '#233653'
                },
            },
            axisLabel: { //坐标轴刻度标签的相关设置
                textStyle: {
                    color: '#7ec7ff',
                    fontSize: 8
                },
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
                
            },
            splitLine: {
                show: false,
            },
            axisTick: {
                show: false,
            },
            minInterval:IntervalTime,
            data: xLabelgroup1
        }],
        yAxis: [
            {
            name: '剩余容量(Ah)',
            type: 'value',
            nameTextStyle: {
                color: "#fff",
                fontSize: 12,
                padding: [0, 0, 0, 30]
            },
            min: 0,
            max:BarreryRLgroup1,
            splitLine: {
                show: false,
            },
            axisLine: {
                show: true,
                lineStyle: {
                    // color: "#233653"
                }

            },
            axisLabel: {
                show: true,
                textStyle: {
                    color: '#7ec7ff',
                    padding: 12
                },
            },
            axisTick: {
                show: false,
            },
        },
        {
            name: '电池组电压(V)',
            type: 'value',
            nameTextStyle: {
                color: "#fff",
                fontSize: 12,
                padding: [0, 30, 0, 0]
            },
            min:parseInt(Math.min(...Ydata2))<10?parseInt(Math.min(...Ydata2)):parseInt(Math.min(...Ydata2))-5,
            max:parseInt(Math.max(...Ydata2)) + 5,
            splitLine: {
                show: false
            },
            axisLine: {
                show: true,
                lineStyle: {
                    // color: "#233653"
                }

            },
            axisLabel: {
                show: true,
                textStyle: {
                    color: 'yellow',//'#7ec7ff',
                    padding: 12
                },
            },
            axisTick: {
                show: false,
            },
        }],
        series: [{
            name: '剩余容量',
            type: 'line',
            coordinateSystem: 'cartesian2d',
            symbol: 'circle', // 默认是空心圆（中间是白色的），改成实心圆
            yAxisIndex: 0,
            showAllSymbol: false,
            symbolSize:data1group1.length < 4?6:0,
            smooth: true,
            large: true,
            lineStyle: {
                normal: {
                    width: 2,
                    color: "rgba(25,163,223,1)", // 线条颜色
                },
                borderColor: 'rgba(0,0,0,.4)',
            },
            itemStyle: {
                color: "rgba(25,163,223,1)",
                borderColor: "#646ace",
                borderWidth: 2

            },
            tooltip: {
                show: true
            },
            areaStyle: { //区域填充样式
                normal: {
                    //线性渐变，前4个参数分别是x0,y0,x2,y2(范围0~1);相当于图形包围盒中的百分比。如果最后一个参数是‘true’，则该四个值是绝对像素位置。
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                        offset: 0,
                        color: "rgba(25,163,223,.3)"


                    },
                    {
                        offset: 1,
                        color: "rgba(25,163,223, 0)"
                    }
                    ], false),
                    shadowColor: 'rgba(25,163,223, 0.5)', //阴影颜色
                    shadowBlur: 20 //shadowBlur设图形阴影的模糊大小。配合shadowColor,shadowOffsetX/Y, 设置图形的阴影效果。
                }
            },
            data: data1group1
        }, {
            name: '电池组电压',
            type: 'line',
            coordinateSystem: 'cartesian2d',
            symbol: 'circle', // 默认是空心圆（中间是白色的），改成实心圆
            yAxisIndex: 1,
            showAllSymbol: true,
            symbolSize: data2group1.length < 4?6:0,
            smooth: true,
            large: true,
            lineStyle: {
                normal: {
                    width: 2,
                    color: 'yellow'//"rgba(10,219,250,1)", // 线条颜色
                },
                borderColor: 'rgba(0,0,0,.4)',
            },
            itemStyle: {
                color: "rgba(10,219,250,1)",
                borderColor: "#646ace",
                borderWidth: 2

            },
            tooltip: {
                show: true
            },
            areaStyle: { //区域填充样式
                normal: {
                    //线性渐变，前4个参数分别是x0,y0,x2,y2(范围0~1);相当于图形包围盒中的百分比。如果最后一个参数是‘true’，则该四个值是绝对像素位置。
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                        offset: 0,
                        color: "rgba(10,219,250,.3)"
                    },
                    {
                        offset: 1,
                        color: "rgba(10,219,250, 0)"
                    }
                    ], false),
                    shadowColor: 'rgba(10,219,250, 0.5)', //阴影颜色
                    shadowBlur: 20 //shadowBlur设图形阴影的模糊大小。配合shadowColor,shadowOffsetX/Y, 设置图形的阴影效果。
                }
            },
            data: data2group1
        }]
      };
    }
    function GetHisdataSOCGroup1(params,SOCID="",VID=""){//BarreryRLgroup1 容量
        let bfb = 1
        if(BarreryRLgroup1 != '无效'){
            bfb = BarreryRLgroup1/100
        }
        Hisdata.GetMultipleHisDataInfos(params).then((res) => {
            if(res.result.length > 0){
                let Hisdata = res.result;
                for(let i=0;i<Hisdata.length;i++){
                    if(Hisdata[i].QuantityID == SOCID){//容量
                        if(Hisdata[i].HisDataItems.length > 0){
                           Hisdata[i].HisDataItems.forEach((item)=>{
                               if(Condition1 || Condition3){
                                    xLabelgroup1.push(
                                        DelMilliseconds(item.QuantityValueTime)
                                    )
                                }
                                // data1group1.push(
                                //     item.QuantityValue*bfb
                                // )
                                data1group1.push(
                                    {
                                        name:DelMilliseconds(item.QuantityValueTime),
                                        value:[DelMilliseconds(item.QuantityValueTime),item.QuantityValue*bfb]
                                    }   
                                )
                            }) 
                        }
                    }else if(Hisdata[i].QuantityID == VID){//电压
                         if(Hisdata[i].HisDataItems.length > 0){
                           Hisdata[i].HisDataItems.forEach((item)=>{
                                if(Condition2){
                                    xLabelgroup1.push(
                                        DelMilliseconds(item.QuantityValueTime)
                                    )
                                }
                                // data2group1.push(
                                //     item.QuantityValue
                                // )
                                data2group1.push(
                                    {
                                        name:DelMilliseconds(item.QuantityValueTime),
                                        value:[DelMilliseconds(item.QuantityValueTime),item.QuantityValue]
                                    }   
                                )
                            }) 
                        }
                    }
                    if(i == Hisdata.length - 1){
                        xLabelgroup1.sort(function(a, b) {//x轴时间刻度排序
                            return new Date(a).getTime() - new Date(b).getTime();
                        });
                        data1group1.sort(function(a, b) {//具体数据根据里面的时间排序
                            const dateA = new Date(a.name).getTime();
                            const dateB = new Date(b.name).getTime();
                            return dateA - dateB;
                        });
                        data2group1.sort(function(a, b) {//具体数据根据里面的时间排序
                            const dateA = new Date(a.name).getTime();
                            const dateB = new Date(b.name).getTime();
                            return dateA - dateB;
                        });
                        let option =  InitOptionGroup1()
                        Chart.setOption(option,true,false)
                    }
                }
            }
        })
        
    }


    //蓄电池组二
    let Condition4 = false;let Condition5 = false;let Condition6 = false;
    async function InitStaionEchartGroup2(){
       xLabelgroup2 = []
       data1group2 = []
       data2group2 = []
       BarreryRLgroup2 = null
       clearInterval(TimerGroup2)
       if(!props.Qinfo){
        //let Chart = echarts.init(EchartRef.value)
        let option =  InitOptionGroup2()
        Chart.setOption(option)
        Chart.resize()
       }else{
        let paramsSoc = {}
        let option =  null as any
        const now = dayjs();
        // 计算前12个小时的时间
        const twelveHoursAgo = now.subtract(12, 'hour');
        // 输出结果
        let Socparm = props.Qinfo.find((item)=>item.NodesName.indexOf('第2组电池组SOC') !== -1)
        let BarreryRL2 = props.Qinfo.find((item)=>item.NodesName.indexOf('第2组电池组额定容量') !== -1)
        let Vparm = props.Qinfo.find((item)=>item.NodesName =='第2组电池组电压')
        //电压无效或者未关联
        if( !Vparm || !Vparm.QuantityValid){
            if( Socparm &&  Socparm.QuantityValid &&  BarreryRL2 &&BarreryRL2.QuantityValid){//容量有效
                Condition4 = true //蓄电池组电压量未关联或者电压无效 容量正常
                BarreryRLgroup2 = BarreryRL2.QuantityValue
                paramsSoc = {
                    QuantityIDs:[
                        {
                            CUID:Socparm.CUID,
                            DeviceID:Socparm.DeviceID,
                            QuantityID:Socparm.QuantityID,
                        },
                    ],
                    StartTime:twelveHoursAgo.format('YYYY-MM-DD HH:mm:ss')+'.000',
                    EndTime:dayjs().format('YYYY-MM-DD HH:mm:ss')+'.000',
                };
                await GetHisdataSOCGroup2(paramsSoc,Socparm.QuantityID,'')
            } 
           
        }
        //容量 SOC无效或者未关联
        if(!Socparm || !Socparm.QuantityValid || !BarreryRL2 || !BarreryRL2.QuantityValid){//容量无效
            if(Vparm && Vparm.QuantityValid){//电压正常
                Condition5 = true
                BarreryRLgroup2 = "无效"
                paramsSoc = {
                    QuantityIDs:[
                        {
                            CUID:Vparm.CUID,
                            DeviceID:Vparm.DeviceID,
                            QuantityID: Vparm.QuantityID
                        },
                    ],
                    StartTime:twelveHoursAgo.format('YYYY-MM-DD HH:mm:ss')+'.000',
                    EndTime:dayjs().format('YYYY-MM-DD HH:mm:ss')+'.000',
                };
                await GetHisdataSOCGroup2(paramsSoc,'',Vparm.QuantityID)
            }
           
        }
        if( Socparm && 
            Socparm.QuantityValid &&
            BarreryRL2 && 
            BarreryRL2.QuantityValid && 
            Vparm && 
            Vparm.QuantityValid
        )
        {
            Condition6 = true   
            BarreryRLgroup2 = BarreryRL2.QuantityValue
            paramsSoc = {
                QuantityIDs:[
                    {
                        CUID:Socparm.CUID,
                        DeviceID:Socparm.DeviceID,
                        QuantityID:Socparm.QuantityID,
                    },
                    {
                       CUID:Vparm.CUID,
                       DeviceID:Vparm.DeviceID,
                       QuantityID: Vparm.QuantityID
                    }
                ],
                StartTime:twelveHoursAgo.format('YYYY-MM-DD HH:mm:ss')+'.000',
                EndTime:dayjs().format('YYYY-MM-DD HH:mm:ss')+'.000',
            };
            await GetHisdataSOCGroup2(paramsSoc,Socparm.QuantityID,Vparm.QuantityID)  
        }
        if((!Socparm && !BarreryRL2 && !Vparm) || (!Socparm.QuantityValid && !BarreryRL2.QuantityValid && !Vparm.QuantityValid)) {
            xLabelgroup2 = []
            BarreryRLgroup2 = null
            data1group2 = []
            data2group2 = []
            let option =  InitOptionGroup2()
            Chart.setOption(option,true,false)
        }
        TimerGroup2 = setInterval(()=>{
            InitStaionEchartGroup2()
        },60 * 1000)
       }
    }
    function InitOptionGroup2(){
        let IntervalTime = null as any;
        // if (xLabelgroup2.length == 2) {
        //   IntervalTime = 3 * 3600 * 1000; // 最小刻度跨度为三小时
        // } else if (xLabelgroup2.length <= 24) {
        //   IntervalTime = 30 * 60 * 1000;
        // } else if (xLabelgroup2.length > 24 && xLabelgroup2.length <= 72) {
        //   IntervalTime = 3 * 3600 * 1000; // 最小刻度跨度为三小时
        // } else if (xLabelgroup2.length > 72) {
        //   IntervalTime = 3 * 3600 * 1000; // 最小刻度跨度为三小时
        // }
        // 处理时间数据：将其格式化为整时的时间
      let Ydata1 = data1group2.map((item)=>item.value).map((item1)=>item1[1])
      let Ydata2 = data2group2.map((item)=>item.value).map((item1)=>item1[1])
      let option = {} as any;
      return option = {
        animation: false,
        tooltip: {
          trigger: 'axis',
          backgroundColor: '#0a264c', // 背景色
          borderColor: 'transparent', // 边框颜色设置为透明
          textStyle: {
              border: "none",
              color: '#fff' // 文字颜色
          },
          formatter: function (params) {
            var res = '时间: ' + params[0].axisValueLabel + '<br/>';
            if(Condition4){
                params.forEach(function (item) {
                    res += item.seriesName + ': ' + item.value[1].toFixed(3) + (item.seriesName === '剩余容量' ? ' Ah' : ' V') + '<br/>';
                    res += '电池组电压: ' + '无效 V' + '<br/>';
                });
            }else if(Condition5){
                params.forEach(function (item) {
                    res += '剩余容量: ' + '无效 Ah' + '<br/>';
                    res += item.seriesName + ': ' + item.value[1].toFixed(3) + (item.seriesName === '剩余容量' ? ' Ah' : ' V') + '<br/>';
                });
            }else if(Condition6){
                params.forEach(function (item) {
                  res += item.seriesName + ': ' + item.value[1].toFixed(3) + (item.seriesName === '剩余容量' ? ' Ah' : ' V') + '<br/>';
                });
            }
            return res;
          }
        },
        grid: {
          top: '15%',
          left: "5%",
          width: "88%",
          height: "70%",
          containLabel: true,
        },
        xAxis: [{
            type: 'time',
            boundaryGap: false,
            axisLine: { //坐标轴轴线相关设置。数学上的x轴
                show: true,
                lineStyle: {
                    // color: '#233653'
                },
            },
            axisLabel: { //坐标轴刻度标签的相关设置
                textStyle: {
                    color: '#7ec7ff',
                    fontSize: 8
                },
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
            },
            minInterval:IntervalTime,
            splitLine: {
                show: false,
            },
            axisTick: {
                show: false,
            },
            data: xLabelgroup2
        }],
        yAxis: [{
            name: '剩余容量(Ah)',
            type: 'value',
            nameTextStyle: {
                color: "#fff",
                fontSize: 12,
                padding: [0, 0, 0, 30]
            },
            min: 0,
            max:BarreryRLgroup2,
            splitLine: {
                show: false,
            },
            axisLine: {
                show: true,
                lineStyle: {
                    // color: "#233653"
                }

            },
            axisLabel: {
                show: true,
                textStyle: {
                    color: '#7ec7ff',
                    padding: 12
                },
            },
            axisTick: {
                show: false,
            },
        },
        {
            name: '电池组电压(V)',
            type: 'value',
            nameTextStyle: {
                color: "#fff",
                fontSize: 12,
                padding: [0, 35, 0, 0]
            },
            //max:parseInt(Math.max(...data2group2)),
            min:parseInt(Math.min(...Ydata2))<10?parseInt(Math.min(...Ydata2)):parseInt(Math.min(...Ydata2))-5,
            max:parseInt(Math.max(...Ydata2)) + 5,
            splitLine: {
                show: false
            },
            axisLine: {
                show: true,
                lineStyle: {
                    // color: "#233653"
                }

            },
            axisLabel: {
                show: true,
                textStyle: {
                    color: 'yellow',//'#7ec7ff',
                    padding: 12
                },
            },
            axisTick: {
                show: false,
            },
        }],
        series: [{
            name: '剩余容量',
            type: 'line',
            coordinateSystem: 'cartesian2d',
            symbol: 'circle', // 默认是空心圆（中间是白色的），改成实心圆
            yAxisIndex: 0,
            showAllSymbol: true,
            symbolSize:data1group2.length < 4?6:0,
            smooth: true,
            large: true,
            lineStyle: {
                normal: {
                    width: 2,
                    color: "rgba(25,163,223,1)", // 线条颜色
                },
                borderColor: 'rgba(0,0,0,.4)',
            },
            itemStyle: {
                color: "rgba(25,163,223,1)",
                borderColor: "#646ace",
                borderWidth: 2

            },
            tooltip: {
                show: true
            },
            areaStyle: { //区域填充样式
                normal: {
                    //线性渐变，前4个参数分别是x0,y0,x2,y2(范围0~1);相当于图形包围盒中的百分比。如果最后一个参数是‘true’，则该四个值是绝对像素位置。
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                        offset: 0,
                        color: "rgba(25,163,223,.3)"


                    },
                    {
                        offset: 1,
                        color: "rgba(25,163,223, 0)"
                    }
                    ], false),
                    shadowColor: 'rgba(25,163,223, 0.5)', //阴影颜色
                    shadowBlur: 20 //shadowBlur设图形阴影的模糊大小。配合shadowColor,shadowOffsetX/Y, 设置图形的阴影效果。
                }
            },
            data: data1group2
        }, {
            name: '电池组电压',
            type: 'line',
            coordinateSystem: 'cartesian2d',
            symbol: 'circle', // 默认是空心圆（中间是白色的），改成实心圆
            yAxisIndex: 1,
            showAllSymbol: true,
            symbolSize: data2group2.length < 4?6:0,
            smooth: true,
            large: true,
            lineStyle: {
                normal: {
                    width: 2,
                    color: 'yellow'//"rgba(10,219,250,1)", // 线条颜色
                },
                borderColor: 'rgba(0,0,0,.4)',
            },
            itemStyle: {
                color: "rgba(10,219,250,1)",
                borderColor: "#646ace",
                borderWidth: 2

            },
            tooltip: {
                show: true
            },
            areaStyle: { //区域填充样式
                normal: {
                    //线性渐变，前4个参数分别是x0,y0,x2,y2(范围0~1);相当于图形包围盒中的百分比。如果最后一个参数是‘true’，则该四个值是绝对像素位置。
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                        offset: 0,
                        color: "rgba(10,219,250,.3)"
                    },
                    {
                        offset: 1,
                        color: "rgba(10,219,250, 0)"
                    }
                    ], false),
                    shadowColor: 'rgba(10,219,250, 0.5)', //阴影颜色
                    shadowBlur: 20 //shadowBlur设图形阴影的模糊大小。配合shadowColor,shadowOffsetX/Y, 设置图形的阴影效果。
                }
            },
            data: data2group2
        }]
      };
    }
    function GetHisdataSOCGroup2(params,SOCID="",VID=""){
        let bfb = 1
        if(BarreryRLgroup2 != '无效'){
            bfb = BarreryRLgroup2/100
        }
        Hisdata.GetMultipleHisDataInfos(params).then((res) => {
            if(res.result.length > 0){
                let Hisdata = res.result;
                for(let i=0;i<Hisdata.length;i++){
                    if(Hisdata[i].QuantityID == SOCID){//容量
                        if(Hisdata[i].HisDataItems.length > 0){
                           Hisdata[i].HisDataItems.forEach((item)=>{
                                if(Condition4 || Condition6){
                                    xLabelgroup2.push(
                                        DelMilliseconds(item.QuantityValueTime)
                                    )
                                }
                                // data1group2.push(
                                //     item.QuantityValue*bfb
                                // )
                                data1group2.push(
                                    {
                                        name:DelMilliseconds(item.QuantityValueTime),
                                        value:[DelMilliseconds(item.QuantityValueTime),item.QuantityValue*bfb]
                                    }   
                                )
                            }) 
                        }
                    }else if(Hisdata[i].QuantityID == VID){//电压
                         if(Hisdata[i].HisDataItems.length > 0){
                           Hisdata[i].HisDataItems.forEach((item)=>{
                                if(Condition5){
                                    xLabelgroup2.push(
                                        DelMilliseconds(item.QuantityValueTime)
                                    )
                                }
                                // data2group2.push(
                                //     item.QuantityValue
                                // )
                                 data2group2.push(
                                    {
                                        name:DelMilliseconds(item.QuantityValueTime),
                                        value:[DelMilliseconds(item.QuantityValueTime),item.QuantityValue]
                                    }   
                                )
                            }) 
                        }
                    }
                    if(i == Hisdata.length - 1){
                        xLabelgroup2.sort(function(a, b) {//x轴时间刻度排序
                            return new Date(a).getTime() - new Date(b).getTime();
                        });
                        data2group2.sort(function(a, b) {//具体数据根据里面的时间排序
                            const dateA = new Date(a.name).getTime();
                            const dateB = new Date(b.name).getTime();
                            return dateA - dateB;
                        });
                        data1group2.sort(function(a, b) {//具体数据根据里面的时间排序
                            const dateA = new Date(a.name).getTime();
                            const dateB = new Date(b.name).getTime();
                            return dateA - dateB;
                        });
                        let option =  InitOptionGroup2()
                        Chart.setOption(option,true,false)
                    }
                }
            }
     
        })
        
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
   width: 100%;
   height:100%;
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
</style>
