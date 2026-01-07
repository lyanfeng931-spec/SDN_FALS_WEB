<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="查询历史通信状态"
    @visible-change="handleShow"
    width="85%"
    :minHeight="620"
    wrapClassName="DefaultModal" 
    :centered="true"
  >
    <template v-if="!loading">
      <div class="lhx_GetQAInfoModaldiv DefaultTable">
        <div style="display: flex">
          <a-input style="width: 80px" value="采集单元名称:"></a-input>
          <!-- <a-input style="width: 160px" v-model:value="cuIDcutype[0]" disabled></a-input> -->
          <a-select
            ref="select"
            v-model:value="Selectvalue"
            style="width:270px"
            :options="Select"
          />
        <DateChangeCompoent :IShowCX="IShowCX" style="width:60%;height:100%;" @GetHisdate="GetHisdate" @GetHisdateSerch="GetHisdateSerch" :key="DateKey"></DateChangeCompoent> 
        </div>
        <div>
          <a-table
            :columns="columns1"
            :data-source="data1"
            :scroll="{ x: '100%', y:480}"
            :pagination="pagination"
            size="small"
            bordered
            @change="handleChange"
            @resizeColumn="handleResizeColumn"
          >
          </a-table>
        </div>
      </div>
    </template>
    <template v-slot:footer>
      <a-button type="primary" @click="closeModal()">确定</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { AmcfgStore } from '@/store/modules/amconfigStore';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  // import { message, Modal } from 'ant-design-vue';
  import dayjs, { Dayjs } from 'dayjs';
  import {message } from 'ant-design-vue';
  import {DelMilliseconds}  from '@/common/common'
  import{ ErrorHandle} from '@/common/common'
  import DateChangeCompoent from '@/components/CustomCompoent/DateChangeCompoent.vue'
  type RangeValue = [Dayjs, Dayjs];
  import type { TableColumnsType } from 'ant-design-vue';

  export default defineComponent({
    components: { BasicModal,DateChangeCompoent },
    setup() {
      const CURunStateMap = {
        STOP: '停止',
        OFFLINE: '离线',
        RUNNING_CONNECTED: '运行连接',
        RUNNING_DISCONNECT: '运行断开',
        RUNNING_DISCONNECT_ACK: '运行断开确认',
      };
      const loading = ref(true);
      const [register, { setModalProps, closeModal }] = useModalInner();
      const amcfgStore = AmcfgStore();
      const SjKeysl = SjKey();
      const pagination = ref({
        current: 1,
        pageSize: 100,
        defaultPageSize: 100,
        pageSizeOptions: ['100', '150', '200', '300'],
        showSizeChanger:true,
      })
      function handleChange(p, filters, sorter){
        //pagination.value.current = p.current;//当前也页码
        //pagination.value.pageSize = p.pageSize;//当前一页显示的数量
        if(p.pageSize !== pagination.value.pageSize){
          pagination.value.current = 1;
        }else{
          pagination.value.current = p.current;
        }
        pagination.value.pageSize = p.pageSize
      }
      const columns1 = ref<TableColumnsType>([
        {
          title: '序号',
          dataIndex: 'key',
          width: 50,
          ellipsis: true,
          align: 'center',
          resizable: true,
          customRender: (record) => {
            if(pagination.value.current > 1){
              return record.index + 1 +( pagination.value.current-1) * (pagination.value.pageSize)
            }else{
              return record.index + 1
            }
          },
        },
        {
          title: '名称',
          dataIndex: 'CUName',
          width: 100,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.CUName.localeCompare(b.CUName),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '单元ID',
          dataIndex: 'CUID',
          width: 100,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.CUID.localeCompare(b.CUID),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '运行状态',
          dataIndex: 'CURunState',
          width: 120,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.CURunState.localeCompare(b.CURunState),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '运行状态',
          dataIndex: 'CURunStateString',
          width: 0,
          ellipsis: true,
          align: 'center',
          resizable: true,
        },
        {
          title: '通信状态时间',
          dataIndex: 'CUCommunicationStateTime',
          width: 180,
          ellipsis: true,
          align: 'center',
          sorter: {
            compare: (a, b) => a.CUCommunicationStateTime.localeCompare(b.CUCommunicationStateTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
          defaultSortOrder: 'descend',
          resizable: true,
        },
        {
          title: '通信状态原因',
          dataIndex: 'CUCommunicationStateReason',
          width: 220,
          ellipsis: true,
          align: 'center',
          resizable: true,
        },
        {
          title: '上一次运行状态',
          dataIndex: 'CUOldRunState',
          width: 120,
          ellipsis: true,
          align: 'center',
          sorter: {
            compare: (a, b) => a.CUOldRunState.localeCompare(b.CUOldRunState),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
          resizable: true,
        },
        {
          title: '上一次运行状态',
          dataIndex: 'CUOldRunStateString',
          width: 0,
          ellipsis: true,
          align: 'center',
          resizable: true,
        },
        {
          title: '上一次通信状态时间',
          dataIndex: 'CUOldCommunicationStateTime',
          width: 180,
          ellipsis: true,
          align: 'center',
          sorter: {
            compare: (a, b) => a.CUOldCommunicationStateTime.localeCompare(b.CUOldCommunicationStateTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
          resizable: true,
        },
        {
          title: '上一次通信状态原因',
          dataIndex: 'CUOldCommunicationStateReason',
          width: 220,
          ellipsis: true,
          align: 'center',
          resizable: true,
        },
        {
          title: '通信状态UUID',
          dataIndex: 'CUCommunicationStateUUID',
          width: 0.1,
          ellipsis: true,
          align: 'center',
          resizable: true,
        },
      ]);
      const Selectvalue = ref('全部') as any;
      const Select = ref([]) as any;

      const data1 = ref([]) as any;
      const result = ref();
      const timeValue = ref<RangeValue>() as any;

      let cuIDcutype = [] as any;
      const DateKey =  ref(0);
      let Apitimer = null as any;
      const IShowCX = ref(false)
      function handleShow(visible: boolean) {
        if (visible) {
          IShowCX.value = false
          DateKey.value++
          pagination.value.current = 1
          pagination.value.pageSize = 100
          cuIDcutype = SjKeysl.getcuIDcutype;
          if(cuIDcutype[1] == 'unit'){
            Selectvalue.value = cuIDcutype[0]
          }else{
            Selectvalue.value = '全部'
          }
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });
          FillSelect()
          data1.value = [];
          loading.value = false;
          setTimeout(()=>{
            GetHisdateSerch()//打开之后默认查询一次
          },500)
          setModalProps({ loading: false, confirmLoading: false });
        }
      }
      function GetHisdate(data){
        timeValue.value = data
      }
      function GetHisdateSerch(){
        message.loading({content:'数据查询中。。。。。。',key:'1',duration:15})
        if (Apitimer) clearTimeout(Apitimer)
        Apitimer = setTimeout(()=>{
          getclick()
        },1000)
      }
      //填充下拉选择框
      function  FillSelect(){
        Select.value = [{
          value:'全部',
          lable:'全部',
        }]
        for(let i=0;i<amcfgStore.getCollectUnitInfo.length;i++){
          Select.value.push(
            {
              value: (amcfgStore.getCollectUnitInfo[i] as any).CUID,
              label: `[${(amcfgStore.getCollectUnitInfo[i] as any).CUName}  (${(amcfgStore.getCollectUnitInfo[i] as any).CUID})]`,
            },
          )
        }
       
      }
      function getclick() {
        pagination.value.current = 1
        pagination.value.pageSize = 100
        const begintime = timeValue.value[0].format('YYYY-MM-DD HH:mm:ss')
        const endtime = timeValue.value[1].format('YYYY-MM-DD HH:mm:ss')
        let parpm = {};
        if(Selectvalue.value == "全部"){
          parpm = {
            //CUID: cuIDcutype[0],
            CUID: '',
            StartTime: begintime,
            EndTime: endtime,
          }
        }else{
          parpm = {
            CUID: Selectvalue.value,
            StartTime: begintime,
            EndTime: endtime,
          }
        }
        amcfgStore.GetHisCUStateInfos(parpm).then((res) => {
            data1.value = [];
            result.value = res.result;
            if(result.value.length > 0){
              message.success({content:"数据查询成功",key:'1'})
              for (let i = 0; i < result.value.length; i++) {
              data1.value.push({
                CUName: result.value[i].CUName,
                CURunStateString: result.value[i].CURunStateString,
                CUCommunicationStateTime:DelMilliseconds(result.value[i].CUCommunicationStateTime),
                CUCommunicationStateReason: result.value[i].CUCommunicationStateReason,
                CUOldRunStateString: result.value[i].CUOldRunStateString,
                CUOldCommunicationStateTime:DelMilliseconds(result.value[i].CUOldCommunicationStateTime),
                CUOldCommunicationStateReason: result.value[i].CUOldCommunicationStateReason,
                CUID: result.value[i].CUID,
                CUCommunicationStateUUID: result.value[i].CUCommunicationStateUUID,
                CURunState: CURunStateMap[result.value[i].CURunState],
                CUOldRunState:  CURunStateMap[result.value[i].CUOldRunState],
                key: i + 1,
              });
            }
            }else{
              message.success({content:'当前历史通信状态查询结果为空',key:"1"})
            } 
            IShowCX.value = true
          }).catch((err)=>{
            IShowCX.value = true
            ErrorHandle(err)
            //message.error('历史通信状态查询失败')
          });
      }
      function handleResizeColumn(w, col) {
        col.width = w;
      }
      return {
        register,
        loading,
        handleShow,
        closeModal,
        columns1,
        data1,
        getclick,
        cuIDcutype,
        timeValue,
        pagination,
        dayjs,
        handleChange,
        Selectvalue,
        Select,
        DateKey,
        GetHisdate,
        GetHisdateSerch,
        handleResizeColumn,
        IShowCX
      };
    },
  });
</script>
<style scoped></style>
