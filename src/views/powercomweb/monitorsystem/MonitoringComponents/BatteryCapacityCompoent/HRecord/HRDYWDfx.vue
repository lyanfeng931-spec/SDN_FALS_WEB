<template>
  <div class="HRDYWDfx">
    <!-- 版本信息 -->
    <!-- <div class="HRDYWDfxDiv1">
      <div class="HRDYWDfxDiv1content">
        <a-table
          :columns="BGBodyColumn"
          :dataSource="BGBodyTableData"
          :pagination="pagination"
          :scroll="{ y: '150px' }"
          :customRow="rowClick"
          size="small"
        >
        </a-table>
      </div>
    </div> -->
    <div class="HRDYWDfxContent1">
      <div ref="chartRef" style="width:100%;height:100%"></div>
    </div>
    <div class="HRDYWDfxContent2">
      <div ref="chartRefWD" style="width:100%;height:100%"></div>
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent,onMounted,ref,watch ,onBeforeUnmount,nextTick} from 'vue'
import * as echarts from 'echarts';
export default defineComponent({
  props:['HRBGinfo'],
  setup(props) {
    const BGBodyColumn = ref([
      {
        title: "放电时长",
        dataIndex: "Time",
        width: "100%",
        align:'center',
      },
      {
        title: "电池组电压(V)",
        dataIndex: "GroupVolt",
        width: "100%",
        align:'center',
      },
      {
        title: "母线电压(V)",
        dataIndex: "LineVolt",
        width: "100%",
        align:'center',
      },
      {
        title: "放电电流(A)",
        dataIndex: "Current",
        width: "100%",
        align:'center',
      },
      {
        title: "放出容量(AH)",
        dataIndex: "DischargeCap",
        width: "100%",
        align:'center',
      }
    ])
    const BGBodyTableData = ref([]) as any;
    const chartRef = ref(null) as any;
    const chartRefWD = ref(null) as any;
    
    let BatVolt = [] as any;
    let dataX = [] as any;
    let dataXWD = [] as any;
    let resizeObserver = null as any;
    
    let BatTemp = [] as any;
    let DataVS = [] as any;//起始电压记录
    let DataVE = [] as any;//最后电压记录

    let DataWDS = [] as any;//起始温度记录
    let DataWDE = [] as any;//最后温度记录
    
    let chart = null as any;
    let chart1 = null as any;
    onMounted(()=>{
      nextTick(()=>{
        chart = echarts.init(chartRef.value); 
        chart1 = echarts.init(chartRefWD.value);

        dataX = [];dataXWD = [];
        BGBodyTableData.value = []
        DataVS = [];DataVE = [];DataWDS = [];DataWDE = []
        BatREchart()
      })
      // if(props.HRBGinfo.length > 0 || props.HRBGinfo != ''){
      //   FillEcharts(props.HRBGinfo)
      // }
     
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        //let chart= echarts.init(chartRef.value); 
        //let chart1 = echarts.init(chartRefWD.value);
        const { width } = entries[0].contentRect;
          // 重新计算并设置图表宽度
        const prevWidth = chart.getWidth();
        //if (prevWidth !== width) {
          chart.resize();
          chart1.resize();
        //}
      });
      // 开始观察
      resizeObserver.observe(chartRef.value);
    })
    onBeforeUnmount(() => {
      window.removeEventListener('resize', resizeChart);
      resizeObserver.disconnect();
      chart.clear()
    });
    watch(
      ()=>props.HRBGinfo,
      (newdata,oldata)=>{
        FillTable(newdata)
        FillEcharts(newdata)
      },
      {deep:true}
    )

    function  resizeChart() {
      //let chart= echarts.init(chartRef.value);
      if (chart) {
        chart.resize();
      }
      //let chart1 = echarts.init(chartRefWD.value);
      if (chart1) {
        chart1.resize();
      }
    }
    function BatREchart(){
     let options = CreatChartOptions();//起止电压分析
     //let chart= echarts.init(chartRef.value);
     chart.setOption(options,true,false);

     let options1 = CreatChartOptions1();//起止温度分析
     //let chart1 = echarts.init(chartRefWD.value);
     chart1.setOption(options1,true,false)
    }
    //电压分析
    function CreatChartOptions(){
      let titleStyle = "#03C988"
      let lineStyle = '#00B8A9'
      return {
        animation: false,
        title:[
          {
            text:'起止电压分析(V)',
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
          // formatter: "{b}: {c}V",
          formatter: function(params) {
            // 使用函数自定义提示框内容 seriesName
            return `第${params.name}节${params.seriesName}电压` + ': ' + parseFloat(params.value).toFixed(3) + 'V';
          },
        },
        legend:{
          orient: "horizontal",
          left: '80%',
          top: "5%",
          textStyle: {
            color: "#fff",
            fontSize: "12",
          },
        },
        grid: {
          left: "3%",
          bottom:'15%',
          width:'95%'
        },
        xAxis: getChartXAxis(lineStyle),
        yAxis: getChartYAxis(lineStyle),
        series:getChartSeries(),
      };
    }
    function getChartXAxis(lineStyle){
      return {
        type: 'category',
        offset:9,
        axisTick: {
          show: false,
        },
        splitLine: {
          show: false,
        },
        splitArea: {
          show: false,
        },
        axisLine:{
          lineStyle:{
            color:lineStyle
          }
        },
        data:dataX,
        axisLabel: {
          interval: 0,
          fontSize:12,
          color:lineStyle,
          rotate: 0 // 禁用默认的刻度文本旋转
          //fontWeight: 100,
        },
      };
    }
    function getChartYAxis(lineStyle){
      return {
        minInterval:1,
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
        //min: dataMinChart,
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
          name:'起始电压值',
          type: 'bar',
         // stack: 'stack',
          barWidth:20, //柱子宽度
         // barGap: '-10%', //柱子之间间距
         // barMinHeight: 3,
          itemStyle: {
            color:'#00B8A9',
          },
          label: {
            show: true,
            rotate: 70,
            offset: [20, 0],
            position: 'top',
            textStyle: {
              color:'white',
              fontSize: 12,
              fontWeight: 'bold',
            },
            formatter: function(params) {
             return parseFloat(params.value).toFixed(3);
            }
          },
          data:DataVS,
        },
        {
          name:'结束电压值',
          type: 'bar',
          //stack: 'stack',
          barWidth:20, //柱子宽度
          barGap: '-100%',
          //barMinHeight: 3,
          itemStyle: {
            color:'#0066CC',
          },
          label: {
            show: true,
            rotate: 70,
            distance: 20,
            position: 'inside',
            textStyle: {
              color:'white',
              fontSize: 12,
              fontWeight: 'bold'
            },
            formatter: function(params) {
             return parseFloat(params.value).toFixed(3);
            }
          },
          data:DataVE,
        },
        
      ];
    }
    //温度分析
    function CreatChartOptions1(){
      let titleStyle = "#03C988"
      let lineStyle = '#00B8A9'
      return {
        animation: false,
        title:[
          {
            text:'起止温度分析(℃)',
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
          //formatter: "{b}: {c}℃",
        formatter: function(params) {
            // 使用函数自定义提示框内容 seriesName
          return `第${params.name}节${params.seriesName}温度` + ': ' + parseFloat(params.value).toFixed(3) + '℃';
        },
        },
        // legend:[
        //   {
        //     data: ['起始温度值'],
        //     left:'80%',
        //     top:'5%',
        //     textStyle: {
        //       color: '#00B8A9',
        //     }
        //   },
        //   {
        //     left:'90%',
        //     top:'5%',
        //     data: ['结束温度值'],
        //     textStyle: {
        //       color: '#0066CC',
        //     }
        //   }
        // ],
        legend:{
          orient: "horizontal",
          left: '80%',
          top: "5%",
          textStyle: {
            color: "#fff",
            fontSize: "12",
          },
        },
        grid: {
          left: "3%",
          bottom:'15%',
          width:'95%'
        },
        xAxis: getChartXAxis1(lineStyle),
        yAxis: getChartYAxis1(lineStyle),
        series:getChartSeries1()
      };
    }
    function getChartXAxis1(lineStyle){
      return {
        type: 'category',
        offset:9,
        axisTick: {
          show: false,

        },
        splitLine: {
          show: false,
        },
        splitArea: {
          show: false,
        },
        axisLine:{
          lineStyle:{
            color:lineStyle
          }
        },
        data:dataXWD,
        axisLabel: {
          interval: 0,
          fontSize:12,
          color:lineStyle,
          rotate: 0 // 禁用默认的刻度文本旋转
          //fontWeight: 100,
        },
      };
    }
    function getChartYAxis1(lineStyle){
      return {
        minInterval:1,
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
        //min: dataMinChart,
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
    function getChartSeries1():any {
      return [
        {
          name:'结束温度值',
          type: 'bar',
          //stack: 'stack',
          barWidth:20, //柱子宽度
          // barGap: '-100%', //柱子之间间距
          barMinHeight: 3,
          itemStyle: {
            color:"#0066CC"
          },
          label: {
            show: true,
            rotate: 70,
            offset: [20, 0],
            position: 'top',
            textStyle: {
              color:'white',
              fontSize: 12,
              fontWeight: 'bold'
            },
            formatter: function(params) {
             return parseFloat(params.value).toFixed(3);
            }
          },
          data:DataWDE,
        },
        { 
          name:'起始温度值',
          type: 'bar',
          // stack: 'stack',
          barWidth:20, //柱子宽度
          // barGap: 5, //柱子之间间距
          // barMinHeight: 3,
          barGap: '-100%', //柱子之间间距
          itemStyle: {
            color:'#00B8A9',
          },
          label: {
            show: true,
            rotate: 70,
            //distance: 20,
            
            position: 'inside',
            textStyle: {
              color:'white',
              fontSize: 12,
              fontWeight: 'bold'
            },
            formatter: function(params) {
             return parseFloat(params.value).toFixed(3);
            }
          },
          data:DataWDS,
        },
        
        
      ];
    }
    //填充表格
    function FillTable(data){
      BGBodyTableData.value = [];
      if(data.Body != undefined && data.Body.length>0){
        for(let i=0;i<data.Body.length;i++){
          BGBodyTableData.value.push(
            {
              Time:data.Body[i].Time,
              GroupVolt:parseFloat(data.Body[i].GroupVolt).toFixed(3),
              LineVolt:parseFloat(data.Body[i].LineVolt).toFixed(3),
              Current:parseFloat(data.Body[i].Current).toFixed(3),
              DischargeCap:parseFloat(data.Body[i].DisChargeCap).toFixed(3)
            }
          )
        }
        
      }
    }
    //图表填充
    function FillEcharts(data){
      dataX = [];dataXWD = [];
      DataVS = [];DataVE = [];
      DataWDS = [];DataWDE = []
      if(data.Body != undefined && data.Body.length>0){
        DataVS = data.Body[0].BatVlot;
        DataVE = data.Body[data.Body.length-1].BatVlot;
        DataWDS = data.Body[0].BatTemp;
        DataWDE = data.Body[data.Body.length-1].BatTemp;

      }
      for(let i=0;i<DataVS.length;i++){
        dataX.push(i+1)//x轴下标
      }
      for(let i=0;i<DataWDS.length;i++){
        dataXWD.push(i+1)//x轴下标
      }
      BatREchart()
    }
    return{
     BGBodyColumn,
     BGBodyTableData,
     chartRef,
     chartRefWD,
     pagination: {
      defaultPageSize: 50,
      pageSizeOptions: [ '50', '75', '100'],
     },
    }
  },
})
</script>
<style scoped>
.HRDYWDfx{
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.HRDYWDfxContent1{
  width: 100%;
  height: 50%;
}
.HRDYWDfxContent2{
  width: 100%;
  height: 50%;
}
</style>
