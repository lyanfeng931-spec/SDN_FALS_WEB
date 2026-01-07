<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="诊断结果"
    @visible-change="handleShow"
    :canFullscreen="false"
    width="75%"
    :minHeight="700"
    :useWrapper="true"
    wrapClassName="DefaultModal" 
    :centered="true"
  >
    <div style="height:700px;overflow:auto">
     <div style="min-width:1300px;height:100%">
        <div style="width:100%;height:40%;display:flex;border-bottom: 1px rgba(0, 185, 241, 1) solid;">
          <div style="width:30%">
              <div style="width:100%;display:flex;margin-top:5%;margin-left:5%">
                <div style="width:20%">实例ID:</div>
                <a-input style="width:50%;height:25px" readonly  v-model:value="InsID"></a-input>
              </div>
              <div style="width:100%;display:flex;margin-top:5%;margin-left:5%">
                <div style="width:20%">实例名称:</div>
                <a-input style="width:50%;height:25px" readonly  v-model:value="InsName"></a-input>
              </div>
              <div style="width:100%;display:flex;margin-top:5%;margin-left:5%">
                <div style="width:20%">测试时间:</div>
                <a-input style="width:50%;height:25px" readonly  v-model:value="InsTime"></a-input>
              </div>
          </div >
           <div style="width:70%" class="DefaultTable">
            <a-table
              :columns="TableColumn"
              :data-source="TableData"
              :scroll="{y:240}"
              :pagination="false"
              size="small"
              bordered
              @resizeColumn="handleResizeColumn"
            >
            </a-table>
          </div>
        </div>
        <div style="width:100%;height:60%;position: absolute">
          <div style="width:100%;height:10%;display:flex;margin-top:1%;margin-left:1.5%">
            <div style="width:5%">诊断结果:</div>
            <div>{{ResultMessage}}</div>
          </div>
          <div style="width:100%;height:40%;display:flex;margin-left:1.5%">
            <div style="width:5%">{{ResultInfosTitle}}:</div>
            <a-textarea   readonly v-model:value="ResultInfos" style="width:90%;font-size:15px;border: 1px solid" :auto-size="{ minRows:5, maxRows:8}"></a-textarea>
          </div>
          <div style="width:100%;height:20%;display:flex;margin-left:1.5%;margin-top:3%">
            <!-- <div style="width:5%" @click="ShowDebugInfos" v-show="ISDebugInfos">{{DebugInfosTitle}}:</div> -->
            <div  style="width:5%;" >{{DebugInfosTitle}}:</div>
            <a-textarea   readonly v-model:value="DebugInfos" style="width:90%;font-size:15px;border: 1px solid" :auto-size="{ minRows:5, maxRows:5}"></a-textarea>
          </div>
        </div>
     </div>
    </div> 
   <template v-slot:footer>
      <a-button type="error" @click="closeModal()">关闭</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
import { defineComponent,ref ,computed,reactive,watch} from 'vue'
import { BasicModal, useModalInner,useModal } from '@/components/Modal';
import { message ,Modal} from 'ant-design-vue';
import { EpolicyStore } from '@/store/modules/EpolicycfgStore'
import {ErrorHandle,DelMilliseconds} from '@/common/common'
import dayjs, { Dayjs } from 'dayjs';

