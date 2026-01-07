<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="计算量信息"
    @visible-change="handleShow"
    :canFullscreen="false"
    width="80%"
    :minHeight="550"
    maxHeight="660"
    :useWrapper="true"
    wrapClassName="DefaultModal" 
    :centered="true"
    
  >
  <!-- :showCancelBtn="false"
    :showOkBtn="false"-->
  <a-dropdown :trigger="['contextmenu']">
    <div class="DefaultTable">
      <a-table 
        :columns="TableColumn"
        :data-source="TableData"
        :pagination="pagination"
        @change="handleChange"
        size="small"
        bordered
        :scroll="{y:400}"
        :customRow="rightTableClick"
        @resizeColumn="handleResizeColumn"
        :row-selection="rowSelectionTable"
      >
      </a-table>
    </div>
    <template #overlay>
      <a-menu>
        <a-menu-item @click="GetXiangxiData" :disabled="Record_data.length > 1">详细数据</a-menu-item>
        <a-menu-item @click="GetHisData" :disabled="Record_data.length > 1">历史数据</a-menu-item>
        <a-menu-item @click="GetHisAlarm" :disabled="Record_data.length > 1">历史告警</a-menu-item>
        <!-- <a-menu-item @click="AckAlarm" :disabled="ISACKALARM">告警确认</a-menu-item> -->
        <a-menu-item @click="AckAlarm" :disabled="ISACKALARM" v-if="Record_data && Record_data.length == 1">告警确认</a-menu-item>
        <a-menu-item @click="AckAlarm" :disabled="ISACKALARM" v-if="Record_data && Record_data.length > 1">确认所有</a-menu-item>
      </a-menu>
    </template>
  </a-dropdown>
  <template v-slot:footer>
    <!-- <a-button type="primary"   @click="GetXiangxiData">详细数据</a-button>
    <a-button type="primary"   @click="GetHisData">历史数据</a-button>
    <a-button type="primary"   @click="GetHisAlarm">历史告警</a-button> -->
  </template> 
  </BasicModal>
  <BasicModal
    title="详细数据"
    :canFullscreen="false"
    v-model:visible="IshowModal"
    :useWrapper="true"
    :showCancelBtn="false"
    :showOkBtn="false"
    @visible-change="handleShowModal"
    centered
    :minHeight="minHeight"
    maxHeight="600"
    wrapClassName="DefaultModal" 
  >
  <div :style="{width:'100%',height:minHeight+'px',marginTop:'10px'}">
    <!-- 遥测遥调 -->
    <div v-if="Qtype == 'AI' || Qtype == 'AO'">
      <div v-for="(item,i) in YCYTname" :key="i" style="display:flex;width:90%;height:8%;margin-left:10%">
        <div style=" width:32%;font-size:15px;height:20px;margin-top:1%">
          {{YCYTname[i]}}
        </div>
        <a-input v-model:value="CfGdata[i]" style="height:30px;width:50%" v-if="i == 2 || i== 0" disabled></a-input>
        <a-input v-model:value="CfGdata[i]" style="height:30px;width:50%" v-else-if="i == 1"></a-input>
         <a-select
          ref="select"
          v-model:value="CfGdata[i]"
          style="width:50%"
          v-else-if="i == 3"
        >
          <a-select-option value="false">是</a-select-option>
          <a-select-option value="true">否</a-select-option>
        </a-select>
        <a-input v-model:value="CfGdata[i]" style="height:30px;width:50%" v-else-if="i !==7 && i !==10 &&i !==13 && i !==16 "></a-input>
        <a-select
          ref="select"
          v-model:value="CfGdata[i]"
          style="width:50%"
          v-else
        >
          <a-select-option value="CRITICAL">紧急告警</a-select-option>
          <a-select-option value="MAJOR">主要告警</a-select-option>
          <a-select-option value="MINOR">次要告警</a-select-option>
          <a-select-option value="HINT">提示告警</a-select-option>
        </a-select>
      </div>
    </div>

    <!-- 遥信遥控 -->
    <div v-if="Qtype == 'DI' || Qtype == 'DO'">
      <div v-for="(item,i) in YXTKname" :key="i" style="display:flex;width:90%;height:8%;margin-left:10%">
        <div style="width:32%;font-size:15px;height:20px;margin-top:1%">
          {{YXTKname[i]}}
        </div>
        <a-input v-model:value="CfGdata[i]" style="height:30px;width:50%" v-if="i == 2 || i== 0" disabled></a-input>
        <a-input v-model:value="CfGdata[i]" style="height:30px;width:50%" v-else-if="i == 1 || i == 6 || i == 7 || i==8"></a-input>
        <a-select
          ref="select"
          v-model:value="CfGdata[i]"
          style="width:50%"
          v-else-if="i == 3"
        >
          <a-select-option value="false">是</a-select-option>
          <a-select-option value="true">否</a-select-option>
        </a-select>
        <a-select
          ref="select"
          v-model:value="CfGdata[i]"
          style="width:50%"
          v-else-if="i == 5"
        >
            <a-select-option value="0">0</a-select-option>
          <a-select-option value="1">1</a-select-option>
        </a-select>
        <a-select
          ref="select"
          v-model:value="CfGdata[i]"
          style="width:50%"
          v-else
        >
          <a-select-option value="CRITICAL">紧急告警</a-select-option>
          <a-select-option value="MAJOR">主要告警</a-select-option>
          <a-select-option value="MINOR">次要告警</a-select-option>
          <a-select-option value="HINT">提示告警</a-select-option>
        </a-select>
      
      </div>
    </div>
  </div>
 </BasicModal>
 <HisCalculatedamount @register="registerHisCalculatedamount" :Record_data="[Record_data,'']"></HisCalculatedamount>
 <HisCalculatedamountAlarm @register="registerHisCalculatedamountAlarm" :Record_data="[Record_data,'']"></HisCalculatedamountAlarm>
 <AckAlarm @register="registerAckAlarm" :AckInfo="Record_data" @UpdateTable="UpdateTable"/>
