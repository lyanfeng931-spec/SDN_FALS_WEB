<script lang="ts" setup>
import { ref, onMounted, computed,  nextTick, onBeforeMount, h } from 'vue'
import { SjKey } from '@/components/Application/src/AlarmDistribution'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'
import { useModal } from '@/components/Modal'
import { router } from '@/router'
import AMhistroyAlarmInfos from '@/views/powercomweb/datacfg/AMconfig/components/AMhistroyAlarmInfos.vue'
import AMhistroyCurve from '@/views/powercomweb/datacfg/AMconfig/components/AMhistroyCurve.vue'
import ListCamera from '@/views/powercomweb/monitorsystem/components/Manage/Camera/ListCamera.vue'
import { ErrorHandle, HanlldeIP } from '@/common/common'
import ThresholdModal from '@/views/powercomweb/datacfg/AMconfig/components/ThresholdModal.vue'
import { Icon } from '@/components/Icon'
import AMRemoteYTYK from '@/views/powercomweb/datacfg/AMconfig/components/AMRemoteYTYK.vue'
import HistoryAlarmVideo from '@/components/Application/src/HistoryAlarmVideo.vue'
import AMAckQuantityAlarms from '@/views/powercomweb/datacfg/AMconfig/components/AMAckQuantityAlarms.vue'
import AMHisQuantityShieldInfos from '@/views/powercomweb/datacfg/AMconfig/components/AMHisQuantityShieldInfos.vue'
import GetBlockQAInfoModal from '@/views/powercomweb/datacfg/AMconfig/components/GetBlockQAInfoModal.vue'
import ComputeMethodInfoModal from '@/views/powercomweb/datacfg/AMconfig/components/ComputeMethodInfoModal.vue'
import QuantityShieldInfosMoadl from '@/views/powercomweb/datacfg/AMconfig/components/QuantityShieldInfosMoadl.vue'
import CancleShieldModal from '@/views/powercomweb/datacfg/AMconfig/components/CancleShieldModal.vue'
import { useSystemStore } from '@/store/modules/system'
import { transformIdToPath } from '@/utils/pathIdTransform'

const props = defineProps(['nodeInfo', 'showSwitchBtn'])
const emit = defineEmits<{
  changeViewMode: [mode: string]
}>()

const ShielTitle = ref('量屏蔽')
const [registerMGetBlockQAInfo, { openModal: openModalGetBlockQAInfo }] = useModal()
const [registerAMHisQuantityShieldInfos, { openModal: openAMHisQuantityShieldInfos }] = useModal()
const [registerMConfirm, { openModal: openModalConfirm }] = useModal()
const [registerHistoryAlarmVideo, { openModal: openAlarmVideo }] = useModal()
const [registerAMRemoteYTYK, { openModal: openAMRemoteYTYK }] = useModal()
const [registerComputeMethodInfoModal, { openModal: openComputeMethodInfoModal }] = useModal()
const [registerQuantityShieldInfosMoadl, { openModal: openQuantityShieldInfosMoadl }] = useModal()
const [registerCancleShieldModal, { openModal: openCancleShieldModal }] = useModal()
const showHisAlarm = ref(false)
const showlsgjSp = ref(false)
const lsgjSpInfo = ref('') as any
const shwogjQr = ref(false) as any
const YKYType = ref('') as any
const YTYKInfo = ref(null) as any
const IShowMenu = ref(false)
const IshowCancleS = ref(true)
const tableColumn = ref([
  {
    title: '序号',
    dataIndex: 'key',
    ellipsis: true,
    align: 'center',
    width: 50,
  },
  {
    title: '量名',
    dataIndex: 'CLNodesName',
    ellipsis: true,
    align: 'center',
    width: 200,
  },
  {
    title: '量值',
    dataIndex: 'QuantityValueUnit',
    ellipsis: true,
    align: 'center',
    width: 100,
    customRender: function ({ record }) {
      if (
        record.NodeType === '遥调' &&
        record.QuantityName.indexOf('设定') !== -1 &&
        record.QuantityValid
      ) {
        return h(
          h(
            'span',
            {
              style: {
                // color:classcolor,
                marginLeft: '8px',
              },
            },
            HanlldeIP(record)
          )
        )
      } else {
        return h(
          h(
            'span',
            {
              style: {
                // color:classcolor,
                marginLeft: '8px',
              },
            },
            record.QuantityValueUnit
          )
        )
      }
    },
  },
  {
    title: '状态',
    dataIndex: 'QuantityStateString',
    ellipsis: true,
    align: 'center',
    width: 160,
  },
  {
    title: '类型',
    dataIndex: 'NodeType',
    ellipsis: true,
    align: 'center',
    width: 60,
  },
  {
    title: '量ID',
    dataIndex: 'NodesID',
    ellipsis: true,
    align: 'center',
    width: 200,
  },
])
const Tabledata = ref([]) as any
const OthertableColumn = ref([
  {
    title: '',
    dataIndex: 'TreeNodeName',
    ellipsis: true,
    align: 'center',
  },
  // {
  //   title: '设备状态',
  //   dataIndex: 'TreeNodeState',
  //   ellipsis: true,
  //   align: 'center',
  // },
  // {
  //   title: '设备类型',
  //   dataIndex: 'TreeNodeType',
  //   ellipsis: true,
  //   align: 'center',
  // },
])
const OtherTabledata = ref([]) as any
const showType = ref('') as any
const TableStyle = ref(
  //如果分割开的组数小于4 就重新设置第一个表格左侧距离
  {
    // width:'600px',
    // minWidth:'600px',
    marginLeft: '1%',
  }
)
const TabledefaultStyle = ref(
  //除了第一个table的其余默认样式
  {
    // width:'600px',
    // minWidth:'600px',
    marginLeft: '3%',
  }
)
const TableStyle1 = ref(
  //如果分割开的组数小于4 就重新设置第一个表格左侧距离
  {
    width: '600px',
    minWidth: '600px',
    marginLeft: '1%',
  }
)

