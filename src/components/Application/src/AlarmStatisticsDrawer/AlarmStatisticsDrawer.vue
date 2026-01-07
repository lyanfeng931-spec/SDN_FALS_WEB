<script lang="tsx" setup>
import type { Dayjs } from 'dayjs'
import type { VxePagerEvents } from 'vxe-pc-ui'
import type { VxeTableEvents, VxeTablePropTypes } from 'vxe-table'
import type { CountInfo, RowVO } from './types'
import dayjs from 'dayjs'
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getRelateQuantity } from '@/api/ecamera/ecamera'
import { getAreaWithAlarm, getInvalidQuantityInfos, getQuantityAlarmCount, getQuantityAlarmInfos, getStationWithAlarm } from '@/api/econf/econf'
import { TreeNodeStateEnum } from '@/api/sys/system.model'
import createOrderIcon from '@/assets/icons/创建工单.svg?raw'
import historyIcon from '@/assets/icons/历史告警.svg?raw'
import curveIcon from '@/assets/icons/历史曲线.svg?raw'
import blockIcon from '@/assets/icons/告警屏蔽.svg?raw'
import ackIcon from '@/assets/icons/告警确认.svg?raw'
import videoIcon from '@/assets/icons/告警视频.svg?raw'
import goAreaIcon from '@/assets/icons/跳转地区.svg?raw'
import goRoomIcon from '@/assets/icons/跳转机房.svg?raw'
import goStatIcon from '@/assets/icons/跳转站点.svg?raw'
import goDeviceIcon from '@/assets/icons/跳转设备.svg?raw'
import { DeviceTypeMap, ErrorHandle } from '@/common/common'
import { BasicDrawer, useDrawerInner } from '@/components/Drawer'
import { useModal } from '@/components/Modal'
import { useGo } from '@/hooks/web/usePage'
import { useWS } from '@/hooks/webscoket'
import { useSystemStore } from '@/store/modules/system'
import { transformIdToPath, transformPathToId } from '@/utils/pathIdTransform'
import { getPrefixConfig } from '@/utils/vxeMenu'
import AMAckQuantityAlarms from '@/views/powercomweb/datacfg/AMconfig/components/AMAckQuantityAlarms.vue'
import AMHisQuantityShieldInfos from '@/views/powercomweb/datacfg/AMconfig/components/AMHisQuantityShieldInfos.vue'
import AMhistroyAlarmInfos from '@/views/powercomweb/datacfg/AMconfig/components/AMhistroyAlarmInfos.vue'
import AMhistroyCurve from '@/views/powercomweb/datacfg/AMconfig/components/AMhistroyCurve.vue'
import QuantityShieldInfosModal from '@/views/powercomweb/datacfg/AMconfig/components/QuantityShieldInfosMoadl.vue'
import HisCalculatedamountAlarm from '@/views/powercomweb/datacfg/EpolicycfgInstances/components/HisCalculatedamountAlarm.vue'
import HistoryAlarmVideo from '../HistoryAlarmVideo.vue'
import { formatName } from './shared'
import WorkOrderModal from './WorkOrderModal.vue'

const [registerMConfirm, { openModal: openModal1 }] = useModal()
const [registerQuantityShieldInfosModal, { openModal: openModal2 }] = useModal()
const [registerHisAlarmModal, { openModal: openModal3 }] = useModal()
const [registerHisCalcAlarmModal, { openModal: openModal4 }] = useModal()
const [registerAMHisQuantityShieldInfos, { openModal: openModal5 }] = useModal()
const [registerHistoryCurve, { openModal: openModal6 }] = useModal()
const [registerHistoryAlarmVideo, { openModal: openAlarmVideo }] = useModal()

const originalQuantityStateMap = [
  {
    label: TreeNodeStateEnum.nsCritical,
    value: 'CRITICAL',
  },
  {
    label: TreeNodeStateEnum.nsMajor,
    value: 'MAJOR',
  },
  {
    label: TreeNodeStateEnum.nsMinor,
    value: 'MINOR',
  },
  {
    label: TreeNodeStateEnum.nsHint,
    value: 'HINT',
  },
]

const quantityStateMap = ref([...originalQuantityStateMap])

