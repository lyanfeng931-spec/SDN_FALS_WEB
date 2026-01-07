<script lang="ts" setup>
import { Badge } from 'ant-design-vue'
import { h, onUnmounted, ref, watch } from 'vue'
import { getAllLastHisAlarmInfo } from '@/api/econf/econf'
import { DelMilliseconds, ErrorHandle } from '@/common/common'
import { AficationStore, SjKey } from '@/components/Application/src/AlarmDistribution'
import { Icon } from '@/components/Icon'
import { useDesign } from '@/hooks/web/useDesign'
import { useTabs } from '@/hooks/web/useTabs'
import { useWS } from '@/hooks/webscoket'
import { router } from '@/router'
import { useAppStore } from '@/store/modules/app'
import { AlarmNotficationStore, CurrentAlarmInfoStore } from '@/store/modules/CurrentAlarmInfo'
import { useSystemStore } from '@/store/modules/system'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { useEcameraStore } from '@/store/modules/VideoCfgStore'
import alarmMp3 from './NocAckAlarmComponents/audio/alarm.mp3'
import broadcastOnImg from './NocAckAlarmComponents/images/broadcast.png'
import broadcastOffImg from './NocAckAlarmComponents/images/broadcastno.png'
import exitButton from './NocAckAlarmComponents/images/exit.png'
import alarmVolOnImg from './NocAckAlarmComponents/images/vol.png'
import alarmVolOffImg from './NocAckAlarmComponents/images/volno.png'

defineOptions({
  name: 'NoAckAlarmList',
})
// 对话框注册
const modalAlarmVisible = ref(false)
let timer: any = null
watch(
  () => modalAlarmVisible.value,
  (data) => {
    if (data == false) {
      ZJClick = false
      if (timer) {
        clearInterval(timer)
        timer = null
      }
    }
    else {
      // 打开弹窗时，立即获取一次数据，并开启定时器
      if (timer) {
        clearInterval(timer)
      }
      timer = setInterval(() => {
        GetData()
      }, 60 * 1000)
    }
  },
  { deep: true },
)

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
})
const isBell = ref(true)
let IsDrawer = true
let isShowAlarm = true
const showbadge = ref(false)
const loading = ref(false)
let ismodal = false// 是告警确认对话框是否打开

const QuantityInfo = ref([]) as any
const TDID = ref([]) as any
const AlarmType = ref([]) as any
let isNotfication = true
let firstNotfication = 0
let UpdataQData = false
const key = 'QAlarmInfo'
let IsTC = null as any
let IsSY = null as any
let ZJClick = false

const pagination = ref(1) as any
const bell = ref(null) as any
const AckInfo = ref('') as any

const { prefixCls } = useDesign('multiple-tabs-content')
const { refreshPage } = useTabs()
// 仓库定义
const appStore = useAppStore()
const SjKeysl = SjKey()
const TreeMenuRouteStore = getTreeMenuRouteStore()
const NotficationStore = AlarmNotficationStore()
const AlarmInfoStore = CurrentAlarmInfoStore()
const Afication = AficationStore()

const stateMap = {
  UNKNOWN: 'nsUnknown',
  CRITICAL: 'nsCritical',
  MAJOR: 'nsMajor',
  MINOR: 'nsMinor',
  HINT: 'nsHint',
  CLEAR: 'nsNormal',
}

const systemStore = useSystemStore()

function getColor(state: string) {
  return systemStore.colors.find(item => item.TreeNodeState === stateMap[state])?.TreeNodeStateColor
}

const newAlarmQuantityId = ref<string[]>([])
const { confWS } = useWS()

watch(confWS.data, async (newValue: string) => {
  const wsData = JSON.parse(newValue)
  const name = wsData.FunctionName
  const data: { QuantityID: string, TreeNodeIDs: { DataSetID: string }[] }[] = wsData.FunctionDataInfos
  if (name === 'ECONF_SEND_QUANTITY_ALARM') {
    if (data.length) {
      const dataSetIds = [...new Set(data.flatMap(item => item.TreeNodeIDs.map(item => item.DataSetID)))]
      if (!dataSetIds.includes(localStorage.getItem('DataSetID') || '')) {
        return
      }
      showbadge.value = true
      newAlarmQuantityId.value = data.map(item => item.QuantityID)
      await GetData()
    }
  }
})