const menuHline = ref(false) as any
const QID = ref([]) as any //记录量ID
const TreeNodeID = ref([]) as any
let AMpath = '' as any
const HStationName = ref(null) as any
const HQuantityid = ref(null) as any
const HAlarmInfo = ref('') as any
const [registerAMhistroyCurve, { openModal: openAMhistroyCurve }] = useModal()
const [registerAMhisAlarmInfos, { openModal: openAMhisAlarmInfos }] = useModal()
const [registerMThreshold, { openModal: openModalThreshold }] = useModal()
const minWidth = ref('width:100%')
const SjKeysl = SjKey()
SjKeysl.$onAction(({ name, args }) => {
  if (name == 'setTreeNodeStateChangeInfos') {
    setTimeout(() => {
      let TreeNodeStateChangeInfos = SjKeysl.getTreeNodeStateChangeInfos
      let GroupIDArry = TreeNodeStateChangeInfos.map((item) => item.GroupID)
      if (GroupIDArry.includes(localStorage.getItem('GroupID'))) {
        SystemConfigfz()
        GetNodeStates()
      }
    }, 50)
  } else if (name == 'setcuIDmenukey') {
    setTimeout(() => {
      if (SjKeysl.getcuIDmenukey[1] == 'CancleCancleQuantityShieldInfos') {
        setTimeout(() => {
          openCancleShieldModal(true)
        }, 200)
      }
    }, 200)
  }
})
const TreeMenuRouteStore = getTreeMenuRouteStore()
const datacfgInstance = datacfgStore()
const infotitle = ref()
const Colors = ref([]) as any
const activeKey = ref('1') as any
const activeKeyList = ref('1') as any
datacfgInstance.$onAction(({ name, args }) => {
  if (name == 'setSystemConfigInfos' && args.length == 1) {
    setTimeout(() => {
      SystemConfigfz()
      GetNodeStates()
    }, 50)
  }
})
let colorMap = null as any
async function SystemConfigfz() {
  let StationState = await datacfgInstance.getSystemConfigInfos
  Colors.value = StationState?.result?.Colors
  colorMap = {
    '未知/无效': {
      background: Colors.value !== undefined ? Colors.value[0].TreeNodeStateColor : 'white',
    },
    屏蔽: { background: Colors.value[2].TreeNodeStateColor },
    有效: {
      正常: {
        background: Colors.value !== undefined ? Colors.value[1].TreeNodeStateColor : 'white',
      },
      '提示告警/已确认': {
        background: Colors.value !== undefined ? Colors.value[3].TreeNodeStateColor : 'white',
      },
      '次要告警/已确认': {
        background: Colors.value !== undefined ? Colors.value[4].TreeNodeStateColor : 'white',
      },
      '主要告警/已确认': {
        background: Colors.value !== undefined ? Colors.value[5].TreeNodeStateColor : 'white',
      },
      '紧急告警/已确认': {
        background: Colors.value !== undefined ? Colors.value[6].TreeNodeStateColor : 'white',
      },
      提示告警: {
        background: Colors.value !== undefined ? Colors.value[7].TreeNodeStateColor : 'white',
      },
      次要告警: {
        background: Colors.value !== undefined ? Colors.value[8].TreeNodeStateColor : 'white',
      },
      主要告警: {
        background: Colors.value !== undefined ? Colors.value[9].TreeNodeStateColor : 'white',
      },
      紧急告警: {
        background:
          Colors.value !== undefined ? Colors.value[10].TreeNodeStateColor : 'white',
      },
    },
  }
}
SjKeysl.$onAction(({ name, args }) => {
  if (name == 'setlistdata' && args.length == 1) {
    setTimeout(() => {
      QID.value = []
      Tabledata.value = splitArr(SjKeysl.getlistdata, 22)
      minWidth.value = 'width:100%'
      if (Tabledata.value.length == 3) {
        TableStyle.value.marginLeft = '8%'
      } else if (Tabledata.value.length > 3) {
        TableStyle.value.marginLeft = '1%'
      } else if (Tabledata.value.length == 1) {
        TableStyle.value.marginLeft = '5%'
      } else if (Tabledata.value.length == 2) {
        TableStyle.value.marginLeft = '10%'
      }
    }, 400)
  }
})
onMounted(() => {
  SerchVideo()
  nextTick(() => {
    if (props.nodeInfo.TreeNodeType === 'ntDevice') {
      if (
        props.nodeInfo.ChildTreeNodeExInfos == null ||
        props.nodeInfo.ChildTreeNodeExInfos == undefined ||
        props.nodeInfo.ChildTreeNodeExInfos.length == 0
      ) {
        //设备层
        showType.value = 'device'
      } else if (props.nodeInfo.ChildTreeNodeExInfos.length > 0) {
        //可能存在自己是父设备层
        showType.value = ''
      } else {
        showType.value = 'device'
      }
    } else {
      showType.value = ''
    }
  })
  setTimeout(() => {
    Initdata()
  }, 80)
})
onBeforeMount(() => {
  clearInterval(NodeStateTimer)
})
async function Initdata() {
  await SystemConfigfz()
  infotitle.value = SjKeysl.getinfotitle
  if (
    SjKeysl.gettreenodeids !== '' &&
    SjKeysl.gettreenodeids[0].length != 0 &&
    SjKeysl.gettreenodeids[1].length != 0 &&
    SjKeysl.gettreenodeids[2].length != 0 &&
    SjKeysl.gettreenodeids[3].length != 0
  ) {
    GetNodeStates()
  } else {
    QID.value = []
    Tabledata.value = splitArr(SjKeysl.getlistdata, 22)
    minWidth.value = 'width:100%'
    if (Tabledata.value.length == 3) {
      TableStyle.value.marginLeft = '8%'
    } else if (Tabledata.value.length > 3) {
      TableStyle.value.marginLeft = '1%'
    } else if (Tabledata.value.length == 1) {
      TableStyle.value.marginLeft = '5%'
    } else if (Tabledata.value.length == 2) {
      TableStyle.value.marginLeft = '10%'
    }
  }
}
// 节点状态
let NodeStateTimer = null as any
function GetNodeStates() {
  if (NodeStateTimer) {
    clearInterval(NodeStateTimer)
  }
  //NodeStateTimer = setTimeout(()=>{
  const GroupID = datacfgInstance.getUserID
  const treenodeids = SjKeysl.gettreenodeids
  //if(props.nodeInfo.TreeNodeType !== "ntDevice"){//量层不需要在这里节点状态
  if (props.nodeInfo.ChildTreeNodeExInfos && props.nodeInfo.ChildTreeNodeExInfos.length > 0) {
    const treenodeid = treenodeids[0]
    let ChildNodeID = [] as any
    for (let i = 0; i < props.nodeInfo.ChildTreeNodeExInfos.length; i++) {
      ChildNodeID.push(props.nodeInfo.ChildTreeNodeExInfos[i].TreeNodeID)
    }
    const list = {
      GroupID: props.nodeInfo.GroupID,
      DataSetID: props.nodeInfo.DataSetID,
      TreeNodeIDs: ChildNodeID,
    }
    TreeMenuRouteStore.GetTreeNodeStates(list)
      .then((res) => {
        if (res.result.length > 0) {
          let result = [] as any
          for (let i = 0; i < res.result.length; i++) {
            result.push({
              TreeNodeState: res.result[i].TreeNodeStateString,
              TreeNodeName: props.nodeInfo.ChildTreeNodeExInfos[i].TreeNodeName,
              TreeNodeType: props.nodeInfo.ChildTreeNodeExInfos[i].TreeNodeTypeString,
              TreeNodeID: props.nodeInfo.ChildTreeNodeExInfos[i].TreeNodeID,
            })
          }
          // OtherTabledata.value = splitArr(result, 22)
          OtherTabledata.value = splitArr(result, 11)

          if (OtherTabledata.value.length == 3) {
            TableStyle1.value.marginLeft = '8%'
          } else if (OtherTabledata.value.length > 3) {
            TableStyle1.value.marginLeft = '1%'
          } else if (OtherTabledata.value.length == 1) {
            TableStyle1.value.marginLeft = '32%'
          } else if (OtherTabledata.value.length == 2) {
            TableStyle1.value.marginLeft = '10%'
          }
        }
      })
      .catch((err) => {
        ErrorHandle(err, 'getTreeNodeStates')
      })
  }
  //},1000)
}
//查找子节点是否存在 视频设备 并且 记录视频设备信息
const recordVideo = ref([]) as any
const ListDiv2 = ref('ListDiv22') as any
function SerchVideo() {
  recordVideo.value = []
  let NodeInfo = props.nodeInfo
  if (NodeInfo.ChildTreeNodeExInfos != undefined) {
    for (let i = 0; i < NodeInfo.ChildTreeNodeExInfos.length; i++) {
      if (
        NodeInfo.ChildTreeNodeExInfos[i].TreeNodeType == 'ntDevice' &&
        NodeInfo.ChildTreeNodeExInfos[i].TreeNodeDisplayType == 'dtCustom'
      ) {
        if (
          NodeInfo.ChildTreeNodeExInfos[i].TreeNodeDisplayTypeData.CustomType == 'OlineVideo'
        ) {
          recordVideo.value.push(NodeInfo.ChildTreeNodeExInfos[i])
        }
      }
      if (recordVideo.value.length > 0) {
        ListDiv2.value = 'ListDiv2'
      } else {
        ListDiv2.value = 'ListDiv22'
      }
    }
  }
}
function handleTabClick(tab) {
  activeKey.value = tab
}
function handleTabClicklist(tab) {
  activeKeyList.value = tab
}
//视频配置
function OpenVideoCfg() { }
let HisTreeID = '' as any
function GoPage() {
  let INFO = {
    QuantityLocationDescription: RecordQ_Data.value.QuantityLocationDescription,
    QuantityID: RecordQ_Data.value.QuantityID,
  }
  localStorage.setItem('QINFO', JSON.stringify(INFO))
  AMpath =
    '/aMconfig/' +
    encodeURIComponent(RecordQ_Data.value.CUID) +
    '/' +
    encodeURIComponent(RecordQ_Data.value.DeviceID)
  router.push(AMpath)
}
function EnterNext(path) {
  router.push(path)
}
function historydata() {
  HAlarmInfo.value = RecordQ_Data.value
  setTimeout(() => {
    openAMhisAlarmInfos(true)
  }, 100)
}
function HistoryShieldInfos() {
  HAlarmInfo.value = RecordQ_Data.value
  setTimeout(() => {
    openAMHisQuantityShieldInfos(true)
  }, 10)
}
function GetBlockQAInfos() {
  JKSJ_Data.value = [RecordQ_Data.value]
  setTimeout(() => {
    openModalGetBlockQAInfo(true)
  }, 10)
}
let HQuantityidCount = 0
function historyline() {
  HStationName.value = RecordQ_Data.value.QuantityName
  HQuantityid.value = [RecordQ_Data.value, HQuantityidCount]
  setTimeout(() => {
    openAMhistroyCurve(true)
  }, 100)
}
function gopacfg() {
  let QID = '' as any
  if (Record_OTdata == null) {
    HisTreeID = props.nodeInfo.TreeNodeID
  } else {
    Record_OTdata = null
  }
  if (RecordQ_Data.value != null) {
    QID = RecordQ_Data.value
  } else {
    QID = ''
    RecordQ_Data.value = null
  }
  localStorage.setItem('TreeNodeID', JSON.stringify({ HisTreeID: HisTreeID, Qinfo: QID }))
  router.push('/datacfg/managecfg')
}
function gonext(node) {
  router.push({
    path: transformIdToPath(node.TreeNodeID)
  })
}
function splitArr(ar, size = 1) {
  let index = 0
  let res = [] as any
  while (index < ar.length) {
    res.push(ar.slice(index, index + size))
    index += size
  }
  return res
}
const RecordQ_Data = ref(null) as any
const rightClick = computed(() => (record) => {
  //IShowMenu
  let backgroundvalue = 'white'
  if (colorMap != null) {
    if (record.QuantityValid) {
      //有效
      if (record.QuantityAlarmEnable == '是') {
        backgroundvalue = colorMap['屏蔽'].background
      } else {
        backgroundvalue = colorMap['有效'][record.NodeState].background
      }
    } else {
      backgroundvalue = colorMap['未知/无效'].background
    }
  }
  return {
    style: {
      background: '#0a264c',
      color: backgroundvalue,
    },
    onContextmenu: (event) => {
      YKYType.value = ''
      RecordQ_Data.value = record
      showHisAlarm.value = false
      if (record.NodeType == '遥测') {
        menuHline.value = false
      } else {
        menuHline.value = true
      }
      if (record.NodesID.indexOf('EPOLICY') !== -1) {
        IShowMenu.value = false
      } else {
        IShowMenu.value = true
      }
      if (RecordQ_Data.value.QuantityTypeString == '遥控') {
        YTYKInfo.value = RecordQ_Data.value
        YKYType.value = 'YK'
        showHisAlarm.value = true
      }
      if (RecordQ_Data.value.QuantityTypeString == '遥调') {
        YTYKInfo.value = RecordQ_Data.value
        YKYType.value = 'YT'
        showHisAlarm.value = true
      }
      if (record.ISVideo === '有') {
        lsgjSpInfo.value = record
        showlsgjSp.value = false
      } else {
        showlsgjSp.value = true
      }
      if (record.QuantityValid) {
        if (record.NodeState.indexOf('正常') == -1) {
          //告警
          if (record.NodeState == '屏蔽') {
            shwogjQr.value = true
          } else {
            shwogjQr.value = false
          }
        } else {
          //未告警
          shwogjQr.value = true
        }
      } else {
        shwogjQr.value = true
      }
      if (record.QuantityAlarmEnable == '是') {
        ShielTitle.value = '取消屏蔽'
      } else {
        ShielTitle.value = '量屏蔽'
      }
      IshowCancleS.value = true
      SjKeysl.getlistdata.forEach((item) => {
        if (item.Block !== '') {
          IshowCancleS.value = false
        }
      })
    },
    onClick: () => {
      //  let INFO = {QuantityLocationDescription:record.QuantityLocationDescription,QuantityID:record.QuantityID}
      //  localStorage.setItem('QINFO',JSON.stringify(INFO))
      RecordQ_Data.value = record
    },
  }
})
let Record_OTdata = null as any
const JKSJ_Data = ref([]) as any
const rightClick1 = computed(() => (record) => {
  let backgroundvalue = 'white'
  if (colorMap != null) {
    if (record.TreeNodeState.indexOf('无效') === -1) {
      //有效
      backgroundvalue = colorMap['有效'][record.TreeNodeState].background
    } else {
      backgroundvalue = colorMap['未知/无效'].background
    }
  }
  return {
    style: {
      background: '#0a264c',
      color: backgroundvalue,
    },
    onContextmenu: (event) => {
      Record_OTdata = record
      HisTreeID = record.TreeNodeID
    },
    onClick: () => {
      Record_OTdata = record
      HisTreeID = record.TreeNodeID
      gonext(record)
    },
  }
})