const deviceTypeMap = Object.entries(DeviceTypeMap).map(([key, value]) => ({
  label: value,
  value: Number(key),
})).sort((a, b) => a.label.localeCompare(b.label))

const formatDateTime = (d: Dayjs) => d.format('YYYY-MM-DD HH:mm:ss')

const [registerDrawer, { changeLoading, closeDrawer }] = useDrawerInner()

const router = useRouter()
const routes = computed(() => router.getRoutes())
const rootNodeId = computed(() => {
  const monitorsystemRoute = routes.value.find(route => route.path.startsWith('/monitorsystem'))
  return transformPathToId(monitorsystemRoute!.redirect!.toString())
})

const route = useRoute()
const currentTreeNodeId = computed(() => route.path.startsWith('/monitorsystem') ? transformPathToId(route.path) : rootNodeId.value)

const DataSetID = localStorage.getItem('DataSetID')

const quantityIds = ref<string[]>([])
async function getQuantityIdWithVideo() {
  const { result } = await getRelateQuantity()
  quantityIds.value = result.flatMap(item => item.CUQuantityRelationInfos).filter(item => item.AlarmSaveVideo).map(item => item.CUQuantityID)
}

const param = reactive({
  DataSetID,
  // 下面三个id TreeNodeID 权重最高，StationID次之，AreaID最低。如果传入了AreaID或StationID，必须将TreeNodeID置空，反之不用，但是最好也清空，避免歧义
  TreeNodeID: null as Nullable<string>,
  AreaID: null as Nullable<string>,
  StationID: null as Nullable<string>,
  Name: null as Nullable<string>,
  StartTime: null as Nullable<string>,
  EndTime: null as Nullable<string>,
  DeviceTypes: [],
  QuantityState: null as Nullable<string>,
  IncludeAck: false,
})
const allList = ref<RowVO[]>([])
const tableData = ref<RowVO[]>([])
const pageVO = reactive({
  total: 0,
  currentPage: 1,
  pageSize: 10,
})

function formatTableData(list: any[]) {
  list.forEach((item) => {
    item.QuantityInfos.forEach((q) => {
      q.TreeNodeBaseInfos = item.TreeNodeBaseInfos
    })
  })
  return list.flatMap(item => item.QuantityInfos)
}

const activeKey = ref('1')

function deduplicateByQuantityID(list: any[]) {
  const map = new Map()
  for (const item of list) {
    const prev = map.get(item.QuantityID)

    if (!prev || item.TreeNodeBaseInfos.length > prev.TreeNodeBaseInfos.length) {
      map.set(item.QuantityID, item)
    }
  }

  return Array.from(map.values())
}

async function getTableData() {
  try {
    changeLoading(true)
    const method = activeKey.value === '4'
      ? () => getInvalidQuantityInfos({ DataSetID, TreeNodeID: currentTreeNodeId.value })
      : getQuantityAlarmInfos
    const { result } = await method(param)
    allList.value = deduplicateByQuantityID(formatTableData(result).sort((a, b) => dayjs(b.QuantityAlarmTime).unix() - dayjs(a.QuantityAlarmTime).unix()))
    handlePageData()
  } catch (err) {
    changeLoading(false)
    ErrorHandle(err)
  }
}

const allData = ref<RowVO[]>([]) // 此数据只用用来计算未确认 全部 当前节点数量
async function getAllData() {
  const { result } = await getQuantityAlarmInfos({ ...param, TreeNodeID: null, IncludeAck: true })
  allData.value = formatTableData(result)
}

const noAckCount = computed(() => {
  return allData.value.filter(item => !item.QuantityState.includes('Ack')).length
})

const currentNodeCount = computed(() => {
  let count = 0
  allData.value.flatMap(item => item.TreeNodeBaseInfos).forEach((item) => {
    if (item.TreeNodeID === currentTreeNodeId.value) {
      count++
    }
  })
  return count
})

const count = ref<CountInfo>()
async function getCount() {
  const { result } = await getQuantityAlarmCount({ DataSetID: param.DataSetID, TreeNodeID: currentTreeNodeId.value })
  count.value = result
}