NotficationStore.$onAction(({ name, args }) => { // 监听告警抽屉的弹出与打开
  if (name == 'setDrawerState' && args.length == 1) {
    if (args[0] == 'open') {
      IsDrawer = false
    }
    else {
      IsDrawer = true
    }
    hideNotfication()
  }
})
appStore.$onAction(({ name, args }) => {
  if (name == 'setDarkMode') {
    setTimeout(() => {
      if (appStore.getDarkMode == 'light') {
        isBell.value = false
      }
      else {
        isBell.value = true
      }
    }, 10)
  }
})
Afication.$onAction(({ name, args }) => {
  if (name == 'setAlarmState') {
    setTimeout(() => {
      IsTC = Afication.getAlarmState[0]
      IsSY = Afication.getAlarmState[1]
      UpdateImage()
    }, 10)
  }
})
const pagination1 = ref({
  current: 1,
  pageSize: 10,
  defaultPageSize: 10,
  pageSizeOptions: ['10', '20', '50', '100'],
  showSizeChanger: true,
})
function handleChange(p, filters, sorter) {
  // pagination1.value.current = p.current;//页码
  // pagination1.value.pageSize = p.pageSize; //每也多少条
  if (p.pageSize !== pagination1.value.pageSize) {
    pagination1.value.current = 1
  }
  else {
    pagination1.value.current = p.current
  }
  pagination1.value.pageSize = p.pageSize
}
const data = ref<any[]>([])
const QTablecolumns = ref([// <TableColumnsType>
  {
    title: '序号',
    dataIndex: 'AlarmIndex',
    key: 'AlarmIndex',
    ellipsis: true,
    align: 'center',
    width: 45,
    customRender: (record) => {
      const seq = record.index + 1 + (pagination1.value.current - 1) * (pagination1.value.pageSize)
      return h(Badge, { dot: record.record.isNew }, seq)
    },
  },
  {
    title: '告警名称',
    dataIndex: 'QuantityName',
    key: 'QuantityName',
    sorter: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
    sortDirections: ['descend', 'ascend'],
    ellipsis: true,
    width: 150,
    resizable: true,
    customRender: ({ record }) =>
      h(
        'div',
        {
          class: 'flex items-center gap-8px w-full',
        },
        [
          h('div', { class: 'w-12px h-12px rounded-full flex-shrink-0', style: { backgroundColor: getColor(record?.QuantityState) } }),
          h(
            'p',
            { class: 'w-full m-0 text-left overflow-hidden whitespace-nowrap text-ellipsis', title: record.QuantityName },
            record.QuantityName,
          ),
        ],
      ),
  },
  {
    title: '详细信息',
    dataIndex: 'ASRIName',
    key: 'ASRIName',
    ellipsis: true,
    width: 200,
    resizable: true,
  },
  {
    title: '告警值',
    dataIndex: 'QuantityAlarmValueString',
    key: 'QuantityAlarmValueString',
    ellipsis: true,
    align: 'center',
    resizable: true,
    width: 80,
  },
  {
    title: '告警时间',
    dataIndex: 'AlarmTime',
    key: 'AlarmTime',
    ellipsis: true,
    align: 'center',
    resizable: true,
    width: 150,
    sorter: (a, b) => a.AlarmTime.localeCompare(b.AlarmTime),
    sortDirections: ['descend', 'ascend'],
  },
  {
    title: '操作',
    dataIndex: 'action',
    key: 'action',
    ellipsis: true,
    align: 'center',
    width: 50,
    customRender: ({ record }) =>
      h(
        'Button',
        {
          type: 'primary',
          size: 'small',
          style: {
            backgroundColor: '#5875F7',
            color: '#fff',
            fontSize: '10px',
            bordered: 'false',
            marginLeft: '1%',
            width: '50px',
          },
          onClick: (event) => {
            event.stopPropagation()
            RecordClick_data = record
            const tree = TreeMenuRouteStore.getMengageTreeNodeInfos
            const { deviceId, roomId, siteId, areaId } = RecordClick_data
            if (deviceId) {
              SearchRoute(tree, deviceId)
            } else if (roomId) {
              SearchRoute(tree, roomId)
            } else if (siteId) {
              SearchRoute(tree, siteId)
            } else if (areaId) {
              SearchRoute(tree, areaId)
            }
          },
        },
        '定位',
      ),
  },
])
let AcksuccesId = null as any
let isBroadcast = true as any
let isVol = true as any
let isBroadcastOn = false as any
let message1 = null as any
let alarmClear = false as any
let isRadioClick = true as any
const state = ref(1)
const StateData1 = ref<any[]>([])
const StateData2 = ref<any[]>([])
const ZAlarmCount = ref(0)
// 初始化告警播报和告警提示的状态
let loadVolState = () => {
  if (isVol == true) {
    return alarmVolOnImg
  }
  else {
    return alarmVolOffImg
  }
}
const loadBroadcastState = () => {
  if (isBroadcast == true) {
    return broadcastOnImg
  } else {
    return broadcastOffImg
  }
}
function OpenNotfication() {
  ZJClick = true
  state.value = 1
  isRadioClick = true
  // showNotfication();
  GetData()
}

