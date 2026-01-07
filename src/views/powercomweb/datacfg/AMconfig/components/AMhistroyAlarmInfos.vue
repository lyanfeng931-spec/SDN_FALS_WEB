<script lang="ts">
import type { SelectProps, TableColumnsType } from 'ant-design-vue'
import type { Dayjs } from 'dayjs'
import { message, Modal } from 'ant-design-vue'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'
import { v4 as uuidv4 } from 'uuid'
import { computed, defineComponent, onMounted, reactive, ref, watch } from 'vue'

import * as XLSX from 'xlsx'
import { DelMilliseconds, ErrorHandle } from '@/common/common'
import DateChangeCompoent from '@/components/CustomCompoent/DateChangeCompoent.vue'
import { BasicModal, useModal, useModalInner } from '@/components/Modal'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import { useEcameraStore } from '@/store/modules/VideoCfgStore'
import { key } from '@/utils/http/axios/index'

import HisAlarmInfo from './HisAlarmInfo.vue'

dayjs.extend(duration) // 注册 duration 插件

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

  type RangeValue = [Dayjs, Dayjs]

export default defineComponent({
  components: { BasicModal, HisAlarmInfo, DateChangeCompoent },
  props: ['HAlarmInfo'],
  setup(props) {
    const IShowCX = ref(false)
    const checkedEndTime = ref(true)
    const QuantityStateMap = {
      CRITICAL: '紧急告警',
      MAJOR: '主要告警',
      MINOR: '次要告警',
      HINT: '提示告警',
      CLEAR: '正常',
    }
    const amcfgStore = AmcfgStore()
    const cameraStore = useEcameraStore()
    let VideoQID = [] as any
    const ISVideoClick = ref(false)
    const [registerHisAlarmInfo, { openModal: openHisAlarmInfo }] = useModal()
    const pagination = ref({
      current: 1,
      pageSize: 100,
      defaultPageSize: 100,
      pageSizeOptions: ['100', '150', '200', '300'],
      showSizeChanger: true,
    })
    function handleChange(p, filters, sorter) {
      // pagination.value.current = p.current;//当前也页码
      // pagination.value.pageSize = p.pageSize;//当前一页显示的数量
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
        minWidth: 100,
        maxWidth: 300,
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
        title: '量ID',
        dataIndex: 'QuantityID',
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityID.localeCompare(b.QuantityID),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
        width: 150,
        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '量名称',
        dataIndex: 'QuantityName',
        width: 150,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '量类型',
        dataIndex: 'QuantityTypeString',
        width: 80,
        align: 'center',
        ellipsis: true,
        resizable: true,
        minWidth: 100,
        maxWidth: 300,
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
          return `${record.QuantityValueString}${record.QuantityUnit}(←${record.QuantityOldValueString}${record.QuantityUnit})`
        },
        align: 'center',
        ellipsis: true,
        resizable: true,
        width: 200,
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
        width: 200,
        align: 'center',
        ellipsis: true,
        resizable: true,
        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '是否确认',
        dataIndex: 'QuantityAlarmAckFlag',
        width: 100,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityAlarmAckFlag.localeCompare(b.QuantityAlarmAckFlag),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '确认时间',
        dataIndex: 'QuantityAlarmAckTime',
        width: 140,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityAlarmAckTime.localeCompare(b.QuantityAlarmAckTime),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '确认信息',
        dataIndex: 'QuantityAlarmAckInfo',
        width: 140,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityAlarmAckInfo.localeCompare(b.QuantityAlarmAckInfo),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '是否有视频',
        dataIndex: 'ISvideo',
        width: 140,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.ISvideo.localeCompare(b.ISvideo),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        minWidth: 100,
        maxWidth: 300,
      },
    ])
    const paginationD = ref({
      current: 1,
      pageSize: 100,
      defaultPageSize: 100,
      pageSizeOptions: ['100', '150', '200', '300'],
      showSizeChanger: true,
    })
    function handleChange1(p, filters, sorter) {
      // paginationD.value.current = p.current;//当前也页码
      // paginationD.value.pageSize = p.pageSize;//当前一页显示的数量
      if (p.pageSize !== paginationD.value.pageSize) {
        paginationD.value.current = 1
      }
      else {
        paginationD.value.current = p.current
      }
      paginationD.value.pageSize = p.pageSize
    }
    const HiscolumnD = ref<TableColumnsType>([
      {
        title: '序号',
        dataIndex: 'key',
        width: 50,
        align: 'center',
        ellipsis: true,
        resizable: true,
        minWidth: 100,
        maxWidth: 300,
        customRender: (record) => {
          if (paginationD.value.current > 1) {
            return record.index + 1 + (paginationD.value.current - 1) * (paginationD.value.pageSize)
          }
          else {
            return record.index + 1
          }
        },
      },
      {
        title: '量ID',
        dataIndex: 'QuantityID',
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityID.localeCompare(b.QuantityID),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
        width: 150,
        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '量名称',
        dataIndex: 'QuantityName',
        width: 150,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '量类型',
        dataIndex: 'QuantityTypeString',
        width: 80,
        align: 'center',
        ellipsis: true,
        resizable: true,
        minWidth: 100,
        maxWidth: 300,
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
          return `${record.QuantityValueString}${record.QuantityUnit}(←${record.QuantityOldValueString}${record.QuantityUnit})`
        },
        align: 'center',
        ellipsis: true,
        resizable: true,
        width: 200,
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
        sortDirections: ['descend', 'ascend'],
        defaultSortOrder: 'descend',
      },
      {
        title: '告警原因',
        dataIndex: 'QuantityAlarmReason',
        width: 200,
        align: 'center',
        ellipsis: true,
        resizable: true,
        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '是否确认',
        dataIndex: 'QuantityAlarmAckFlag',
        width: 100,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityAlarmAckFlag.localeCompare(b.QuantityAlarmAckFlag),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '确认时间',
        dataIndex: 'QuantityAlarmAckTime',
        width: 140,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityAlarmAckTime.localeCompare(b.QuantityAlarmAckTime),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '确认信息',
        dataIndex: 'QuantityAlarmAckInfo',
        width: 140,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityAlarmAckInfo.localeCompare(b.QuantityAlarmAckInfo),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '是否有视频',
        dataIndex: 'ISvideo',
        width: 140,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.ISvideo.localeCompare(b.ISvideo),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        minWidth: 100,
        maxWidth: 300,
      },
    ])
    const paginationQ = ref({
      current: 1,
      pageSize: 100,
      defaultPageSize: 100,
      pageSizeOptions: ['100', '150', '200', '300'],
      showSizeChanger: true,
    })
    function handleChange2(p, filters, sorter) {
      // paginationQ.value.current = p.current;//当前也页码
      // paginationQ.value.pageSize = p.pageSize;//当前一页显示的数量
      if (p.pageSize !== paginationQ.value.pageSize) {
        paginationQ.value.current = 1
      }
      else {
        paginationQ.value.current = p.current
      }
      paginationQ.value.pageSize = p.pageSize
    }
    const HiscolumnQ = ref<TableColumnsType>([
      {
        title: '序号',
        dataIndex: 'key',
        width: 50,
        align: 'center',
        ellipsis: true,
        resizable: true,
        customRender: (record) => {
          if (paginationQ.value.current > 1) {
            return record.index + 1 + (paginationQ.value.current - 1) * (paginationQ.value.pageSize)
          }
          else {
            return record.index + 1
          }
        },
        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '量ID',
        dataIndex: 'QuantityID',
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityID.localeCompare(b.QuantityID),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        width: 150,
        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '量名称',
        dataIndex: 'QuantityName',
        width: 150,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '量类型',
        dataIndex: 'QuantityTypeString',
        width: 80,
        align: 'center',
        ellipsis: true,
        resizable: true,
        minWidth: 100,
        maxWidth: 300,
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
          return `${record.QuantityValueString}${record.QuantityUnit}(←${record.QuantityOldValueString}${record.QuantityUnit})`
        },
        align: 'center',
        ellipsis: true,
        resizable: true,
        width: 200,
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
        sorter: {
          compare: (a, b) => new Date(a.QuantityAlarmTime).getTime() - new Date(b.QuantityAlarmTime).getTime(),
        },
        sortDirections: ['descend', 'ascend'],
        defaultSortOrder: 'descend',
        minWidth: 100,
        maxWidth: 400,
      },
      {
        title: '告警原因',
        dataIndex: 'QuantityAlarmReason',
        width: 200,
        align: 'center',
        ellipsis: true,
        resizable: true,
        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '是否确认',
        dataIndex: 'QuantityAlarmAckFlag',
        width: 100,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityAlarmAckFlag.localeCompare(b.QuantityAlarmAckFlag),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '确认时间',
        dataIndex: 'QuantityAlarmAckTime',
        width: 140,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityAlarmAckTime.localeCompare(b.QuantityAlarmAckTime),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '确认信息',
        dataIndex: 'QuantityAlarmAckInfo',
        width: 140,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityAlarmAckInfo.localeCompare(b.QuantityAlarmAckInfo),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        minWidth: 100,
        maxWidth: 300,
      },
      {
        title: '是否有视频',
        dataIndex: 'ISvideo',
        width: 140,
        align: 'center',
        ellipsis: true,
        resizable: true,
        sorter: {
          compare: (a, b) => a.ISvideo.localeCompare(b.ISvideo),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

        minWidth: 100,
        maxWidth: 300,
      },
    ])
    const IsTableColumn = ref('')// 默认使用量层Table
    let RECHAlarmInfo = null as any
    let options = ref<SelectProps['options']>([]) as any
    const loading = ref(true)
    const [register, { setModalProps, closeModal }] = useModalInner()
    const HisTableData = ref<any[]>([])
    const valueobject = ref<string>('')
    const valuelevel1 = ref<string>('等于')
    const valuelevel2 = ref<string>('全部')
    const excelname = ref<string>('') as any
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
      (data, oldata) => {
        if (valuelevel2.value != '全部') {
          disabledpd.value = false
        }
        else {
          disabledpd.value = true
        }
        UpDateHisTableData()
      },
    )
    watch(
      () => valuelevel1.value,
      (data, oldata) => {
        UpDateHisTableData()
      },
    )
    // 统计和视频所关联的量ID
    function CountVideoQID() {
      VideoQID = []
      let YZDRelateQuantitys = cameraStore.GetYZDRelateQuantitys
      YZDRelateQuantitys.forEach((item) => {
        item.CUQuantityRelationInfos.forEach((CUitem) => {
          VideoQID.push(CUitem.CUQuantityID)
        })
      })
    }
    const DateKey = ref(0)
    let Apitimer = null as any
    let RecordTableData = [] as any
    function handleShow(visible: boolean) {
      if (visible) {
        checkedEndTime.value = true
        DateKey.value = DateKey.value + 1
        pagination.value.current = 1
        pagination.value.pageSize = 100
        paginationD.value.current = 1
        paginationD.value.pageSize = 100
        paginationQ.value.current = 1
        paginationQ.value.pageSize = 100
        Apitimer = null

        tcwidth.value = '75%'
        valuelevel1.value = '等于'
        valuelevel2.value = '全部'
        disabledpd.value = true
        HisTableData.value.length = 0
        HandleData(props.HAlarmInfo)
      }
    }
    function GetHisdate(data) {
      timeValue.value = data
    }
    function GetHisdateSerch() {
      valuelevel2.value = '全部'
      valuelevel1.value = '等于'
      message.loading({ content: '数据查询中。。。。。。', key: '1', duration: 15 })
      if (Apitimer)
        clearTimeout(Apitimer)
      state.selectedRowKeys = []
      HisTableData.value = []
      RecordTableData = []
      Apitimer = setTimeout(() => {
        CXclick()
      }, 1000)
    }

    function CXclick() {
      const begintime = timeValue.value[0].format('YYYY-MM-DD HH:mm:ss')
      const endtime = timeValue.value[1].format('YYYY-MM-DD HH:mm:ss')
      const { CUID, DeviceID, QuantityID } = RECHAlarmInfo
      pagination.value.current = 1
      pagination.value.pageSize = 100
      paginationD.value.current = 1
      paginationD.value.pageSize = 100
      paginationQ.value.current = 1
      paginationQ.value.pageSize = 100
      let list = {}
      if (IsTableColumn.value == 'CU' || IsTableColumn.value == 'root') {
        list = {
          CUID: valueobject.value,
          StartTime: begintime,
          EndTime: endtime,
          UseEndTime: checkedEndTime.value,
        }
      }
      else if (IsTableColumn.value == 'Device') {
        list = {
          CUID,
          DeviceID,
          StartTime: begintime,
          EndTime: endtime,
          UseEndTime: checkedEndTime.value,
        }
      }
      else {
        list = {
          CUID,
          DeviceID,
          QuantityID,
          StartTime: begintime,
          EndTime: endtime,
          UseEndTime: checkedEndTime.value,
        }
      }
      amcfgStore.GetHisAlarmInfos(list).then((res) => {
        message.success({ content: '历史告警查询成功', key: '1' })
        let HisdataInfos = res.result
        if (HisdataInfos.length != 0) {
          let IDs = {
            QuantityIDs: [...new Set(HisdataInfos.map(item => item.QuantityID))],
          }
          amcfgStore.GetQuantityInfosFormIDs(IDs).then((resIDS) => {
            for (let i = 0; i < HisdataInfos.length; i++) {
              let CurerrentQ = resIDS.result.find(item => item.QuantityID === HisdataInfos[i].QuantityID)
              if (CurerrentQ) {
                HisTableData.value.push({
                  key: uuidv4(),
                  QuantityValue: HisdataInfos[i].QuantityValue,
                  AlarmUUID: HisdataInfos[i].AlarmUUID,
                  CUID: HisdataInfos[i].CUID,
                  DeviceID: HisdataInfos[i].DeviceID,
                  QuantityID: HisdataInfos[i].QuantityID,
                  QuantityName: HisdataInfos[i].QuantityName,
                  QuantityTypeString: CurerrentQ.QuantityTypeString,
                  QuantityUnit: HisdataInfos[i].QuantityUnit,
                  QuantityValueString: HisdataInfos[i].QuantityValueString,
                  QuantityDuration: formatDurationComprehensive(dayjs(HisdataInfos[i].QuantityOldAlarmTime), dayjs(HisdataInfos[i].QuantityAlarmTime)),
                  QuantityOldValueString: HisdataInfos[i].QuantityOldValueString,
                  QuantityStateString: HisdataInfos[i].QuantityStateString,
                  QuantityAlarmTime: DelMilliseconds(HisdataInfos[i].QuantityAlarmTime),
                  QuantityAlarmReason: HisdataInfos[i].QuantityAlarmReason,
                  QuantityAlarmAckFlag: HisdataInfos[i].QuantityAlarmAckFlag == true ? '是' : '否', // CurerrentQ.QuantityAlarmAckFlag == true ? '是' : '否',
                  QuantityAlarmAckTime: DelMilliseconds(HisdataInfos[i].QuantityAlarmAckTime), // DelMilliseconds(CurerrentQ.QuantityAlarmAckTime),
                  QuantityAlarmAckInfo: HisdataInfos[i].QuantityAlarmAckInfo, // CurerrentQ.QuantityAlarmAckInfo,
                  QuantityOldValue: HisdataInfos[i].QuantityOldValue,
                  AlertLevel: QuantityStateMap[CurerrentQ.AlertLevel],
                  QuantityAlarmClearTime: DelMilliseconds(CurerrentQ.QuantityAlarmClearTime), // DelMilliseconds(CurerrentQ.QuantityAlarmClearTime),
                  QuantityUpValue: CurerrentQ.UpValue,
                  QuantityUpReconverValue: CurerrentQ.UpReconverValue,
                  QuantityUpAlarmLevel: QuantityStateMap[CurerrentQ.UpAlarmLevel],
                  QuantityUp2Value: CurerrentQ.Up2Value,
                  QuantityUp2ReconverValue: CurerrentQ.Up2ReconverValue,
                  QuantityUp2AlarmLevel: QuantityStateMap[CurerrentQ.Up2AlarmLevel],
                  QuantityLowValue: CurerrentQ.LowValue,
                  QuantityLowReconverValue: CurerrentQ.LowReconverValue,
                  QuantityLowAlarmLevel: QuantityStateMap[CurerrentQ.LowAlarmLevel],
                  QuantityLow2Value: CurerrentQ.Low2Value,
                  QuantityLow2ReconverValue: CurerrentQ.Low2ReconverValue,
                  QuantityLow2AlarmLevel: QuantityStateMap[CurerrentQ.Low2AlarmLevel],
                  QuantityAlertTrigger: CurerrentQ.AlertTrigger,
                  QuantityAlert0Show: CurerrentQ.Alert0Show,
                  QuantityAlert1Show: CurerrentQ.Alert1Show,
                  QuantityAlertLevel: AlarmMap[CurerrentQ.AlertLevel],
                  QuantityOldStateString: HisdataInfos[i].QuantityOldStateString,
                  QuantityOldAlarmTime: DelMilliseconds(HisdataInfos[i].QuantityOldAlarmTime),
                  ISvideo: '无',
                })
              }
              if (i == HisdataInfos.length - 1) {
                cameraStore.getAlarmRecordList(list).then((res1) => {
                  let result = res1?.result
                  if (result.length > 0) {
                    for (let m = 0; m < result.length; m++) {
                      let HisTableDataItem = HisTableData.value.find(item => item.QuantityID === result[m].CUQuantityID)
                      if (HisTableDataItem) {
                        if (result[m].RecordVideoFileNames.length > 0) {
                          HisTableDataItem.ISvideo = '有'
                        }
                      }
                    }
                  }
                }).catch((err) => {
                  ErrorHandle(err)
                })
                RecordTableData = HisTableData.value
              }
            }
          }).catch((err) => {
            ErrorHandle(err)
          })
        }
        else {
          message.info({ content: '查询结果为空,当前时间没有历史告警信息', key: '1' })
        }
        IShowCX.value = true
      }).catch((err) => {
        IShowCX.value = true
        ErrorHandle(err)
      })
    }
    function UpDateHisTableData() {
      // RecordTableData
      let AlarmMap = { 提示告警: 0, 次要告警: 1, 主要告警: 2, 紧急告警: 3 }
      if (valuelevel1.value == '等于') {
        if (valuelevel2.value == '全部') {
          HisTableData.value = RecordTableData
        }
        else {
          HisTableData.value = RecordTableData.filter(item => item.QuantityStateString == valuelevel2.value)
        }
      }
      else if (valuelevel1.value == '大于') {
        if (valuelevel2.value == '全部') {
          HisTableData.value = RecordTableData
        }
        else {
          HisTableData.value = RecordTableData.filter(item => AlarmMap[item.QuantityStateString] > AlarmMap[valuelevel2.value])
        }
      }
      else if (valuelevel1.value == '大于等于') {
        if (valuelevel2.value == '全部') {
          HisTableData.value = RecordTableData
        }
        else {
          HisTableData.value = RecordTableData.filter(item => AlarmMap[item.QuantityStateString] >= AlarmMap[valuelevel2.value])
        }
      }
    }

    function HandleData(newdata) {
      console.log('传递给窗口的数据', newdata)
      options.value = []
      const { QuantityID, QuantityName, DeviceID, DeviceName, CUID, CUName, ISVideo } = newdata
      RECHAlarmInfo = newdata
      if (QuantityID) { // 量层
        // CountVideoQID()
        if (ISVideo == '无') {
          ISVideoClick.value = true
        }
        else {
          ISVideoClick.value = false
        }
        valueobject.value = QuantityID
        titlesz.value = `${QuantityName}-----历史告警查询`
        options.value.push({
          value: QuantityID,
          label: `${QuantityID}[${QuantityName}]`,
        })
        IsTableColumn.value = 'Quanity'
      }
      else if (DeviceID) { // 设备层
        IsTableColumn.value = 'Device'
        valueobject.value = DeviceID
        titlesz.value = `${DeviceName}-----历史告警查询`
        options.value.push({
          value: DeviceID,
          label: `${DeviceID}[${DeviceName}]`,
        })
      }
      else if (CUID) { // 采集单元层
        IsTableColumn.value = 'CU'
        valueobject.value = CUID
        titlesz.value = `${CUName}-----历史告警查询`
        options.value.push({
          value: CUID,
          label: `${CUID}[${CUName}]`,
        })
      }
      else { // 根节点
        IsTableColumn.value = 'root'
        for (let i = 0; i < amcfgStore.getCollectUnitInfo.length; i++) {
          options.value.push({
            value: (amcfgStore.getCollectUnitInfo[i] as any).CUID,
            label: `[${(amcfgStore.getCollectUnitInfo[i] as any).CUName}  (${(amcfgStore.getCollectUnitInfo[i] as any).CUID})]`,
          })
        }
        valueobject.value = options.value[0].value
        RECHAlarmInfo = { CUID: valueobject.value }
      }
      setTimeout(() => {
        GetHisdateSerch()
      }, 500)
    }

    function scclick() {
      excelname.value = `${RECHAlarmInfo.QuantityName}历史告警统计表${dayjs().format('YYYY-MM-DD')}`
      const titleArr = [] as any
      let Data = [] as any
      if (HisTableData.value.length > 0) {
        if (IsTableColumn.value == 'CU') {
          for (let i = 0; i < Hiscolumn.value.length; i++) {
            titleArr.push(Hiscolumn.value[i].title)
          }
        }
        else if (IsTableColumn.value == 'Device') {
          for (let i = 0; i < HiscolumnD.value.length; i++) {
            titleArr.push(HiscolumnD.value[i].title)
          }
        }
        else {
          for (let i = 0; i < HiscolumnQ.value.length; i++) {
            titleArr.push(HiscolumnQ.value[i].title)
          }
        }
        message.info({ content: '输出到EXCEL中，请稍等。。。', key, duration: 500 })

        for (let i = 0; i < HisTableData.value.length; i++) {
          const {
            ISvideo,
            QuantityOldStateString,
            QuantityOldValueString,
            QuantityDuration,
            QuantityAlarmAckFlag,
            QuantityAlarmAckTime,
            QuantityAlarmAckInfo,
            QuantityID,
            QuantityName,
            QuantityTypeString,
            QuantityValueString,
            QuantityStateString,
            QuantityUnit,
            QuantityAlarmTime,
            QuantityAlarmReason,
            QuantityOldAlarmTime,
          } = HisTableData.value[i]
          Data.push(
            {
              key: i + 1,
              QuantityID,
              QuantityName,
              QuantityTypeString,
              QuantityStateString: `${QuantityStateString}(←${QuantityOldStateString})`,
              QuantityValueString: `${QuantityValueString}${QuantityUnit}(←${QuantityOldValueString}${QuantityUnit})`,
              QuantityAlarmTime: `${QuantityAlarmTime}(←${QuantityOldAlarmTime})(${QuantityDuration})`,
              QuantityAlarmReason,
              QuantityAlarmAckFlag,
              QuantityAlarmAckTime,
              QuantityAlarmAckInfo,
              ISvideo,
            },
          )
          if (i == HisTableData.value.length - 1) {
            exportExcel(Data, excelname.value, titleArr, 'sheetName') // 数据，文件名，表头，表名
          }
        }
      }
      else {
        message.error('导出失败,当前列表无告警记录！')
      }
    }

    function exportExcel(json, name, titleArr, sheetName) {
      let data = []
      let keyArray = []
      const getLength = function (obj) {
        let count = 0
        for (let i in obj) {
          if (obj.hasOwnProperty(i)) {
            count++
          }
        }
        return count
      }
      for (const key1 in json) {
        if (json.hasOwnProperty(key1)) {
          const element = json[key1]
          let rowDataArray = []
          for (const key2 in element) {
            if (element.hasOwnProperty(key2)) {
              const element2 = element[key2]
              rowDataArray.push(element2)
              if (keyArray.length < getLength(element)) {
                keyArray.push(key2)
              }
            }
          }
          data.push(rowDataArray)
        }
      }
      data.splice(0, 0, keyArray, titleArr)
      const ws = XLSX.utils.aoa_to_sheet(data)
      const wb = XLSX.utils.book_new()
      let wsrows = [{ hidden: true }]
      ws['!rows'] = wsrows
      XLSX.utils.book_append_sheet(wb, ws, sheetName)
      XLSX.writeFile(wb, `${name}.xlsx`)
      message.success({ content: '输出到EXCEL完成!', key })
    }
    function ShowAlarmInfo() {
      setTimeout(() => {
        openHisAlarmInfo(true)
      }, 200)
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
      IShowCX,
      rightClick,
      rowSelection,
      ShowAlarmInfo,
      register,
      loading,
      handleShow,
      closeModal,
      CXclick,
      scclick,
      valueobject,
      timeValue,
      pagination,
      paginationQ,
      paginationD,
      valuelevel1,
      valuelevel2,
      HisTableData,
      HiscolumnD,
      HiscolumnQ,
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
      IsTableColumn,
      handleChange,
      handleChange1,
      handleChange2,
      registerHisAlarmInfo,
      Record_data,
      ISVideoClick,
      GetHisdate,
      GetHisdateSerch,
      DateKey,
      checkedEndTime,
    }
  },
})
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="历史量告警查询"
    width="80%"
    :min-height="630"
    :use-wrapper="true"
    wrap-class-name="DefaultModal"
    :centered="true"
    @register="register"
    @visible-change="handleShow"
  >
    <div class="lhx_HistoryModal" style="padding: 16px">
      <div style="width: 100%; min-width: 680px; height: 100px">
        <div style="display:flex;width:100%;height:40%;align-items: center">
          <DateChangeCompoent :key="DateKey" :IShowCX="IShowCX" style="width:60%;height:100%;" @get-hisdate="GetHisdate" @get-hisdate-serch="GetHisdateSerch" />
          <a-checkbox v-model:checked="checkedEndTime">
            是否使用结束时间
          </a-checkbox>
        </div>
        <div style="width:100%;height:40%;display:flex;align-items: center;">
          <div>对象：</div>
          <a-select
            v-model:value="valueobject"
            :options="options"
            show-search
            style="width:20%"
          />

          <div style="margin-left:2%">
            告警级别：
          </div>
          <a-select
            v-model:value="valuelevel1"
            :disabled="disabledpd"
          >
            <a-select-option value="等于" />
            <a-select-option value="大于" />
            <a-select-option value="大于等于" />
          </a-select>
          <a-select
            v-model:value="valuelevel2"
            style="width:8%"
          >
            <a-select-option value="全部" />
            <a-select-option value="紧急告警" />
            <a-select-option value="主要告警" />
            <a-select-option value="次要告警" />
            <a-select-option value="提示告警" />
            <!-- <a-select-option value="事件告警"></a-select-option> -->
          </a-select>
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
        <!-- <a-button class="lhx_HistoryModalcxbtn rangeButtonSelect" @click="CXclick()">查询</a-button> -->
      </div>
      <div v-if="IsTableColumn === 'CU' || IsTableColumn === 'root'" class="wk_HistoryModalcard2 DefaultTable">
        <a-dropdown :trigger="['contextmenu']">
          <div>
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
          <template #overlay>
            <a-menu>
              <a-menu-item @click="ShowAlarmInfo">
                详细信息
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
      <div v-if="IsTableColumn === 'Device'" class="wk_HistoryModalcard2 DefaultTable">
        <a-dropdown :trigger="['contextmenu']">
          <div>
            <a-table
              :columns="HiscolumnD"
              :data-source="HisTableData"
              :scroll="{ y: 450 }"
              :pagination="paginationD"
              size="small"
              bordered
              :custom-row="rightClick"
              @resize-column="handleResizeColumn"
              @change="handleChange1"
            />
          </div>
          <template #overlay>
            <a-menu>
              <a-menu-item @click="ShowAlarmInfo">
                详细信息
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
      <div v-if="IsTableColumn === 'Quanity'" class="wk_HistoryModalcard2 DefaultTable">
        <a-dropdown :trigger="['contextmenu']">
          <div>
            <a-table
              :columns="HiscolumnQ"
              :data-source="HisTableData"
              :scroll="{ y: 450 }"
              :pagination="paginationQ"
              size="small"
              bordered
              :custom-row="rightClick"
              @resize-column="handleResizeColumn"
              @change="handleChange2"
            />
          </div>
          <template #overlay>
            <a-menu>
              <a-menu-item @click="ShowAlarmInfo">
                详细信息
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
    </div>
    <template #footer>
      <a-button type="primary" @click="scclick()">
        输出到EXCEL
      </a-button>
      <!-- <a-button type="primary" :disabled="ISVideoClick">视频</a-button> -->
    </template>
  </BasicModal>
  <HisAlarmInfo :Record_data="Record_data" @register="registerHisAlarmInfo" />
</template>

<style scoped></style>