const allAlarmCount = computed(() => {
  if (count.value) {
    return count.value.CriticalAckCount + count.value.CriticalCount
      + count.value.MajorAckCount + count.value.MajorCount
      + count.value.MinorAckCount + count.value.MinorCount
      + count.value.HintAckCount + count.value.HintCount
  } else {
    return 0
  }
})

const allAckAlarmCount = computed(() => {
  if (count.value) {
    return count.value.CriticalAckCount
      + count.value.MajorAckCount
      + count.value.MinorAckCount
      + count.value.HintAckCount
  } else {
    return 0
  }
})

const areas = ref<any[]>([])
const stations = ref<any[]>([])
async function getAreas() {
  try {
    const { result } = await getAreaWithAlarm({ DataSetID })
    areas.value = result
  } catch (err) {
    ErrorHandle(err)
  }
}

async function getStations() {
  try {
    const { result } = await getStationWithAlarm({ DataSetID, TreeNodeID: param.AreaID })
    stations.value = result
  } catch (err) {
    ErrorHandle(err)
  }
}

function handlePageData() {
  setTimeout(() => {
    const { pageSize, currentPage } = pageVO
    pageVO.total = allList.value.length
    tableData.value = allList.value.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    changeLoading(false)
  }, 100)
}

const pageChange: VxePagerEvents.PageChange = ({ type, pageSize, currentPage }) => {
  changeLoading(true)
  pageVO.pageSize = pageSize
  if (type === 'size') {
    pageVO.currentPage = 1
  } else {
    pageVO.currentPage = currentPage
  }
  handlePageData()
}

const seqConfig = reactive<VxeTablePropTypes.SeqConfig<RowVO>>({
  seqMethod({ $rowIndex }) {
    const { pageSize, currentPage } = pageVO
    return (currentPage - 1) * pageSize + $rowIndex + 1
  },
})

// 获取当天时间段
function getTodayRange() {
  const start = dayjs().startOf('day')
  const now = dayjs()

  return {
    start: formatDateTime(start),
    end: formatDateTime(now),
  }
}

// 获取指定时间段
function getLastNDaysRange(days: number) {
  const now = dayjs()
  const start = now.subtract(days, 'day')

  return {
    start: formatDateTime(start),
    end: formatDateTime(now),
  }
}

const systemStore = useSystemStore()
const { confWS, collectionWS } = useWS()
const hasUpdate = ref(false)
watch(confWS.data, (newValue: string) => {
  const data = JSON.parse(newValue)
  if (data.FunctionName === 'ECONF_SEND_QUANTITY_ALARM' && activeKey.value !== '4') {
    hasUpdate.value = true
  }
})
watch(collectionWS.data, (newValue: string) => {
  const data = JSON.parse(newValue)
  if ((data.FunctionName === 'SEND_COLLECTION_UNIT_STATE' || data.FunctionName === 'SEND_DEVICE_STATE') && activeKey.value === '4') {
    hasUpdate.value = true
  }
})
const activeBtnKey = ref('')
const timeRange = ref<RangeValue>()
function resetState() {
  param.TreeNodeID = null
  param.AreaID = null
  param.StationID = null
  param.Name = null
  param.StartTime = null
  param.EndTime = null
  param.DeviceTypes = []
  param.QuantityState = null
  timeRange.value = undefined
  activeBtnKey.value = ''
  activeKey.value = '1'
  hasUpdate.value = false
}

const levelWeight = {
  CRITICAL: 1,
  MAJOR: 2,
  MINOR: 3,
  HINT: 4,
}

const cnLevelWeight = {
  紧急: 1,
  主要: 2,
  次要: 3,
  提示: 4,
  全部: 99,
}

const showAllOption = ref(true)
// 根据全局配置过滤告警级别列表
function filterQuantityStateMap() {
  const c = localStorage.getItem('IsAL') || '全部'
  showAllOption.value = localStorage.getItem('IsCC') !== 'true'
  const maxWeight = cnLevelWeight[c]
  quantityStateMap.value = originalQuantityStateMap.filter(item => levelWeight[item.value] <= maxWeight)
  param.QuantityState = quantityStateMap.value.at(-1)!.value
}