const tableLoading = ref(false)
const levelWeight = {
  CLEAR: 1, // 正常的需要常显
  CRITICAL: 2,
  MAJOR: 3,
  MINOR: 4,
  HINT: 5,
}

const cnLevelWeight = {
  紧急: 2,
  主要: 3,
  次要: 4,
  提示: 5,
  全部: 99,
}

// 量告警通知
async function GetData() {
  if (ZJClick == true) { // 手动打开
    showNotfication()
    tableLoading.value = true
    ZJClick = false
  }
  pagination1.value.current = 1
  // pagination1.value.pageSize = 10
  getCameraRelateQinfo()
  IsTC = (localStorage.getItem('IsTC') == 'true') ? true : false as any
  IsSY = (localStorage.getItem('IsSY') == 'true') ? true : false as any
  const CurrentTime = new Date().getTime()
  try {
    const { result } = await getAllLastHisAlarmInfo({ DataSetID: localStorage.getItem('DataSetID'), Minutes: 24 * 60 })
    const c = localStorage.getItem('IsAL') || '全部'
    const NotConfigAlarmInfoSeq = result.filter(item => levelWeight[item.QuantityState] <= cnLevelWeight[c])

    tableLoading.value = false
    if (NotConfigAlarmInfoSeq.length > 0) {
      ZAlarmCount.value = NotConfigAlarmInfoSeq.length
      const list1: any[] = []
      const list2: any[] = []
      // 30分钟
      for (let i = 0; i < NotConfigAlarmInfoSeq.length; i++) {
        const timestamp = new Date(NotConfigAlarmInfoSeq[i].QuantityAlarmTime).getTime()
        const diff = CurrentTime - timestamp
        const { QuantityValueString, TreeNodeBaseInfos, CUID, DeviceID, QuantityValue, QuantityName, QuantityID, AlarmUUID, QuantityAlarmAckFlag, QuantityUnit, QuantityState } = NotConfigAlarmInfoSeq[i]
        if (diff <= 30 * 60 * 1000) { // 30分钟
          list1.push({
            isNew: newAlarmQuantityId.value.includes(QuantityID),
            AlarmIndex: i + 1,
            ASRIName: TreeNodeBaseInfos.map(item => `[${item.TreeNodeName}]`).join(''),
            QuantityAlarmValueString: QuantityValueString + (QuantityUnit || ''),
            AlarmTime: DelMilliseconds(NotConfigAlarmInfoSeq[i].QuantityAlarmTime),
            CUID,
            DeviceID,
            QuantityValue,
            QuantityName,
            QuantityID,
            QuantityAlarmAckFlag,
            QuantityState,
            areaname: TreeNodeBaseInfos.findLast(item => item.TreeNodeType === 'ntArea')?.TreeNodeName,
            sitename: TreeNodeBaseInfos.findLast(item => item.TreeNodeType === 'ntStation')?.TreeNodeName,
            areaId: TreeNodeBaseInfos.findLast(item => item.TreeNodeType === 'ntArea')?.TreeNodeID,
            siteId: TreeNodeBaseInfos.findLast(item => item.TreeNodeType === 'ntStation')?.TreeNodeID,
            roomId: TreeNodeBaseInfos.findLast(item => item.TreeNodeType === 'ntRoom')?.TreeNodeID,
            deviceId: TreeNodeBaseInfos.findLast(item => item.TreeNodeType === 'ntDevice')?.TreeNodeID,
            QuantityAlarmUUID: AlarmUUID,
          })
        }

        // 24 小时不需要判断，接口默认获取的就是 24 小时的
        list2.push({
          isNew: newAlarmQuantityId.value.includes(QuantityID),
          AlarmIndex: i + 1,
          ASRIName: TreeNodeBaseInfos.map(item => `[${item.TreeNodeName}]`).join(''),
          QuantityAlarmValueString: QuantityValueString + (QuantityUnit || ''),
          AlarmTime: DelMilliseconds(NotConfigAlarmInfoSeq[i].QuantityAlarmTime),
          CUID,
          DeviceID,
          QuantityValue,
          QuantityName,
          QuantityID,
          QuantityAlarmAckFlag,
          QuantityState,
          areaname: TreeNodeBaseInfos.findLast(item => item.TreeNodeType === 'ntArea')?.TreeNodeName,
          sitename: TreeNodeBaseInfos.findLast(item => item.TreeNodeType === 'ntStation')?.TreeNodeName,
          areaId: TreeNodeBaseInfos.findLast(item => item.TreeNodeType === 'ntArea')?.TreeNodeID,
          siteId: TreeNodeBaseInfos.findLast(item => item.TreeNodeType === 'ntStation')?.TreeNodeID,
          roomId: TreeNodeBaseInfos.findLast(item => item.TreeNodeType === 'ntRoom')?.TreeNodeID,
          deviceId: TreeNodeBaseInfos.findLast(item => item.TreeNodeType === 'ntDevice')?.TreeNodeID,
          QuantityAlarmUUID: AlarmUUID,
        })
      }
      StateData1.value = list1
      StateData2.value = list2
      // // 24小时
      // for (let i = 0; i < NotConfigAlarmInfoSeq.length; i++) {
      //   const timestamp = new Date(NotConfigAlarmInfoSeq[i].QuantityAlarmTime).getTime()
      //   const diff = CurrentTime - timestamp
      //   const { QuantityValueString, TreeNodeBaseInfos, CUID, DeviceID, QuantityValue, QuantityName, QuantityID, AlarmUUID, QuantityAlarmAckFlag, QuantityUnit, QuantityState } = NotConfigAlarmInfoSeq[i]
      //   if (diff <= 24 * 60 * 60 * 1000) { // 24小时

      //   }
      // }

      if (state.value === 1) {
        data.value = StateData1.value
      }
      if (state.value === 2) {
        data.value = StateData2.value
      }
      if (IsTC === true || IsTC == null) {
        showNotfication()
      }
    }
    else {
      if (data.value.length == 0) {
        ZAlarmCount.value = 0
        // hideNotfication()
      }
    }
  } catch (error) {
    tableLoading.value = false
    ErrorHandle(error)
  }
}
function showNotfication() {
  showbadge.value = false
  modalAlarmVisible.value = true
  playAudio('stop')
  if (isRadioClick) {
    data.value = StateData1.value
  }
  if (state.value == 1) {
    data.value = StateData1.value
  }
  else if (state.value == 2) {
    data.value = StateData2.value
  }
  isNotfication = false
  setTimeout(() => {
    if (ZJClick == true) { // 手动
      if (IsSY == true) { // 声音勾选
        isVol = false
        alarmClear = false
        operateVolOnOff()
      }
      else {
        isVol = true
        isAlarmVolOn = true
        operateVolOnOff()
      }
    }
    else { // 自动弹出
      if (IsSY == true) { // 声音勾选
        isVol = false
        alarmClear = false
        operateVolOnOff()
      }
      else {
        isVol = true
        isAlarmVolOn = true
        operateVolOnOff()
      }
    }
  }, 500)
}
function SDhideNotfication() { // 手动关闭直接关闭对话框和声音
  isAlarmVolOn = true
  playAudio('stop')
  ZJClick = false
  isVol = true
  alarmClear = true
  isNotfication = false
  isRadioClick = true
  data.value = StateData1.value
  state.value = 1
  modalAlarmVisible.value = false
}
function SDoperateBroadcastOnOff() { // 手动操作告警提示开关
  if (document.getElementById('volOnOffImage') != null && document.getElementById('volOnOffImage') != undefined) {
    const img = document.getElementById('volOnOffImage') as any // 查找第一个 img 元素
    if (isVol == true) {
      img.src = alarmVolOffImg // 更改图像源
      isVol = false
      alarmClear = false
      if (isAlarmVolOn == true) {
        // 如果告警声音在继续
        playAudio('stop')
      }
      Afication.setAlarmState([IsTC, false])
      localStorage.setItem('IsSY', 'false')
    }
    else {
      img.src = alarmVolOnImg // 更改图像源
      isVol = true
      Afication.setAlarmState([IsTC, true])
      localStorage.setItem('IsSY', 'true')
      if (alarmClear == false) {
        // 如果仍然有告警，告警声音播放继续

        playAudio('play')
      }
    }
  }
}
function hideNotfication() {
  ZJClick = false
  isVol = true
  alarmClear = true
  operateVolOnOff() // 点开就开始报警声
  isNotfication = false
  isRadioClick = true
  data.value = StateData1.value
  state.value = 1
  modalAlarmVisible.value = false
}
// 告警声音控制
function operateBroadcastOnOff() {
  const img = document.getElementById('broadcastOnOffImage') as any // 查找第一个 img 元素
  if (isBroadcast == true) {
    img.src = broadcastOffImg // 更改图像源
    isBroadcast = false
    if (isBroadcastOn == true && message1 != null) {
      // 如果告警播报在继续
      message1.text = ''
      playBroadcast('stop', message1)
    }
  }
  else {
    img.src = broadcastOnImg // 更改图像源
    isBroadcast = true
    if (alarmClear == false && message1 != null) {
      // 如果仍然有告警，告警播报播放继续
      playBroadcast('play', message1)
    }
  }
};
function operateVolOnOff() {
  if (document.getElementById('volOnOffImage') != null && document.getElementById('volOnOffImage') != undefined) {
    const img = document.getElementById('volOnOffImage') as any // 查找第一个 img 元素
    if (isVol == true) {
      img.src = alarmVolOffImg // 更改图像源
      isVol = false
      alarmClear = false
      if (isAlarmVolOn == true) {
        // 如果告警声音在继续
        playAudio('stop')
      }
    }
    else {
      img.src = alarmVolOnImg // 更改图像源
      isVol = true
      if (alarmClear == false) {
        // 如果仍然有告警，告警声音播放继续
        playAudio('play')
      }
    }
  }
};
/* 播放告警声音 */
let isAlarmVolOn = false
function playAudio(action) {
  let NotConfigAlarmInfoSeq = TreeMenuRouteStore.getWqralarmList
  setTimeout(() => {
    let alarmJJ = document.getElementById('alarmJJ') as any
    if (action == 'play' && isVol == true) {
      alarmJJ.src = alarmMp3
      alarmJJ.loop = true
      if (NotConfigAlarmInfoSeq.length > 0) {
        alarmJJ.play()
      }
      else {
        alarmJJ.pause()
      }
      isAlarmVolOn = true // 告警声音正在持续中
    }
    else if (action == 'stop' && isAlarmVolOn == true) {
      alarmJJ.loop = false
      alarmJJ.currentTime = 0
      alarmJJ.pause()
      isAlarmVolOn = false // 告警声音已经中断
    }
  }, 20)
};
/* 语音播报 */

