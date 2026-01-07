<template>
  <div class="HRVoltx">
    <div style="width:100%;height:5%;display:flex;z-index:1">
       <div style="margin-left:60%;width:60%;display:flex">
          <a-button type="primary" style="border-radius:50px" @click="ButtonClick('')">全部</a-button>
          <a-select
            ref="select"
            style="margin-left:2%;width: 400px;"
            :options="options1"
             v-model:value="selectValue"
             @change="handleChange"
             :listHeight="550"
             mode="multiple"
             placeholder="电池筛选"
          ></a-select>
       </div>
    </div>
    <div ref="chartRef" style="width:100%;height:95%"></div>
  </div>
</template>
<script lang="ts">
import { defineComponent,onMounted,watch,ref ,onBeforeUnmount } from 'vue'
import * as echarts from 'echarts';
export default defineComponent({
  props:['HRBGinfo'],
  setup(props) {
    const options1 = ref([]) as any;
    const selectValue = ref([]) as any;

    let RecordxnInfo = [] as any;
    const chartRef = ref(null) as any;
    let resizeObserver = null as any;
    let DataX = [] as any;
    let SeriesData = [] as any;
    let JUTIdata = [] as any;
    const XNtitle = ref('') as any;
    onMounted(()=>{
      SeriesData = [];
      DataX = [] as any;
      HRVoltxEchart()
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
      // 开始观察
      resizeObserver.observe(chartRef.value);
    })
    watch(
      ()=>props.HRBGinfo,
      (newdata,oldata)=>{
       selectValue.value = []
       XNtitle.value =''
       DataX = []
       SeriesData = []
       FillEcharts(newdata)
      },
      {deep:true}
    )
   watch(
      ()=>props.xnInfo,
      (newdata,oldata)=>{
        RecordxnInfo = newdata
      },
      {deep:true}
    )
    onBeforeUnmount(() => {
      window.removeEventListener('resize', resizeChart);
      resizeObserver.disconnect();
    });
    function  resizeChart() {
      let chart= echarts.init(chartRef.value);
      if (chart) {
        chart.resize();
      }
    }
    //记录鼠标移入哪一条折线
    let RecordseriesIndex = '' as any;
    function HRVoltxEchart(){
      let options = CreatChartOptions();//起止电压分析
      let chart= echarts.init(chartRef.value);
      chart.setOption(options,true,false);

      chart.on('mouseover', 'series', function (params) {
        // 设置系列的高亮状态
       
        RecordseriesIndex = params.seriesIndex;
        
      });

      chart.on('mouseout', 'series', function () {
          // 恢复系列的默认状态
        RecordseriesIndex = ''
      });

    }
    function CreatChartOptions(){
      let titleStyle = "#03C988"
      let lineStyle = '#00B8A9'
      return{
        animation: false,
        title:[
          {
            text:'温度特性分析(℃)',
            top:10,
            //left: 70,
            textStyle: {
              fontSize:16,
              color:titleStyle,
            },
          },
        ],
        tooltip: {
          // trigger: 'axis',  
          trigger: 'axis',
          formatter:function(params){
            let htmlStr = '';
            if(RecordseriesIndex === ''){
              htmlStr += '<div>';
              htmlStr += "<span style='width:150px;margin-left:10px'>";
              htmlStr += params[0].name;
              htmlStr += '</span>';
              htmlStr += '</div>';
              for(let i=0;i<params.length;i++){
                htmlStr += "<div style='margin-top:3px'>";
                htmlStr +=
                  "<span style='display:inline-block;width:10px;height:10px;border-radius:5px;background-color:"+SeriesData[i].lineStyle.color+"'>";
                htmlStr += '</span>';
                htmlStr += "<span style='width:100px;margin-left:10px'>";
                htmlStr += params[i].seriesName;
                htmlStr += '</span>';
                htmlStr += "<span style='width:100px;margin-left:15px;'>";
                htmlStr += params[i].value;
                htmlStr += '</span>';
                htmlStr += '</div>';
              }  
              return htmlStr;
            }else{
              htmlStr += '<div>';
              htmlStr += "<span style='width:150px;margin-left:10px'>";
              htmlStr += params[RecordseriesIndex].name;
              htmlStr += '</span>';
              htmlStr += '</div>';
              
              htmlStr += "<div style='margin-top:3px'>";
              htmlStr +=
                "<span style='display:inline-block;width:10px;height:10px;border-radius:5px;background-color:"+SeriesData[RecordseriesIndex].lineStyle.color+"'>";
              htmlStr += '</span>';
              htmlStr += "<span style='width:100px;margin-left:10px'>";
              htmlStr += params[RecordseriesIndex].seriesName;
              htmlStr += '</span>';
              htmlStr += "<span style='width:100px;margin-left:15px;'>";
              htmlStr += params[RecordseriesIndex].value;
              htmlStr += '</span>';
              htmlStr += '</div>';
              setTimeout(()=>{
                RecordseriesIndex = ''
              },2000)
              return htmlStr;
            }
            
            
          }
         
        },
        grid: {
          left: "3%",
          bottom:'4%',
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
            }
          },
          axisLabel: {
            formatter: function(value, index) {
              // 将时间字符串转换成Date对象
              
              return value;
            },
          }
        },
        yAxis: {
          max:(parseFloat(Math.max(...RecordDataV))+ 0.02).toFixed(2),
          min:parseFloat(Math.min(...RecordDataV)-0.5).toFixed(2),
          scale: true, //自适应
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
            show: false,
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
        series:SeriesData,
      }
    }
    //填充表格
    let RecordDataV = [] as any;
    let RecordSeriesData = [] as any;
    let SeriesColor = [
      "#FF0000",
      "#FFA500",
      "#FFFF00",
      "#00FF00",
      "#00FFFF",
      "#0000FF",
      "#800080",
      "#FF1493",
      "#FF4500",
      "#FFD700",
      "#32CD32",
      "#1E90FF",
      "#BA55D3",
      "#B0C4DE",
      "#8B008B",
      "#FF69B4",
      "#4682B4",
      "#8FBC8F",
      "#CD5C5C",
      "#9370DB",
      "#228B22",
      "#FF6347",
      "#778899",
      "#FFA07A",
    ]
    function FillEcharts(data){
      let FinallVNUM = 24 as any;
      RecordDataV = [];options1.value = []
      if(data.Body != undefined && data.Body.length > 0){
        for(let i=0;i<data.Body.length;i++){
          DataX.push(
            data.Body[i].Time
          )
          FinallVNUM = data.Body[0].BatTemp.length;
          for(let j=0;j<data.Body[i].BatTemp.length;j++){
            RecordDataV.push(
              parseFloat(data.Body[i].BatTemp[j]).toFixed(3)//记录下来为了设置y轴的最大值 最小值
            )
          }
        }
        for(let i=0;i<FinallVNUM;i++){
          SeriesData.push(
            {
              name: '第' +(i+1) + '节',
              type: 'line',
              //stack: 'Total',
              data: [],
              smooth: true,
              showSymbol: false, 
              lineStyle: {
                color: SeriesColor[i] // 设置为红色
              },
              // 添加事件监听 // 鼠标移到折线上触发
              emphasis: {
                focus: 'series' 
              }
            },
          )
          for(let j=0;j<data.Body.length;j++){
            if(data.Body[j].BatTemp[i] !== undefined && data.Body[j].BatTemp[i] !== '' && data.Body[j].BatTemp[i] !== null){
              SeriesData[i].data.push(parseFloat(data.Body[j].BatTemp[i]).toFixed(3) || '')
            }
          }
          
        }
        for(let i=0;i<SeriesData.length;i++){
          if(SeriesData[i].data.length > 0){
          options1.value.push(
              {
                value: i,
                label: '第' + (i+1) + '节',
              }
            )
          }
        }
      }
      RecordSeriesData = SeriesData;
      HRVoltxEchart()
    }

    //筛选曲线
    
    function ButtonClick(e){
      SeriesData = [];
      if(e === '1'){//优
      XNtitle.value = '性能优'
        for(let i=0;i<RecordSeriesData.length;i++){
          for(let j=0;j<RecordxnInfo[0].length;j++){
            if((RecordSeriesData[i].name.match(/(\d+)/))[0] == RecordxnInfo[0][j] ){
              SeriesData.push(RecordSeriesData[i])
            }
          }
        }
      }else if(e === '2'){//良
        XNtitle.value = '性能良'
        for(let i=0;i<RecordSeriesData.length;i++){
          for(let j=0;j<RecordxnInfo[1].length;j++){
            if((RecordSeriesData[i].name.match(/(\d+)/))[0] == RecordxnInfo[1][j]){
              SeriesData.push(RecordSeriesData[i])
            }
          }
        }
      }else if(e === '3'){//中
        XNtitle.value = '性能中'
        for(let i=0;i<RecordSeriesData.length;i++){
          for(let j=0;j<RecordxnInfo[2].length;j++){
            if((RecordSeriesData[i].name.match(/(\d+)/))[0] == RecordxnInfo[2][j]){
              SeriesData.push(RecordSeriesData[i])
            }
          }
        }
      }else if(e === '4'){//差
        XNtitle.value = '性能差'
        for(let i=0;i<RecordSeriesData.length;i++){
          for(let j=0;j<RecordxnInfo[3].length;j++){
            if((RecordSeriesData[i].name.match(/(\d+)/))[0] == RecordxnInfo[3][j]){
              SeriesData.push(RecordSeriesData[i])
            }
          }
        }
      }else{//全部
        XNtitle.value = ''
        selectValue.value = []
        SeriesData = RecordSeriesData;
      }
      
      HRVoltxEchart()
    }
     //下拉框选择事件
    const handleChange = (value: string) => {
       SeriesData = [];
       selectValue.value = value
       if(value.length > 0){
        for(let i=0;i<value.length;i++){
         SeriesData.push(RecordSeriesData[value[i]])
        }
       }else{
        SeriesData = RecordSeriesData;
       }
       
       HRVoltxEchart()
    };
   
    return{
      chartRef,
      ButtonClick,
      XNtitle,
      options1,
      selectValue,
      handleChange,
      
      
    }
  },
})
</script>
<style scoped>
.HRVoltx{
  width:100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>