async function handleVisibleChange(state: boolean) {
  if (state) {
    filterQuantityStateMap()
    getStations()
    getAreas()
    getQuantityIdWithVideo()
    handleTabChange('1')
  } else {
    resetState()
  }
}

function reload() {
  onOk()
}

function resetTable() {
  pageVO.currentPage = 1
  pageVO.total = 0
  tableData.value = []
  hasUpdate.value = false
}

async function handleTabChange(key: string) {
  resetTable()
  param.TreeNodeID = null
  switch (key) {
    case '1':
      param.IncludeAck = false
      break
    case '2':
      param.IncludeAck = true
      break
    case '3':
      param.IncludeAck = true
      param.TreeNodeID = currentTreeNodeId.value
      param.AreaID = param.StationID = null
      break
    case '4':
      param.AreaID = param.StationID = param.TreeNodeID = null
      break
  }
  getTableData()
  getCount()
  getAllData()
}

const timeButtons = [
  { key: '1', range: [dayjs(getTodayRange().start), dayjs(getTodayRange().end)], label: '当天' },
  { key: '3', range: [dayjs(getLastNDaysRange(3).start), dayjs(getLastNDaysRange(3).end)], label: '三天' },
  { key: '5', range: [dayjs(getLastNDaysRange(7).start), dayjs(getLastNDaysRange(7).end)], label: '一周' },
  { key: '7', range: [dayjs(getLastNDaysRange(31).start), dayjs(getLastNDaysRange(31).end)], label: '一月' },
  { key: '', range: [null, null], label: '全部' },
]

type RangeValue = [Dayjs, Dayjs]

function handleTimeClick(time: typeof timeButtons[number]) {
  activeBtnKey.value = time.key
  timeRange.value = time.range as RangeValue
}

function formatTime({ row }) {
  return dayjs(row.QuantityAlarmTime).format('YYYY-MM-DD HH:mm:ss')
}

function formatAlarmValue({ row }) {
  return `${row.QuantityAlarmValueString}${row.QuantityUnit}`
}

function formatAlarmVideo({ row }) {
  const QuantityAlarmVideo = quantityIds.value.includes(row.QuantityID)
  row.QuantityAlarmVideo = QuantityAlarmVideo
  return QuantityAlarmVideo ? '有' : '无'
}

function handleAreaChange() {
  param.TreeNodeID = null
  getStations()
}

function handleStationChange() {
  param.TreeNodeID = null
}

const AckInfo = ref<any>()

function ackAll() {
  AckInfo.value = allList.value
  openModal1()
}

function ackOne(row: RowVO) {
  AckInfo.value = row
  openModal1()
}

function blockOne(row: RowVO) {
  AckInfo.value = [row]
  openModal2()
}

function blockAll() {
  AckInfo.value = allList.value
  openModal2()
}

const HisAlarmInfo = ref<any>()
function historyAlarm(row: RowVO) {
  HisAlarmInfo.value = row
  if (row.QuantityID.includes('EPOLICY_')) {
    openModal4()
  } else {
    openModal3()
  }
}

function historyBlock(row: RowVO) {
  HisAlarmInfo.value = row
  openModal5()
}

const modalTitle = ref('')
function historyCurve(row: RowVO) {
  modalTitle.value = formatName({ row })
  HisAlarmInfo.value = [row, '实时告警']
  openModal6()
}

const hisAlarmVideo = ref()
function historyAlarmVideo(row: RowVO) {
  hisAlarmVideo.value = row
  openAlarmVideo()
}

