<script lang="ts">
import { message } from 'ant-design-vue'
import {ErrorHandle} from '@/common/common'
import { defineComponent,ref,onMounted,watch ,nextTick} from 'vue'
import {useEcameraStore} from '@/store/modules/VideoCfgStore'
import { useModal } from '@/components/Modal';
import { AmcfgStore } from '@/store/modules/amconfigStore';
export default defineComponent({
  props:["TreeNode"],
  components:{},
  setup(props,context) {
    const AMcfgStore = AmcfgStore();
    const cameraStore = useEcameraStore()
    cameraStore.$onAction(({ name, args }) => {
        if (name == 'setYZDRelateQuantitys') {
          setTimeout(() => {
           FillTable()
          }, 1000);
        }
      });
    //定义表格数据
    const TableColumn = ref(
     [
      {
        title: '序号',
        dataIndex: 'key',
        ellipsis:true,
        align:"center",
        width:80,
      },
      {
        title: '量ID',
        dataIndex: 'QuantityID',
        ellipsis:true,
        align:"center",
        width:200,
      },
      {
        title: '量名称',
        dataIndex: 'QuantityName',
        ellipsis:true,
        align:"center",
      },
      {
        title: '量类型',
        dataIndex: 'QuantityType',
        ellipsis:true,
        width:200,
        align:"center",
      },
      {
        title: '预置位',
        dataIndex: 'PresetIndex',
        ellipsis:true,
        width:150,
        align:"center",
      },
      {
        title: '是否跳转',
        dataIndex: 'AlarmGotoPreset',
        ellipsis:true,
        align:"center",
        width:200,
      },
      {
        title: '是否保存视频',
        dataIndex: 'AlarmSaveVideo',
        ellipsis:true,
        align:"center",
        width:200,
      }
      ])
    const TableData = ref([]) as any;
    let RecordYZDRelateQuantitys = [] as any;//记录和当前视频设备的
    onMounted(()=>{
      nextTick(()=>{
        cameraStore.getRelateQuantitys().then((res)=>{
        if(res?.result.length>0){
          cameraStore.setYZDRelateQuantitys(res?.result)
        }else{
          //GetAllYGUANLIANQ()
        }
      }).catch((err)=>{
        ErrorHandle(err,'/ecamera/getRelateQuantitys')
      })
      })
    })
    function FillTable(){
      RecordYZDRelateQuantitys = []
      TableData.value = []
      let YZDRelateQuantitys = cameraStore.GetYZDRelateQuantitys;
      let V_ViedeoID = props.TreeNode?.TreeNodeResData?.TreeOlineVideoData?.V_ViedeoID
      let QuantityIDs = []
      for(let i=0;i<YZDRelateQuantitys.length;i++){
        if(YZDRelateQuantitys[i].PTZPreset.DeviceID == V_ViedeoID){
        YZDRelateQuantitys[i].CUQuantityRelationInfos.map(item => RecordYZDRelateQuantitys.push({...item,PTZPreset:YZDRelateQuantitys[i].PTZPreset }))
        QuantityIDs = RecordYZDRelateQuantitys.map((item)=>item.CUQuantityID)
      }
    }
      AMcfgStore.GetCameraQuantityInfosFormIDs({QuantityIDs}).then((res)=>{
            let Qingfo = res?.result
            FillYGUANLIANTable(Qingfo)
          }).catch((err)=>{
            //message.error({content: err.response.data.message,key:'1'})
            ErrorHandle(err,'/ecu/getQuantityInfosFormIDs')
          })
    }
    //填充已关联的table
      function FillYGUANLIANTable(data){
            
        //RecordYZDRelateQuantitys
        for(let i=0;i<data.length;i++){
         const item = RecordYZDRelateQuantitys.find(item => item.CUQuantityID === data[i].QuantityID)
        TableData.value.push(
          {
            QuantityDes:data[i].QuantityLocationDescription,
            QuantityName:data[i].QuantityLocationDescription + data[i].QuantityName,
            QuantityType:data[i].QuantityTypeString,
            AlarmGotoPreset:item.AlarmGotoPreset ?'可跳转':'不可跳转',
            AlarmSaveVideo:item.AlarmSaveVideo ?'保存':'不保存',
            QuantityID:data[i].QuantityID,
            key:TableData.value.length + 1,
            PresetIndex:`${item.PTZPreset.PresetIndex}(${item.PTZPreset.PresetName})`
          }
        )
       }
      }
    return{
      TableData,
      TableColumn,
    }
  },
})
</script>

<template>
  <div style="width:100%;height:100%">
      <a-table
        :columns="TableColumn" 
        :data-source="TableData" 
        bordered
        size="small"
      >
      </a-table>
  </div>
</template> 