function playBroadcast(action, message) {
  if (message == null) {
    message.info('message null')
    return
  }
  message.lang = 'zh'
  message.rate = 0.8 // 语速设置，数字越大越快

  const synth = window.speechSynthesis
  if (action == 'play' && isBroadcast == true) {
    isBroadcastOn = true
    for (let i = 0; i < 2; i++) {
      // 测试播报几遍，需要修改为播报队列
      synth.speak(message)
    }
  }
  else if (action == 'stop' && isBroadcastOn == true) {
    synth.cancel()
    isBroadcastOn = false
  }
};
// 30分钟  24小时 7天 30天
function RadioClick(e) {
  pagination1.value.current = 1
  pagination1.value.pageSize = 10
  isRadioClick = false
  if (e.target.value == 1) {
    state.value = 1
    data.value = StateData1.value
  }
  else if (e.target.value == 2) {
    state.value = 2
    data.value = StateData2.value
  }
  showNotfication()
}
function handleResizeColumn(w, col) {
  col.width = w
}
// 监听配置管理视频量关联
const cameraStore = useEcameraStore()
let Record_CameraRelateQinfo = [] as any
function getCameraRelateQinfo() {
  Record_CameraRelateQinfo = []
  let YZDRelateQuantitys = cameraStore.GetYZDRelateQuantitys
  for (let i = 0; i < YZDRelateQuantitys.length; i++) {
    let { DeviceID, DeviceChannel, PresetIndex } = YZDRelateQuantitys[i].PTZPreset
    let CUQuantityRelationInfos = YZDRelateQuantitys[i].CUQuantityRelationInfos
    for (let j = 0; j < CUQuantityRelationInfos.length; j++) {
      let { CUQuantityID, AlarmGotoPreset, AlarmSaveVideo } = CUQuantityRelationInfos[j]
      Record_CameraRelateQinfo.push({
        DeviceID,
        DeviceChannel,
        PresetIndex,
        CUQuantityID,
        AlarmGotoPreset,
        AlarmSaveVideo,
      })
    }

    // ISOpenAlarmVideo(NotConfigAlarmInfoSeq)
  }
}
// 更改图像
function UpdateImage() {
  const img = document.getElementById('volOnOffImage') as any // 查找第一个 img 元素
  if (img == null) {
    return
  }
  if (Afication.getAlarmState[1] == false) {
    img.src = alarmVolOffImg
    isAlarmVolOn = true
    playAudio('stop')
  }
  else {
    img.src = alarmVolOnImg
    isVol = true
    playAudio('play')
  }
}
// 跳转地区/站/设备
let RecordClick_data = null as any
function rightClick(record) {
  return {
    onContextmenu: (event) => {
      event.preventDefault()
      RecordClick_data = record
    },
    onClick: () => {
      RecordClick_data = record
    },
  }
}
function jumpclick(jumpid) {
  if (!RecordClick_data)
    return
  let TreeInfo = TreeMenuRouteStore.getMengageTreeNodeInfos
  const { areaId, siteId, deviceId, roomId } = RecordClick_data
  if (areaId == '' && siteId == '' && deviceId == '' && roomId == '') {
    let path = TreeMenuRouteStore.getMengageTreeNodeInfos[0].path
    router.push(path)
  }
  else {
    if (jumpid == '地区') {
      JumpArea(TreeInfo)
    }
    else if (jumpid == '站点') {
      JumpSite(TreeInfo)
    }
    else if (jumpid == '设备') {
      JumpDevice(TreeInfo)
    }
  }
}
function JumpArea(TreeInfo) {
  let ID = RecordClick_data.areaId
  if (ID == '') {
    let path = TreeMenuRouteStore.getMengageTreeNodeInfos[0].path
    router.push(path)
  }
  SearchRoute(TreeInfo, ID)
}
function JumpSite(TreeInfo) {
  const { areaId } = RecordClick_data
  let ID = RecordClick_data.siteId
  if (ID == '') {
    ID = areaId
  }
  SearchRoute(TreeInfo, ID)
}
function JumpDevice(TreeInfo) {
  const { areaId, siteId, deviceId, roomId } = RecordClick_data
  let ID = RecordClick_data.areaId
  if (deviceId !== '') { // 先找设备ID
    ID = deviceId
  }
  else {
    if (roomId !== '') {
      ID = roomId
    }
    else if (siteId !== '') {
      ID = siteId
    }
    else if (areaId !== '') {
      ID = areaId
    }
  }
  SearchRoute(TreeInfo, ID)
}

