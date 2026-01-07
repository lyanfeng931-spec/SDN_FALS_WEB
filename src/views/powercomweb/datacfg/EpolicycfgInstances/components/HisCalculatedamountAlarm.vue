<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="计算量历史告警查询"
    @visible-change="handleShow"
    :canFullscreen="false"
    width="83%"
    :minHeight="630"
    :useWrapper="true"
    :showCancelBtn="false"
    :showOkBtn="false"
    wrapClassName="DefaultModal" 
    :centered="true"
  >
  <div class="lhx_HistoryModal" style="padding: 16px">
    <div style="width: 100%; min-width: 680px; height: 100px">
        <div style="display:flex;width:100%;height:40%;align-items: center">
          <DateChangeCompoent :IShowCX="IShowCX" style="width:60%;height:100%;" @GetHisdate="GetHisdate" :key="DateKey" @GetHisdateSerch="GetHisdateSerch"></DateChangeCompoent>
        <a-checkbox v-model:checked="checkedEndTime">是否使用结束时间</a-checkbox>
        </div>
        <div style="width:100%;height:40%;display:flex;align-items: center;">
          <div>对象：</div>
          <a-select
            v-model:value="valueobject"
            :options="options"
            show-search
            style="min-width: 400px;"
          >
          </a-select>
        </div>
        <!-- <a-input class="lhx_HistoryModalcard1"
          :bordered="false"
          class="lhx_HistoryModalobject3"
          value="超时时间："
          onfocus="this.blur()"
          style="display: none"
        />
        <a-input
          class="lhx_HistoryModalselect3"
          v-model:value="timeoutnum"
          style="display: none"
        /> -->
        <!-- <a-button class="lhx_HistoryModalcxbtn rangeButtonSelect" @click="CXclick()">查询</a-button> -->
      </div> 
    <div style="width:100%;height:83%;" class="DefaultTable">
      <a-dropdown :trigger="['contextmenu']">
        <div>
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
            <a-menu-item @click="GetXiangxiData" v-if="Record_data && Record_data.length > 0">详细数据</a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </div>

  </div>
  </BasicModal>
  <HisAlarmInfo @register="registerHisAlarmInfo" :Record_data="Record_data[0]"></HisAlarmInfo>
</template>
<script lang="ts">
import { defineComponent,ref,computed,watch,reactive } from 'vue'
import { BasicModal, useModalInner,useModal } from '@/components/Modal';
import { message ,Modal, Table} from 'ant-design-vue';
import { EpolicyStore } from '@/store/modules/EpolicycfgStore';
import {ErrorHandle,DelMilliseconds} from '@/common/common';
import DateChangeCompoent from '@/components/CustomCompoent/DateChangeCompoent.vue'
import HisAlarmInfo from './HisAlarmInfo.vue'
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration'
dayjs.extend(duration) // 注册 duration 插件