const AckInfo = ref('') as any
const QuantityTypeMap = {
  DO: '遥控',
  AO: '遥调',
  AI: '遥测',
  DI: '遥信',
}
function Threshold() {
  AckInfo.value = [RecordQ_Data.value]
  SjKeysl.createthresholddata([
    false,
    [
      RecordQ_Data.value.QuantityID,
      RecordQ_Data.value.QuantityName,
      QuantityTypeMap[RecordQ_Data.value.QuantityType],
      RecordQ_Data.value.QuantityAlarmEnable == '是' ? 'false' : 'true',
      RecordQ_Data.value.QuantityDescription,
      RecordQ_Data.value.QuantityUnit,
      RecordQ_Data.value.AlertLevel == 'UNKNOWN' || RecordQ_Data.value.AlertLevel == 'CLEAR'
        ? ''
        : RecordQ_Data.value.AlertLevel,

      RecordQ_Data.value.Up2Value,
      RecordQ_Data.value.Up2ReconverValue,
      RecordQ_Data.value.Up2AlarmLevel == 'UNKNOWN' ||
        RecordQ_Data.value.Up2AlarmLevel == 'CLEAR'
        ? ''
        : RecordQ_Data.value.Up2AlarmLevel,

      RecordQ_Data.value.UpValue,
      RecordQ_Data.value.UpReconverValue,
      RecordQ_Data.value.UpAlarmLevel == 'UNKNOWN' ||
        RecordQ_Data.value.UpAlarmLevel == 'CLEAR'
        ? ''
        : RecordQ_Data.value.UpAlarmLevel,

      RecordQ_Data.value.LowReconverValue,
      RecordQ_Data.value.LowValue,
      RecordQ_Data.value.LowAlarmLevel == 'UNKNOWN' ||
        RecordQ_Data.value.LowAlarmLevel == 'CLEAR'
        ? ''
        : RecordQ_Data.value.LowAlarmLevel,

      RecordQ_Data.value.Low2ReconverValue,
      RecordQ_Data.value.Low2Value,
      RecordQ_Data.value.Low2AlarmLevel == 'UNKNOWN' ||
        RecordQ_Data.value.Low2AlarmLevel == 'CLEAR'
        ? ''
        : RecordQ_Data.value.Low2AlarmLevel,

      RecordQ_Data.value.AlertTrigger,
      RecordQ_Data.value.Alert0Show,
      RecordQ_Data.value.Alert1Show,
    ],
  ])
  setTimeout(() => {
    openModalThreshold(true)
  }, 200)
}
function RemoteYTTK(type) {
  if (type == 'YK') {
    YTYKInfo.value = RecordQ_Data.value
    openAMRemoteYTYK(true)
  } else {
    YTYKInfo.value = RecordQ_Data.value
    openAMRemoteYTYK(true)
  }
}
function Upadtedata3() {
  TreeMenuRouteStore.setReshQuantityInfosFormIDs()
}
function lsgjSpclick() {
  setTimeout(() => {
    openAlarmVideo(true)
  }, 200)
}
function qrsyclick() {
  AckInfo.value = RecordQ_Data.value
  setTimeout(() => {
    openModalConfirm(true)
  }, 200)
}
function SetQuantityComputeMethodInfo() {
  openComputeMethodInfoModal(true)
}
function setQuantityShieldInfos() {
  AckInfo.value = [RecordQ_Data.value]
  setTimeout(() => {
    openQuantityShieldInfosMoadl(true)
  }, 300)
}
function CancleQuantityShieldInfos() {
  setTimeout(() => {
    openCancleShieldModal(true)
  }, 200)
}

