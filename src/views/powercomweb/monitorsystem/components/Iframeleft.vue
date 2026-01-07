<template>
  <div class="wk_iframeleftcon">
    <div class="wk_iframeleftcon-part1">
      <div ref="chartRef" style="height:100%;width:100%;" ></div>
    </div>
    <div class="wk_iframeleftcon-part2">
      <div class="wk_iframeleftcon-part2-table">
        <a-table 
       :columns="columns" 
       :data-source="Tabledata" 
       size="small"  
       :scroll="{ y:500 }"
       :pagination="{ pageSize:13}"
       >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'NodesName'">
            <a-tooltip>
               <template #title> {{ record.NodesName}}</template>
              <a>
              {{ record.NodesName}}
             </a>
            </a-tooltip>
          </template>
        </template>
       </a-table>
      </div>
       
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent, ref, watch ,onMounted,h} from 'vue';
import * as echarts from 'echarts';
import { PowerComColor } from '@/store/modules/colornodes';

export default defineComponent({
  props:['recordSvgData'],
  setup(props){
    const columns = [
  {
    title: '名称',
    dataIndex:'NodesName',
    ellipsis: true,
    // sorter: {
    //   compare: (a, b) => a.NodesName.localeCompare(b.NodesName)
    // },
  },
  {
    title: '检测值',
    dataIndex: 'NodesValue',
    width:'90px',
    ellipsis: true,
  },
  {
    title: '状态',
    dataIndex: 'NodeState',
    ellipsis: true,
    align: 'center',
    customRender: function ({ text }): VNode {
      setTimeout(()=>{
          const ColorDataStore = PowerComColor();
        let coloList = ColorDataStore.getAllPowerComColorInfos as any;
            let varstate;
            let statebacc;
            let statecolor;
            varstate = getSate(text)
            statebacc = coloList[text].ColorValue;
            statecolor = ColorReverse(statebacc);
            return h(
              'div',
              {
                style: {
                  //backgroundColor: statebacc,
                  color: statecolor,
                  borderRadius: "10px",
                  backgroundColor: statebacc,
                },
                class: 'alarmlevel',
              },
              varstate,
            );
      },100)
      
    },
  },
];
    const chartRef = ref(null) as any;
    const Tabledata = ref([]) as any;
    onMounted(()=>{
      //FillData()
      showChart()
       let chart = echarts.init(chartRef.value);
      const resizeObserver = new ResizeObserver(entries => {
        const { width } = entries[0].contentRect;
        // 重新计算并设置图表宽度
        const prevWidth = chart.getWidth();
        if (prevWidth !== width) {
          chart.resize({ width });
        }
      });
      // 开始观察
      resizeObserver.observe(chartRef.value);//chartRefSOC 
    })
    watch(
      ()=>props.recordSvgData,
      (newdata)=>{
        FillData(newdata)
      }

    )

   function showChart(){
     let chart = echarts.init(chartRef.value);
     var option;

    option = {
      tooltip: {
        trigger: 'item'
      },
      legend: {
       show:false,
      },
      series: [
        {
          //name: 'Access From',
          type: 'pie',
          radius: ['60%', '100%'],
          center: ['50%', '80%'],
          // adjust the start angle
          startAngle: 180,
          label: {
            show: true,
            formatter(param) {
              // correct the percentage
              return param.name + ' (' + param.percent * 2 + '%)';
            },
              textStyle: {
                color: 'black', // 设置中心文字颜色
                // fontSize:12,
              },
          },
          data: [
            { value: 36, name: '交流输入' },
            { value: 2, name: '直流输入' },
            { value: 42, name: '整流模块' },
            { value: 5, name: '直流输出' },
            { value: 30, name: '蓄电池' },
            {
              // make an record to fill the bottom 50%
              value: 36+ 2 + 42 + 5 + 30,
              itemStyle: {
                // stop the chart from rendering this piece
                color: 'none',
                decal: {
                  symbol: 'none'
                }
              },
              label: {
                show: false
              }
            }
          ]
        }
      ],
    };
   chart.setOption(option);
   }
   function FillData(data){
    Tabledata.value = []
   
    if(data.length > 0){
      for(let i=0;i<data.length;i++){
        if(data[i].NodesID.indexOf('C') != -1){
           Tabledata.value.push(
          {
            NodesName:data[i].NodesName,
            NodesValue:data[i].NodesValue,
            //NodeState:getSate(data[i].NodeState),
            NodeState:data[i].NodeState,
          }
        )
        }
        if( i== data.length -1){
          Tabledata.value.sort((a, b) => {
              return a.NodesName.localeCompare(b.NodesName);
          });
        }
      }
    }
   }
   function ColorReverse(OldColorValue) {
      OldColorValue = '0x' + OldColorValue.replace(/#/g, '');
      var str = '000000' + (0xffffff - OldColorValue).toString(16);
      return '#' + str.substring(str.length - 6, str.length);
  }
   function getSate(NodeState){
    const ColorDataStore = PowerComColor();
    let NodeStateName = null as any;
    let coloList = ColorDataStore.getAllPowerComColorInfos as any;
    for(let i=0; i < coloList.length;i++){
       if(coloList[i].ColorID == NodeState){
       
        NodeStateName = (coloList[i].ColorCName.split('/'))[0];
        break;
       }
    }
    return NodeStateName;
   }
   
    return{
     getSate,
     chartRef,
     columns,
     Tabledata,
    }
   }
   
 })
</script>
<style scoped>

</style>
