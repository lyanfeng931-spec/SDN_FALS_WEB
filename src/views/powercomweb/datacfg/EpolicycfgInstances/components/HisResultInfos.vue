<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="历史诊断结果"
    @visible-change="handleShow"
    :canFullscreen="false"
    width="60%"
    :minHeight="520"
    :useWrapper="true"
    wrapClassName="DefaultModal" 
    :centered="true"
  >
   <div style="width:100%;height:520px" class="HisResultInfos">
      <div style="width:100%;height:10%;display:flex;border-bottom:1px solid white;align-items: center;">
        <div style="width:19%;display:flex;margin-left:1%">
          <div>实例ID:</div>
          <a-input style="width:50%;height:25px;margin-left:2%" v-model:value="InsID" readonly></a-input>
        </div>
        <div style="width:80%">
         <DateChangeCompoent :IShowCX="IShowCX" style="width:100%;height:100%;" @GetHisdate="GetHisdate" @GetHisdateSerch="GetHisdateSerch" :key="DateKey"></DateChangeCompoent>
        </div>
      </div>
      <div style="width:100%;height:90%" class="DefaultTable">
        <a-dropdown :trigger="['contextmenu']">
          <div>
            <a-table
              :columns="TableColumn"
              :data-source="TableData"
              :pagination="pagination"
              @change="handleChange"
              :scroll="{ y: 380}"
              size="small"
              bordered
              :customRow="rightTableClick"
              :row-selection="rowSelectionTable"
            >
            </a-table>
           </div>
           <template #overlay>
          <a-menu v-if="TableData.length > 0">
            <a-menu-item  @click="AllInfo" >详细信息</a-menu-item>
          </a-menu>
        </template>
        </a-dropdown>
      </div>
   </div>
    <template v-slot:footer>
      <a-button type="error" @click="closeModal">关闭</a-button>
    </template>
  </BasicModal>
  <ExecutionResult  @register="registerExecutionResult" :Record_table="Record_table"></ExecutionResult >
