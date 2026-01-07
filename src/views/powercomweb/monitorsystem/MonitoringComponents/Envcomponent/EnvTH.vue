<template>
  <div class="siteCount" :style="Style" ref="RefTable">
    <div class="Echartitle">
      <span></span>
      <span>温湿度</span>
      <span></span>
    </div>
    <div >
      <a-table
        class="DefaultTable" 
        :columns="columnsTH"
        :dataSource="dataSourceTH"
        :pagination="false"
        :scroll="{ y: scrollY - 67}"
        :customRow="rowClick"
        size="middle"
        
      >
        <template #headerCell="{ column }">
          <template v-if="column.dataIndex === 'id'">
            <span> <bars-outlined /> 序号</span>
          </template>
          <template v-if="column.dataIndex === 'temperature'">
            <div style="display:flex;align-items: center;justify-content: center">
               <span></span>
               <img src="../images/Airsvg/temperature.png" style="width: 10%;"/>
               <span>温度</span>
            </div>
           
          </template>
          <template v-if="column.dataIndex === 'humidity'">
             <div style="display:flex;align-items: center;justify-content: center">
               <span></span>
               <img src="../images/Airsvg/humidity.png" style="width: 10%;"/>
               <span>湿度</span>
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
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
export default defineComponent({
  props:["width","height","QuanitiyInfo"],
  components:{
    "bars-outlined": BarsOutlined,
    "home-outlined": HomeOutlined,
    "a-switch": Switch,
  },
  setup(props,context) {
    let FirstEmit = true
    let resizeObserver = null as any;
    const RefTable = ref(null) as any;
    const scrollY = ref(200)
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    let RecordWDinfo = [] as any;//先统计温度
    let RecordSDinfo = [] as any;//先统计湿度
    const columnsTH = ref([
      {
        title: "序号",
        dataIndex: "id",
        width: "20%",
      },
      {
        //title: "温度",
        dataIndex: "temperature",
        width: "25%",
        ellipsis: true,
      },
      {
        title: "湿度",
        dataIndex: "humidity",
        width: "25%",
        ellipsis: true,
      },
      {
        title: "安装位置",
        dataIndex: "location",
        width: "30%",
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
          RecordWDinfo = [];RecordSDinfo = [];
          for(let i=0;i<newdata.length;i++){
            if(newdata[i].NodeType === "遥测"){
              if(newdata[i].NodesName.indexOf('温度') != -1){
                RecordWDinfo.push(newdata[i])
              }else if(newdata[i].NodesName.indexOf('湿度') != -1){
                RecordSDinfo.push(newdata[i])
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
    

    // function getKey(id: string) {
    //   return id.substring(0, id.lastIndexOf('@'))
    // }

    function FillTable(){
      dataSourceTH.value = []
      const map = new Map()

      RecordWDinfo.forEach((item, i) => {
        const key = item.QuantityName.replace("温度", "")
        map.set(key, {
          ...map.get(key),
          id: i + 1,
          temperature: item.Block + item.QuantityValueUnit,
          location: key,
          WDID: item.QuantityID,
          WDNAME: item.QuantityName,
          CUID: item.CUID,
          DeviceID: item.DeviceID
        })
      })

      RecordSDinfo.forEach(item => {
        const key = item.QuantityName.replace("湿度", "")
        map.set(key, {
          ...map.get(key),
          humidity: item.Block + item.QuantityValueUnit,
          location: key,
          SDID: item.QuantityID,
          SDNAME: item.QuantityName,
          CUID: item.CUID,
          DeviceID: item.DeviceID
        })
      })

      dataSourceTH.value = Array.from(map.values())
      // for(let i=0;i<RecordWDinfo.length;i++){
      //   let WDNAME = RecordWDinfo[i].NodesName.replace("温度", "")
      //   for(let j=0;j<RecordSDinfo.length;j++){
      //     let SDNAME = RecordSDinfo[j].NodesName.replace("湿度", "")
      //     if(WDNAME === SDNAME && RecordSDinfo[j].QuantityLocationDescription == RecordWDinfo[i].QuantityLocationDescription){
      //       dataSourceTH.value.push(
      //         {
      //           id:i+1,
      //           temperature: RecordWDinfo[i].Block +RecordWDinfo[i].QuantityValueUnit,//RecordWDinfo[i].NodesValue + RecordWDinfo[i].QuantityUnit,
      //           humidity: RecordSDinfo[i].Block + RecordSDinfo[j].QuantityValueUnit,//RecordSDinfo[j].NodesValue + RecordSDinfo[j].QuantityUnit,
      //           location: RecordSDinfo[j].QuantityLocationDescription,//(RecordWDinfo[i].NodesName.replace("湿度", "").replace("温度", ""))==''?RecordWDinfo[i].NodesName:RecordWDinfo[i].NodesName.replace("湿度", "").replace("温度", ""),
      //           //location:JQtitle(RecordWDinfo[i].QuantityLocationDescription),
      //           WDID:RecordWDinfo[i].NodesID,
      //           SDID:RecordSDinfo[j].NodesID,
      //           WDNAME:RecordWDinfo[i].NodesName,
      //           SDNAME:RecordSDinfo[j].NodesName,
      //           CUID:RecordSDinfo[j].CUID,
      //           DeviceID:RecordSDinfo[j].DeviceID
      //         }
      //       )
      //     }
      //   }
        if(FirstEmit){
          context.emit('GetWSDInfo',dataSourceTH.value[0])
          FirstEmit = false
        }
      // }
    }
    function JQtitle(str){
      const match = str.match(/\[([^\]]+)\]$/); // 匹配最后一对方括号内的内容
      if (match) {
        const extractedText = match[1]; // 提取方括号内的文本
        // 提取其中的三个字
        const result = extractedText.slice(3,extractedText.length); // 截取最后三个字
        if(extractedText.length <= 3){
          return '       '+extractedText
        }else if(extractedText.length <= 5){
          return '   '+extractedText
        }else{
          return extractedText
        }
        
      }
    }
    function rowClick(record){
      return {
        onClick: (event) => {//每次点击一行 图表应该自动查询当前一天的历史曲线
         RecordClick = record;
         context.emit('GetWSDInfo',RecordClick)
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
</style>