function switchView(mode: string) {
  emit('changeViewMode', mode)
}

const systemStore = useSystemStore()
</script>

<template>
  <div class="list-container">
    <div class="control-bar" v-if="showSwitchBtn ?? true">
      <button @click="switchView('3dMap')">
        <a-tooltip title="切换3D图">
          <img src="@/assets/images/switch3Dv2.svg" />
        </a-tooltip>
      </button>
      <button @click="switchView('2dMap')" v-if="systemStore.serviceConfig.isUse2DMap">
        <a-tooltip title="切换平面图">
          <img src="@/assets/icons/switch2d.svg" />
        </a-tooltip>
      </button>
    </div>
    <div class="ListDiv1" v-if="recordVideo.length > 0">
      <a-tabs v-model:activeKey="activeKey" @tabClick="handleTabClick">
        <a-tab-pane key="1" tab="设备列表" v-if="showType == ''" />
        <a-tab-pane key="2" tab="视频设备" />
        <a-tab-pane key="3" tab="量列表" />
      </a-tabs>
    </div>
    <!-- 有视频设备的情况 v-show="activeKey == '1'"-->
    <div :class="ListDiv2" :style="minWidth" v-if="recordVideo.length > 0 && activeKey != '2'">
      <!-- 节点类型为device -->
      <div style="width: 100%; height: 100%" class="DefaultTable" v-if="showType == 'device'">
        <div style="
            color: yellow;
            width: 100%;
            text-align: center;
            font-size: 18px;
            height: 4%;
          ">
          <a-dropdown :trigger="['contextmenu']">
            <div>
              {{ infotitle }}
            </div>
            <template #overlay>
              <a-menu>
                <a-menu-item @click="gopacfg">
                  <template #icon>
                    <Icon icon="配置管理|svg" />
                  </template>跳转配置管理</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
        <div style="
            width: 99%;
            display: flex;
            margin-top: 2%;
            
            overflow: auto;
            height: 93%;
          ">
          <div v-for="(item, index) in Tabledata" :key="index" :style="index == 0 ? TableStyle : TabledefaultStyle">
            <a-dropdown :trigger="['contextmenu']">
              <div>
                <a-table :pagination="false" :columns="tableColumn" :data-source="Tabledata[index]"
                  :customRow="rightClick" size="small" />
              </div>
              <template #overlay>
                <a-menu>
                  <a-menu-item @click="Threshold"><template #icon>
                      <Icon icon="详细信息|svg" />
                    </template>详细数据</a-menu-item>
                  <a-menu-item @click="SetQuantityComputeMethodInfo()"
                    :disabled="RecordQ_Data.QuantityTypeString !== '遥测'"><template #icon>
                      <Icon icon="详细信息|svg" />
                    </template>设置量计算方法</a-menu-item>
                  <a-menu-item @click="setQuantityShieldInfos()" :disabled="RecordQ_Data.QuantityTypeString == '遥控' ||
                    RecordQ_Data.QuantityTypeString == '遥调'
                    "><template #icon>
                      <Icon icon="详细信息|svg" />
                    </template>{{ ShielTitle }}</a-menu-item>
                  <!-- <a-menu-item @click="CancleQuantityShieldInfos()" :disabled="IshowCancleS"><template #icon>
                    <Icon  icon="详细信息|svg"/>
                  </template>批量取消屏蔽</a-menu-item> -->
                  <a-menu-item @click="historydata" v-if="IShowMenu" :disabled="showHisAlarm"><template #icon>
                      <Icon icon="历史告警|svg" />
                    </template>历史告警</a-menu-item>
                  <!-- <a-menu-item @click="GetBlockQAInfos()"><template #icon>
                    <Icon  icon="详细信息|svg"/>
                  </template>当前屏蔽量</a-menu-item>   -->
                  <a-menu-item @click="HistoryShieldInfos()" :disabled="RecordQ_Data.QuantityTypeString == '遥控' ||
                    RecordQ_Data.QuantityTypeString == '遥调'
                    "><template #icon>
                      <Icon icon="历史告警|svg" />
                    </template>历史屏蔽量</a-menu-item>
                  <a-menu-item key="7" @click="lsgjSpclick()" :disabled="showlsgjSp"><template #icon>
                      <Icon icon="告警视频|svg" />
                    </template>历史告警视频</a-menu-item>
                  <a-menu-item @click="historyline" v-if="IShowMenu" :disabled="menuHline"><template #icon>
                      <Icon icon="历史曲线|svg" />
                    </template>历史曲线</a-menu-item>
                  <a-menu-item @click="RemoteYTTK('YK')"
                    :disabled="YKYType !== 'YK' || !YTYKInfo.QuantityValid"><template #icon>
                      <Icon icon="遥控|svg" />
                    </template>远程遥控</a-menu-item>
                  <a-menu-item @click="RemoteYTTK('YT')"
                    :disabled="YKYType !== 'YT' || !YTYKInfo.QuantityValid"><template #icon>
                      <Icon icon="遥调|svg" />
                    </template>远程遥调</a-menu-item>
                  <a-menu-item @click="qrsyclick()" :disabled="shwogjQr">
                    <template #icon>
                      <Icon icon="告警确认|svg" />
                    </template>
                    告警确认
                  </a-menu-item>
                  <a-menu-item @click="GoPage" v-if="IShowMenu"><template #icon>
                      <Icon icon="采集管理|svg" />
                    </template>跳转采集管理</a-menu-item>
                  <a-menu-item @click="gopacfg" v-if="IShowMenu"><template #icon>
                      <Icon icon="配置管理|svg" />
                    </template>跳转配置管理</a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </div>
        </div>
      </div>
      <!-- 节点类型为其他 -->
      <div v-else style="width: 100%; height: 100%" class="DefaultTable">
        <div style="width: 100%; height: 95%;  overflow: auto">
          <div style="
              color: yellow;
              width: 100%;
              text-align: center;
              font-size: 18px;
              height: 4%;
            ">
            <a-dropdown :trigger="['contextmenu']">
              <div>
                {{ infotitle }}
              </div>
              <template #overlay>
                <a-menu>
                  <a-menu-item @click="gopacfg"><template #icon>
                      <Icon icon="配置管理|svg" />
                    </template>跳转配置管理</a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </div>
          <div style=" width: 100%; margin-top: 2%; display: flex; height: 93%"
            v-show="activeKey == '1'">
            <div v-for="(item, index) in OtherTabledata" :key="index"
              :style="index == 0 ? TableStyle1 : TabledefaultStyle">
              <a-dropdown :trigger="['contextmenu']">
                <div>
                  <a-table :pagination="false" :columns="OthertableColumn" :data-source="OtherTabledata[index]"
                    :customRow="rightClick1" size="small" />
                </div>
                <template #overlay>
                  <a-menu>
                    <a-menu-item @click="gopacfg"><template #icon>
                        <Icon icon="配置管理|svg" />
                      </template>跳转配置管理</a-menu-item>
                    <!-- <a-menu-item @click="gonext">进入</a-menu-item> -->
                  </a-menu>
                </template>
              </a-dropdown>
            </div>
          </div>
          <div style=" width: 100%; margin-top: 2%; display: flex; height: 93%"
            v-show="activeKey == '3'">
            <div v-for="(item, index) in Tabledata" :key="index" :style="index == 0 ? TableStyle : TabledefaultStyle">
              <a-dropdown :trigger="['contextmenu']">
                <div>
                  <a-table :pagination="false" :columns="tableColumn" :data-source="Tabledata[index]"
                    :customRow="rightClick" size="small" />
                </div>
                <template #overlay>
                  <a-menu>
                    <a-menu-item @click="Threshold"><template #icon>
                        <Icon icon="详细信息|svg" />
                      </template>详细数据</a-menu-item>
                    <a-menu-item @click="SetQuantityComputeMethodInfo()"
                      :disabled="RecordQ_Data.QuantityTypeString !== '遥测'"><template #icon>
                        <Icon icon="详细信息|svg" />
                      </template>设置量计算方法</a-menu-item>
                    <a-menu-item @click="setQuantityShieldInfos()" :disabled="RecordQ_Data.QuantityTypeString == '遥控' ||
                      RecordQ_Data.QuantityTypeString == '遥调'
                      "><template #icon>
                        <Icon icon="详细信息|svg" />
                      </template>{{ ShielTitle }}</a-menu-item>
                    <!-- <a-menu-item @click="CancleQuantityShieldInfos()" :disabled="IshowCancleS"><template #icon>
                    <Icon  icon="详细信息|svg"/>
                  </template>批量取消屏蔽</a-menu-item> -->
                    <a-menu-item @click="historydata" v-if="IShowMenu" :disabled="showHisAlarm"><template #icon>
                        <Icon icon="历史告警|svg" />
                      </template>历史告警</a-menu-item>
                    <!-- <a-menu-item @click="GetBlockQAInfos()"><template #icon>
                     <Icon  icon="详细信息|svg"/>
                    </template>当前屏蔽量</a-menu-item> -->
                    <a-menu-item @click="HistoryShieldInfos()" :disabled="RecordQ_Data.QuantityTypeString == '遥控' ||
                      RecordQ_Data.QuantityTypeString == '遥调'
                      ">
                      <template #icon>
                        <Icon icon="历史告警|svg" />
                      </template>历史屏蔽量</a-menu-item>
                    <a-menu-item key="7" @click="lsgjSpclick()" :disabled="showlsgjSp"><template #icon>
                        <Icon icon="告警视频|svg" />
                      </template>历史告警视频</a-menu-item>
                    <a-menu-item @click="historyline" v-if="IShowMenu" :disabled="menuHline"><template #icon>
                        <Icon icon="历史曲线|svg" />
                      </template>历史曲线</a-menu-item>
                    <a-menu-item @click="RemoteYTTK('YK')"
                      :disabled="YKYType !== 'YK' || !YTYKInfo.QuantityValid"><template #icon>
                        <Icon icon="遥控|svg" />
                      </template>远程遥控</a-menu-item>
                    <a-menu-item @click="RemoteYTTK('YT')"
                      :disabled="YKYType !== 'YT' || !YTYKInfo.QuantityValid"><template #icon>
                        <Icon icon="遥调|svg" />
                      </template>远程遥调</a-menu-item>
                    <a-menu-item @click="qrsyclick()" :disabled="shwogjQr">
                      <template #icon>
                        <Icon icon="告警确认|svg" />
                      </template>
                      告警确认
                    </a-menu-item>
                    <a-menu-item @click="GoPage" v-if="IShowMenu"><template #icon>
                        <Icon icon="采集管理|svg" />
                      </template>跳转采集管理</a-menu-item>
                    <a-menu-item @click="gopacfg" v-if="IShowMenu"><template #icon>
                        <Icon icon="配置管理|svg" />
                      </template>跳转配置管理</a-menu-item>
                  </a-menu>
                </template>
              </a-dropdown>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 没有视频设备  -->
    <div :class="ListDiv2" v-show="activeKey == '1'" :style="minWidth" v-else>
      <!-- 节点类型为device -->
      <div style="width: 100%; height: 100%" class="DefaultTable" v-if="showType == 'device'">
        <div style="
            color: yellow;
            width: 100%;
            text-align: center;
            font-size: 18px;
            height: 4%;
          ">
          <a-dropdown :trigger="['contextmenu']">
            <div>
              {{ infotitle }}
            </div>
            <template #overlay>
              <a-menu>
                <a-menu-item @click="gopacfg"><template #icon>
                    <Icon icon="配置管理|svg" />
                  </template>跳转配置管理</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
        <div style="
            width: 99%;
            display: flex;
            margin-top: 2%;
            
            overflow: auto;
            height: 93%;
          ">
          <div v-for="(item, index) in Tabledata" :key="index" :style="index == 0 ? TableStyle : TabledefaultStyle">
            <a-dropdown :trigger="['contextmenu']">
              <div>
                <a-table :pagination="false" :columns="tableColumn" :data-source="Tabledata[index]"
                  :customRow="rightClick" size="small" />
              </div>
              <template #overlay>
                <a-menu>
                  <a-menu-item @click="Threshold"><template #icon>
                      <Icon icon="详细信息|svg" />
                    </template>详细数据</a-menu-item>
                  <a-menu-item @click="SetQuantityComputeMethodInfo()"
                    :disabled="RecordQ_Data.QuantityTypeString !== '遥测'"><template #icon>
                      <Icon icon="详细信息|svg" />
                    </template>设置量计算方法</a-menu-item>
                  <a-menu-item @click="setQuantityShieldInfos()" :disabled="RecordQ_Data.QuantityTypeString == '遥控' ||
                    RecordQ_Data.QuantityTypeString == '遥调'
                    "><template #icon>
                      <Icon icon="详细信息|svg" />
                    </template>{{ ShielTitle }}</a-menu-item>
                  <!-- <a-menu-item @click="CancleQuantityShieldInfos()" :disabled="IshowCancleS"><template #icon>
                    <Icon  icon="详细信息|svg"/>
                  </template>批量取消屏蔽</a-menu-item> -->
                  <a-menu-item @click="historydata" v-if="IShowMenu" :disabled="showHisAlarm"><template #icon>
                      <Icon icon="历史告警|svg" />
                    </template>历史告警</a-menu-item>
                  <!-- <a-menu-item @click="GetBlockQAInfos()"><template #icon>
                    <Icon  icon="详细信息|svg"/>
                  </template>当前屏蔽量</a-menu-item> -->
                  <a-menu-item @click="HistoryShieldInfos()" :disabled="RecordQ_Data.QuantityTypeString == '遥控' ||
                    RecordQ_Data.QuantityTypeString == '遥调'
                    "><template #icon>
                      <Icon icon="历史告警|svg" />
                    </template>历史屏蔽量</a-menu-item>
                  <a-menu-item key="7" @click="lsgjSpclick()" :disabled="showlsgjSp"><template #icon>
                      <Icon icon="告警视频|svg" />
                    </template>历史告警视频</a-menu-item>
                  <a-menu-item @click="historyline" v-if="IShowMenu" :disabled="menuHline"><template #icon>
                      <Icon icon="历史曲线|svg" />
                    </template>历史曲线</a-menu-item>
                  <a-menu-item @click="RemoteYTTK('YK')"
                    :disabled="YKYType !== 'YK' || !YTYKInfo.QuantityValid"><template #icon>
                      <Icon icon="遥控|svg" />
                    </template>远程遥控</a-menu-item>
                  <a-menu-item @click="RemoteYTTK('YT')"
                    :disabled="YKYType !== 'YT' || !YTYKInfo.QuantityValid"><template #icon>
                      <Icon icon="遥调|svg" />
                    </template>远程遥调</a-menu-item>
                  <a-menu-item @click="qrsyclick()" :disabled="shwogjQr">
                    <template #icon>
                      <Icon icon="告警确认|svg" />
                    </template>
                    告警确认
                  </a-menu-item>
                  <a-menu-item @click="GoPage" v-if="IShowMenu"><template #icon>
                      <Icon icon="采集管理|svg" />
                    </template>跳转采集管理</a-menu-item>
                  <a-menu-item @click="gopacfg" v-if="IShowMenu"><template #icon>
                      <Icon icon="配置管理|svg" />
                    </template>跳转配置管理</a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </div>
        </div>
      </div>
      <!-- 节点类型为其他 -->
      <div v-else style="width: 100%; height: 100%" class="DefaultTable">
        <!-- 直接显示tab页类似于  配置管理那里 节点信息  关联量信息 -->
        <!-- <div style="width:100%;height:45px">
        <a-tabs v-model:activeKey="activeKeyList" @tabClick="handleTabClicklist">
          <a-tab-pane key="1" tab="设备列表"></a-tab-pane>
          <a-tab-pane key="2" tab="量列表"></a-tab-pane>
        </a-tabs>
      </div> -->
        <div style="width: 100%; height: 95%;  overflow: auto">
          <div style="color: yellow; width: 100%; font-size: 18px; text-align: center;">
            <a-dropdown :trigger="['contextmenu']">
              <div>
                {{ infotitle }}
              </div>
              <template #overlay>
                <a-menu>
                  <a-menu-item @click="gopacfg"><template #icon>
                      <Icon icon="配置管理|svg" />
                    </template>跳转配置管理</a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </div>
          <div style=" width: 100%; margin-top: 2%; display: flex; gap: 18px"
            v-show="activeKeyList == '1'">
            <div v-for="(item, index) in OtherTabledata" :key="index">
              <!-- :style="index == 0 ? TableStyle1 : TabledefaultStyle" -->
              <a-dropdown :trigger="['contextmenu']">
                <div>
                  <a-table :pagination="false" :columns="OthertableColumn" :data-source="OtherTabledata[index]"
                    :customRow="rightClick1" size="small" />
                </div>
                <template #overlay>
                  <a-menu>
                    <!-- <a-menu-item @click="gonext">进入</a-menu-item> -->
                    <a-menu-item @click="gopacfg"><template #icon>
                        <Icon icon="配置管理|svg" />
                      </template>跳转配置管理</a-menu-item>
                  </a-menu>
                </template>
              </a-dropdown>
            </div>
          </div>
          <div style=" width: 100%; margin-top: 2%; display: flex" v-show="activeKeyList == '2'">
            <div v-for="(item, index) in Tabledata" :key="index" :style="index == 0 ? TableStyle : TabledefaultStyle">
              <a-dropdown :trigger="['contextmenu']">
                <div>
                  <a-table :pagination="false" :columns="tableColumn" :data-source="Tabledata[index]"
                    :customRow="rightClick" size="small" />
                </div>
                <template #overlay>
                  <a-menu>
                    <a-menu-item @click="Threshold"><template #icon>
                        <Icon icon="详细信息|svg" />
                      </template>详细数据</a-menu-item>
                    <a-menu-item @click="SetQuantityComputeMethodInfo()"
                      :disabled="RecordQ_Data.QuantityTypeString !== '遥测'"><template #icon>
                        <Icon icon="详细信息|svg" />
                      </template>设置量计算方法</a-menu-item>
                    <a-menu-item @click="setQuantityShieldInfos()" :disabled="RecordQ_Data.QuantityTypeString == '遥控' ||
                      RecordQ_Data.QuantityTypeString == '遥调'
                      "><template #icon>
                        <Icon icon="详细信息|svg" />
                      </template>{{ ShielTitle }}</a-menu-item>
                    <!-- <a-menu-item @click="CancleQuantityShieldInfos()" :disabled="IshowCancleS"><template #icon>
                    <Icon  icon="详细信息|svg"/>
                  </template>批量取消屏蔽</a-menu-item> -->
                    <a-menu-item @click="historydata" v-if="IShowMenu" :disabled="showHisAlarm"><template #icon>
                        <Icon icon="历史告警|svg" />
                      </template>历史告警</a-menu-item>
                    <!-- <a-menu-item @click="GetBlockQAInfos()"><template #icon>
                      <Icon  icon="详细信息|svg"/>
                    </template>当前屏蔽量</a-menu-item> -->
                    <a-menu-item @click="HistoryShieldInfos()" :disabled="RecordQ_Data.QuantityTypeString == '遥控' ||
                      RecordQ_Data.QuantityTypeString == '遥调'
                      "><template #icon>
                        <Icon icon="历史告警|svg" />
                      </template>历史屏蔽量</a-menu-item>
                    <a-menu-item key="7" @click="lsgjSpclick()" :disabled="showlsgjSp"><template #icon>
                        <Icon icon="告警视频|svg" />
                      </template>历史告警视频</a-menu-item>
                    <a-menu-item @click="historyline" v-if="IShowMenu" :disabled="menuHline"><template #icon>
                        <Icon icon="历史曲线|svg" />
                      </template>历史曲线</a-menu-item>
                    <a-menu-item @click="RemoteYTTK('YK')"
                      :disabled="YKYType !== 'YK' || !YTYKInfo.QuantityValid"><template #icon>
                        <Icon icon="遥控|svg" />
                      </template>远程遥控</a-menu-item>
                    <a-menu-item @click="RemoteYTTK('YT')"
                      :disabled="YKYType !== 'YT' || !YTYKInfo.QuantityValid"><template #icon>
                        <Icon icon="遥调|svg" />
                      </template>远程遥调</a-menu-item>
                    <a-menu-item @click="qrsyclick()" :disabled="shwogjQr">
                      <template #icon>
                        <Icon icon="告警确认|svg" />
                      </template>
                      告警确认
                    </a-menu-item>
                    <a-menu-item @click="GoPage" v-if="IShowMenu"><template #icon>
                        <Icon icon="采集管理|svg" />
                      </template>跳转采集管理</a-menu-item>
                    <a-menu-item @click="gopacfg" v-if="IShowMenu"><template #icon>
                        <Icon icon="配置管理|svg" />
                      </template>跳转配置管理</a-menu-item>
                  </a-menu>
                </template>
              </a-dropdown>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div :class="ListDiv2" v-show="activeKey == '2'">
      <ListCamera :recordVideo="recordVideo" />
    </div>
    <AMhistroyCurve @register="registerAMhistroyCurve" :HStationName="HStationName" :HQuantityid="HQuantityid" />
    <AMhistroyAlarmInfos @register="registerAMhisAlarmInfos" :HAlarmInfo="HAlarmInfo" />
    <AMHisQuantityShieldInfos @register="registerAMHisQuantityShieldInfos" :HAlarmInfo="HAlarmInfo"
      :IShieldparm="true" />
    <ThresholdModal @register="registerMThreshold" :AckInfo="AckInfo" @Upadtedata3="Upadtedata3" />
    <ComputeMethodInfoModal @register="registerComputeMethodInfoModal" :RecordClick="RecordQ_Data" />
    <QuantityShieldInfosMoadl @register="registerQuantityShieldInfosMoadl" :AckInfo="AckInfo" :ShielTitle="ShielTitle"
      @Upadtedata3="Upadtedata3" />
    <CancleShieldModal @register="registerCancleShieldModal" @Upadtedata3="Upadtedata3" />
    <AMRemoteYTYK @register="registerAMRemoteYTYK" :YTYKInfo="YTYKInfo" :YKYType="YKYType" @Upadtedata3="Upadtedata3" />
    <HistoryAlarmVideo @register="registerHistoryAlarmVideo" :lsgjSpInfo="lsgjSpInfo" />
    <AMAckQuantityAlarms @register="registerMConfirm" :AckInfo="AckInfo" @UpdateTable="Upadtedata3" />
    <GetBlockQAInfoModal @register="registerMGetBlockQAInfo" :JKSJ_Data="JKSJ_Data" />
  </div>
