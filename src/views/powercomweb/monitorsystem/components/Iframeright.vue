<template>
  <div class="wk_iframerightcon">
    <div class="wk_iframerightcon-part2">
      <div class="wk_iframerightcon-part2-table">
        <a-table 
       :columns="columns" 
       :data-source="Tabledata" 
       size="small"  
       :scroll="{ y:700 }"
       :pagination="{ pageSize:18}"
       >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'NodesName'">
            <a>
              {{ record.NodesName}}
            </a>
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

  setup(props){
    const columns = [
  {
    title: '柜号',
    dataIndex:'NodesName',
    ellipsis: true,
    width:'90px',
    // sorter: {
    //   compare: (a, b) => a.NodesName.localeCompare(b.NodesName)
    // },
  },
  {
    title: '柜体名称',
    dataIndex: 'NodesValue',
    width:'90px',
    ellipsis: true,
  },
 
];
    const chartRef = ref(null) as any;
    const Tabledata = ref([]) as any;
    onMounted(()=>{
      let newdata = [] as any;
      for(let i=0;i<50;i++){
        newdata.push(
          {NodesName:i,NodesValue:i+"柜"}
        )
        if(i == 49){
          FillData(newdata)
        }
      }
      
     
    })
  
   function FillData(data){
    Tabledata.value = []
   
    if(data.length > 0){
      for(let i=0;i<data.length;i++){
        //if(data[i].NodesID.indexOf('C') != -1){
           Tabledata.value.push(
          {
            NodesName:data[i].NodesName,
            NodesValue:data[i].NodesValue,
            //NodeState:getSate(data[i].NodeState),
          }
        )
        //}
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
