<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="当前告警量信息"
    @visible-change="handleShow"
    width="85%"
    :minHeight="720"
    wrapClassName="DefaultModal" 
    :centered="true"
    :canFullscreen="false"
  >
    <div style="width:100%;height:720px">
      <div style="width:100%;height:50px;display:flex;align-items: center;">
        <div style="margin-left:2%">采集单元ID：</div>
        <a-select
          ref="select"
          v-model:value="SelectCUvalue"
          style="width:270px"
          :options="SelectCUoption"
          @change="ChangeSelectCUvalue"
        />
        <div style="margin-left:2%">设备ID：</div>
        <a-select
          ref="select"
          v-model:value="SelectDevalue"
          style="width:320px"
          :options="SelectDeoption"
        />
        <a-button type="primary" @click="getclick()">查询</a-button>
      </div>
      <div class="DefaultTable" style="width:100%;height:670px">
          <a-table
            :columns="columns1"
            :data-source="data1.filter(item => item.QuantityAlarmEnable === '否')"
            :scroll="{ x: '100%', y: 580}"
            :pagination="pagination"
            size="small"
            bordered
            @resizeColumn="handleResizeColumn"
            v-if="CurrentType[1] == 'root'"
            @change="handleChange"
            :customRow="customRowTable1"
          >
          </a-table>
          <a-table
            :columns="columns2"
            :data-source="data2.filter(item => item.QuantityAlarmEnable === '否')"
            :scroll="{ x: '100%', y: 580}"
            :pagination="pagination"
            @change="handleChange"
            size="small"
            bordered
            @resizeColumn="handleResizeColumn"
            v-if="CurrentType[1] == 'unit'"
            :customRow="customRowTable2"
          >
          </a-table>
          <a-table
            :columns="columns3"
            :data-source="data3.filter(item => item.QuantityAlarmEnable === '否')"
            :scroll="{ x: '100%', y: 580}"
            :pagination="pagination"
            @change="handleChange"
            size="small"
            bordered
            @resizeColumn="handleResizeColumn"
            v-if="CurrentType[1] == 'device'"
            :customRow="customRowTable3"
          >
          </a-table>
      </div>
    </div>
    <template v-slot:footer>
      <a-button type="error" @click="closeModal()">关闭</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref,computed } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { AmcfgStore } from '@/store/modules/amconfigStore';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { message, Modal } from 'ant-design-vue';
  import type { TableColumnsType } from 'ant-design-vue';
  import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg';
  import {DelMilliseconds, ErrorHandle}  from '@/common/common'
  export default defineComponent({
    components: { BasicModal },
    setup() {
      const SelectCUvalue = ref('全部')
      const SelectCUoption= ref([]) as any;
      const SelectDevalue = ref('全部')
      const SelectDeoption = ref([]) as any;
      let RecordDeoption = ref([]) as any;
      //实例化存储仓库
      const datacfgInstance = datacfgStore(); //实例化，获取颜色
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
      let SystemColror = '' as any;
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
          width: 60,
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
          title: '单元名称',
          dataIndex: 'CUName',
          width: 150,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.CUName.localeCompare(b.CUName),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
          //defaultSortOrder: 'descend',
        },
        {
          title: '设备名称',
          dataIndex: 'DeviceName',
          width: 200,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.CUName.localeCompare(b.CUName),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
          //defaultSortOrder: 'descend',
        },
        // {
        //   title: '量描述',
        //   dataIndex: 'QuantityName',
        //   width: 100,
        //   ellipsis: true,
        //   align: 'center',resizable: true,
        // },
        {
          title: '量ID',
          dataIndex: 'QuantityID',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量名称',
          dataIndex: 'QuantityName',
          width: 200,
          ellipsis: true,
          align: 'center',resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
          //defaultSortOrder: 'descend',
        },
        {
          title: '量类型',
          dataIndex: 'QuantityTypeString',
          width: 100,
          ellipsis: true,
          align: 'center',resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityTypeString.localeCompare(b.QuantityTypeString),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '量值',
          dataIndex: 'QuantityValue',
          width: 100,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        // {
        //   title: '单位',
        //   dataIndex: 'QuantityUnit',
        //   width: 0,
        //   ellipsis: true,
        //   align: 'center',resizable: true,
        // },
        {
          title: '告警状态',
          dataIndex: 'QuantityStateString',
          width: 120,
          ellipsis: true,
          align: 'center',resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityStateString.localeCompare(b.QuantityStateString),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
          //defaultSortOrder: 'descend'
        },
        {
          title: '是否屏蔽',
          dataIndex: 'QuantityAlarmEnable',
          width: 80,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量告警时间',
          dataIndex: 'QuantityAlarmTime',
          width: 150,
          ellipsis: true,
          align: 'center',resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityAlarmTime.localeCompare(b.QuantityAlarmTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
          defaultSortOrder: 'descend',
        },
        {
          title: '是否确认',
          dataIndex: 'QuantityAlarmAckFlag',
          width: 80,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量告警确认时间',
          dataIndex: 'QuantityAlarmAckTime',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityAlarmAckTime.localeCompare(b.QuantityAlarmAckTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
          //defaultSortOrder: 'descend',
        },
        {
          title: '量告警确认信息',
          dataIndex: 'QuantityAlarmAckInfo',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '告警级别',
          dataIndex: 'AlertLevel',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '遥信告警触发值',
          dataIndex: 'AlertTrigger',
          maxWidth: 400,
          minWidth: 200,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量告警UUID',
          dataIndex: 'QuantityAlarmUUID',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量描述',
          dataIndex: 'QuantityDescription',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量告警清除时间',
          dataIndex: 'QuantityAlarmClearTime',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        
        {
          title: '上上限阈值',
          dataIndex: 'Up2Value',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '上上限恢复值',
          dataIndex: 'Up2ReconverValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '越上上限告警级别',
          dataIndex: 'Up2AlarmLevel',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '上限阈值',
          dataIndex: 'UpValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '上限恢复值',
          dataIndex: 'UpReconverValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '越上限告警级别',
          dataIndex: 'UpAlarmLevel',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '下限阈值',
          dataIndex: 'LowValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '下限恢复值',
          dataIndex: 'LowReconverValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '越下限告警级别',
          dataIndex: 'LowAlarmLevel',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '下下限阈值',
          dataIndex: 'Low2Value',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '下下限恢复值',
          dataIndex: 'Low2ReconverValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '越下下限告警级别',
          dataIndex: 'Low2AlarmLevel',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
       
        {
          title: '遥信显示规则(关)',
          dataIndex: 'Alert0Show',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '遥信显示规则(开)',
          dataIndex: 'Alert1Show',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        // {
        //   title: '采集单元ID',
        //   dataIndex: 'CUID',
        //   width: 160,
        //   ellipsis: true,
        //   align: 'center',resizable: true,
        // },
        // {
        //   title: '设备ID',
        //   dataIndex: 'DeviceID',
        //   width: 160,
        //   ellipsis: true,
        //   align: 'center',resizable: true,
        // },
        {
          title: '量类型',
          dataIndex: 'QuantityType',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量状态',
          dataIndex: 'QuantityState',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
      ]);
      const columns2 = ref<TableColumnsType>([
          {
          title: '序号',
          dataIndex: 'key',
          width: 60,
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
          title: '单元名称',
          dataIndex: 'CUName',
          width: 0,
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
          title: '设备名称',
          dataIndex: 'DeviceName',
          width: 200,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.CUName.localeCompare(b.CUName),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        // {
        //   title: '量描述',
        //   dataIndex: 'QuantityName',
        //   width: 100,
        //   ellipsis: true,
        //   align: 'center',resizable: true,
        // },
        {
          title: '量ID',
          dataIndex: 'QuantityID',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量名称',
          dataIndex: 'QuantityName',
          width: 200,
          ellipsis: true,
          align: 'center',resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '量类型',
          dataIndex: 'QuantityTypeString',
          width: 100,
          ellipsis: true,
          align: 'center',resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityTypeString.localeCompare(b.QuantityTypeString),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '量值',
          dataIndex: 'QuantityValue',
          width: 100,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        // {
        //   title: '单位',
        //   dataIndex: 'QuantityUnit',
        //   width: 0,
        //   ellipsis: true,
        //   align: 'center',resizable: true,
        // },
        {
          title: '告警状态',
          dataIndex: 'QuantityStateString',
          width: 120,
          ellipsis: true,
          align: 'center',resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityStateString.localeCompare(b.QuantityStateString),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '是否屏蔽',
          dataIndex: 'QuantityAlarmEnable',
          width: 80,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量告警时间',
          dataIndex: 'QuantityAlarmTime',
          width: 150,
          ellipsis: true,
          align: 'center',resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityAlarmTime.localeCompare(b.QuantityAlarmTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
          defaultSortOrder: 'descend',
        },
        {
          title: '是否确认',
          dataIndex: 'QuantityAlarmAckFlag',
          width: 80,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量告警确认时间',
          dataIndex: 'QuantityAlarmAckTime',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityAlarmAckTime.localeCompare(b.QuantityAlarmAckTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '量告警确认信息',
          dataIndex: 'QuantityAlarmAckInfo',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '告警级别',
          dataIndex: 'AlertLevel',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '遥信告警触发值',
          dataIndex: 'AlertTrigger',
          maxWidth: 400,
          minWidth: 200,
          ellipsis: true,
          align: 'center',resizable: true,
        },
       
        {
          title: '量告警UUID',
          dataIndex: 'QuantityAlarmUUID',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量描述',
          dataIndex: 'QuantityDescription',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量告警清除时间',
          dataIndex: 'QuantityAlarmClearTime',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
       
        {
          title: '上上限阈值',
          dataIndex: 'Up2Value',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '上上限恢复值',
          dataIndex: 'Up2ReconverValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '越上上限告警级别',
          dataIndex: 'Up2AlarmLevel',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
         {
          title: '上限阈值',
          dataIndex: 'UpValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '上限恢复值',
          dataIndex: 'UpReconverValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '越上限告警级别',
          dataIndex: 'UpAlarmLevel',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '下限阈值',
          dataIndex: 'LowValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '下限恢复值',
          dataIndex: 'LowReconverValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '越下限告警级别',
          dataIndex: 'LowAlarmLevel',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '下下限阈值',
          dataIndex: 'Low2Value',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '下下限恢复值',
          dataIndex: 'Low2ReconverValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '越下下限告警级别',
          dataIndex: 'Low2AlarmLevel',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
       
        {
          title: '遥信显示规则(关)',
          dataIndex: 'Alert0Show',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '遥信显示规则(开)',
          dataIndex: 'Alert1Show',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        // {
        //   title: '采集单元ID',
        //   dataIndex: 'CUID',
        //   width: 160,
        //   ellipsis: true,
        //   align: 'center',resizable: true,
        // },
        // {
        //   title: '设备ID',
        //   dataIndex: 'DeviceID',
        //   width: 160,
        //   ellipsis: true,
        //   align: 'center',resizable: true,
        // },
      
        {
          title: '量类型',
          dataIndex: 'QuantityType',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量状态',
          dataIndex: 'QuantityState',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
      ]);
      const columns3 = ref<TableColumnsType>([
          {
          title: '序号',
          dataIndex: 'key',
          width: 60,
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
          title: '单元名称',
          dataIndex: 'CUName',
          width: 0,
          ellipsis: true,
          align: 'center',
          resizable: true,
        },
        {
          title: '设备信息',
          dataIndex: 'DeviceName',
          width: 0,
          ellipsis: true,
          align: 'center',
          resizable: true,
        },
        // {
        //   title: '量描述',
        //   dataIndex: 'QuantityName',
        //   width: 100,
        //   ellipsis: true,
        //   align: 'center',resizable: true,
        // },
        {
          title: '量ID',
          dataIndex: 'QuantityID',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量名称',
          dataIndex: 'QuantityName',
          width: 200,
          ellipsis: true,
          align: 'center',resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '量类型',
          dataIndex: 'QuantityTypeString',
          width: 100,
          ellipsis: true,
          align: 'center',resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityTypeString.localeCompare(b.QuantityTypeString),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '量值',
          dataIndex: 'QuantityValue',
          width: 100,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '单位',
          dataIndex: 'QuantityUnit',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '告警状态',
          dataIndex: 'QuantityStateString',
          width: 120,
          ellipsis: true,
          align: 'center',resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityStateString.localeCompare(b.QuantityStateString),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '是否屏蔽',
          dataIndex: 'QuantityAlarmEnable',
          width: 80,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量告警时间',
          dataIndex: 'QuantityAlarmTime',
          width: 150,
          ellipsis: true,
          align: 'center',resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityAlarmTime.localeCompare(b.QuantityAlarmTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
          defaultSortOrder: 'descend',
        },
        {
          title: '是否确认',
          dataIndex: 'QuantityAlarmAckFlag',
          width: 80,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量告警确认时间',
          dataIndex: 'QuantityAlarmAckTime',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityAlarmAckTime.localeCompare(b.QuantityAlarmAckTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '量告警确认信息',
          dataIndex: 'QuantityAlarmAckInfo',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '告警级别',
          dataIndex: 'AlertLevel',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '遥信告警触发值',
          dataIndex: 'AlertTrigger',
          maxWidth: 400,
          minWidth: 200,
          ellipsis: true,
          align: 'center',resizable: true,
        },
      
        {
          title: '量告警UUID',
          dataIndex: 'QuantityAlarmUUID',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量描述',
          dataIndex: 'QuantityDescription',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量告警清除时间',
          dataIndex: 'QuantityAlarmClearTime',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        
        {
          title: '上上限阈值',
          dataIndex: 'Up2Value',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '上上限恢复值',
          dataIndex: 'Up2ReconverValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '越上上限告警级别',
          dataIndex: 'Up2AlarmLevel',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '上限阈值',
          dataIndex: 'UpValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '上限恢复值',
          dataIndex: 'UpReconverValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '越上限告警级别',
          dataIndex: 'UpAlarmLevel',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '下限阈值',
          dataIndex: 'LowValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '下限恢复值',
          dataIndex: 'LowReconverValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '越下限告警级别',
          dataIndex: 'LowAlarmLevel',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '下下限阈值',
          dataIndex: 'Low2Value',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '下下限恢复值',
          dataIndex: 'Low2ReconverValue',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '越下下限告警级别',
          dataIndex: 'Low2AlarmLevel',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
       
        {
          title: '遥信显示规则(关)',
          dataIndex: 'Alert0Show',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '遥信显示规则(开)',
          dataIndex: 'Alert1Show',
          width: 160,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        // {
        //   title: '采集单元ID',
        //   dataIndex: 'CUID',
        //   width: 160,
        //   ellipsis: true,
        //   align: 'center',resizable: true,
        // },
        // {
        //   title: '设备ID',
        //   dataIndex: 'DeviceID',
        //   width: 160,
        //   ellipsis: true,
        //   align: 'center',resizable: true,
        // },
        {
          title: '量类型',
          dataIndex: 'QuantityType',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
        {
          title: '量状态',
          dataIndex: 'QuantityState',
          width: 0,
          ellipsis: true,
          align: 'center',resizable: true,
        },
      ]);
      const data1 = ref([]) as any;
      const data2 = ref([]) as any;
      const data3 = ref([]) as any;
      const result = ref();
      const CurrentType = ref('') as any;
      function handleShow(visible: boolean) {
        if (visible) {
          SelectCUoption.value = [{value:'全部',lable:'全部',}]
          //SelectDeoption.value = [{value:'全部',lable:'全部',}]
          RecordDeoption = [{value:'全部',lable:'全部',}]
          pagination.value.current = 1
          pagination.value.pageSize = 100
          //获取颜色
          // datacfgInstance.getSystemConfigInfos.then((res)=>{
          //   SystemColror = res.result.Colors
          // })
          SystemColror = datacfgInstance.getSystemConfigInfos.result.Colors;
          loading.value = true;
          FillSelect()
          let cuIDcutype = SjKeysl.getcuIDcutype;
          CurrentType.value = SjKeysl.getcuIDcutype
          data1.value = []
          message.loading({content:'数据查询中。。。。。。',key:'1'})
          if (cuIDcutype[1] == 'root') {
            SelectCUvalue.value = '全部'
            SelectDevalue.value = '全部'
            amcfgStore.GetQuantityAlarmInfos('', '').then((res) => {
              result.value = res.result;
              FillTable()
            }).catch((err)=>{
              ErrorHandle(err)
            })
          } else if (cuIDcutype[1] == 'unit') {
            SelectCUvalue.value = cuIDcutype[0] 
            SelectDevalue.value = '全部'
            ChangeSelectCUvalue(cuIDcutype[0])
            amcfgStore.GetQuantityAlarmInfos(cuIDcutype[0], '').then((res) => {
              result.value = res.result;
              FillTable()
            }).catch((err)=>{
              ErrorHandle(err)
            })
          } else if (cuIDcutype[1] == 'device') {
            SelectCUvalue.value = cuIDcutype[2]
            ChangeSelectCUvalue(cuIDcutype[2])
            SelectDevalue.value = cuIDcutype[0]
            amcfgStore.GetQuantityAlarmInfos(cuIDcutype[2], cuIDcutype[0]).then((res) => {
              result.value = res.result;
              FillTable()
            }).catch((err)=>{
              ErrorHandle(err)
            })
          }
          loading.value = false;
        }
      }
      //填充下拉选择框 更改CUID的时候 需要过滤设备下拉框
      function  FillSelect(){
        for(let i=0;i<amcfgStore.getCollectUnitInfo.length;i++){
          SelectCUoption.value.push(
            {
              value: (amcfgStore.getCollectUnitInfo[i] as any).CUID,
              label: `[${(amcfgStore.getCollectUnitInfo[i] as any).CUName}  (${(amcfgStore.getCollectUnitInfo[i] as any).CUID})]`,
            },
          )
          let device = (amcfgStore.getCollectUnitInfo[i] as any).children as any;
          for(let j=0;j<device.length;j++){
            RecordDeoption.push(
              {
                value: device[j].DeviceID,
                label: `[${device[j].DeviceName}  (${device[j].DeviceID})]`,
                CUID:amcfgStore.getCollectUnitInfo[i].CUID
              },
            )
          }
        }
        SelectDeoption.value = RecordDeoption
      }
      //填充表格
      function FillTable(){
        let QIDS = [] as any;
        const QuantityTypeMap = {
          DO: '遥控',
          AO: '遥调',
          AI: '遥测',
          DI: '遥信',
        };
        const QuantityStateMap = {
          CRITICAL: '紧急告警',
          MAJOR: '主要告警',
          MINOR: '次要告警',
          HINT: '提示告警',
          CLEAR: '正常',
        };
        const QuantityAlarmAckFlag = {
          false:'否',
          true:'是',
        }
        const QuantityAlarmEnableMap = {
          true: '否',
          false: '是',
        };
        data1.value = []
        let CUinfo = JSON.parse(JSON.stringify(amcfgStore.getCollectUnitInfo));
        // console.log(CUinfo);
        let cuname;
        let devicename;
        if(result.value.length  > 0){
          message.success({content:"查询成功",key:'1'})
          for (let i = 0; i < result.value.length; i++) {
            for (let j = 0; j < CUinfo.length; j++) {
              if (result.value[i].CUID == CUinfo[j].CUID) {
                cuname = CUinfo[j].CUName;
                QIDS.push(
                  result.value[i].QuantityID
                )
                data1.value.push({
                  CUName: cuname,
                  //DeviceName: devicename,
                  DeviceName: result.value[i].QuantityLocationDescription,
                  QuantityName: result.value[i].QuantityName,
                  QuantityTypeString: result.value[i].QuantityTypeString,
                  QuantityStateString:(result.value[i].QuantityAlarmAckFlag == true)?QuantityStateMap[result.value[i].QuantityState]+'/已确认':QuantityStateMap[result.value[i].QuantityState],
                  AlertLevel: QuantityStateMap[result.value[i].AlertLevel],
                  AlertTrigger: result.value[i].AlertTrigger,
                  QuantityAlarmTime:DelMilliseconds(result.value[i].QuantityAlarmTime),
                  QuantityAlarmEnable: QuantityAlarmEnableMap[result.value[i].QuantityAlarmEnable],
                  QuantityAlarmUUID: result.value[i].QuantityAlarmUUID,
                  QuantityDescription: (result.value[i].QuantityDescription == 'null')?'':result.value[i].QuantityDescription,
                  QuantityAlarmAckFlag: QuantityAlarmAckFlag[result.value[i].QuantityAlarmAckFlag],
                  QuantityAlarmAckInfo: result.value[i].QuantityAlarmAckInfo,
                  QuantityAlarmAckTime: DelMilliseconds(result.value[i].QuantityAlarmAckTime),
                  QuantityAlarmClearTime: DelMilliseconds(result.value[i].QuantityAlarmClearTime),
                  UpValue:(QuantityTypeMap[result.value[i].QuantityType] !== '遥信')?result.value[i].UpValue:'',
                  UpReconverValue:(QuantityTypeMap[result.value[i].QuantityType] !== '遥信')?result.value[i].UpReconverValue:'',
                  UpAlarmLevel:(QuantityTypeMap[result.value[i].QuantityType] !== '遥信')?QuantityStateMap[result.value[i].UpAlarmLevel]:'',
                  Up2Value:(QuantityTypeMap[result.value[i].QuantityType] !== '遥信')?result.value[i].Up2Value:'',
                  Up2ReconverValue:(QuantityTypeMap[result.value[i].QuantityType] !== '遥信')?result.value[i].Up2ReconverValue:'',
                  Up2AlarmLevel:(QuantityTypeMap[result.value[i].QuantityType] !== '遥信')?QuantityStateMap[result.value[i].Up2AlarmLevel]:"",
                  LowValue:(QuantityTypeMap[result.value[i].QuantityType] !== '遥信')?result.value[i].LowValue:'',
                  LowReconverValue:(QuantityTypeMap[result.value[i].QuantityType] !== '遥信')?result.value[i].LowReconverValue:'',
                  LowAlarmLevel:(QuantityTypeMap[result.value[i].QuantityType] !== '遥信')?QuantityStateMap[result.value[i].LowAlarmLevel]:"",
                  Low2Value:(QuantityTypeMap[result.value[i].QuantityType] !== '遥信')?result.value[i].Low2Value:'',
                  Low2ReconverValue:(QuantityTypeMap[result.value[i].QuantityType] !== '遥信')? result.value[i].Low2ReconverValue:"",
                  Low2AlarmLevel:(QuantityTypeMap[result.value[i].QuantityType] !== '遥信')?QuantityStateMap[result.value[i].Low2AlarmLevel]:"",
                  QuantityUnit: result.value[i].QuantityUnit,
                  Alert0Show: result.value[i].Alert0Show,
                  Alert1Show: result.value[i].Alert1Show,
                  CUID: result.value[i].CUID,
                  DeviceID: result.value[i].DeviceID,
                  QuantityID: result.value[i].QuantityID,
                  QuantityType: QuantityTypeMap[result.value[i].QuantityType],
                  QuantityState:QuantityStateMap[result.value[i].QuantityState] ,
                  key: i + 1,
              });
                break;
              }
            }
            if( i== result.value.length - 1){
              let list = {
                QuantityIDs:QIDS
              }
              amcfgStore.GetRealDataInfo(list).then((res) => {
                //量实时数据
                let RealDataInfo = res?.result;
                for(let j=0;j<data1.value.length;j++){
                  if(data1.value[j].QuantityType == '遥测' || data1.value[j].QuantityType == '遥调'){
                    data1.value[j].QuantityValue = RealDataInfo[j].QuantityValue + RealDataInfo[j].QuantityUnit
                  }else{
                    data1.value[j].QuantityValue = RealDataInfo[j].QuantityValueString
                  }
                
                  if(j == data1.value.length - 1){
                    data2.value = data1.value;
                    data3.value = data1.value;
                  }
                }
              }).catch((err) => {
                ErrorHandle(err)
                //console.log(err, '量实时数据获取失败');
              });
              data2.value = data1.value;
              data3.value = data1.value;
              
            }
          }
        }else{
          message.info({content:'查询结果为空',key:'1'})
        }
        
      }
      function handleResizeColumn(w, col) {
        col.width = w;
      }
      //表格颜色填充 Table1
      function ColorReverse(OldColorValue) {
        OldColorValue = '0x' + OldColorValue.replace(/#/g, '');
        const str = '000000' + (0xffffff - OldColorValue).toString(16);
        return '#' + str.substring(str.length - 6, str.length);
      }
      const customRowTable1 = computed(()=>(record)=>{
        return {
          style: {
            //background: "red",
            color: SetTableColor(record),
          },
        }
      })
      const customRowTable2 = computed(()=>(record)=>{
        
        return {
          style: {
            //background: "red",
            color: SetTableColor(record),
          },
        }
      })
      const customRowTable3 = computed(()=>(record)=>{
        return {
          style: {
            //background: "red",
            color: SetTableColor(record),
          },
        }
      })
      //颜色设置
      function SetTableColor(record){
        const colorMap = {
          '未知/无效': { background: SystemColror[0].TreeNodeStateColor, color: ColorReverse(SystemColror[0].TreeNodeStateColor) },
          '屏蔽':{background: SystemColror[2].TreeNodeStateColor },
          '正常':{ background: SystemColror[1].TreeNodeStateColor, color: ColorReverse(SystemColror[1].TreeNodeStateColor) },
          '提示告警/已确认': { background: SystemColror[3].TreeNodeStateColor, color: ColorReverse(SystemColror[2].TreeNodeStateColor) },
          '次要告警/已确认': { background: SystemColror[4].TreeNodeStateColor, color: ColorReverse(SystemColror[3].TreeNodeStateColor) },
          '主要告警/已确认': { background: SystemColror[5].TreeNodeStateColor, color: ColorReverse(SystemColror[4].TreeNodeStateColor) },
          '紧急告警/已确认': { background: SystemColror[6].TreeNodeStateColor, color: ColorReverse(SystemColror[5].TreeNodeStateColor) },
          '提示告警': { background: SystemColror[7].TreeNodeStateColor, color: ColorReverse(SystemColror[6].TreeNodeStateColor) },
          '次要告警': { background: SystemColror[8].TreeNodeStateColor, color: ColorReverse(SystemColror[7].TreeNodeStateColor) },
          '主要告警': { background: SystemColror[9].TreeNodeStateColor, color: ColorReverse(SystemColror[8].TreeNodeStateColor) },
          '紧急告警': { background: SystemColror[10].TreeNodeStateColor, color: ColorReverse(SystemColror[9].TreeNodeStateColor) },
         
        };
        let backgroundvalue ='black';
        let colorvalue = 'white';
        //优先判断是否屏蔽 屏蔽灰色  没有屏蔽在判断告警状态
        if(record.QuantityAlarmEnable.trim() == "是"){
          const { background, color } = colorMap['屏蔽']
          backgroundvalue = background;
          colorvalue = backgroundvalue;
        }else{//判断告警状态
          if(record.QuantityStateString.trim() == ""){
            backgroundvalue ='white';
          }else{
            const { background, color } = colorMap[record.QuantityStateString]
            backgroundvalue = background;
            colorvalue = backgroundvalue;
            
          }
        } 
        return backgroundvalue
        
      }
      function ChangeSelectCUvalue(e){
        SelectDeoption.value = RecordDeoption.filter((item)=>item.CUID == e)
        SelectDeoption.value.push({value:'全部',lable:'全部',})
        SelectDevalue.value = '全部'
      }
      function getclick(){
        message.loading({content:'数据查询中。。。。。。',key:'1'})
        data1.value = []
        pagination.value.current = 1
        pagination.value.pageSize = 100
       if(SelectCUvalue.value == '全部' && SelectDevalue.value == '全部'){
          amcfgStore.GetQuantityAlarmInfos('', '').then((res) => {
            result.value = res.result;
            FillTable()
          }).catch((err)=>{
            ErrorHandle(err)
          })
       }else if(SelectCUvalue.value !== '全部' && SelectDevalue.value == '全部'){
          amcfgStore.GetQuantityAlarmInfos(SelectCUvalue.value, '').then((res) => {
            result.value = res.result;
            FillTable()
          }).catch((err)=>{
            ErrorHandle(err)
          })
       }else if(SelectCUvalue.value !== '全部' && SelectDevalue.value !== '全部'){
        amcfgStore.GetQuantityAlarmInfos(SelectCUvalue.value, SelectDevalue.value).then((res) => {
          result.value = res.result;
          FillTable()
        }).catch((err)=>{
          ErrorHandle(err)
        })
       }
      }
    
      return {
        getclick,
        register,
        loading,
        handleShow,
        closeModal,
        columns1,
        columns2,
        columns3,
        data1,
        data2,
        data3,
        pagination,
        handleResizeColumn,
        CurrentType,
        handleChange,
        customRowTable1,
        customRowTable2,
        customRowTable3,
        SelectCUvalue,
        SelectCUoption,
        SelectDevalue,
        SelectDeoption,
        ChangeSelectCUvalue,
      };
    },
  });
</script>
<style scoped></style>
