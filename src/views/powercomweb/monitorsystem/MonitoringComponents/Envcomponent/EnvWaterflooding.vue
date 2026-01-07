<template>
  <div class="siteCount" :style="Style" ref="RefTable">
    <div class="Echartitle">
      <span></span>
      <span>水浸</span>
      <span></span>
    </div>
    <div >
      <a-table
        class="DefaultTable" 
        :columns="columnsTH"
        :dataSource="dataSourceTH"
        :pagination="false"
        :scroll="{ y:scrollY - 67}"
        :customRow="rowClick"
        size="middle"
        
      >
        <template #headerCell="{ column }">
          <template v-if="column.dataIndex === 'id'">
            <span> <bars-outlined /> 序号</span>
          </template>
          <template v-if="column.dataIndex === 'state'">
            <div style="display:flex;align-items: center;justify-content: center">
               <img src="../images/Airsvg/wi.png" style="width: 8%;"/>
               <span>水浸</span>
            </div>
          </template>
          <template v-if="column.dataIndex === 'location'">
            <span> <home-outlined /> 安装位置</span>
          </template>
        </template>
      </a-table>
    </div>
    
  </div>
</template>
<script lang="ts">
import { BarsOutlined, HomeOutlined } from "@ant-design/icons-vue";
import { message, Switch } from "ant-design-vue";
import {VNode,h, defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
export default defineComponent({
  props:["width","height","QuanitiyInfo"],
  components:{
    "bars-outlined": BarsOutlined,
    "home-outlined": HomeOutlined,
    "a-switch": Switch,
  },
  setup(props,context) {
    let resizeObserver = null as any;
    const RefTable = ref(null) as any;
    const scrollY = ref(200)
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    let RecordYWinfo = [] as any;//先统计温度
    const columnsTH = ref( [
        {
          title: "序号",
          dataIndex: "id",
          key: "id",
          width: "35%",
          ellipsis: true,
        },
       
        {
          title: "状态",
          dataIndex: "state",
          key: "state",
          width: "50%",
          ellipsis: true,
          customRender:function ({ text,record }): VNode{
            // return h(Switch,{
            //   checked:record.state !== "正常",
            //   checkedChildren:"告警",
            //   unCheckedChildren:"正常",
            //   style:{
            //     backgroundColor:(record.state !== "正常")?'red':'lightGreen'
            //   }
            //  })
            if(record.state == '无效'){
              return h(Switch,{
                checked:true,
                checkedChildren:record.Info.Block + "无效",
                unCheckedChildren:record.Info.Block +"正常",
                style:{
                  backgroundColor:"grey"
                }
              })
            }else{
              return h(Switch,{
                checked:record.state !== "正常",
                checkedChildren:record.Info.Block + "告警",
                unCheckedChildren:record.Info.Block + "正常",
                style:{
                  backgroundColor:(record.state !== "正常")?'red':'lightGreen'
                }
              })
            }
          }
        },
        {
          title: "安装位置",
          dataIndex: "location",
          key: "location",
          width: "50%",
          ellipsis: true,
        },
        
      ]) as any;
    const dataSourceTH = ref([]) as any;
    let RecordClick = null as any;
    onMounted(()=>{
      Style.value = `width:${Width.value};height:${Height.value}`
      nextTick(()=>{
        
      })
      resizeObserver = new ResizeObserver(entries => {
        const {width,height } = entries[0].contentRect;
        scrollY.value = height
      })
      resizeObserver.observe(RefTable.value);
    })
    onBeforeUnmount(() => {
      resizeObserver.disconnect();
    });
   
    watch(()=>[props.width, props.height], ([newWidth, newHeight]) => {
      if(newWidth != undefined && newHeight != undefined){
        Width.value = newWidth.indexOf('%')!==-1?newWidth:`${newWidth}px`
        Height.value = newHeight.indexOf('%')!==-1?newHeight:`${newHeight}px`
        Style.value = `width:${Width.value};height:${Height.value}`
      }
      
    }, { immediate: true });
    watch(
      ()=>props.QuanitiyInfo,
      (newdata)=>{
        if(newdata && newdata.length > 0){
          RecordYWinfo = []
          for(let i=0;i<newdata.length;i++){
            if(newdata[i].NodeType === "遥信"){
              if(newdata[i].NodesName.indexOf('水浸') != -1){
                RecordYWinfo.push(newdata[i])
              }
            }
            if(i == newdata.length - 1){
              FillTable()
            }
          }
         
        }
      },
      {deep:true}
    )
    function FillTable(){
      dataSourceTH.value = []
      for(let i=0;i<RecordYWinfo.length;i++){
        dataSourceTH.value.push(
          {
            id:i+1,
            state: RecordYWinfo[i].NodeState,
            location:RecordYWinfo[i].QuantityName.replace('水浸', ''),
            // location:RecordYWinfo[i].QuantityDescription,//RecordYWinfo[i].NodesName,
            NAME:RecordYWinfo[i].NodesName,
            Info:RecordYWinfo[i]
          }
        )
      }
    }
    function rowClick(record){
      return {
        onClick: (event) => {//每次点击一行 图表应该自动查询当前一天的历史曲线
         RecordClick = record;
         //context.emit
         event.preventDefault();
        },
      };
    }
  
    return{
     Style,
     RefTable,
     scrollY,
     columnsTH,
     dataSourceTH,
     rowClick
    }
    
  },
})
</script>
<style scoped>
 .siteCount{
   display: flex;
   flex-direction: column;
   background-color: rgba(255, 255, 255, 0.05);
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
  .TableContainer{
    width: 100%;
    height: calc(100% - 21px);
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 5px;
   background-color: rgba(255, 255, 255, 0.05);
  }
  /* :deep(.ant-switch-checked .ant-switch-inner){
    background-color: rgba(255, 0, 0, 0.8);
  }

  :deep(.ant-switch-inner){
      background-color: lightgreen;
  } */
</style>
