<template>
   <div class="Title" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>第一组</span>
      <span></span>
      <span>第二组</span>
      <span></span>
    </div>
    <!-- TableData -->
    <div ref="RefTable" class="chart">
       <a-table  
         class="batCapacityTable" 
         :columns="TableColumn" 
         :data-source="TableData" 
         :scroll="{ y: scrollY}"
         size="small"
         :showHeader="false"
         :pagination="false"
        >
       </a-table>


    </div>
  </div>
</template>
<script lang="ts">
import {  h, VNode,defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
import {HRStopReson,DelMilliseconds} from '@/common/common'
import dayjs, { Dayjs } from 'dayjs';
import {Fillcolor} from '@/common/common'
export default defineComponent({
  props:["width","height","nodeInfo","group",'Qinfo'],
  setup(props) {
    let resizeObserver = null as any;
    let CurrentNodeInfo = '' as any
    const RefTable = ref(null) as any;
    const TableColumn = ref([
      {
          title: '内容1',
          dataIndex: 'name1',
          key: 'name1',
          align:'left',
          customRender:function ({ text,record }){
              if(record.state1){
                return record.renderedHtml1 || text;
              }
          },
       },
        {
          title: '值1',
          dataIndex: 'value1',
          key: 'value1',
          align:'left',
        },
        {
            title: '内容2',
            dataIndex: 'name2',
            key: 'name2',
            align:'left',
            customRender: function ({ text,record }) {
              if(record.state2){
                return record.renderedHtml2 || text;
              }
          },
        },
        {
            title: '值2',
            dataIndex: 'value2',
            key: 'value2',
            align:'left',
        },
    ])
    const TableData  = ref([
        {
            name1: "K1接触电阻",
            value1: "无效",
            name2: "K2接触电阻",
            value2: "无效",
            state1:"无效",
            state2:"无效",
        },
        {
            name1: "D1导通压降",
            value1: "无效",
            name2: "D2导通压降",
            value2: "无效",
            state1:"无效",
            state2:"无效",
        },
        {
            name1: "开始时间",
            value1: "无效",
            name2: "开始时间",
            value2: "无效",
            state1:"无效",
            state2:"无效",
        },
        {
            name1: "放电容量",
            value1: "无效",
            name2: "放电容量",
            value2: "无效",
            state1:"无效",
            state2:"无效",
        },
        {
            name1: "放电时长",
            value1: "无效",
            name2: "放电时长",
            value2: "无效",
            state1:"无效",
            state2:"无效",
        },
        {
            name1: "停止原因",
            value1: "无效",
            name2: "停止原因",
            value2: "无效",
            state1:"无效",
            state2:"无效",
        },
        {
          name1: "设备温度",
          value1: "无效",
          name2: "",
          value2: "",
          state1:"无效",
          state2:"无效",
        },
    ]) as any;
    const scrollY = ref(200)
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    onMounted(()=>{
      Style.value = `width:${Width.value};height:${Height.value}`
      nextTick(()=>{
        CurrentNodeInfo = props.nodeInfo
        HandleData(props.Qinfo)
      })
      resizeObserver = new ResizeObserver(entries => {
        const {width,height } = entries[0].contentRect;
        scrollY.value = height
      })
      resizeObserver.observe(RefTable.value);
     
    })
    async function renderTable(type, state,name) {
      let backcolor =  await Fillcolor(type, state);
      return h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            // justifyContent: 'center', // 水平居中
            height: '100%', // 使内容垂直居中
          }
        },
        [
          h(
            'span',
            {
              style: {
                backgroundColor:backcolor,
                display: "inline-block",
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                marginRight: "8px",
              },
              class: 'status-dot',
            },
          ),
          h(
            'span',
            {
              style: {
                //marginLeft: '8px',
                // color: classfontcolor,
              }
            },
            name,
          )
        ]
      );
    }
    onBeforeUnmount(() => {
     resizeObserver.disconnect();
    });
    watch(
      ()=>props.Qinfo,
      async (data)=>{
        HandleData(data)
      },
      {deep:true}
    )
    function HandleData(data){
      if(data.length > 0){
        FillTable(data)
      }else{
        InitrenderedHtml()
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
    async function FillTable(data){
      for(let item of data){
        const {NodesValue,QuantityUnit,NodeState,QuantityValueUnit,QuantityValid,QuantityAlarmEnable,Block} = item
        if(item.NodesName === '第1组常闭接触器K1触点电阻值'){//NodesValue + QuantityUnit
          TableData.value[0].state1 = NodeState
          if(QuantityValid){
            if(QuantityAlarmEnable == '是'){
              TableData.value[0].value1 = Block + QuantityValueUnit
              TableData.value[0].renderedHtml1 = await renderTable('屏蔽', NodeState,TableData.value[0].name1)
            }else{
              TableData.value[0].value1 = QuantityValueUnit
              TableData.value[0].renderedHtml1 = await renderTable('有效', NodeState,TableData.value[0].name1)
            }
          }else{
            TableData.value[0].value1 = '无效'
            TableData.value[0].renderedHtml1 = await renderTable('未知/无效', NodeState,TableData.value[0].name1)
          }
          
          // TableData.value[0].renderedHtml1 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[0].name1)
        }else if(item.NodesName === '第2组常闭接触器K1触点电阻值'){
          TableData.value[0].state2 = NodeState
          if(QuantityValid){
            if(QuantityAlarmEnable == '是'){
              TableData.value[0].value2 = Block + QuantityValueUnit
              TableData.value[0].renderedHtml2 = await renderTable('屏蔽', NodeState,TableData.value[0].name2)
            }else{
              TableData.value[0].value2 = QuantityValueUnit
              TableData.value[0].renderedHtml2 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[0].name2)
            } 
          }else{
            TableData.value[0].value2 = '无效'
            TableData.value[0].renderedHtml2 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[0].name2)
          } 
        }else if(item.NodesName === '第1组二极管D1导通压降'){
          if(QuantityValid){
            if(QuantityAlarmEnable == '是'){
              TableData.value[1].value1 = Block + QuantityValueUnit
              TableData.value[1].renderedHtml1 = await renderTable('屏蔽', NodeState,TableData.value[1].name1)
            }else{
              TableData.value[1].value1 = QuantityValueUnit
              TableData.value[1].renderedHtml1 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[1].name1)
            } 
          }else{
            TableData.value[1].value1 = '无效'
            TableData.value[1].renderedHtml1 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[1].name1)
          }
          TableData.value[1].state1 = NodeState
          
        }else if(item.NodesName === '第2组二极管D1导通压降'){
          if(QuantityValid){
            if(QuantityAlarmEnable == '是'){
              TableData.value[1].value2 = Block + QuantityValueUnit
              TableData.value[1].renderedHtml2 = await renderTable('屏蔽', NodeState,TableData.value[1].name2)
            }else{
              TableData.value[1].value2 = QuantityValueUnit
              TableData.value[1].renderedHtml2 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[1].name2)
            }
          }else{
            TableData.value[1].value2 = '无效'
            TableData.value[1].renderedHtml2 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[1].name2)
          }
          TableData.value[1].state2 = NodeState
        }else if(item.NodesName === '第1组最后一次核容开始时间'){// dayjs(timestampInMilliseconds) 处理毫米级时间错
          if(QuantityValid){
            if(QuantityAlarmEnable == '是'){
              TableData.value[2].value1 = Block + NodesValue//dayjs.unix(NodesValue - 28800).format('YYYY-MM-DD HH:mm:ss')
              TableData.value[2].renderedHtml1 = await renderTable('屏蔽', NodeState,TableData.value[2].name1)
            }else{
              TableData.value[2].value1 = NodesValue//dayjs.unix(NodesValue - 28800).format('YYYY-MM-DD HH:mm:ss')
              TableData.value[2].renderedHtml1 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[2].name1)
            }
          }else{
            TableData.value[2].value1 = '无效'
            TableData.value[2].renderedHtml1 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[2].name1)
          }
          TableData.value[2].state1 = NodeState
        }else if(item.NodesName === '第2组最后一次核容开始时间'){
          if(QuantityValid){
            if(QuantityAlarmEnable == '是'){
              TableData.value[2].value2 = Block + NodesValue//dayjs.unix(NodesValue - 28800).format('YYYY-MM-DD HH:mm:ss')
              TableData.value[2].renderedHtml2 = await renderTable('屏蔽', NodeState,TableData.value[2].name2)
            }else{
              TableData.value[2].value2 = NodesValue//dayjs.unix(NodesValue - 28800).format('YYYY-MM-DD HH:mm:ss')
              TableData.value[2].renderedHtml2 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[2].name2)
            }
            
          }else{
            TableData.value[2].value2 = '无效'
             TableData.value[2].renderedHtml2 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[2].name2)
          }
          TableData.value[2].state2 = NodeState
        }else if(item.NodesName === '第1组核容测试终止时的已放电容量'){
          if(QuantityValid){
            if(QuantityAlarmEnable == '是'){
              TableData.value[3].value1 = Block + QuantityValueUnit
              TableData.value[3].renderedHtml1 = await renderTable('屏蔽', NodeState,TableData.value[3].name1)
            }else{
              TableData.value[3].value1 = QuantityValueUnit
              TableData.value[3].renderedHtml1 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[3].name1)
            }
          }else{
            TableData.value[3].value1 = '无效'
            TableData.value[3].renderedHtml1 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[3].name1)
          }
          TableData.value[3].state1 = NodeState
          
        }else if(item.NodesName === '第2组核容测试终止时的已放电容量'){
          if(QuantityValid){
            if(QuantityAlarmEnable == '是'){
              TableData.value[3].value2 =  Block + QuantityValueUnit
              TableData.value[3].renderedHtml2 = await renderTable('屏蔽', NodeState,TableData.value[3].name2)
            }else{
              TableData.value[3].value2 = QuantityValueUnit
              TableData.value[3].renderedHtml2 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[3].name2)
            }
          }else{
            TableData.value[3].renderedHtml2 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[3].name2)
            TableData.value[3].value2 = '无效'
          }
          TableData.value[3].state2 = NodeState
          
        }else if(item.NodesName === '第1组核容测试终止时的已放电时间'){
          TableData.value[4].state1 = NodeState
          if(QuantityValid){
            if(QuantityAlarmEnable == '是'){
              TableData.value[4].value1 = Block  + FDsjChange(NodesValue)
               TableData.value[4].renderedHtml1 = await renderTable('屏蔽', NodeState,TableData.value[4].name1)
            }else{
              TableData.value[4].value1 = FDsjChange(NodesValue)
              TableData.value[4].renderedHtml1 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[4].name1)
            }
          }else{
            TableData.value[4].value1 = '无效'
            TableData.value[4].renderedHtml1 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[4].name1)
          }
        }else if(item.NodesName === '第2组核容测试终止时的已放电时间'){
          TableData.value[4].state2 = NodeState
           if(QuantityValid){
            if(QuantityAlarmEnable == '是'){
              TableData.value[4].value2 = Block + FDsjChange(NodesValue)
              TableData.value[4].renderedHtml2 = await renderTable('屏蔽', NodeState,TableData.value[4].name2)
            }else{
              TableData.value[4].value2 = FDsjChange(NodesValue)
              TableData.value[4].renderedHtml2 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[4].name2)
            }
          }else{
            TableData.value[4].value2 = '无效'
            TableData.value[4].renderedHtml2 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[4].name2)
          }
        }else if(item.NodesName === '第1组核容测试终止原因'){
          TableData.value[5].state1 = NodeState
          if(QuantityValid){
            if(QuantityAlarmEnable == '是'){
              TableData.value[5].value1 = Block + NodesValue
              TableData.value[5].renderedHtml1 = await renderTable('屏蔽', NodeState,TableData.value[5].name1)
            }else{
              TableData.value[5].value1 = NodesValue
              TableData.value[5].renderedHtml1 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[5].name1)
            }
          }else{
            TableData.value[5].value1 = '无效'
            TableData.value[5].renderedHtml1 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[5].name1)
          }
        }else if(item.NodesName === '第2组核容测试终止原因'){
          TableData.value[5].state2 = NodeState
          if(QuantityValid){
            if(QuantityAlarmEnable == '是'){
              TableData.value[5].value2 = Block + NodesValue
              TableData.value[5].renderedHtml2 = await renderTable('屏蔽', NodeState,TableData.value[5].name2)
            }else{
              TableData.value[5].value2 = NodesValue
              TableData.value[5].renderedHtml2 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[5].name2)
            }
          }else{
            TableData.value[5].value2 = '无效'
            TableData.value[5].renderedHtml2 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[5].name2)
          }
        }else if(item.NodesName === '通信蓄电池远程核容系统内部温度'){
          TableData.value[6].state1 = NodeState
          if(QuantityValid){
            if(QuantityAlarmEnable == '是'){
              TableData.value[6].value1 = Block + QuantityValueUnit
              TableData.value[6].renderedHtml1 = await renderTable('屏蔽', NodeState,TableData.value[6].name1)
            }else{
              TableData.value[6].value1 = QuantityValueUnit
              TableData.value[6].renderedHtml1 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[6].name1)
            }
            
          }else{
            TableData.value[6].value1 = '无效'
            TableData.value[6].renderedHtml1 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,TableData.value[6].name1)
          }
          
        }
      }
      for(let i=0;i<TableData.value.length;i++){
        if(!TableData.value[i].renderedHtml1){
          TableData.value[i].state1 = '未知/无效'
          TableData.value[i].renderedHtml1 = await renderTable('未知/无效','',TableData.value[i].name1)
        }
        if(i !== 6){
          if(!TableData.value[i].renderedHtml2){
            TableData.value[i].state2 = '未知/无效'
            TableData.value[i].renderedHtml2 = await renderTable('未知/无效','',TableData.value[i].name2)
          }
        }
      }
    }
    async function  InitrenderedHtml(){
      for(let i=0;i<TableData.value.length;i++){
        if(TableData.value[i]){
          TableData.value[i].state1 = '未知/无效'
          TableData.value[i].renderedHtml1 = await renderTable('未知/无效','',TableData.value[i].name1)
          if(i != 6){
            TableData.value[i].state2 = '未知/无效'
            TableData.value[i].renderedHtml2 = await renderTable('未知/无效','',TableData.value[i].name2)
          }
        }
        
      }
      
    }
    function FDsjChange(data){
      if(data < 1){
        return (data * 60).toFixed(2) + '分钟'
      }
      let minutes = Math.round(data * 60)
      const days = Math.floor(minutes / (24 * 60)); // 计算天数
      const hours = Math.floor((minutes % (24 * 60)) / 60); // 剩余部分计算小时数
      const remainingMinutes = minutes % 60; // 剩余部分计算分钟数
     
      let result = [] as any;
      if (days > 0) result.push(`${days}天`);
      if (hours > 0) result.push(`${hours}小时`);
      if (remainingMinutes > 0 || result.length === 0) result.push(`${remainingMinutes}分钟`);
      return result.join(" ");
    }
    return{
      Style,
      RefTable,
      TableColumn,
      TableData,
      scrollY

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
  :deep(.batCapacityTable .ant-table){
    background-color: rgba(255, 255, 255, 0.05) !important;
    /* 设置表格背景色 */
    color: #fff;
    /* 设置字体颜色 */
    border-radius: 0 !important;
    /* 去掉表头圆角 */
    width: 100%;
}


:deep(.batCapacityTable .ant-table-thead>tr>th,.batCapacityTable .ant-table-thead>tr>th:hover) {
    background-color: rgba(0, 0, 0, 0.05) !important;
    /* 设置表头背景色 */
    color: #fff;
    /* 设置表头字体颜色 */
    text-align: center;
    border-bottom: none !important;
}

/* 隐藏排序的 tooltip */
:deep(.batCapacityTable .ant-tooltip ){
    display: none;
}

:deep(.batCapacityTable .ant-table-wrapper .ant-table-thead>tr>th:not(:last-child):not(.ant-table-selection-column):not(.ant-table-row-expand-icon-cell):not([colspan])::before ){
    width: 0%;
}

:deep(.batCapacityTable .ant-table-column-sorters .ant-table-column-sorter-up,.batCapacityTable .ant-table-column-sorters .ant-table-column-sorter-down) {
    color: #fff;
}

:deep(.batCapacityTable .ant-table-placeholder ){
    background-color: rgba(0, 0, 0, 0.05) !important;
    /* 设置无数据时的背景色 */
}

:deep(.batCapacityTable .ant-empty-description) {
    color: rgba(0, 0, 0, 0.05) !important;
    background-color: rgba(0, 0, 0, 0.05) !important;
    /* 设置无数据提示的字体颜色 */
}

:deep(.batCapacityTable .ant-table-tbody>tr>td) {
    background-color: rgba(0, 0, 0, 0.05) !important;
    color: #fff;
    text-align: center;
    border-top: none !important;
    border-bottom: none !important;
}

/* 隔行不同颜色 */
:deep(.batCapacityTable .ant-table-tbody>tr:nth-child(odd)>td ){
    background-color: rgba(0, 0, 0, 0.05) !important;
}

:deep(.batCapacityTable .ant-table-tbody>tr:nth-child(even)>td ){
    background-color: rgba(0, 0, 0, 0.15) !important;
}

:deep(.batCapacityTable .ant-table-tbody>tr:hover>td ){
    background-color: rgba(0, 0, 0, 0.3) !important;
    /* 设置鼠标悬停时的背景色 */
}

:deep(.batCapacityTable .ant-pagination-item a ){
  color: #fff;
  /* 普通文字颜色 */
}

/* 修改分页选中状态的文字颜色和背景色 */
:deep(.batCapacityTable .ant-pagination-item-active a ){
  color: #fff;
  /* 选中文字颜色 */
}

:deep(.batCapacityTable .ant-pagination-item-active ){
  background-color: #0a264c !important;
  /* 选中背景色 */
}
.status-dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 8px;
}
</style>