const menuConfig = reactive<VxeTablePropTypes.MenuConfig>({
  body: {
    options: [
      [
        { code: 'ACK_ALL', name: '确认所有', prefixConfig: getPrefixConfig(ackIcon), action: ackAll },
        { code: 'ACK_ONE', name: '告警确认', prefixConfig: getPrefixConfig(ackIcon), action: ackOne },
        { code: 'BLOCK_ONE', name: '量屏蔽', prefixConfig: getPrefixConfig(blockIcon), action: blockOne },
        { code: 'BLOCK_ALL', name: '屏蔽所有量', prefixConfig: getPrefixConfig(blockIcon), action: blockAll },
        { code: 'HIS_ALARM', name: '历史告警', prefixConfig: getPrefixConfig(historyIcon), action: historyAlarm },
        { code: 'HIS_BLOCK', name: '历史屏蔽量', prefixConfig: getPrefixConfig(historyIcon), action: historyBlock },
        { code: 'HIS_VIDEO', name: '历史告警视频', prefixConfig: getPrefixConfig(videoIcon), action: historyAlarmVideo },
        { code: 'HIS_LINE', name: '历史曲线', prefixConfig: getPrefixConfig(curveIcon), action: historyCurve },
        { code: 'GO_AREA', name: '跳转到地区', prefixConfig: getPrefixConfig(goAreaIcon), action: (row: RowVO) => jump(row, 'ntArea') },
        { code: 'GO_STATION', name: '跳转到站点', prefixConfig: getPrefixConfig(goStatIcon), action: (row: RowVO) => jump(row, 'ntStation') },
        { code: 'GO_ROOM', name: '跳转到机房', prefixConfig: getPrefixConfig(goRoomIcon), action: (row: RowVO) => jump(row, 'ntRoom') },
        { code: 'GO_DEVICE', name: '跳转到设备', prefixConfig: getPrefixConfig(goDeviceIcon), action: (row: RowVO) => jump(row, 'ntDevice') },
        { code: 'CREATE_WORK_ORDER', name: '创建工单', prefixConfig: getPrefixConfig(createOrderIcon), action: (row: RowVO) => createWorkOrder(row) },
      ],
    ],
  },
  visibleMethod({ options, row }) {
    const z: string[] = row.TreeNodeBaseInfos.map(item => item.TreeNodeType)
    options.forEach((list) => {
      list.forEach((item) => {
        item.disabled = false
        if (item.code === 'HIS_VIDEO') {
          item.visible = row.QuantityAlarmVideo
        }
        if (item.code === 'HIS_ALARM') {
          item.visible = !['qtAO', 'qtDO'].includes(row.QuantityType)
        }
        if (item.code === 'HIS_LINE') {
          item.visible = row.QuantityType === 'qtAI'
        }
        if (item.code === 'ACK_ALL') {
          item.visible = activeKey.value === '1'
        }
        if (item.code === 'ACK_ONE') {
          item.visible = !row.QuantityAlarmAckFlag
        }
        if (item.code === 'GO_DEVICE') {
          item.visible = z.includes('ntDevice')
        }
        if (item.code === 'GO_STATION') {
          item.visible = z.includes('ntStation')
        }
        if (item.code === 'GO_AREA') {
          item.visible = z.includes('ntArea')
        }
        if (item.code === 'GO_ROOM') {
          item.visible = z.includes('ntRoom')
        }
      })
    })
    return activeKey.value !== '4'
  },
})

const contextRow = ref<RowVO>()
const [registerWorkOrderModal, { openModal: openWorkOrderModal }] = useModal()
function createWorkOrder(row: RowVO) {
  contextRow.value = row
  openWorkOrderModal()
}

const clickRow = ref<RowVO>()
const menuClickEvent: VxeTableEvents.MenuClick<RowVO> = ({ row, menu }) => {
  clickRow.value = row
  menu.action(row)
}

function onOk() {
  param.StartTime = timeRange.value?.[0]?.format('YYYY-MM-DD HH:mm:ss') || null
  param.EndTime = timeRange.value?.[1]?.format('YYYY-MM-DD HH:mm:ss') || null
  if (!param.TreeNodeID && activeKey.value === '3') {
    activeKey.value = '1'
  }
  resetTable()
  getTableData()
  getCount()
  getAllData()
}

const isDisabled = computed(() => activeKey.value === '4')