export default defineComponent({
  components:{HisAlarmInfo,BasicModal,DateChangeCompoent},
  props:['Record_data','RecordTreeNode','CalculateInfo'],
  setup(props) {
    const valueobject = ref<string>('');
    let options = ref([]) as any;
    const checkedEndTime = ref(true)
    const DateKey =  ref(0);
    const epolicyStore = EpolicyStore();
    //对话框注册
    const minHeight = ref(480);
    const [registerHisAlarmInfo, { openModal: openHisAlarmInfo}] = useModal();
    const [register, { closeModal }] = useModalInner();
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
      //table数据定义
      const TableData = ref<any>([])
      const TableColumn = ref([
        {
          title: '序号',
          dataIndex: 'ordinal',
          align: 'left',
          width: 60,
          customRender: (record) => {
            if(pagination.value.current > 1){
              return record.index + 1 +(pagination.value.current -1) * (pagination.value.pageSize)
            }else{
              return record.index + 1
            }
          },
          resizable: true,
        },
         {
          title: '实例名称',
          dataIndex: 'InsName',
          ellipsis: true,
          align: 'left',
          resizable: true,
          width:150,
          minWidth: 100,
          maxWidth: 300,
        },
        
        {
          title: '量名称',
          dataIndex: 'QuantityName',
          ellipsis: true,
          align: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
            multiple:5,
          },
          sortDirections: ["descend", "ascend","descend"],
          minWidth: 100,
          maxWidth: 300,
          width: 150,
        },
        {
          title: '量类型',
          dataIndex: 'QuantityTypeString',
          ellipsis: true,
          align: 'left',
          resizable: true,
          width: 80,
          sorter: {
            compare: (a, b) => a.QuantityTypeString.localeCompare(b.QuantityTypeString),
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '量状态(前状态)',
          dataIndex: 'QuantityStateString',
          customRender({ record }) {
            return `${record.QuantityStateString}(←${record.QuantityOldStateString})`
          },
          width: 200,
          align: 'center',
          ellipsis: true,
          resizable: true,
          minWidth: 100,
          maxWidth: 300,
        },
        {
          title: '量值(前值)',
          dataIndex: 'QuantityValueString',
          customRender({ record }) {
            return `${record.QuantityValueString}(←${record.QuantityOldValueString})`
          },
          align: 'center',
          ellipsis: true,
          resizable: true,
          width: 200,
                    minWidth: 100,
          maxWidth: 300,
        },
        {
          title: '时间(前时间)(差值)',
          dataIndex: 'QuantityAlarmTime',
          customRender({ record }) {
            return `${record.QuantityAlarmTime}(←${record.QuantityOldAlarmTime})(${record.QuantityDuration})`
          },
          width: 400,
          align: 'center',
          ellipsis: true,
          resizable: true,
          minWidth: 100,
          maxWidth: 400,
          sorter: {
            compare: (a, b) => new Date(a.QuantityAlarmTime).getTime() - new Date(b.QuantityAlarmTime).getTime(),
          },
          defaultSortOrder: 'descend',
          sortDirections: ['descend', 'ascend'],
        },
        {
          title: '告警原因',
          dataIndex: 'QuantityAlarmReason',
          ellipsis: true,
          align: 'left',
          resizable: true,
          width: 100,
                  minWidth: 100,
        maxWidth: 300,
        },
        {
          title: '是否确认',
          dataIndex: 'QuantityAlarmAckFlag',
          ellipsis: true,
          align: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityAlarmAckFlag.localeCompare(b.QuantityAlarmAckFlag),
          },
          sortDirections: ["descend", "ascend","descend"],
          minWidth: 100,
          maxWidth: 300,
          width: 100,
        },
        {
          title: '确认时间',
          dataIndex: 'QuantityAlarmAckTime',
          ellipsis: true,
          align: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityAlarmAckTime.localeCompare(b.QuantityAlarmAckTime ),
            multiple:3,
          },
          sortDirections: ["descend", "ascend","descend"],
                  minWidth: 100,
        maxWidth: 300,
        width: 150,
        },
        {
          title: '确认信息',
          dataIndex: 'QuantityAlarmAckInfo',
          ellipsis: true,
          align: 'left',
          resizable: true,
           sorter: {
            compare: (a, b) => a.QuantityAlarmAckInfo.localeCompare(b.QuantityAlarmAckInfo),
            multiple:6,
          },
          sortDirections: ["descend", "ascend","descend"],
                  minWidth: 100,
        maxWidth: 300,
        width: 100,
        },

        {
          title: '量ID',
          dataIndex: 'QuantityID',
          ellipsis: true,
          align: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityID.localeCompare(b.QuantityID),
            multiple:4,
          },
          sortDirections: ["descend", "ascend","descend"],
          width: 150,
          minWidth: 100,
          maxWidth: 300,
        },
      ]) as any;
      const stateTable = reactive({selectedRowKeys: [],}) as any;
      const Record_data = ref([]) as any;
      const rowSelectionTable = computed(() => {
        return {
          getCheckboxProps: () => ({
            style: { display: 'none' },
          }),
          hideSelectAll: true,
          columnWidth:0,
          selectedRowKeys: stateTable.selectedRowKeys,
          onChange: (selectedRowKeys) => {
            if(selectedRowKeys.length > 0){
              stateTable.selectedRowKeys = [selectedRowKeys[selectedRowKeys.length - 1]];
            }else{
              stateTable.selectedRowKeys = []
            }
          },
        };
      });
      const rightTableClick = computed(() => (record) => {
       return {
          onContextmenu: (event) => {
            event.preventDefault();
            selectRowTable(record,2);
            Record_data.value = [record]
          },
          onClick: () => {
            Record_data.value = [record]
            selectRowTable(record,1);
          },
        };
      });
      function selectRowTable(record,e){
        if(e==1){
          if(stateTable.selectedRowKeys[0] == record.key){
            Record_data.value = []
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
      function handleResizeColumn(w, col) {
        col.width = w;
      }
      //遥信 遥控
      //查询参数定义
      const timeValue = ref() as any;
      function DateChange(e){
        if(e.length > 1){
          timeValue.value = e
        }
      }
      const IShowCX = ref(false)
      function handleShow(visible){
        if(visible){
          IShowCX.value = false
          checkedEndTime.value = true
          pagination.value.current = 1
          pagination.value.pageSize = 20
          DateKey.value = DateKey.value + 1
          TableData.value = []
          options.value = [];
          if(props.Record_data[1] == "device"){
            valueobject.value = '全部';
            options.value.push({
              value: '全部',
              label:'全部',
            })
            let RecordCalculateInfo = props.CalculateInfo || []
            if(RecordCalculateInfo.length > 0){
              RecordCalculateInfo.forEach((item)=>{
                options.value.push({
                  value: item.QuantityID,
                  label: item.QuantityID + '[' + item.QuantityName + ']',
                })
              })
            }
          }else{
            valueobject.value = props.Record_data[0][0].QuantityID;
            options.value.push({
              value: props.Record_data[0][0].QuantityID,
              label: props.Record_data[0][0].QuantityID + '[' + props.Record_data[0][0].QuantityName + ']',
            })
          }
          setTimeout(()=>{
            GetHisdateSerch()//打开之后默认查询一次
          },500)
        }
      }
      //统计 每一个实例的 计算量
      function GetHisdate(data){
        timeValue.value = data
      }
      let Apitimer = null as any;
      function GetHisdateSerch(){
        message.loading({content:'数据查询中。。。。。。',key:'1',duration:15})
        if (Apitimer) clearTimeout(Apitimer)
        Apitimer = setTimeout(()=>{
          GetHisdata(props.Record_data[1])
        },1000)
      }
      function GetHisdata(type){
        pagination.value.current = 1
        pagination.value.pageSize = 20
        TableData.value = []
        stateTable.selectedRowKeys = []
        if(timeValue.value){
          let parm = null as any;
          if(type == "device"){
            if(valueobject.value == '全部'){
              parm = {
                "DeviceID":props.RecordTreeNode.ID,
                "QuantityID": "",
                "StartTime": timeValue.value[0].format('YYYY-MM-DD HH:mm:ss'),
                "EndTime": timeValue.value[1].format('YYYY-MM-DD HH:mm:ss'),
                UseEndTime: checkedEndTime.value
              }
            }else{
              parm = {
                "DeviceID":props.RecordTreeNode.ID,
                "QuantityID":valueobject.value,
                "StartTime": timeValue.value[0].format('YYYY-MM-DD HH:mm:ss'),
                "EndTime": timeValue.value[1].format('YYYY-MM-DD HH:mm:ss'),
                UseEndTime: checkedEndTime.value
              }
            }
          }else{
            parm = {
              "DeviceID":props.Record_data[0][0].DeviceID,
              "QuantityID":props.Record_data[0][0].QuantityID,
              "StartTime": timeValue.value[0].format('YYYY-MM-DD HH:mm:ss'),
              "EndTime": timeValue.value[1].format('YYYY-MM-DD HH:mm:ss'),
              UseEndTime: checkedEndTime.value
            }
          }
          if(parm != null){
            epolicyStore.GetHisAlarmInfos(parm).then((res)=>{
              if(res.result.length > 0){
                message.success({content:'查询成功',key:'1'})
                FillTableData(res.result)
              }else{
                message.success({content:'查询结果为空，当前时间段内无历史告警',key:'1'})
              }
            }).catch((err)=>{
              ErrorHandle(err,'/epolicy/getHisDataInfos')
            })
          }
        }else{
          message.error('请选择正确的时间范围！！！')
        }
        IShowCX.value = true
        
      }



      function formatDurationComprehensive(startDate, endDate) {
  // 计算总毫秒差值
        const diffInMilliseconds = endDate.diff(startDate)

        if (diffInMilliseconds <= 0) {
          return '0秒'
        }

        const durationObject = dayjs.duration(diffInMilliseconds)

        const totalDays = Math.floor(durationObject.asDays())
        const hours = durationObject.hours()
        const minutes = durationObject.minutes()
        const seconds = durationObject.seconds()

        let parts: string[] = []

        if (totalDays > 0) {
          parts.push(`${totalDays}天`)
        }
        if (hours > 0) {
          parts.push(`${hours}时`)
        }
        if (minutes > 0) {
          parts.push(`${minutes}分`)
        }
        if (seconds > 0 || parts.length === 0) {
          parts.push(`${seconds}秒`)
        }

        return parts.join('')
      }

      //填充表格
      function FillTableData(data){
        // TableData.value = data
        TableData.value = []
        //data 历史数据
        epolicyStore.GetQuantityInfosByInsID(props.RecordTreeNode.ID).then((res)=>{//获取量详细信息
          
          let Qinfo = res.result
          for(let i=0;i<Qinfo.length;i++){
            for(let j=0;j<data.length;j++){
              if(data[j].QuantityID == Qinfo[i].QuantityID){
                console.log('🚀 ~ FillTableData ~ Qinfo[i]:', Qinfo[i])
                  const insName = Qinfo[i].QuantityLocationDescription.match(/\[(.*?)\]/g).pop().slice(1, -1)
                  TableData.value.push(
                    {
                      ... Qinfo[i],
                      QuantityID:data[j].QuantityID,
                      QuantityName:Qinfo[i].QuantityName,
                      QuantityTypeString:Qinfo[i].QuantityTypeString,
                      QuantityOldValueString:data[j].QuantityOldValue + Qinfo[i].QuantityUnit,
                      QuantityValueString:data[j].QuantityValue + Qinfo[i].QuantityUnit,
                      QuantityStateString:data[j].QuantityStateString,
                      QuantityOldStateString: data[j].QuantityOldStateString,
                      QuantityAlarmTime:DelMilliseconds(data[j].QuantityAlarmTime),
                      QuantityOldAlarmTime: DelMilliseconds(data[j].QuantityOldAlarmTime),
                      QuantityDuration: formatDurationComprehensive(dayjs(data[j].QuantityOldAlarmTime), dayjs(data[j].QuantityAlarmTime)),
                      QuantityAlarmClearTime:'',//DelMilliseconds(Qinfo[i].QuantityAlarmClearTime),
                      QuantityAlarmReason:data[j].QuantityAlarmReason,
                      QuantityAlarmAckFlag:data[j].QuantityAlarmAckFlag ? '是' : '否',
                      QuantityAlarmAckTime:DelMilliseconds(data[j].QuantityAlarmAckTime) ,
                      QuantityAlarmAckInfo:data[j].QuantityAlarmAckInfo,
                      InsName:props.RecordTreeNode.title || insName

                    }
                  )
              }
            }
          }
        }).catch((err)=>{
          ErrorHandle(err)
        })
      }
      function GetXiangxiData(){
        setTimeout(()=>{
          openHisAlarmInfo(true)
        },500)
        

      }
     
      return{
        IShowCX,
        register,
        handleShow,
        closeModal,
        TableData,
        TableColumn,
        GetXiangxiData,
        rowSelectionTable,
        rightTableClick,
        Record_data,
        handleResizeColumn,
        minHeight,
        GetHisdata,
        timeValue,
        DateChange,
        handleChange,
        pagination,
        GetHisdate,
        DateKey,
        GetHisdateSerch,
        checkedEndTime,
        valueobject,
        options,
        registerHisAlarmInfo

      }
  },
})
</script>