</template>

<style scoped>
.list-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
}

#ScaleController {
  position: fixed;
  bottom: 5%;
  width: 100px;
  height: 50px;
  border-radius: 5px;
  border-color: #fff;
  background-color: rgba(255, 255, 255, 0.1);
  /* 半透明白色背景 */
  display: flex;
  z-index: 100;
  justify-content: space-around;
  /* 按钮间隔均匀分布 */
  /* 垂直居中 */
}

.local-image-button {
  background: none;
  /* 移除默认按钮样式 */
  border: none;
  /* 移除边框 */
  cursor: pointer;
  /* 鼠标悬停时显示指针形状 */
  outline: none;
  /* 移除点击按钮时的轮廓 */
  color: #fff;
  font-size: 14px;
}

.local-image-button img {
  width: 25px;
  /* 设置图片宽度 */
  height: 25px;
  /* 图片高度自动调整以保持纵横比 */
}

.ListDiv1 {
  width: 100%;
  height: 5%;
  /* height: 5.5%; */
  background-color: #0a264c;
}

.ListDiv2 {
  width: 100%;
  height: 94.5%;
  background-color: #0a264c;
  cursor: pointer;
}

.ListDiv22 {
  width: 100%;
  height: 100%;
  background-color: #0a264c;
  cursor: pointer;
}
</style>