const go = useGo()
function jump(row: RowVO, type = '') {
  let id = ''

  const infos = row.TreeNodeBaseInfos

  const lastIds: Recordable<string> = {}

  for (const item of infos) {
    lastIds[item.TreeNodeType] = item.TreeNodeID
  }

  if (!type) {
    id = infos.at(-1)?.TreeNodeID ?? ''
  } else {
    const priorities
      = type === 'ntDevice'
        ? ['ntDevice', 'ntRoom', 'ntStation', 'ntArea', 'ntRoot']
        : type === 'ntRoom'
          ? ['ntRoom', 'ntStation', 'ntArea', 'ntRoot']
          : type === 'ntStation'
            ? ['ntStation', 'ntArea', 'ntRoot']
            : type === 'ntArea'
              ? ['ntArea', 'ntRoot']
              : []

    for (const t of priorities) {
      if (lastIds[t]) {
        id = lastIds[t]
        break
      }
    }
  }
  if (id) {
    const path = transformIdToPath(id)
    closeDrawer()
    go(path)
  }
}
const dynamicPageSize = ref(0)
function updatePageSize(size: number) {
  pageVO.pageSize = size
  dynamicPageSize.value = size
  handlePageData()
}
</script>

<template>
  <div>
    <BasicDrawer
      v-bind="$attrs"
      title="监控数据实时告警统计"
      width="70%"
      body-style="padding: 10px"
      @visible-change="handleVisibleChange"
      @register="registerDrawer"
    >
      <div class="box">
        <span class="alarm-count bg-[#0000004d]">系统告警总数:{{ allAlarmCount }} </span>
        <span class="alarm-count bg-[#d4251780]">紧急告警:{{ count ? count.CriticalCount + count.CriticalAckCount : 0 }}</span>
        <span class="alarm-count bg-[#f04a3a80]">主要告警:{{ count ? count.MajorCount + count.MajorAckCount : 0 }}</span>
        <span class="alarm-count bg-[#fc8c2380]">次要告警:{{ count ? count.MinorCount + count.MinorAckCount : 0 }}</span>
        <span class="alarm-count bg-[#bec93680]">提示告警:{{ count ? count.HintCount + count.HintAckCount : 0 }}</span>
        <span class="alarm-count bg-[#ffffff1a]">已确认:{{ allAckAlarmCount }}</span>
        <span class="alarm-count bg-[#ff000080]">未确认:{{ allAlarmCount - allAckAlarmCount }}</span>
      </div>

      <div class="box">
        <div class="picker-box">
          <span class="label">时段:</span>
          <a-range-picker
            v-model:value="timeRange"
            show-time
            format="YYYY-MM-DD HH:mm:ss"
            :placeholder="['选择开始时间', '选择结束时间']"
            :disabled="isDisabled"
            @change="activeBtnKey = '0'"
          />
        </div>
        <div class="flex gap-12px flex-1">
          <a-button
            v-for="item in timeButtons"
            :key="item.key" class="btn"
            :class="{ 'is-active': item.key === activeBtnKey && !isDisabled }"
            :disabled="activeKey === '4'"
            @click="handleTimeClick(item)"
          >
            {{ item.label }}
          </a-button>
        </div>
        <div class="input-box">
          <span class="label">名称:</span>
          <a-input v-model:value="param.Name" placeholder="节点名称" :disabled="isDisabled" />
        </div>
        <div>
          <a-button class="btn is-active" @click="onOk">
            筛选
          </a-button>
        </div>
      </div>

      <div class="box">
        <div class="select-box">
          <span class="label">区域:</span>
          <a-select v-model:value="param.AreaID" :disabled="isDisabled || activeKey === '3'" @change="handleAreaChange">
            <a-select-option :value="null">全部</a-select-option>
            <a-select-option v-for="item in areas" :key="item.TreeNodeID" :value="item.TreeNodeID">{{ item.TreeNodeName }}</a-select-option>
          </a-select>
        </div>
        <div class="select-box">
          <span class="label">站点:</span>
          <a-select v-model:value="param.StationID" :disabled="isDisabled || activeKey === '3'" @change="handleStationChange">
            <a-select-option :value="null">全部</a-select-option>
            <a-select-option v-for="item in stations" :key="item.TreeNodeID" :value="item.TreeNodeID">{{ item.TreeNodeName }}</a-select-option>
          </a-select>
        </div>
        <div class="select-box">
          <span class="label">设备类型:</span>
          <a-select
            v-model:value="param.DeviceTypes"
            :options="deviceTypeMap"
            mode="multiple"
            :max-tag-count="1"
            :max-tag-text-length="3"
            placeholder="支持多选,置空为全部"
            allow-clear
            :disabled="isDisabled"
          >
            <template #maxTagPlaceholder="omittedValues">
              <span style="color: red">+ {{ omittedValues.length }}...</span>
            </template>
          </a-select>
        </div>
        <div class="select-box">
          <span class="label">告警级别:</span>
          <a-select v-model:value="param.QuantityState" :disabled="isDisabled">
            <a-select-option v-if="showAllOption" :value="null">全部</a-select-option>
            <a-select-option v-for="item in quantityStateMap" :key="item.value" :value="item.value">{{ item.label }}</a-select-option>
          </a-select>
        </div>
      </div>

      <div v-show="hasUpdate">
        <a-alert type="info" show-icon>
          <template #message>
            {{ activeKey === '4' ? '无效量' : '告警' }}数据有变化，点击<a @click="reload">更新</a>
          </template>
        </a-alert>
      </div>

      <a-tabs v-model:active-key="activeKey" type="card" class="alarm-tabs" @change="handleTabChange">
        <a-tab-pane key="1">
          <template #tab>
            <span>
              未确认告警
              <a-badge :count="noAckCount" :overflow-count="999" show-zero />
            </span>
          </template>
        </a-tab-pane>
        <a-tab-pane key="2">
          <template #tab>
            <span>
              全部告警
              <a-badge :count="allData.length" :overflow-count="999" show-zero />
            </span>
          </template>
        </a-tab-pane>
        <a-tab-pane key="3">
          <template #tab>
            <span>
              当前节点告警
              <a-badge :count="currentNodeCount" :overflow-count="999" show-zero />
            </span>
          </template>
        </a-tab-pane>
        <a-tab-pane key="4">
          <template #tab>
            <span>
              当前节点无效量
              <a-badge :count="count?.TNUnknownCount ?? 0" :overflow-count="999" show-zero />
            </span>
          </template>
        </a-tab-pane>
      </a-tabs>
      <div v-auto-page-size="{ callback: updatePageSize }" style="height: calc(100vh - 320px);">
        <vxe-table
          stripe
          border="none"
          height="100%"
          :row-config="{ isCurrent: true, isHover: true }"
          :menu-config="menuConfig"
          :cell-config="{ height: 38 }"
          :column-config="{ resizable: true }"
          :tooltip-config="{ showAll: true }"
          :seq-config="seqConfig"
          :data="tableData"
          @menu-click="menuClickEvent"
        >
          <vxe-column type="seq" min-width="70" />
          <vxe-column title="告警状态" min-width="150" :visible="!isDisabled">
            <template #default="{ row }">
              <div class="flex gap-1 items-center">
                <i class="w-[12px] h-[12px] rounded-full" :style="{ backgroundColor: systemStore.getColorByState(row.QuantityState) }" />
                <span>{{ row.QuantityStateString }}</span>
              </div>
            </template>
          </vxe-column>
          <vxe-column field="QuantityAlarmReason" title="告警原因" min-width="100" :visible="!isDisabled" show-overflow="ellipsis" />
          <vxe-column
            field="QuantityAlarmTime"
            title="告警时间"
            min-width="150"
            sortable
            :visible="!isDisabled"
            :formatter="formatTime"
            show-overflow="ellipsis"
          />
          <vxe-column field="name" title="名称" :formatter="formatName" :visible="!isDisabled" show-overflow="ellipsis" />
          <vxe-column field="QuantityAlarmValue" title="告警值" :formatter="formatAlarmValue" width="100" :visible="!isDisabled" />
          <vxe-column field="QuantityAlarmVideo" title="告警视频" :formatter="formatAlarmVideo" :visible="systemStore.serviceConfig.IsUseVideo && !isDisabled" width="80" />
          <vxe-column field="QuantityAlarmAckTime" title="确认时间" :visible="param.IncludeAck && !isDisabled" width="180" sortable />
          <vxe-column field="QuantityAlarmAckInfo" title="确认信息" :visible="param.IncludeAck && !isDisabled" width="100" show-overflow="ellipsis" />

          <vxe-column field="QuantityName" title="量名称" :visible="isDisabled" />
          <vxe-column field="Details" title="详细信息" :formatter="({ row }) => row.TreeNodeBaseInfos.map(item => `[${item.TreeNodeName}]`).join('')" :visible="isDisabled" show-overflow="ellipsis" />
          <vxe-column title="操作" :visible="isDisabled" width="100" align="center">
            <template #default="{ row }">
              <a-button size="small" style="background-color: #5875F7; color: #fff; border: none" @click="jump(row)">定位</a-button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
      <vxe-pager
        v-model:current-page="pageVO.currentPage"
        v-model:page-size="pageVO.pageSize"
        :total="pageVO.total"
        :page-sizes="[...new Set([10, 15, 20, 50, 100, dynamicPageSize].sort((a, b) => a - b))]"
        @page-change="pageChange"
      />
    </BasicDrawer>

    <AMAckQuantityAlarms :AckInfo="AckInfo" @register="registerMConfirm" @update-table="reload" />
    <QuantityShieldInfosModal :AckInfo="AckInfo" ShielTitle="量屏蔽" @register="registerQuantityShieldInfosModal" @upadtedata3="reload" />
    <AMhistroyAlarmInfos :HAlarmInfo="HisAlarmInfo" @register="registerHisAlarmModal" />
    <HisCalculatedamountAlarm :Record_data="[[HisAlarmInfo], '']" :RecordTreeNode="{ ID: HisAlarmInfo?.DeviceID?.split('@')?.[1] || '' }" @register="registerHisCalcAlarmModal" />
    <AMHisQuantityShieldInfos
      :HAlarmInfo="HisAlarmInfo"
      :IShieldparm="true"
      @register="registerAMHisQuantityShieldInfos"
    />
    <AMhistroyCurve :HStationName="modalTitle" :HQuantityid="HisAlarmInfo" @register="registerHistoryCurve" />
    <HistoryAlarmVideo :lsgj-sp-info="hisAlarmVideo" @register="registerHistoryAlarmVideo" />
    <WorkOrderModal :data="contextRow!" @register="registerWorkOrderModal" />
  </div>