export default defineComponent({
  components: { BasicModal },
  props:['C_insInfo','Record_table','RecordTreeNode'],
  setup(props) {
    const ISDebugInfos = ref(false)
    const epolicyStore  =  EpolicyStore()
    epolicyStore.$onAction(({ name, args }) => {
      if (name == 'SetExecutionResult' && args.length == 1) {
        setTimeout(()=>{
          FillInfo()
        },100)
      }
    });
    const [register, { closeModal }] = useModalInner();

    const InsID = ref('') as any;
    const InsName = ref('') as any;
    const InsTime = ref('') as any;
    const ResultMessage = ref('') as any;
    const ResultInfos = ref('') as any;
    const DebugInfos = ref('') as any;


    //参数Table
    const TableData = ref([]) as any;
    const TableColumn = ref([
      {
        title: '变量名称',
        dataIndex: 'ParamName',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.ParamName.localeCompare(b.ParamName),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      {
        title: '量ID',
        dataIndex: 'QuantityID',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityID.localeCompare(b.QuantityID),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      {
        title: '量名称',
        dataIndex: 'QuantityName',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      {
        title: '量值',
        dataIndex: 'QuantityValue',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityValue.localeCompare(b.QuantityValue),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      {
        title: '量状态',
        dataIndex: 'QuantityValid',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityValid.localeCompare(b.QuantityValid),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      
    ])

    function handleShow(visible){
    }
    //填充数据
    const QValid = {
      true:'有效',
      false:'无效'
    }
    const DebugInfosTitle = ref('调试信息')
    const ResultInfosTitle = ref('结果信息')
    function FillInfo(){//自定义有ResultInfos  计算量有RealDataInfos   都有DebugInfos
      TableData.value = []
      let ExecutionResult = epolicyStore.GetExecutionResult;
      if(ExecutionResult){
        InsID.value = ExecutionResult.InstancesID 
        InsID.value = ExecutionResult.InstancesID
        InsName.value = ExecutionResult.InstancesName
        InsTime.value = DelMilliseconds(ExecutionResult.ResultTime)
        ResultMessage.value = ExecutionResult.ResultMessage
        HandleResultInfos(ExecutionResult)
        let Dbug_Infos = '' as any;
        for(let i=0;i<ExecutionResult.DebugInfos.length;i++){
          Dbug_Infos += ExecutionResult.DebugInfos[i]+ '\n'
        }
        DebugInfos.value = Dbug_Infos
        if(ExecutionResult.InQRealDatas){
          for(let i=0;i<ExecutionResult.InQRealDatas.length;i++){
            const {ParamName,QuantityID,QuantityName,QuantityValid,QuantityValue} = ExecutionResult.InQRealDatas[i]
            if(QuantityID != ''){
              TableData.value.push(
                {
                  ParamName,
                  QuantityID,
                  QuantityName,
                  QuantityValue,
                  QuantityValid:QValid[QuantityValid],
                }
              )
            } 
          }
        }
      }
    }
    function HandleResultInfos(ExecutionResult){
      if(ExecutionResult.InstancesType === "CUSTOM"){//把ResultInfos 填充到结果信息
        let R_Infos = '' as any;
        if(ExecutionResult.ResultInfos){
          for (let key in ExecutionResult.ResultInfos) {
            R_Infos += `${key}: ${ExecutionResult.ResultInfos[key]}`+ '\n'
          }
        }
        ResultInfos.value = R_Infos
      }else if(ExecutionResult.InstancesType === "COMPUTED"){
        ResultInfos.value = JSON.stringify(ExecutionResult.RealDataInfos, null, 2)
      }
      
    }
    function handleResizeColumn(w, col) {
      col.width = w;
    }
    watch(
      ()=>props.Record_table,
      (data)=>{
        FillInfo1()
      },
      {deep:true}
    )
    function  FillInfo1(){//自定义有DebugInfos 计算量没有   ResultInfos两者都有
      TableData.value = []
      let ExecutionResult = props.Record_table.Hinfo;
      if(ExecutionResult){
        InsID.value = ExecutionResult.InstancesID
        InsName.value = ExecutionResult.InstancesName
        InsTime.value = DelMilliseconds(ExecutionResult.ResultTime)
        ResultMessage.value = ExecutionResult.ResultMessage
        let R_Infos = '' as any;
        if(ExecutionResult.ResultInfos){
          for (let key in ExecutionResult.ResultInfos) {
            R_Infos += `${key}: ${ExecutionResult.ResultInfos[key]}`+ '\n'
          }
        }
        ResultInfos.value = R_Infos
        HandleResultInfos(ExecutionResult)
        let Dbug_Infos = '' as any;
        for(let i=0;i<ExecutionResult.DebugInfos.length;i++){
          Dbug_Infos += ExecutionResult.DebugInfos[i]+ '\n'
        }
        DebugInfos.value = Dbug_Infos
        if(ExecutionResult.InQRealDatas){
          for(let i=0;i<ExecutionResult.InQRealDatas.length;i++){
            const {ParamName,QuantityID,QuantityName,QuantityValid,QuantityValue} = ExecutionResult.InQRealDatas[i]
            if(QuantityID != ''){
              TableData.value.push(
                {
                  ParamName,
                  QuantityID,
                  QuantityName,
                  QuantityValue,
                  QuantityValid:QValid[QuantityValid],
                }
              )
            }
            
          }
        }
      }
    }
    function ShowDebugInfos(){
      ISDebugInfos.value = !ISDebugInfos.value
    }
    return{
      register,
      handleShow,
      closeModal,
      InsID,
      InsName,
      InsTime,
      TableData,
      TableColumn,
      ResultMessage,
      ResultInfos,
      DebugInfos,
      handleResizeColumn,
      DebugInfosTitle,
      ResultInfosTitle,
      ISDebugInfos,
      ShowDebugInfos

    }
  },
})
</script>