</template>
<script lang="ts">
import { defineComponent,ref,onMounted,watch,computed ,reactive } from 'vue'
import { BasicModal, useModalInner,useModal } from '@/components/Modal';
import { EpolicyStore } from '@/store/modules/EpolicycfgStore'
import {ErrorHandle,DelMilliseconds,dayjsfun} from '@/common/common'
import ExecutionResult from './ExecutionResult.vue'
import { message } from 'ant-design-vue';
import DateChangeCompoent from '@/components/CustomCompoent/DateChangeCompoent.vue'
export default defineComponent({
  props:['HisInsID'],
  components:{BasicModal,ExecutionResult,DateChangeCompoent},
  setup(props) {
    const DateKey =  ref(0);
    const epolicyStore  =  EpolicyStore();
    epolicyStore.$onAction(({ name, args }) => {
      if(name == 'SetHisRInfos'){
        setTimeout(() => {
          FillTable()
        }, 200);
      }
    });
    const pagination = ref({
      current: 1,
      pageSize: 20,
      defaultPageSize: 20,
      pageSizeOptions: ['20', '50', '75', '100'],
      showSizeChanger:true,
    })
    function handleChange(p, filters, sorter){//总量告警table分页
      //pagination.value.current = p.current;//当前也页码
      //pagination.value.pageSize = p.pageSize;//当前一页显示的数量
      if(p.pageSize !== pagination.value.pageSize){
        pagination.value.current = 1;
      }else{
        pagination.value.current = p.current;
      }
      pagination.value.pageSize = p.pageSize
    }
    const [register, { closeModal }] = useModalInner();
    const [registerExecutionResult, { openModal: openModalExecutionResult }] = useModal();
    const InsID = ref('') as any;
    const timeValue = ref() as any;
    //表格数据定义
    const TableData = ref([]) as any;
    const TableColumn = ref([
      {
        title: '实例ID',
        dataIndex: 'InstancesID',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.InstancesID.localeCompare(b.InstancesID),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      {
        title: '实例名称',
        dataIndex: 'InstancesName',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.InstancesName.localeCompare(b.InstancesName),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      {
        title: '实例类型',
        dataIndex: 'InstancesType',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.InstancesType.localeCompare(b.InstancesType),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      {
        title: '测试时间',
        dataIndex: 'ResultTime',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.ResultTime.localeCompare(b.ResultTime),
        },
        sortDirections: ["descend", "ascend","descend"],
        defaultSortOrder: 'descend',
      },
     
    ])
    const Record_table = ref() as any;
    const rightTableClick = computed(() => (record) => {
        return {
          style:{
            color:'white',
          },
          onContextmenu: (event) => {
            event.preventDefault();
            Record_table.value = record
            selectRow(record,2)
          },
          onClick: () => {
            Record_table.value = record
            selectRow(record,1)
            console.log(Record_table.value)
          },
        };
    });
    const stateTable = reactive<{
      selectedRowKeys: [];
    }>({
      selectedRowKeys: [],
    }) as any;
    const rowSelectionTable = computed(() => {
      return {
        getCheckboxProps: () => ({
          style: { display: 'none' },
        }),
        hideSelectAll: true,
        columnWidth: 0,
        selectedRowKeys: stateTable.selectedRowKeys,
        onChange: (selectedRowKeys) => {
          stateTable.selectedRowKeys = selectedRowKeys;
        },
      };
    });
    function selectRow(record,e){
      if(e == 1){
        if(stateTable.selectedRowKeys[0] == record.key){
          stateTable.selectedRowKeys = [];
        }else{
          stateTable.selectedRowKeys = [record.key];
        }
      }else{
        if(stateTable.selectedRowKeys[0] != record.key){
          stateTable.selectedRowKeys = [record.key];
        }
      }
    }
    const IShowCX = ref(false)
   function handleShow(visible){
      if(visible){
        IShowCX.value = false
        TableData.value = []
        stateTable.selectedRowKeys = [];
        InsID.value = props.HisInsID
        pagination.value.current = 1;
        pagination.value.pageSize = 20;
        DateKey.value = DateKey.value + 1
        setTimeout(()=>{
          GetHisdateSerch()//打开之后默认查询一次
        },500)
      }
    }
    function GetHisdate(data){
      timeValue.value = data
    }
    let Apitimer = null as any;
    function GetHisdateSerch(){
      message.loading({content:'数据查询中。。。。。。',key:'1',duration:15})
      if (Apitimer) clearTimeout(Apitimer)
      Apitimer = setTimeout(()=>{
        SerchResult()
      },1000)
    }
    watch(
      ()=>props.HisInsID,
      (data)=>{
        TableData.value = []
        stateTable.selectedRowKeys = [];
        pagination.value.current = 1;
        pagination.value.pageSize = 20;
      },
      {deep:true}
    )
    function DateChange(e){
      if(e.length > 1){
        timeValue.value = e
      }
    }
    function SerchResult(){
      pagination.value.current = 1;
      pagination.value.pageSize = 20;
      if(timeValue.value){
        let parm = {
          InstancesID: InsID.value,
          StartTime:timeValue.value[0].format('YYYY-MM-DD HH:mm:ss') + '.000000',
          EndTime: timeValue.value[1].format('YYYY-MM-DD HH:mm:ss')+ '.000000',
        }
        epolicyStore.GetHisResultInfos(parm)
      }else{
        message.error('请选择正确的时间范围！！！')
      }
      IShowCX.value = true
    }
    //填充表格
    function FillTable(){
      TableData.value = []
      let HisRInfos = epolicyStore.GetHisRInfos
      for(let i=0;i<HisRInfos.length;i++){
        TableData.value.push(
          {
            InstancesID:HisRInfos[i].InstancesID,
            InstancesName:HisRInfos[i].InstancesName,
            InstancesType:HisRInfos[i].InstancesType == "CUSTOM"?"自定义":"计算量",
            ResultTime:DelMilliseconds(HisRInfos[i].ResultTime),
            key:i+1,
            Hinfo:HisRInfos[i]
          }
        )
      }
      
      
    }
    function AllInfo(){
      openModalExecutionResult(true)
    }


    return{
      registerExecutionResult,
      timeValue,
      InsID,
      register,
      closeModal,
      handleShow,
      DateChange,
      TableData,
      TableColumn,
      AllInfo,
      rightTableClick,
      rowSelectionTable,
      Record_table,
      dayjsfun,
      pagination,
      handleChange,
      DateKey,
      GetHisdate,
      GetHisdateSerch,
      IShowCX,
    }
  },
})
</script>