// 根据ID 查路由跳转
function SearchRoute(TreeInfo, ID) {
  for (let i = 0; i < TreeInfo.length; i++) {
    if (TreeInfo[i].TreeNodeID == ID) {
      router.push(TreeInfo[i].path)
      hideNotfication()
      break
    }
    else {
      if (TreeInfo[i].ChildTreeNodeExInfos && TreeInfo[i].ChildTreeNodeExInfos.length > 0) {
        SearchRoute(TreeInfo[i].ChildTreeNodeExInfos, ID)
      }
    }
  }
}

const isRowRelated = ref (true) as any
const handleTableContextmenu = (event) => {
  const target = event.target
  if (target.closest('td')) {
    isRowRelated.value = true
  }
  else {
    isRowRelated.value = false
  }
  event.preventDefault()
  event.stopPropagation()
}
</script>

<template>
  <div ref="bell" class="vben-layout-header-action__item">
    <a-tooltip title="告警通知">
      <a-badge :dot="showbadge">
        <Icon icon="bell|svg" style="width: 30px; height: 30px;" @click="OpenNotfication" />
      </a-badge>
    </a-tooltip>
  </div>
  <audio id="alarmJJ" ref="alarmJJ" :src="alarmMp3" />
  <a-modal
    v-model:visible="modalAlarmVisible"
    width="38%"
    wrap-class-name="AlarmTZModal DefaultModal"
    :closable="false"
    :mask-closable="false"
    :keyboard="false"
    style="height:600px"
    :footer="null"
  >
    <template #title>
      <div style="display: flex;align-items: center;color:white;position: relative">
        <div style="font-size: 18px;">
          告警通知
        </div>
        <div style="display:flex;margin-left:90%;position: absolute">
          <a-tooltip title="告警播报开关">
            <a-button type="link" size="small" shape="circle">
              <img id="broadcastOnOffImage" style="width:25px;height:25px" :src="loadBroadcastState()" @click="operateBroadcastOnOff">
            </a-button>
          </a-tooltip>
          <a-tooltip title="告警提示开关">
            <a-button type="link" size="small" shape="circle" style="margin-left:5%">
              <img id="volOnOffImage" style="width:25px;height:25px" :src="loadVolState()" @click="SDoperateBroadcastOnOff">
            </a-button>
          </a-tooltip>
          <a-button type="link" size="small" shape="circle" style="margin-left:5%">
            <img id="volOnOffImage" style="width:25px;height:25px" :src="exitButton" @click="SDhideNotfication">
          </a-button>
        </div>
      </div>
    </template>
    <div style="width:100%;height:100%;flex-direction: column;">
      <div style="align-items: center; justify-content: center;display:flex;margin-top:1.5%">
        <a-radio-group v-model:value="state" button-style="solid" @change="RadioClick">
          <a-badge :count="StateData1.length" :overflow-count="999" :offset="[-13, 0]">
            <a-radio-button :value="1">
              30分钟
            </a-radio-button>
          </a-badge>
          <a-badge :count="StateData2.length" :overflow-count="999" :offset="[-13, 0]">
            <a-radio-button :value="2">
              24小时
            </a-radio-button>
          </a-badge>
        </a-radio-group>
      </div>
      <div style="display:flex;margin-top:1%">
        <a-dropdown :trigger="['contextmenu']">
          <div style="width:100%" class="DefaultTable" @contextmenu="handleTableContextmenu">
            <a-table
              :columns="QTablecolumns"
              :data-source="data"
              :scroll="{ y: 410 - 38 }"
              size="small"
              style="height: 410px;"
              :custom-row="rightClick"
              :pagination="pagination1"
              :loading="tableLoading"
              @change="handleChange"
              @resize-column="handleResizeColumn"
            />
          </div>
          <template #overlay>
            <a-menu v-if="isRowRelated">
              <a-menu-item v-if="RecordClick_data?.areaId" key="4" @click="jumpclick('地区')">
                <template #icon>
                  <Icon icon="跳转地区|svg" style="width:25px;height:25px" />
                </template>跳转到地区
              </a-menu-item>
              <a-menu-item v-if="RecordClick_data?.siteId" key="5" @click="jumpclick('站点')">
                <template #icon>
                  <Icon icon="跳转站点|svg" style="width:25px;height:25px" />
                </template>跳转到站点
              </a-menu-item>
              <a-menu-item v-if="RecordClick_data?.deviceId" key="6" @click="jumpclick('设备')">
                <template #icon>
                  <Icon icon="跳转设备|svg" style="width:25px;height:25px" />
                </template>跳转到设备
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
    </div>
  </a-modal>
</template>

<style scoped>
  /* .alarmDistributiontb {
    width: 35px;
    margin: 0px -8px 0px 8px;
  } */
  .bell {
    margin-top: 7px;
  }
  /* .shaking{
    animation: shake 0.5s infinite;
  }
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-2px); }
    75% { transform: translateX(2px); }
  } */
  /* :deep(.ant-modal){
    position: absolute;
    margin-top: 15%;
    margin-left: 62%;

  } */
</style>