</template>

<style lang="less" scoped>
.alarm-tabs {
  :deep(.ant-tabs-nav) {
    margin-bottom: 0;

    .ant-tabs-tab {
      height: 33px;
      margin-left: 6px;
      font-size: 14px;
      color: #fff;
      background-color: rgb(0 0 0 / 5%);
      border: 1px solid #40aeff;
      border-bottom: none;
      border-radius: 0;
      transform: skewX(-15deg);
    }

    .ant-tabs-tab-active {
      background-color: #40aeff !important;
      border-bottom-color: #fff !important;

      .ant-tabs-tab-btn {
        color: #000 !important;
      }
    }
  }
}

.ant-badge {
  :deep(.ant-badge-count) {
    background: #ff4d4f;
  }
}

.box {
  padding: 0 5px;
  margin-bottom: 1%;
  background-color: #ffffff0d;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 12px;

  .alarm-count {
    padding: 10px;
    font-size: 12px;
    color: #fff;
    text-align: center;
    border-radius: 3px;
    flex: 1;
  }

  .select-box,
  .picker-box,
  .input-box {
    display: flex;
    align-items: center;
    gap: 12px;

    &.select-box {
      flex: 1;
    }

    .label {
      flex: none;
      padding: 8px 0;
      width: 150px;
      text-align: center;
      background-color: #0000004d;
      border-radius: 3px;
    }

    &.input-box {
      flex: 1;

      .label {
        width: 50px;
      }
    }
  }

  .btn {
    .common-ant-style();

    &.is-active {
      background-color: #40aeff;
    }
  }
}

.common-ant-style() {
  background-color: #0a264c;
  color: #fff !important;
  border: 1px solid #40aeff !important;
  border-radius: 5px !important;
}

.ant-select {
  width: 100%;

  :deep(.ant-select-selector) {
    .common-ant-style();
  }
}

.ant-picker {
  .common-ant-style();
}

.ant-input {
  .common-ant-style();
}

:deep(.vxe-select--panel.ani--enter) {
  background: #0a264c;
}
</style>