</template>
<script lang="ts">
import { defineComponent,ref,computed,watch,reactive } from 'vue'
import { BasicModal, useModalInner,useModal } from '@/components/Modal';
import { message ,Modal, Table} from 'ant-design-vue';
import { EpolicyStore } from '@/store/modules/EpolicycfgStore';
import {ErrorHandle,DelMilliseconds,AlarmColorMap,Fillcolor} from '@/common/common';
import HisCalculatedamount from './HisCalculatedamount.vue'
import HisCalculatedamountAlarm from './HisCalculatedamountAlarm.vue'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg';
import AckAlarm from './AckAlarm.vue'
export default defineComponent({
  components:{BasicModal,HisCalculatedamount,HisCalculatedamountAlarm,AckAlarm},
  props:['RecordTreeNode'],
  setup(props) {
    const pagination = ref({
      current: 1,
      pageSize: 20,
      defaultPageSize: 20,
      pageSizeOptions: ['20', '50', '75', '100'],
      showSizeChanger:true,
    })
    function handleChange(p, filters, sorter) {//未确认量告警分页
      //pagination.value.current = p.current;//当前也页码
      //pagination.value.pageSize = p.pageSize;//当前一页显示的数量
      if(p.pageSize !== pagination.value.pageSize){
        pagination.value.current = 1;
      }else{
        pagination.value.current = p.current;
      }
      pagination.value.pageSize = p.pageSize
    }
    const epolicyStore = EpolicyStore();
    //对话框注册
    const minHeight = ref(480);
    const IshowModal = ref(false)
    const [register, { closeModal }] = useModalInner();
    const [registerHisCalculatedamount,{openModal:openHisCalculatedamount}] = useModal();
    const [registerHisCalculatedamountAlarm,{openModal:openHisCalculatedamountAlarm}] = useModal();
    const [registerAckAlarm,{openModal:openAckAlarm}] = useModal();
    //颜色获取
      const QuantityAlarmEnableMap = {
        true: '否',
        false: '是',
      };
      //table数据定义
      const ISACKALARM = ref(false)
      const TableData = ref([]) as any;
      const TableColumn = ref([
        {
          title: '采集单元ID',
          dataIndex: 'CUID',
          ellipsis: true,
          align: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.CUID.localeCompare(b.CUID),
          },
          sortDirections: ["descend", "ascend","descend"],
          width:0.1,
        },
        {
          title: '设备ID',
          dataIndex: 'DeviceID',
          ellipsis: true,
          align: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.DeviceID.localeCompare(b.DeviceID),
          },
          sortDirections: ["descend", "ascend","descend"],
          width:0.1,
        },
        {
          title: '实例名称',
          dataIndex: 'InsName',
          ellipsis: true,
          align: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.InsName.localeCompare(b.InsName),
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '量ID',
          dataIndex: 'QuantityID',
          ellipsis: true,
          align: 'left',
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
          align: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '量类型',
          dataIndex: 'QuantityTypeString',
          ellipsis: true,
          align: 'left',
          resizable: true,
          width:80,
          sorter: {
            compare: (a, b) => a.QuantityTypeString.localeCompare(b.QuantityTypeString),
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '量状态',
          dataIndex: 'QuantityStateString',
          width: 100,
          ellipsis: true,
          align: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityType.localeCompare(b.QuantityType),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '量值',
          dataIndex: 'QuantityValue',
          ellipsis: true,
          align: 'left',
          resizable: true,
          width:120,
        },
        {
          title: '是否屏蔽',
          dataIndex: 'QuantityAlarmEnable',
          ellipsis: true,
          align: 'left',
          resizable: true,
          width:100,
          sorter: {
            compare: (a, b) => a.QuantityAlarmEnable.localeCompare(b.QuantityAlarmEnable),
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '获取时间',
          dataIndex: 'QuantityValueTime',
          width: 160,
          ellipsis: true,
          align: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityValueTime.localeCompare(b.QuantityValueTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '告警时间',
          dataIndex: 'QuantityAlarmTime',
          width: 160,
          ellipsis: true,
          align: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityAlarmTime.localeCompare(b.QuantityAlarmTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '清除时间',
          dataIndex: 'QuantityAlarmClearTime',
          width: 160,
          ellipsis: true,
          align: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityAlarmClearTime.localeCompare(b.QuantityAlarmClearTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '确认时间',
          dataIndex: 'QuantityAlarmAckTime',
          width: 160,
          ellipsis: true,
          align: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityAlarmAckTime.localeCompare(b.QuantityAlarmAckTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '确认信息',
          dataIndex: 'QuantityAlarmAckInfo',
          width: 120,
          ellipsis: true,
          align: 'left',
          resizable: true,
        },
        {
          title: '描述',
          dataIndex: 'QuantityLocationDescription',
          ellipsis: true,
          align: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityLocationDescription.localeCompare(b.QuantityLocationDescription),
          },
          sortDirections: ["descend", "ascend","descend"],
          width:0.1,
        },
      ]) as any;
      const stateTable = reactive<{
        selectedRowKeys:[];
      }>({
        selectedRowKeys: [],
      }) as any;
      const Record_data = ref([]) as any;
      const rowSelectionTable = computed(() => {
        return {
          // getCheckboxProps: () => ({
          //   style: { display: 'none' },
          // }),
          //hideSelectAll: true,
          columnWidth:40,
          selectedRowKeys: stateTable.selectedRowKeys,
          onChange: (selectedRowKeys,record) => {
            stateTable.selectedRowKeys = selectedRowKeys
            Record_data.value = record
            // if(selectedRowKeys.length > 0){
            //   stateTable.selectedRowKeys = [selectedRowKeys[selectedRowKeys.length - 1]];
            // }else{
            //   stateTable.selectedRowKeys = []
            // }
          },
        };
      });
      const rightTableClick = computed(() => (record) => {
       return {
          style: {
            color: record.FontColor,
          },
          onContextmenu: (event) => {
            event.preventDefault();
            selectRowTable(record,2);
            PDGJQR()
          },
          onClick: () => {
            Record_data.value = [record]
            selectRowTable(record,1);
          },
        };
      });
      function PDGJQR(){
        if(Record_data.value.length == 1){
          let record = Record_data.value[0]
          if(record.QuantityAlarmAckFlag == false && record.QuantityAlarmUUID == ""){
            ISACKALARM.value = true;
          }else if(record.QuantityAlarmAckFlag == false && record.QuantityAlarmUUID != "" && record.QuantityValid && record.QuantityStateString.indexOf('正常') == -1){
            ISACKALARM.value = false;
          }else{
            ISACKALARM.value = true;
          }
        }else{
          ISACKALARM.value = false;
          for(let i=0;i<Record_data.value.length;i++){
            if(Record_data.value[i].QuantityAlarmAckFlag == true || Record_data.value[i].QuantityAlarmUUID == "" || !Record_data.value[i].QuantityValid ||
             Record_data.value[i].QuantityStateString.indexOf('正常') != -1){
              ISACKALARM.value = true;
              return;
            }
          }
        }
      }
      function selectRowTable(record,e){
        if(e==1){
          if(stateTable.selectedRowKeys[0] == record.key){
            Record_data.value = []
            stateTable.selectedRowKeys = [];
          }else{
            stateTable.selectedRowKeys = [record.key];
          }
        }else{
          if(Record_data.value.length <= 1){
            if(stateTable.selectedRowKeys[0] != record.key){
              stateTable.selectedRowKeys = [record.key];
              Record_data.value = [record]
            }
          }
        }
      }
      function handleResizeColumn(w, col) {
        col.width = w;
      }
      //详细数据定义
      const Qtype = ref('') as any;
      const YCYTname = ref([
        'ID','名称','类型','是否屏蔽',
        '单位',
        '上上限阈值','上上限恢复值','越上上限告警等级',
        '上限阈值','上限恢复值','越上限告警等级',
        '下限恢复值','下限阈值','越下限告警等级',
        '下下限恢复值','下下限阈值','越下下限告警等级',
        '描述',
      ])
      //遥信 遥控
      const YXTKname = ref([
        'ID','名称','类型','是否屏蔽',
        '告警级别',
        '告警触发','告警显示0','告警显示1',
        '描述'
      ])
      const CfGdata = ref([]) as any;

      function handleShow(visible){
        IshowModal.value = false;
        CfGdata.vlaue = [];
        if(visible){
          pagination.value.current = 1
          pagination.value.pageSize = 20
          //请求接口
          stateTable.selectedRowKeys = []
          Record_data.value = []
          TableData.value = [] 
          let InsID = ''
          if(props.RecordTreeNode.type =="Ins"){
            InsID = props.RecordTreeNode.ID
          }
          let QIDS = []
          epolicyStore.GetQuantityInfosByInsID(InsID).then((res)=>{//获取量详细信息
            FillTableData(res.result)
          }).catch((err)=>{
            ErrorHandle(err,'/epolicy/getQuantityInfos?InstancesID=')
          })
        }
      }
  
      //获取量实时数据
      const QuantityStateMap = {
        CRITICAL: '紧急告警',
        MAJOR: '主要告警',
        MINOR: '次要告警',
        HINT: '提示告警',
        CLEAR: '正常',
      };
       //填充表格
      function FillTableData(data){
        for(let i=0;i<data.length;i++){
          data[i].InsName = props.RecordTreeNode.title
          data[i].QuantityAlarmEnable = QuantityAlarmEnableMap[data[i].QuantityAlarmEnable]
          data[i].QuantityAlarmTime = DelMilliseconds(data[i].QuantityAlarmTime) 
          data[i].QuantityAlarmClearTime = DelMilliseconds(data[i].QuantityAlarmClearTime)
          data[i].key=i+1;
          if(i==data.length-1){//获取量实时数据
            let QIDS = data.map((item)=>item.QuantityID)
            GetQinfoRealDataInfosByID({QuantityIDs:QIDS},data)
          }
        }
      }
      function GetQinfoRealDataInfosByID(QIDS,Qinfo){
        epolicyStore.GetQRealDataInfos(QIDS).then(async (res)=>{
          let data = res.result//实时
          for(let i=0;i<Qinfo.length;i++){
            for(let j=0;j<data.length;j++){
              if(Qinfo[i].QuantityID == data[j].QuantityID){
                let FontColor = 'white';
                Qinfo[i].QuantityStateString = (data[j].QuantityAlarmAckFlag == true)?data[j].QuantityStateString + '/已确认':QuantityStateMap[data[j].QuantityState]; //QuantityStateMap[data[j].QuantityState];
                Qinfo[i].QuantityValue = (data[j].QuantityValid == true)?data[j].QuantityValue+Qinfo[i].QuantityUnit:'无效';
                Qinfo[i].QuantityValueTime = DelMilliseconds(data[j].QuantityValueTime) 
                Qinfo[i].QuantityAlarmAckTime = DelMilliseconds(data[j].QuantityAlarmAckTime)
                Qinfo[i].QuantityAlarmAckInfo = data[j].QuantityAlarmAckInfo
                Qinfo[i].QuantityValid = data[j].QuantityValid
                Qinfo[i].FontColor = FontColor
                Qinfo[i].QuantityAlarmAckFlag = data[j].QuantityAlarmAckFlag
                if(data[j].QuantityValid){
                  if (Qinfo[i].QuantityAlarmEnable == '否') {
                    FontColor = await Fillcolor('有效', Qinfo[i].QuantityStateString)
                  } else { // 屏蔽
                    FontColor = await Fillcolor('屏蔽', '')
                  }
                } else {
                  FontColor = await  Fillcolor('未知/无效', '')
                }
                Qinfo[i].FontColor = FontColor
                TableData.value.push(
                  Qinfo[i]
                )
              }
            }
          }
        }).catch((err)=>{
          ErrorHandle(err,'/epolicy/getQuantityRealDataInfos')
        })
      }
     
      function GetXiangxiData(){
        if(Record_data.value.length > 0){
          CfGdata.value = []
          if(Record_data.value[0].QuantityType == 'AI' || Record_data.value[0].QuantityType == 'AO'){// 遥测遥调
          const {
            QuantityID,
            QuantityName,
            QuantityTypeString,
            QuantityAlarmEnable,
            QuantityUnit,
            Up2Value,Up2ReconverValue,Up2AlarmLevel,
            UpValue,UpReconverValue,UpAlarmLevel,
            LowReconverValue,LowValue,LowAlarmLevel,
            Low2ReconverValue,Low2Value,Low2AlarmLevel,
            QuantityDescription,
          } = Record_data.value[0]
          CfGdata.value.push(
            QuantityID,
            QuantityName,
            QuantityTypeString,
            (QuantityAlarmEnable == '是')?'false':'true',
            QuantityUnit,
            Up2Value,Up2ReconverValue,Up2AlarmLevel,
            UpValue,UpReconverValue,UpAlarmLevel,
            LowReconverValue,LowValue,LowAlarmLevel,
            Low2ReconverValue,Low2Value,Low2AlarmLevel,
            QuantityDescription,
          )
          minHeight.value = 550
          Qtype.value = Record_data.value[0].QuantityType
          }else{
            const {
              QuantityID,
              QuantityName,
              QuantityTypeString,
              QuantityAlarmEnable,
              AlertLevel,
              AlertTrigge,Alert0Show,Alert1Show,
              QuantityDescription,
            } = Record_data.value[0]
            CfGdata.value.push(
              QuantityID,
              QuantityName,
              QuantityTypeString,
              (QuantityAlarmEnable == '是')?'true':'false',
              AlertLevel,
              AlertTrigge,Alert0Show,Alert1Show,
              QuantityDescription,
            )
            minHeight.value = 330
            Qtype.value = Record_data.value[0].QuantityType
          }
          IshowModal.value = true
        }else{
          message.error('请先选中一行！！！')
        }
      }
      function handleShowModal(visible){
        if(!visible){
          IshowModal.value = false
        }
      }
      function GetHisData(){
        if(Record_data.value.length > 0){
          openHisCalculatedamount(true)
        }else{
          message.error('请先选中一行！！！')
        }
      }
      function GetHisAlarm(){
       if(Record_data.value.length > 0){
        openHisCalculatedamountAlarm(true)
       }else{
        message.error('请先选中一行！！！')
       }
      }
      //告警确认
      function AckAlarm(){
        setTimeout(()=>{
          openAckAlarm(true)
        },200)
      }
      async function UpdateTable(data){
        for(let i=0;i<TableData.value.length;i++){
          for(let j=0;j<Record_data.value.length;j++){
            if(TableData.value[i].QuantityID == Record_data.value[j].QuantityID){
              TableData.value[i].QuantityAlarmAckTime = data[0]
              TableData.value[i].QuantityAlarmAckInfo = data[1]
              TableData.value[i].QuantityAlarmAckFlag = true
              TableData.value[i].QuantityStateString = TableData.value[i].QuantityStateString + '/已确认'
              let FontColor = 'white';
              if (TableData.value[i].QuantityValid) {
                if (TableData.value[i].QuantityAlarmEnable == '否') {
                  FontColor = await Fillcolor('有效',TableData.value[i].QuantityStateString)
                } else { // 屏蔽
                  FontColor = await Fillcolor('屏蔽', '')
                }
              } else {
                FontColor = await  Fillcolor('未知/无效', '')
              }
              TableData.value[i].FontColor = FontColor
              break
            }
          }
          
        }
      }
      return{
        register,
        handleShow,
        closeModal,
        TableData,
        TableColumn,
        GetXiangxiData,
        GetHisData,
        GetHisAlarm,
        rowSelectionTable,
        rightTableClick,
        Record_data,
        handleResizeColumn,
        IshowModal,
        handleShowModal,
        YCYTname,
        YXTKname,
        CfGdata,
        Qtype,
        minHeight,
        registerHisCalculatedamount,
        registerHisCalculatedamountAlarm,
        AckAlarm,
        ISACKALARM,
        registerAckAlarm,
        UpdateTable,
        pagination,
        handleChange,
      }


   
  },
})
</script>
