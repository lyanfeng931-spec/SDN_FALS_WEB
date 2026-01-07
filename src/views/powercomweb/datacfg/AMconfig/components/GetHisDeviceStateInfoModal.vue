<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="历史设备通信状态"
    @visible-change="handleShow"
    width="85%"
    :minHeight="600"
    wrapClassName="DefaultModal" 
    :centered="true"
  >
    <template v-if="!loading">
      <div class="lhx_GetQAInfoModaldiv DefaultTable">
        <div style="display:flex">
          <a-input style="width: 80px" value="设备名称:"></a-input>
          <!-- <a-input
            v-if="cuIDcutype[1] == 'unit'"
            style="width: 160px"
            v-model:value="cuIDcutype[0]"
            disabled
          ></a-input>
          <a-input
            v-if="cuIDcutype[1] == 'device'"
            style="width: 160px"
            v-model:value="cuIDcutype[2]"
            disabled
          ></a-input>
          <a-input style="width: 80px" value="DeviceID:"></a-input>
          <a-input v-if="cuIDcutype[1] == 'unit'" style="width: 160px" value="" disabled></a-input>
          <a-input
            v-if="cuIDcutype[1] == 'device'"
            style="width: 160px"
            v-model:value="cuIDcutype[0]"
            disabled
          ></a-input> -->
          <a-select
            ref="select"
            v-model:value="Selectvalue"
            style="width:400px"
            :options="Select"
          />
          <DateChangeCompoent :IShowCX="IShowCX" style="width:60%;height:100%;" @GetHisdate="GetHisdate" @GetHisdateSerch="GetHisdateSerch" :key="DateKey"></DateChangeCompoent> 
        </div>
          <a-table
            :columns="columns1"
            :data-source="data1"
            :scroll="{ x: '100%', y:480 }"
            :pagination="pagination"
            size="small"
            bordered
            @change="handleChange"
            @resizeColumn="handleResizeColumn"
          >
          </a-table>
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
  import { message } from 'ant-design-vue';
  import {DelMilliseconds}  from '@/common/common'
  import{ ErrorHandle} from '@/common/common'
  import DateChangeCompoent from '@/components/CustomCompoent/DateChangeCompoent.vue'
  import type { TableColumnsType } from 'ant-design-vue';
  type RangeValue = [Dayjs, Dayjs];

  export default defineComponent({
    components: { BasicModal,DateChangeCompoent },
    setup() {
      const Selectvalue = ref('全部') as any;
      const Select = ref([]) as any;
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
          width: 100,
          ellipsis: true,
          resizable: true,
          align: 'center',
          customRender: (record) => {
            if(pagination.value.current > 1){
              return record.index + 1 +( pagination.value.current-1) * (pagination.value.pageSize)
            }else{
              return record.index + 1
            }
          },
        },
        {
          title: '单元名称',
          dataIndex: 'CUName',
          width: 100,
          ellipsis: true,
          resizable: true,
          align: 'center',
          sorter: {
            compare: (a, b) => a.CUName.localeCompare(b.CUName),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '设备名称',
          dataIndex: 'DeviceName',
          width: 100,
          ellipsis: true,
          resizable: true,
          align: 'center',
          sorter: {
            compare: (a, b) => a.DeviceName.localeCompare(b.DeviceName),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '运行状态',
          dataIndex: 'DeviceRunState',
          width: 120,
          ellipsis: true,
          resizable: true,
          align: 'center',
          sorter: {
            compare: (a, b) => a.DeviceRunState.localeCompare(b.DeviceRunState),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '运行状态',
          dataIndex: 'DeviceRunStateString',
          width: 0,
          ellipsis: true,
          resizable: true,
          align: 'center',
        },
        {
          title: '通信状态时间',
          dataIndex: 'DeviceCommunicationStateTime',
          width: 180,
          ellipsis: true,
          resizable: true,
          align: 'center',
          sorter: {
            compare: (a, b) => a.DeviceCommunicationStateTime.localeCompare(b.DeviceCommunicationStateTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
          defaultSortOrder: 'descend',
        },
        {
          title: '通信状态原因',
          dataIndex: 'DeviceCommunicationStateReason',
          width: 220,
          ellipsis: true,
          resizable: true,
          align: 'center',
        },
        {
          title: '上一次运行状态',
          dataIndex: 'DeviceOldRunState',
          width: 120,
          ellipsis: true,
          resizable: true,
          align: 'center',
          sorter: {
            compare: (a, b) => a.DeviceOldRunState.localeCompare(b.DeviceOldRunState),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '上一次运行状态',
          dataIndex: 'DeviceOldRunStateString',
          width: 0,
          ellipsis: true,
          resizable: true,
          align: 'center',
        },
        {
          title: '上一次通信状态时间',
          dataIndex: 'DeviceOldCommunicationStateTime',
          width: 180,
          ellipsis: true,
          resizable: true,
          align: 'center',
          sorter: {
            compare: (a, b) => a.DeviceOldCommunicationStateTime.localeCompare(b.DeviceOldCommunicationStateTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '上一次通信状态原因',
          dataIndex: 'DeviceOldCommunicationStateReason',
          width: 220,
          ellipsis: true,
          resizable: true,
          align: 'center',
        },
        {
          title: '单元ID',
          dataIndex: 'CUID',
          width: 0,
          ellipsis: true,
          resizable: true,
          align: 'center',
        },
        {
          title: '设备ID',
          dataIndex: 'DeviceID',
          width: 0,
          ellipsis: true,
          resizable: true,
          align: 'center',
        },
        {
          title: '通信状态UUID',
          dataIndex: 'DeviceCommunicationStateUUID',
          width: 0.1,
          ellipsis: true,
          resizable: true,
          align: 'center',
        },
      ]);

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
          cuIDcutype = SjKeysl.getcuIDcutype
          if(cuIDcutype[1] == 'unit'){
            Selectvalue.value = '全部' 
          }else{
            Selectvalue.value = cuIDcutype[0]
          }
          FillSelect()
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });

          data1.value = [];
          loading.value = false;
          setTimeout(()=>{
            GetHisdateSerch()//打开之后默认查询一次
          },500)
          setModalProps({ loading: false, confirmLoading: false });
        }
      }
        //填充下拉选择框
      function  FillSelect(){
        Select.value = [{
          value:'全部',
          lable:'全部',
        }]
        for(let i=0;i<amcfgStore.getCollectUnitInfo.length;i++){
          if((amcfgStore.getCollectUnitInfo[i] as any).CUID == cuIDcutype[0] || (amcfgStore.getCollectUnitInfo[i] as any).CUID == cuIDcutype[2]){
            let device = (amcfgStore.getCollectUnitInfo[i] as any).children as any;
            for(let j=0;j<device.length;j++){
              Select.value.push(
                {
                  value: device[j].DeviceID,
                  label: `[${device[j].DeviceName}  (${device[j].DeviceID})]`,
                },
              )
            }
              
          }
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
      function getclick() {
        pagination.value.current = 1
        pagination.value.pageSize = 100
        const begintime = timeValue.value[0].format('YYYY-MM-DD HH:mm:ss')
        const endtime = timeValue.value[1].format('YYYY-MM-DD HH:mm:ss')
        data1.value = []
        let cuidvalue = '';
        let deviceid = '';
        if (cuIDcutype[1] == 'unit') {
          cuidvalue = cuIDcutype[0];
        } else if (cuIDcutype[1] == 'device') {
          cuidvalue = cuIDcutype[2];
        }
        if(Selectvalue.value == '全部'){
          deviceid = ''
        }else{
          deviceid = Selectvalue.value
        }
        amcfgStore.GetHisDeviceStateInfos({
            CUID: cuidvalue,
            DeviceID: deviceid,
            StartTime: begintime,
            EndTime: endtime,
          }).then((res) => {
            
            result.value = res.result;
            if(result.value.length > 0){
              message.success({content:'数据查询成功',key:'1'})
              for (let i = 0; i < result.value.length; i++) {
                data1.value.push({
                  CUName: result.value[i].CUName,
                  DeviceName: result.value[i].DeviceName,
                  DeviceRunStateString: result.value[i].DeviceRunStateString,
                  DeviceCommunicationStateTime:DelMilliseconds(result.value[i].DeviceCommunicationStateTime),
                  DeviceCommunicationStateReason: result.value[i].DeviceCommunicationStateReason,
                  DeviceOldRunStateString: result.value[i].DeviceOldRunStateString,
                  DeviceOldCommunicationStateTime: DelMilliseconds(result.value[i].DeviceOldCommunicationStateTime),
                  DeviceOldCommunicationStateReason: result.value[i].DeviceOldCommunicationStateReason,
                  CUID: result.value[i].CUID,
                  DeviceID: result.value[i].DeviceID,
                  DeviceCommunicationStateUUID: result.value[i].DeviceCommunicationStateUUID,
                  DeviceRunState: CURunStateMap[result.value[i].DeviceRunState],
                  DeviceOldRunState: CURunStateMap[result.value[i].DeviceOldRunState],
                  key: i + 1,
                });
              }
            }else{
              message.success({content:'历史设备通信状态查询结果为空',key:'1'})
            }
            IShowCX.value = true
          }).catch((err)=>{
            IShowCX.value = true
            ErrorHandle(err)
            //message.error('历史设备通信状态查询失败')
          });
      }
      function handleResizeColumn(w, col) {
        col.width = w;
      }

      return {
        IShowCX,
        handleResizeColumn,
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
      };
    },
  });
</script>
<style scoped></style>
