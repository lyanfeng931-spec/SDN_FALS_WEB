<template>
   <div class="Title" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>下次检修时间</span>
      <span></span>
    </div>
    <div ref="EchartRef" class="chart"></div>
  </div>
</template>
<script lang="ts">
import * as echarts from 'echarts';
import dayjs, { Dayjs } from 'dayjs';
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
export default defineComponent({
  props:["width","height","nodeInfo","group",'QINFO'],
  setup(props) {
    let resizeObserver = null as any;
    let CurrentNodeInfo = '' as any
    const EchartRef = ref(null) as any;
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    let Chart = null as any;
    onMounted(()=>{
      nextTick(()=>{
        Chart = echarts.init(EchartRef.value)
        Style.value = `width:${Width.value};height:${Height.value}`
        CurrentNodeInfo = props.nodeInfo
        Handledata(props.QINFO)
      })
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        const {width,height} = entries[0].contentRect;
        //let chart= echarts.init(EchartRef.value);
        const prevWidth = Chart.getWidth();
        //if (prevWidth !== width) {
          Chart.resize();
        //} 
      })
      resizeObserver.observe(EchartRef.value);
    })
    onBeforeUnmount(() => {
     resizeObserver.disconnect();
      window.removeEventListener('resize', resizeChart);
      //let chart= echarts.init(EchartRef.value);
      Chart.clear()
    });
    function resizeChart() {
      //let chart= echarts.init(EchartRef.value);
      if (Chart) {
        Chart.resize();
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
      ()=>props.QINFO,
      (data)=>{
        Handledata(data)
      },
      {deep:true}
    )
    function Handledata(data){
      if(data && data !== ''){
        if(data.find((item)=>item.NodesName.includes('最后一次核容成功结束时间'))){
          let res = data.find((item)=>item.NodesName.includes('最后一次核容成功结束时间'))
          if(res.QuantityValid){
            DefaultDate(res.NodesValue)
          }else{//无效
            DefaultDate()
          }
        }else{
          DefaultDate()
        }
      }else{
        DefaultDate()
      }
    }
    function DefaultDate(date=""){
      if(date!== ""){
        const MaintenanceCycle = CurrentNodeInfo.TreeNodeResData.EpolicyResourceinfo.MaintenanceCycle || 6
        // let checkDate = date.split('-')[0]  + "-" + (parseInt(date.split('-')[1],12) + MaintenanceCycle) + "-" + date.split('-')[2]; //输入数据
        const checkDate = dayjs(date).add(MaintenanceCycle, 'month').format('YYYY-MM-DD')
        let month = checkDate.split('-')[0] + "-" + checkDate.split('-')[1];
        let resdata = getDatesInMonth(checkDate);
        InitChart(resdata,month,checkDate)
      }else{
        let checkDate = dayjs().format('YYYY-MM-DD'); //输入数据
        let month = checkDate.split('-')[0] + "-" + checkDate.split('-')[1];
        let resdata = getDatesInMonth(checkDate);
        InitChart(resdata,month,'')
      }
     
    }
    function getDatesInMonth(checkDate) {
        // 分割年份和月份
        let parts = checkDate.split('-');
        let year = parseInt(parts[0], 10);
        let month = parseInt(parts[1], 10); // 月份从 1 开始，但 JavaScript 的 Date 从 0 开始
        // 获取当前月份的第一天是周几（0 是周日，1 是周一，以此类推）
        let firstDay = (new Date(year, month, 1)).getDay();
        // 获取当前月份的天数
        let daysInMonth = new Date(year, month, 0).getDate();
        // 创建一个数组来存储日期
        let dates = [] as any;
        // 填充日期到数组中
        for (let day = 1; day <= daysInMonth; day++) {
          // 使用 padStart 来确保月份和日期始终是两位数
          let dateString = year + '-' + (month).toString().padStart(2, '0') + '-' + day.toString().padStart(2, '0');
          dates.push(dateString);
        }
        return dates;
    }
    function InitChart(data,month,checkDate){
      //let Chart = echarts.init(EchartRef.value)
      let option = InitOption(data,month,checkDate)
      Chart.setOption(option)

    }
    function InitOption(data,month,checkDate){
      return {
          animation: false,
          calendar: [{
              top: "15%",
              left: 'center',
              width: "75%",
              height: "75%",
              range: month,
              orient: 'vertical',
              cellSize: 70,
              itemStyle: {
                  color: '#0a264c'
              },
              splitLine: {
                  show: true,
                  lineStyle: {
                      color: '#204371',
                      width: 5,
                      type: 'solid'
                  }
              },
              yearLabel: {
                  margin: 5,
                  show: true,
                  color: '#ffffff',
                  fontSize: 14,
              },
              monthLabel: {
                  show: true,
                  firstDay: 1,
                  nameMap: ['一月', '二月', '三月', '四月', '五月', '六月', '七月','八月', '九月', '十月', '十一月', '十二月', ],
                  margin: 5,
                  color: '#ffffff'
              },
              dayLabel: {
                  firstDay: 1,
                  nameMap: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
                  textStyle: {
                      color: '#ffffff'
                  },
              },
          }],
          series: [{
              name: '检修日期',
              type: 'effectScatter',
              coordinateSystem: 'calendar',
              data: data,

              symbolSize: function (val) {
                  if (val == checkDate)
                      return 20;
                  else
                      return 0;
              },
              itemStyle: {
                  normal: {
                      color: '#40aeff'
                  }
              },
              label: {
                  show: true,
                  formatter(params) {
                    return params.value.split('-')[2]
                  },
                  color: "#fff"
              }
          }]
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

     background: linear-gradient(to bottom, #0a264d, #409eff);
    transition: background-color 0.5s ease;
    /* 背景色过渡效果 */
  }
  .Echartitle:hover {
    background: linear-gradient(to top, #0a264d, #40aeff);
  }
  .chart{
    width: 100%;
    height: calc(100% - 21px);
   
    align-items: center;
    /* 垂直居中 */
    border-radius: 5px;
    background-color: rgba(255, 255, 255, 0.05);
  }
</style>
