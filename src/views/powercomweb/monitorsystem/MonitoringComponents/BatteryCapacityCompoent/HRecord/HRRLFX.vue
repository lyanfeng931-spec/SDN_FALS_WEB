<template>
  <div class="HRRlfx">
    <div style="width:35%;display:flex;height:7%;margin-left:30%">
        <div style="margin-top:2%;width:100%">
          <a-button type="primary" style="border-radius:50px;" :style="{ backgroundColor: button1Color }" @click="Shaixuan(1)">节序号排序</a-button>
          <a-button type="primary" style="border-radius:50px;margin-left:2%;"  :style="{ backgroundColor: button2Color }" @click="Shaixuan(2)" > 核定容量排序</a-button>
          <a-button type="primary" style="border-radius:50px;margin-left:2%;"  :style="{ backgroundColor: button3Color }" @click="Shaixuan(3)"> 剩余容量排序</a-button>  
        </div>
      </div>
    <div ref="chartRef" style="width:100%;height:90%"></div>
  </div>
</template>
<script lang="ts">
import { defineComponent,onMounted,watch,ref ,onBeforeUnmount} from 'vue'
import * as echarts from 'echarts';
export default defineComponent({
  props:['HRBGinfo','TZinfo'],
  setup(props) {
    const chartRef = ref(null) as any;
    //容量分析数据定义
    const EndTime = ref('') as any;
    const StopReason = ref('') as any;
    let BatRemainCap = [] as any;//停止放电时单节电池剩余容量AH
    let BatCap = [] as any;//电池最终容量
    let dataY = [] as any;
    let resizeObserver = null as any;
    let MaxX = 500 as any;
    let defaultindex = 0;
    let RecordBatCap = [] as any;
    let RecordBatRemainCap = [] as any;
    let REcordChartDataY = [] as any;
    let is1First = true//从大到小
    let is2First = true//从大到小
    let is3First = true//从大到小
    
    const button1Color = ref('#0960bd') as any;
    const button2Color = ref('#0960bd') as any;
    const button3Color = ref('#0960bd') as any;
    onMounted(()=>{
      is2First = true;is3First = true;is1First = true;
      BatRemainCap = [];
      BatCap = [];
      dataY = [];
      if(props.HRBGinfo.length > 0 || props.HRBGinfo != ''){
        if(props.HRBGinfo.Tail.HasCalcCap == 1){
          FillEcharts(props.HRBGinfo)
        }else{
          BatCap = [];BatRemainCap = [];dataY = [];
          RLFXEchart();
        }
      }
      RLFXEchart();
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        let chart= echarts.init(chartRef.value); 
        const { width } = entries[0].contentRect;
        // 重新计算并设置图表宽度
        const prevWidth = chart.getWidth();
        if (prevWidth !== width) {
          chart.resize({ width });
        }
      });
      //开始观察
      resizeObserver.observe(chartRef.value);
    })
    onBeforeUnmount(() => {
      window.removeEventListener('resize', resizeChart);
      resizeObserver.disconnect();
    });
    watch(
      ()=>props.HRBGinfo,
      (newdata,oldata)=>{
        RecordBatCap = [];RecordBatRemainCap = [];REcordChartDataY=[];
        is2First = true;is3First = true;is1First = true;
       if(newdata.Tail.HasCalcCap){//存在
          if(newdata.Tail.HasCalcCap == 1){
            FillEcharts(newdata)
          }else{
            BatCap = [];BatRemainCap = [];dataY = [];
            RLFXEchart();
            button1Color.value = '#0960bd';
            button2Color.value = '#0960bd';
            button3Color.value = '#0960bd';
          }
       }else{
        FillEcharts(newdata)
       }
      },
      {deep:true}
    )
    function  resizeChart() {
      let chart= echarts.init(chartRef.value);
      if (chart) {
        chart.resize();
      }
    }
    function RLFXEchart(){
      let options = CreatChartOptions();//起止电压分析
      let chart= echarts.init(chartRef.value);
      chart.setOption(options,true,false);
    }
    function CreatChartOptions(){
      let titleStyle = "#03C988"
      let lineStyle = '#00B8A9'
      return {
        animation: false,
        title:[
          {
            text:'容量分析(Ah)',
            top:10,
            //left: 70,
            textStyle: {
              fontSize:16,
              color:titleStyle,
            },
          },
        ],
        tooltip: {
          trigger: 'item',
          textStyle: {
            fontSize:16,
          },
        //formatter: "{b}: {c}Ah",
        formatter: function(params) {
          return `第${params.name.replace('#','')}节${params.seriesName}` + ': ' + parseInt(params.value) + 'Ah';
        },
        },
        legend:{
          orient: "horizontal",
          left: '75%',
          top: "3%",
          textStyle: {
            color: "#fff",
            fontSize: "12",
          },
        },
        grid: {
          left: "3%",
          bottom:'8%',
          width:'88%',
        },
        xAxis: getChartXAxis(lineStyle),
        yAxis: getChartYAxis(lineStyle),
        series:getChartSeries(),
      }
    }
    function getChartXAxis(lineStyle){
      return [
        { 
          max:MaxX,
          min:0,
          type: 'value',
          offset:3,
          axisTick: {
            show: true,
            length: 10,
          },
          splitLine: {
            show: false,
          },
          splitArea: {
            show: false,
          },
          axisLine:{
            show: true,
            lineStyle:{
              color:lineStyle
            },
          },
          axisLabel: {
            interval: 0,
            fontSize:12,
            color:lineStyle,
            rotate: 0, // 禁用默认的刻度文本旋转
            //fontWeight: 100,
            formatter: '{value}Ah', // 在刻度标签后面添加单位
            margin:15
          },
        },
        // { 
        //   offset:3,
        //   position: 'bottom',
        //   axisLine: {
        //     onZero: false,
        //     show: false
        //   },
        //   axisTick: {
        //     length: 5,//刻度线的长度
        //     interval: 0,  //该{}中的data全部显示
        //     lineStyle: {
        //       color: '#00B8A9',
        //       fontSize: '20px'
        //     }
        // },
        // // data: ["", "", "", "", "", "", "", "", "","", "", "", "", "", "", "", "", "","", "", "", "", "", "",
        // //        "", "", "", "", "", "", "", "", "","", "", "", "", "", "", "", "", "","", "", "", "", "", ""]
        // // data:[
        // //     "", "", "", "", "", "", "", "", "",
        // //   ]
        // }
      ];
    }
    function getChartYAxis(lineStyle){
      return {
        type: 'category',
        data:dataY,
        axisLabel: {
          fontSize:15,
          color:lineStyle,
        },
        splitLine: {
          show: false,
        },
        splitArea: {
          show: false,
        },
        axisLine: {
          show: true,
          lineStyle: {
            color:lineStyle,
          },
        },
        axisTick: {
          show: true,
        },
      };
    }
    function getChartSeries():any {
      return [
        {
          name:'单节电池核定容量',
          type: 'bar',
          //stack: 'total',
          barWidth:20, //柱子宽度
          itemStyle: {
            color:'#00B8A9'
          },
          label: {
            show: true,
            rotate: 0,
            //offset: [700, 0],
            position: 'right',
            textStyle: {
              color:'white',
              fontSize: 12,
              fontWeight: 'bold'
            },
            //formatter: '{c} Ah' // 在标签的数据后面添加单位
            formatter: function(params) {
              if(params.value === 0){
                return ''
              }
             let BFB = (parseInt(params.value)/MaxX) as any
             BFB = BFB.toFixed(2) * 100
             return parseInt(params.value) + 'Ah'+' '+'('+parseInt(BFB)+'%)';
            }
          },
          data:BatCap,
        },
         {
          name:'单节电池剩余容量',
          type: 'bar',
          //stack: 'total',
          barGap: '-100%',
          barWidth:20, //柱子宽度
          //barGap: 5, //柱子之间间距
          itemStyle: {
            color:'#0066CC'
          },
          label: {
            show: true,
            rotate: 0,
            // distance: 20,
            offset: [20, 0],
            position: 'inside',
            textStyle: {
              color:'white',
              fontSize: 12,
              fontWeight: 'bold'
            },
            // formatter: '{c} Ah' // 在标签的数据后面添加单位
            formatter: function(params) {
              if(params.value === 0){
                return ''
              }
              if(params.value < 0){
                return 0 + 'Ah';
              }else{
                return parseInt(params.value) + 'Ah';
              }
            }
          },
          data:BatRemainCap,
        },
        
      ];
    }
    function FillEcharts(data){
      RecordBatCap = [];RecordBatRemainCap = [];REcordChartDataY=[];
      MaxX = parseFloat(data.Header.DevInfo.BatCap).toFixed(0)
      BatRemainCap = [];
      BatCap = [];
      dataY = [];
      if(data.Tail != undefined){
        if(data.Tail.BatCap != undefined){
          BatCap = data.Tail.BatCap//电池单节最终容量
          for(let i=0;i<data.Tail.BatCap.length;i++){
            let FinallBatCap = 0;
            if(data.Tail.BatCap[i] % 1 >= 0.5){
              FinallBatCap = Math.ceil(data.Tail.BatCap[i]);
            }else{
              FinallBatCap = Math.floor(data.Tail.BatCap[i]);
            }
            RecordBatCap.push(
              {dataY:'#'+(i+1),data:FinallBatCap,dataindex:i}
            )
          }
        }
        if(data.Tail.BatRemainCap != undefined){
          BatRemainCap = data.Tail.BatRemainCap//单节剩余容量
          for(let i=0;i<data.Tail.BatRemainCap.length;i++){
            let FinallBatRemainCap = 0;
            if(data.Tail.BatRemainCap[i] % 1 >= 0.5){
              FinallBatRemainCap = Math.ceil(data.Tail.BatRemainCap[i]);
            }else{
              FinallBatRemainCap = Math.floor(data.Tail.BatRemainCap[i]);
            }
            RecordBatRemainCap.push(
              {dataY:'#'+(i+1),data:FinallBatRemainCap,dataindex:i}
            )
          }
        }
        for(let i=0;i<BatCap.length;i++){
          dataY.push('#'+(i+1))
          REcordChartDataY.push('#'+(i+1))
        }
        //RLFXEchart();
        Shaixuan(2)
        EndTime.value =  data.Tail.EndTime;
        StopReason.value =  data.Tail.StopReason;
      }
    }
    //排序
    
    function Shaixuan(e){
      if(props.HRBGinfo.Tail.HasCalcCap){
        if(props.HRBGinfo.Tail.HasCalcCap !== 1){
          return;
        }
      }
      BatRemainCap = [];
      BatCap = [];
      dataY = [];
      if(e===1){//电池节数
        if(is1First == true){
          is1First = false
          RecordBatCap.sort((a, b) => b.dataindex - a.dataindex);
          for(let i=0;i<RecordBatCap.length;i++){
            dataY.push(
              RecordBatCap[i].dataY
            )
            BatCap.push(
              RecordBatCap[i].data
            )
            if(i==RecordBatCap.length-1){
              RecordBatRemainCap.sort((a, b) => {
                return dataY.indexOf(a.dataY) - dataY.indexOf(b.dataY);
              });
             for(let j=0;j<RecordBatRemainCap.length;j++){
                BatRemainCap.push(
                  RecordBatRemainCap[j].data
                )
              }
              RLFXEchart();
            }
          }
        }else{
          is1First = true
          RecordBatCap.sort((a, b) => a.dataindex - b.dataindex);
          for(let i=0;i<RecordBatCap.length;i++){
            dataY.push(
              RecordBatCap[i].dataY
            )
            BatCap.push(
              RecordBatCap[i].data
            )
            if(i==RecordBatCap.length-1){
              RecordBatRemainCap.sort((a, b) => {
                return dataY.indexOf(a.dataY) - dataY.indexOf(b.dataY);
              });
             for(let j=0;j<RecordBatRemainCap.length;j++){
                BatRemainCap.push(
                  RecordBatRemainCap[j].data
                )
              }
              RLFXEchart();
            }
          }
        }
        button1Color.value = '#DAA520';
        button2Color.value = '#0960bd';
        button3Color.value = '#0960bd';
      }else if(e===2){//单节电池核定容量
        if(is2First == true){//从大到小
          is2First = false
          RecordBatCap.sort((a, b) => a.data - b.data);
          for(let i=0;i<RecordBatCap.length;i++){
            dataY.push(
              RecordBatCap[i].dataY
            )
            BatCap.push(
              RecordBatCap[i].data
            )
            if(i==RecordBatCap.length-1){
              RecordBatRemainCap.sort((a, b) => {
                return dataY.indexOf(a.dataY) - dataY.indexOf(b.dataY);//按照找出来的Y轴顺序排序
              });
              for(let j=0;j<RecordBatRemainCap.length;j++){
                BatRemainCap.push(
                  RecordBatRemainCap[j].data
                )
              }
              RLFXEchart();
            }
          }
        }else{
          is2First = true
          RecordBatCap.sort((a, b) => b.data - a.data);
          for(let i=0;i<RecordBatCap.length;i++){
            dataY.push(
              RecordBatCap[i].dataY
            )
            BatCap.push(
              RecordBatCap[i].data
            )
            if(i==RecordBatCap.length-1){
              RecordBatRemainCap.sort((a, b) => {
                return dataY.indexOf(a.dataY) - dataY.indexOf(b.dataY);
              });
             for(let j=0;j<RecordBatRemainCap.length;j++){
                BatRemainCap.push(
                  RecordBatRemainCap[j].data
                )
              }
              RLFXEchart();
            }
          }
        }
        button1Color.value = '#0960bd';
        button2Color.value = '#DAA520';
        button3Color.value = '#0960bd';
      }else if(e===3){//单节电池剩余容量
        if(is3First == true){//从大到小
            is3First = false
            RecordBatRemainCap.sort((a, b) => b.data - a.data);
            for(let i=0;i<RecordBatRemainCap.length;i++){
              dataY.push(
                RecordBatRemainCap[i].dataY
              )
              BatRemainCap.push(
                RecordBatRemainCap[i].data
              )
              if(i== RecordBatRemainCap.length-1){
                 RecordBatCap.sort((a, b) => {
                  return dataY.indexOf(a.dataY) - dataY.indexOf(b.dataY);
                });
              for(let j=0;j<RecordBatCap.length;j++){
                  BatCap.push(
                    RecordBatCap[j].data
                  )
                }
                RLFXEchart();
              }
            }

        }else{
            is3First = true
            RecordBatRemainCap.sort((a, b) => a.data - b.data);
            for(let i=0;i<RecordBatRemainCap.length;i++){
              dataY.push(
                RecordBatRemainCap[i].dataY
              )
              BatRemainCap.push(
                RecordBatRemainCap[i].data
              )
              if(i== RecordBatRemainCap.length-1){
                 RecordBatCap.sort((a, b) => {
                  return dataY.indexOf(a.dataY) - dataY.indexOf(b.dataY);
                });
              for(let j=0;j<RecordBatCap.length;j++){
                  BatCap.push(
                    RecordBatCap[j].data
                  )
                }
                RLFXEchart();
              }
            }
        }
        button1Color.value = '#0960bd';
        button2Color.value = '#0960bd';
        button3Color.value = '#DAA520';
       
      }
    }
    return{
      EndTime,
      StopReason,
      chartRef,
      Shaixuan,
      button1Color,
      button2Color,
      button3Color,
    }
  },
})
</script>
<style scoped>
.HRRlfx{
  width:100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>
