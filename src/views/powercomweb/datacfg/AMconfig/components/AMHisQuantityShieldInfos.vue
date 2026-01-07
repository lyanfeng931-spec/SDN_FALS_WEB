<script lang="ts">
import type { SelectProps, TableColumnsType } from 'ant-design-vue'
import type { Dayjs } from 'dayjs'
import { message, Modal } from 'ant-design-vue'
import dayjs from 'dayjs'
import { v4 as uuidv4 } from 'uuid'
import { computed, defineComponent, onMounted, reactive, ref, watch } from 'vue'
import { DelMilliseconds, ErrorHandle } from '@/common/common'
import { SjKey } from '@/components/Application/src/AlarmDistribution'
import DateChangeCompoent from '@/components/CustomCompoent/DateChangeCompoent.vue'
import { BasicModal, useModal, useModalInner } from '@/components/Modal'
import { AmcfgStore } from '@/store/modules/amconfigStore'

  type RangeValue = [Dayjs, Dayjs]

export default defineComponent({
  components: { BasicModal, DateChangeCompoent },
  props: ['HAlarmInfo', 'IShieldparm'],
  setup(props) {
    let RecordDeoption = ref([]) as any
    const SjKeysl = SjKey()
    const amcfgStore = AmcfgStore()
    const SelectCUvalue = ref('全部')
    const SelectCUoption = ref([]) as any
    const SelectDevalue = ref('全部')
    const SelectDeoption = ref([]) as any
    const checkedEndTime = ref(true)
    const QuantityStateMap = {
      CRITICAL: '紧急告警',
      MAJOR: '主要告警',
      MINOR: '次要告警',
      HINT: '提示告警',
      CLEAR: '正常',
    }
    const pagination = ref({
      current: 1,
      pageSize: 100,
      defaultPageSize: 100,
      pageSizeOptions: ['100', '150', '200', '300'],
      showSizeChanger: true,
    })
    function handleChange(p, filters, sorter) {
      if (p.pageSize !== pagination.value.pageSize) {
        pagination.value.current = 1
      }
      else {
        pagination.value.current = p.current
      }
      pagination.value.pageSize = p.pageSize
    }
    const AlarmMap = {
      CRITICAL: '紧急告警',
      MAJOR: '主要告警',
      MINOR: '次要告警',
      HINT: '提示告警',
      UNKNOWN: '未知',
      CLEAR: '正常',
    }
    const Hiscolumn = ref<TableColumnsType>([
      {
        title: '序号',
        dataIndex: 'key',
        width: 50,
        align: 'center',
        ellipsis: true,
        resizable: true,
        maxWidth: 100,
        customRender: (record) => {
          if (pagination.value.current > 1) {
            return record.index + 1 + (pagination.value.current - 1) * (pagination.value.pageSize)
          }
          else {
            return record.index + 1
          }
        },
      },
      {
        title: '数据集ID',
        dataIndex: 'DataSetID',
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.GroupID.localeCompare(b.GroupID),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
        width: 80,
        minWidth: 80,
        maxWidth: 300,
      },
      {
        title: '用户名',
        dataIndex: 'UserName',
        width: 80,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.UserName.localeCompare(b.UserName),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
        minWidth: 80,
        maxWidth: 300,
      },
      {
        title: '采集单元ID',
        dataIndex: 'CUID',
        width: 100,
        align: 'center',
        ellipsis: true,
        resizable: true,
        minWidth: 100,
        maxWidth: 300,
        sorter: {
          compare: (a, b) => a.CUID.localeCompare(b.CUID),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '设备ID',
        dataIndex: 'DeviceID',
        align: 'center',
        ellipsis: true,
        resizable: true,
        width: 100,
        minWidth: 100,
        maxWidth: 300,
        sorter: {
          compare: (a, b) => a.DeviceID.localeCompare(b.DeviceID),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '量ID',
        dataIndex: 'QuantityID',
        align: 'center',
        ellipsis: true,
        resizable: true,
        width: 200,
        minWidth: 200,
        maxWidth: 300,
        sorter: {
          compare: (a, b) => a.QuantityID.localeCompare(b.QuantityID),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '量名称',
        dataIndex: 'QuantityName',
        align: 'center',
        ellipsis: true,
        resizable: true,
        width: 200,
        minWidth: 200,
        maxWidth: 300,
        sorter: {
          compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '屏蔽状态',
        dataIndex: 'ShieldState',
        width: 100,
        align: 'center',
        ellipsis: true,
        resizable: true,
        minWidth: 100,
        maxWidth: 300,
        sorter: {
          compare: (a, b) => a.ShieldState.localeCompare(b.ShieldState),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

      },
      {
        title: '时间',
        dataIndex: 'ShieldTime',
        width: 120,
        align: 'center',
        sorter: {
          compare: (a, b) => a.ShieldTime.localeCompare(b.ShieldTime),
          multiple: 100,
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },

    ])
    let RECHAlarmInfo = null as any
    let options = ref<SelectProps['options']>([]) as any
    const loading = ref(true)
    const [register, { setModalProps, closeModal }] = useModalInner()
    const HisTableData = ref([]) as any
    const valueobject = ref<string>('')
    const valuelevel1 = ref<string>('等于')
    const valuelevel2 = ref<string>('全部')
    const disabledpd = ref<boolean>(true)
    // let hisquantityl;

    const timeValue = ref<RangeValue>() as any
    const tableHeight = ref()

    const titlesz = ref<string>('历史告警查询')
    const datatpd = ref(1)
    const tcwidth = ref<string>('850px')
    const timeoutnum = ref<number>(30)
    watch(
      () => valuelevel2.value,
      () => {
        if (valuelevel2.value != '全部') {
          disabledpd.value = false
        }
        else {
          disabledpd.value = true
        }
      },
    )
    // 统计和视频所关联的量ID
    const DateKey = ref(0)
    let Apitimer = null as any
    const IShowCX = ref(false)
    function handleShow(visible: boolean) {
      if (visible) {
        IShowCX.value = false
        checkedEndTime.value = true
        DateKey.value = DateKey.value + 1
        pagination.value.current = 1
        pagination.value.pageSize = 100
        Apitimer = null

        tcwidth.value = '75%'
        valuelevel1.value = '等于'
        valuelevel2.value = '全部'
        HisTableData.value.length = 0
        setTimeout(() => {
          GetHisdateSerch()
        }, 500)
        HandleData(props.HAlarmInfo)
      }
    }
    function HandleData(newdata) {
      options.value = []
      const { QuantityID, QuantityName, DeviceID, DeviceName, CUID, CUName, ISVideo } = newdata
      RECHAlarmInfo = newdata
      valueobject.value = QuantityID
      titlesz.value = `${QuantityName}-----历史告警查询`
      if (props.IShieldparm) {
        options.value.push({
          value: QuantityID,
          label: `${QuantityID}[${QuantityName}]`,
        })
      }
      else {
        SelectCUoption.value = [{ value: '全部', lable: '全部' }]
        RecordDeoption = [{ value: '全部', lable: '全部' }]
        FillSelect()
        let cuIDcutype = SjKeysl.getcuIDcutype
        if (cuIDcutype[1] == 'root') {
          SelectCUvalue.value = '全部'
          SelectDevalue.value = '全部'
        }
        else if (cuIDcutype[1] == 'unit') {
          SelectCUvalue.value = cuIDcutype[0]
          SelectDevalue.value = '全部'
          ChangeSelectCUvalue(cuIDcutype[0])
        }
        else if (cuIDcutype[1] == 'device') {
          SelectCUvalue.value = cuIDcutype[2]
          ChangeSelectCUvalue(cuIDcutype[2])
          SelectDevalue.value = cuIDcutype[0]
        }
      }
    }
    function ChangeSelectCUvalue(e) {
      SelectDeoption.value = RecordDeoption.filter(item => item.CUID == e)
      SelectDeoption.value.unshift({ value: '全部', lable: '全部' })
      SelectDevalue.value = '全部'
    }
    function FillSelect() {
      for (let i = 0; i < amcfgStore.getCollectUnitInfo.length; i++) {
        SelectCUoption.value.push(
          {
            value: (amcfgStore.getCollectUnitInfo[i] as any).CUID,
            label: `[${(amcfgStore.getCollectUnitInfo[i] as any).CUName}  (${(amcfgStore.getCollectUnitInfo[i] as any).CUID})]`,
          },
        )
        let device = (amcfgStore.getCollectUnitInfo[i] as any).children as any
        for (let j = 0; j < device.length; j++) {
          RecordDeoption.push(
            {
              value: device[j].DeviceID,
              label: `[${device[j].DeviceName}  (${device[j].DeviceID})]`,
              CUID: amcfgStore.getCollectUnitInfo[i].CUID,
            },
          )
        }
      }
      SelectDeoption.value = RecordDeoption
    }
    function GetHisdate(data) {
      timeValue.value = data
    }
    function GetHisdateSerch() {
      message.loading({ content: '数据查询中。。。。。。', key: '1', duration: 15 })
      if (Apitimer)
        clearTimeout(Apitimer)
      state.selectedRowKeys = []
      HisTableData.value = []
      Apitimer = setTimeout(() => {
        CXclick()
      }, 1000)
    }

    async function CXclick() {
      HisTableData.value = []
      const begintime = timeValue.value[0].format('YYYY-MM-DD HH:mm:ss')
      const endtime = timeValue.value[1].format('YYYY-MM-DD HH:mm:ss')
      const { CUID, DeviceID, QuantityID } = RECHAlarmInfo
      pagination.value.current = 1
      pagination.value.pageSize = 100
      let list = {}
      if (props.IShieldparm) {
        list = {
          // GroupID: localStorage.getItem('GroupID'),
          // UserName: localStorage.getItem('UserName'),
          // DataSetID: localStorage.getItem('DataSetID'),
          CUID,
          DeviceID,
          QuantityID,
          StartTime: begintime,
          EndTime: endtime,
          UseEndTime: checkedEndTime.value,
        }
      }
      else {
        list = {
          // GroupID: localStorage.getItem('GroupID'),
          // UserName: localStorage.getItem('UserName'),
          // DataSetID: localStorage.getItem('DataSetID'),
          CUID: (SelectCUvalue.value == '全部') ? '' : SelectCUvalue.value,
          DeviceID: (SelectDevalue.value == '全部') ? '' : SelectDevalue.value,
          QuantityID: '',
          StartTime: begintime,
          EndTime: endtime,
          UseEndTime: checkedEndTime.value,
        }
      }
      const result = await amcfgStore.GetHisQuantityShieldInfos(list)
      if (result.length > 0) {
        message.success({ content: '查询成功', key: '1' })
        for (let i = 0; i < result.length; i++) {
          result[i].key = uuidv4()
          result[i].ShieldState = (result[i].ShieldState == true) ? '屏蔽' : '取消屏蔽'
          result[i].ShieldTime = DelMilliseconds(result[i].ShieldTime)
          HisTableData.value.push(result[i])
        }
      }
      else {
        // message.destroy()
        message.success({ content: '查询结果为空，当前时间段无屏蔽量', key: '1' })
      }
      IShowCX.value = true
    }

    function scclick() {
      closeModal()
    }
    const state = reactive<{
      selectedRowKeys: []
    }>({
      selectedRowKeys: [],
    }) as any

    const Record_data = ref([]) as any
    const rowSelection = computed(() => {
      return {
        getCheckboxProps: () => ({
          style: { display: 'none' },
        }),
        hideSelectAll: true,
        columnWidth: 0,
        selectedRowKeys: state.selectedRowKeys,
        onChange: (selectedRowKeys, record) => {
          state.selectedRowKeys = selectedRowKeys
        },
      }
    })
    const selectRow = (record) => {
      let selectedRowKeys = [...state.selectedRowKeys]
      state.selectedRowKeys = [record.key]
    }
    const rightClick = computed(() => (record) => {
      return {
        onContextmenu: (event) => {
          Record_data.value = record
          event.preventDefault()
          selectRow(record)
        },
        onClick: () => {
          Record_data.value = record
          selectRow(record)
        },
      }
    })
    return {
      rightClick,
      rowSelection,
      register,
      loading,
      handleShow,
      closeModal,
      CXclick,
      scclick,
      valueobject,
      timeValue,
      pagination,
      valuelevel1,
      valuelevel2,
      HisTableData,
      Hiscolumn,
      disabledpd,
      options,
      handleResizeColumn: (w, col) => {
        col.width = w
      },
      tableHeight,
      titlesz,
      datatpd,
      tcwidth,
      dayjs,
      timeoutnum,
      handleChange,
      Record_data,
      GetHisdate,
      GetHisdateSerch,
      DateKey,
      checkedEndTime,
      SelectCUvalue,
      SelectCUoption,
      SelectDevalue,
      SelectDeoption,
      ChangeSelectCUvalue,
      IShowCX,
    }
  },
})
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="历史屏蔽量"
    width="80%"
    :min-height="630"
    :use-wrapper="true"
    wrap-class-name="DefaultModal"
    :centered="true"
    @register="register"
    @visible-change="handleShow"
  >
    <div class="lhx_HistoryModal" style="padding: 16px">
      <div style="width: 100%; min-width: 680px; height: 82px">
        <div style="display:flex;width:100%;align-items: center">
          <DateChangeCompoent :key="DateKey" :IShowCX="IShowCX" style="width:60%;height:100%;" @get-hisdate="GetHisdate" @get-hisdate-serch="GetHisdateSerch" />
          <a-checkbox v-model:checked="checkedEndTime">
            是否使用结束时间
          </a-checkbox>
        </div>

        <div v-if="IShieldparm" compact style="position: absolute; top: 40px;height:50px;display:flex;align-items: center;">
          <div>对象：</div>
          <a-select
            v-model:value="valueobject"
            :options="options"
            show-search
            class="lhx_HistoryModalselect1"
          />
          <input
            class="lhx_HistoryModalobject2"
            type="text"
            value="告警级别："
            onfocus="this.blur()"
            style="display: none"
          >
          <a-select
            v-model:value="valuelevel1"
            class="lhx_HistoryModalselect2"
            :disabled="disabledpd"
            style="display: none"
          >
            <a-select-option value="等于" />
            <a-select-option value="大于" />
            <a-select-option value="大于等于" />
          </a-select>
          <a-select
            v-model:value="valuelevel2"
            class="lhx_HistoryModalselect2"
            style="display: none"
          >
            <a-select-option value="全部" />
            <a-select-option value="紧急告警" />
            <a-select-option value="主要告警" />
            <a-select-option value="次要告警" />
            <a-select-option value="提示告警" />
            <a-select-option value="事件告警" />
          </a-select>
        </div>
        <div v-else style="width:100%;height:50px;display:flex;align-items: center;">
          <div>采集单元ID：</div>
          <a-select
            ref="select"
            v-model:value="SelectCUvalue"
            style="width:270px"
            :options="SelectCUoption"
            @change="ChangeSelectCUvalue"
          />
          <div style="margin-left:2%">
            设备ID：
          </div>
          <a-select
            ref="select"
            v-model:value="SelectDevalue"
            style="width:320px"
            :options="SelectDeoption"
          />
        </div>
        <a-input
          :bordered="false"
          class="lhx_HistoryModalobject3"
          value="超时时间："
          onfocus="this.blur()"
          style="display: none"
        />
        <a-input
          v-model:value="timeoutnum"
          class="lhx_HistoryModalselect3"
          style="display: none"
        />
      </div>
      <div class="wk_HistoryModalcard2 DefaultTable">
        <a-table
          :columns="Hiscolumn"
          :data-source="HisTableData"
          :scroll="{ y: 450 }"
          :pagination="pagination"
          size="small"
          bordered
          :custom-row="rightClick"
          @resize-column="handleResizeColumn"
          @change="handleChange"
        />
      </div>
    </div>
    <template #footer>
      <a-button type="error" @click="scclick()">
        关闭
      </a-button>
    </template>
  </BasicModal>
</template>

<style scoped></style>
