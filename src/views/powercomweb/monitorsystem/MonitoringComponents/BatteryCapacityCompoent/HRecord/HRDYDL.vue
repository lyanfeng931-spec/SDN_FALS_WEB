<template>
  <div class="HRDYDL">
      <div class="HRDYDLDiv1">
        <div ref="chartRefDY" style="width:100%;height:100%"></div>
      </div>
      <div class="HRDYDLDiv2 DefaultTable" ref="RefTable">
        <!-- <div ref="chartRefDL" style="width:100%;height:100%"></div> -->
        <a-table
          :columns="BGBodyColumn"
          :dataSource="BGBodyTableData"
          :pagination="pagination"
          :scroll="{ y: scrollY-150}"
          :customRow="rowClick"
          size="small"
          :style="{height:scrollY -50 + 'px'}"
          @change="handleChange"
        >
        </a-table>
      </div>
  </div>
</template>
<script lang="ts">
import { defineComponent,onMounted,watch,ref ,onBeforeUnmount } from 'vue'
import * as echarts from 'echarts';
export default defineComponent({
  props:['HRBGinfo'],
  setup(props) {
    const scrollY = ref(500)
    const RefTable = ref(null) as any;
    const pagination = ref({
      current: 1,
      pageSize: 20,
      defaultPageSize: 20,
      pageSizeOptions: ['20', '50', '75', '100'],
      showSizeChanger:true,
    })
    function handleChange(p, filters, sorter){//当前节点量告警table分页
      //pagination.value.current = p.current;//当前也页码
      //pagination.value.pageSize = p.pageSize;//当前一页显示的数量
      if(p.pageSize !== pagination.value.pageSize){
        pagination.value.current = 1;
      }else{
        pagination.value.current = p.current;
      }
      pagination.value.pageSize = p.pageSize
    }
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
    const chartRefDY = ref(null) as any;
    const chartRefDL = ref(null) as any;
    let DYdata = [] as any;
    let DLdata = [] as any;
    let DataX = [] as any;
    let resizeObserver = null as any;
    let resizeObserver1 = null as any;
    onMounted(()=>{
      DYdata = [];DLdata = [];DataX = [];
      BGBodyTableData.value = []
      DYDLEcharts()
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        let chart= echarts.init(chartRefDY.value); 
        //let chart1= echarts.init(chartRefDL.value); 
        const { width } = entries[0].contentRect;
          // 重新计算并设置图表宽度
        const prevWidth = chart.getWidth();
        if (prevWidth !== width) {
          chart.resize({ width });
          //chart1.resize({ width });
        }
      });
      // 开始观察
      resizeObserver.observe(chartRefDY.value);

      resizeObserver1 = new ResizeObserver(entries => {
        const {width,height } = entries[0].contentRect;
        scrollY.value = height
      })
      resizeObserver1.observe(RefTable.value);
    })
    watch(
      ()=>props.HRBGinfo,
      (newdata,oldata)=>{
       DYdata = [];DLdata = [];DataX = [];
       FillEcharts(newdata)
       BGBodyTableData.value = []
       FillTable(newdata)
      },
      {deep:true}
    )
    onBeforeUnmount(() => {
      window.removeEventListener('resize', resizeChart);
      resizeObserver.disconnect();
      resizeObserver1.disconnect();
    });
    function  resizeChart() {
      let chart= echarts.init(chartRefDY.value);
      if (chart) {
        chart.resize();
      }
      // let chart1 = echarts.init(chartRefDL.value);
      // if (chart1) {
      //   chart1.resize();
      // }
    }
    function DYDLEcharts(){
    let options = CreatChartOptions();//起止电压分析
     let chart= echarts.init(chartRefDY.value);
     chart.setOption(options,true,false);

    //  let options1 = CreatChartOptions1();//起止温度分析
    //  let chart1 = echarts.init(chartRefDL.value);
    //  chart1.setOption(options1,true,false)
    }
    function CreatChartOptions(){//总电压
      let titleStyle = "#03C988"
      let lineStyle = '#00B8A9'
      return{
        animation: false,
        title:[
          {
            text:'总电压-电流曲线',
            top:10,
            left: 'center',
            textStyle: {
              fontSize:16,
              color:titleStyle,
            },
          },
        ],
        tooltip: {
          trigger: 'axis',
          // formatter: function(params){
          //   let str = ''
          //   str  = `<center>${params[0].name}<center>`;
          //   str  += `</span></span><span style=''>电压</span><span style='margin-left:10px;'>${parseFloat(params[0].value).toFixed(3)}V</span>`
          //   str  += `</br>`;
          //   str  += `<span style=''>电流</span><span style='margin-left:10px;'>${parseFloat(params[1].value).toFixed(3)}A</span>`;
          //   return str 
          // }
        },
        grid: {
          left: "3%",
          bottom:'8%',
          width:'93%'
        },
        legend: {
          show: true,
          top:11,
          right:400,
          textStyle: {
            fontSize: 12,
            color: ['#00FF00', '#DFFF00'],
          },
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: DataX,
          splitLine: {
            show: false,
          },
          splitArea: {
            show: false,
          },
          axisLine:{
            lineStyle:{
              color:lineStyle
            },
            onZero: false,
          },
          axisLabel: {
            //interval: 20,
            formatter: function(value, index) {
              return value;
            }
          }
        },
        yAxis:[
          {
            name: '(单位：V)', 
            max:parseInt(Math.max(...DYdata)+1),
            min:parseInt(Math.min(...DYdata)-1),
            type: 'value',
            yAxisIndex: 0, // 指定使用第一个 y 轴
            splitLine: {
              show: false,
            },
            axisLine:{
              show: true,
              lineStyle:{
                color:lineStyle
              }
            },
            axisTick: {
              show: true,
            },
            axisLabel: {
              show: true,
            },
          },
          {
            name: '(单位：A)', 
            max:parseInt(Math.max(...DLdata)+ 1),
            min:parseInt(Math.min(...DLdata)-5),
            type: 'value',
            yAxisIndex: 1, // 指定使用第一个 y 轴
            splitLine: {
              show: false,
            },
            axisLine:{
              show: true,
              lineStyle:{
                color:lineStyle
              }
            },
            axisTick: {
              show: true,
            },
            axisLabel: {
              show: true,
            },
          },
        ],
        dataZoom: [
          {
            type: "inside",
            start: 0,
            end: 100
          },
        ],
        series:[
          {
            name:'电压',
            type: 'line',
            data:DYdata,
            smooth: true,
            showSymbol: false, 
            color: '#DFFF00',
            yAxisIndex: 0,
            symbol: 'circle',
          },
          {
            name:'电流',
            type: 'line',
            data:DLdata,
            smooth: true,
            showSymbol: false, 
            color: '#00FF00',
            yAxisIndex: 1,
            symbol: 'circle',
          }
          
        ]
      }
    }
    function CreatChartOptions1(){//总电流
      let titleStyle = "#03C988"
      let lineStyle = '#00B8A9'
      return{
        animation: false,
        title:[
          {
            text:'总电流曲线(A)',
            top:10,
            //left: 70,
            textStyle: {
              fontSize:16,
              color:titleStyle,
            },
          },
        ],
        tooltip: {
          trigger: 'axis',
          formatter: function(params){
            let str = ''
            str  = `<center>${params[0].name}<center>`;
            str  += `<span style=''>电流</span><span style='margin-left:10px;'>${parseFloat(params[0].value).toFixed(3)}A</span>`;
            return str 
          }
        },
        grid: {
          left: "3%",
          bottom:'15%',
          width:'95%'
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: DataX,
          splitLine: {
            show: false,
          },
          splitArea: {
            show: false,
          },
          axisLine:{
            lineStyle:{
              color:lineStyle
            },
            onZero: false,
          },
          axisLabel: {
            //interval: 20,
            formatter: function(value, index) {
              return value;
            },
            //interval:Math.floor(DataX.length /10),
          },
        },
        yAxis: {
          min:parseInt(Math.min(...DLdata)-5),
          type: 'value',
          splitLine: {
            show: false,
          },
          axisLine:{
            show: true,
            lineStyle:{
              color:lineStyle
            }
          },
          axisTick: {
            show: true,
          },
          axisLabel: {
            show: true,
          },
        
        },
        dataZoom: [
          {
            type: "inside",
            start: 0,
            end: 100
          },
        ],
        series:{
          type: 'line',
          data:DLdata,
          smooth: true,
          showSymbol: false, 
          color: '#DFFF00',
        }
      }
    }
    //填充echarts
    function FillEcharts(data){
      if(data.Body != undefined && data.Body.length > 0){
        for(let i=0;i<data.Body.length;i++){
          DLdata.push(
            data.Body[i].Current.toFixed(3)
          )
          DataX.push(
            data.Body[i].Time
          )
          DYdata.push(
            parseFloat(data.Body[i].GroupVolt).toFixed(3)
            //CountV(data.Body[i].BatVlot)
          )
        }
        DYDLEcharts()
      }
    }
    //总电压计算
    function CountV(arr){
      let sum = 0 as any;
      for (let i = 0; i < arr.length; i++) {
        sum += arr[i];
      }
      if(sum){
        return sum.toFixed(3)
      }else{
        return ''
      }
      
    }

    //填充表格
    function FillTable(data){
      pagination.value.current = 1
      pagination.value.pageSize = 20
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
    return{
      chartRefDY,
      chartRefDL,
      BGBodyColumn,
      BGBodyTableData,
      pagination,
      scrollY,
      RefTable,
      handleChange
    }
  },
})
</script>
<style scoped>
.HRDYDL{
  width:100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.HRDYDLDiv1{
  width:100%;
  height: 50%;
}
.HRDYDLDiv2{
  width:100%;
  height: 50%;
}
</style>
