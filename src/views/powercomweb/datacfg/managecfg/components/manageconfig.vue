<script lang="ts" setup>
import BatchEditModal from './BatchEditModal.vue'
import { EpolicyStore } from '@/store/modules/EpolicycfgStore'
import { ref, computed, reactive, onActivated, onDeactivated } from 'vue'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import AddTreeNodeModal from './AddTreeNodeModal.vue'
import DelTreeNodeModal from './DelTreeNodeModal.vue'
import EditTreeNodeModal from './EditTreeNodeModal.vue'
import LedgerModal from './LedgerModal.vue'
import RelationalQuantityModal from './RelationalQuantityModal.vue'
import { useModal, BasicModal } from '@/components/Modal'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'
import { message, TableColumnsType } from 'ant-design-vue'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import { SjKey } from '@/components/Application/src/AlarmDistribution'
import HKVideoCfg from './HKVideo/HKVideoCfg.vue'
import PTZPreatData from './HKVideo/PTZPreatData.vue'
import { useEcameraStore } from '@/store/modules/VideoCfgStore'
import { router } from '@/router'
import ThresholdModal from '@/views/powercomweb/datacfg/AMconfig/components/ThresholdModal.vue'
import { Icon } from '@/components/Icon'
import { ErrorHandle, DeviceTypeMap, StationVoltageLevel, DelMilliseconds } from '@/common/common'
import { flattenTree } from '@/store/modules/handlemanagecfgdata'
import {cloneDeep} from 'es-toolkit'
import { omitFalsy } from '@/utils/omitFalsy'
import type { TreeNode as TreeNodeType } from './types'
import dayjs from 'dayjs'
import { getInstancesInfosByID } from '@/api/sys/Epolicycfg/Epolicycfg'
// import { key } from '@/store/modules/roleManage'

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

type Key = string | number
const IsDelNode = ref(true)
const ISOperatedTree = ref(true)
const RecordCurrentNode = ref(null) as any
const expandedKeys = ref(['0000']) as any
const selectedKeys = ref([]) as any
const devicenameData = ref([{ title: '根节点', key: '0000', children: [] }])
const [registerBatchEditModal, { openModal: openBatchEditModal }] = useModal()
const [registerMAddTreeNode, { openModal: openModalAddTreeNode }] = useModal()
const [registerMDelTreeNode, { openModal: openModalDelTreeNode }] = useModal()
const [registerMEditTreeNode, { openModal: openModalEditTreeNode }] = useModal()
const [registerMLedger, { openModal: openModalLedger }] = useModal()
const [registerMRelationalQuantity, { openModal: openModalRelationalQuantity }] = useModal()
const TreeNodeTypeMaps = {
  ntRoot: '根',
  ntArea: '地区',
  ntStation: '站',
  ntRoom: '机房',
  ntDevice: '设备',
}
const TreeNodeDisplayTypeMaps = {
  dtList: '列表',
  dtMap: '地图',
  dt3D: '3D',
  dtCustom: '自定义',
}
const AlarmLevelMaps = {
  UNKNOWN: '未知',
  CRITICAL: '紧急告警',
  MAJOR: '主要告警',
  MINOR: '次要告警',
  HINT: '提示告警',
  CLEAR: '正常',
}
const AlarmEnableMaps = {
  true: '否',
  false: '是',
}
const AlarmFlagMaps = {
  true: '是',
  false: '否',
}
const QuantityTypeMap = {
  DO: '遥控',
  AO: '遥调',
  AI: '遥测',
  DI: '遥信',
}
// 搜索节点
const handleShow = ref(false)
const SeachName = ref('')
const SearchNamecopy = ref('')
const Searchcurrent = ref(0)
const SearchAll = ref(0)
const ischecked = ref(true)

//报告变量
const IsShowReportModal = ref(false)
const KString = ref('')
const KInt = ref('')
const KDouble = ref('')
const KBoolT = ref('')
const KBoolF = ref('')
const KNull = ref('')
let MenuKey = '' as any

const epolicyStore = EpolicyStore()
const [registerMThreshold, { openModal: openModalThreshold }] = useModal()
//是否同时显示节点信息以及关联量信息
const IShowNodeQinfo = ref(true)
const NodeactiveKey = ref('节点信息') as any
//台账数据定义
const ISLedgercfg = ref(true)
const TreeNode = ref('') as any

//控制页面显示变量
const ISHKVideoCfg = ref(false)
const cameraStore = useEcameraStore()
//监听 同时右侧界面显示对应设备信息
cameraStore
  .getCameraDeviceInfos()
  .then((res) => {
    cameraStore.setCameraDeviceInfos(res?.result)
  })
  .catch((err) => {
    ErrorHandle(err)
  })
cameraStore.$onAction(({ name, args }) => {
  if (name == 'setCameraDeviceInfos') {
    setTimeout(() => {
      getCurrentVideoDevice()
    }, 100)
  }
})
//视频设备数据定义
const RecordVideoDeviceInfo = ref(null) as any

const TreeMenuRouteStore = getTreeMenuRouteStore()
// 电压等级配置成功后的自动刷新
const Editlength = ref(0)
TreeMenuRouteStore.$onAction(({ name, args }) => {
  // if (name == 'EditLocalMenageTreeInfo' && args.length == 3) {
  //   setTimeout(() => {
  //     Editlength.value++;
  //     if(Editlength.value === selectedRowKeysNode.value.length){
  //       dataChildnodesrefresh(devicenameData.value, currenttreenodeid.value)
  //       Editlength.value = 0;
  //     }
  //   }, 100);
  // }
  if (name == 'setMengageTreeNodeInfos' && args.length == 1) {
    setTimeout(() => {
      //还应该更新页面
      devicenameData.value = TreeMenuRouteStore.getMengageTreeNodeInfos
      if (Record_node) {
        let flattenTreeInfo = flattenTree(cloneDeep(devicenameData.value)).filter(
          (item) => item.TreeNodeID === Record_node.TreeNodeID
        )
        Record_node = flattenTreeInfo[0] //更新记录的节点 要是删除的话就找不到 为undefined
        if (Record_node) {
          TreeNode.value = Record_node
          activeKey.value = '1'
          PageShow(Record_node)
          datacfgInstance.createCurrentTreeNode(Record_node)
          dataChildnodesrefresh(devicenameData.value, Record_node.key)
        } else {
          //undefined 删除之后得保证节点展开,但是不需要选中
          //expandedKeys.value = [devicenameData.value[0].key]
          HandleNodeExpend(devicenameData.value[0].key)
          selectedKeys.value = []
        }
      }
    }, 10)
  }
})

const AMcfgStore = AmcfgStore()
AMcfgStore.$onAction(({ name, args }) => {
  if (name == 'SetCOLLCUID' && args.length == 1) {
    setTimeout(() => {
      if (AMcfgStore.GetCOLLCUID.length !== 0) {
        if (AMcfgStore.GetCOLLCUID[1] == 'EditQuantityIDs') {
          dataChildnodesrefresh(devicenameData.value, Record_node.key)
        }
      }
    }, 200)
  }
})

const SjKeysl = SjKey()
SjKeysl.$onAction(({ name, args }) => {
  if (name == 'setAMwebsocket' && args.length == 1) {
    setTimeout(() => {
      if (currenttree.value != -1 && currenttreenodeid.value != -1) {
        const tree = currenttree.value
        const treenodeid = currenttreenodeid.value
        //dataChildnodesrefresh(tree, treenodeid);
      }
    }, 10)
  }
})

const datacfgInstance = datacfgStore()
function EditTreeInfo() {
  let flattenTreeInfo = [] as any
  if (Record_Tablenode.value) {
    flattenTreeInfo = flattenTree(cloneDeep(TreeMenuRouteStore.getMengageTreeNodeInfos)).filter(
      (item) => item.TreeNodeID === Record_Tablenode.value.TreeNodeID
    )
    datacfgInstance.createCurrentTreeNode(flattenTreeInfo[0])
    setTimeout(() => {
      openModalEditTreeNode(true)
    }, 10)
  }
}
const tablejudgment = ref(true)
const pagination1 = ref({
  current: 1,
  pageSize: 20,
  defaultPageSize: 20,
  pageSizeOptions: ['20', '40', '100'],
  showSizeChanger: true,
})
function handleChange1(p) {
  // pagination1.value.current = p.current;//当前也页码
  // pagination1.value.pageSize = p.pageSize;//当前一页显示的数量
  if (p.pageSize !== pagination1.value.pageSize) {
    pagination1.value.current = 1
  } else {
    pagination1.value.current = p.current
  }
  pagination1.value.pageSize = p.pageSize
}
const columnsChildnodes = ref<TableColumnsType>([
  {
    title: '节点ID',
    dataIndex: 'TreeNodeID',
    width: 180,
    minWidth: 50,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '节点名称',
    dataIndex: 'TreeNodeName',
    width: 100,
    minWidth: 50,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '节点类型',
    dataIndex: 'TreeNodeType',
    width: 80,
    minWidth: 50,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  // {
  //   title: '节点显示类型',
  //   dataIndex: 'TreeNodeDisplayType',
  //   width: 160,
  //   minWidth:100,
  //   ellipsis: true,
  //   align: 'left',
  //   resizable: true,
  // },
  {
    title: '资源信息',
    dataIndex: 'TreeNodeDescribe',
    width: 710,
    minWidth: 100,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
])
const selectedRowKeysNode = ref([]) as any
const selectedRows = ref<any[]>([])
const showBatchEditBtn = computed(() => selectedRows.value.length > 1 && selectedRows.value.every(item => item.TreeNodeType === '设备'))
// 选中的子节点是"站"类型时显示"电压等级配置"菜单项
const showVoltageLevelBtn = computed(() => selectedRows.value.length >= 1 && selectedRows.value.every(item => item.TreeNodeType === '站'))
const rowSelectionNodes = computed(() => ({
  selectedRowKeys: selectedRowKeysNode,
  columnWidth: 25,
  onChange: (selectedKeys, rows) => {
    selectedRowKeysNode.value = selectedKeys
    selectedRows.value = rows
  },
}))
const dataChildnodes = ref([]) as any
const activeKey = ref('1') as any
const treenodeidbackup = ref('')
const dataRelationalQ = ref([]) as any
const pagination2 = ref({
  current: 1,
  pageSize: 20,
  defaultPageSize: 20,
  pageSizeOptions: ['20', '40', '100'],
  showSizeChanger: true,
})
function handleChange2(p) {
  // pagination2.value.current = p.current;//当前也页码
  // pagination2.value.pageSize = p.pageSize;//当前一页显示的数量
  if (p.pageSize !== pagination2.value.pageSize) {
    pagination2.value.current = 1
  } else {
    pagination2.value.current = p.current
  }
  pagination2.value.pageSize = p.pageSize
}
const columnsremotesensingQ = ref<TableColumnsType>([
  {
    title: '序号',
    dataIndex: 'key',
    width: 60,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量ID',
    dataIndex: 'QuantityID',
    width: 200,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量描述',
    dataIndex: 'QuantityLocationDescription',
    width: 200,
    ellipsis: true,
    align: 'left',
    resizable: true,
    sorter: {
      compare: (a, b) => a.QuantityLocationDescription.localeCompare(b.QuantityLocationDescription),
    },
    sortDirections: ['descend', 'ascend', 'descend'],
  },
  {
    title: '量名称',
    dataIndex: 'QuantityName',
    width: 200,
    ellipsis: true,
    align: 'left',
    resizable: true,
    sorter: {
      compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
    },
    sortDirections: ['descend', 'ascend', 'descend'],
  },
])
const dataremotesensingQ = ref([]) as any
const columnsremotesignalQ = ref<TableColumnsType>([
  {
    title: '序号',
    dataIndex: 'key',
    width: 60,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量ID',
    dataIndex: 'QuantityID',
    width: 200,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量描述',
    dataIndex: 'QuantityLocationDescription',
    width: 200,
    ellipsis: true,
    align: 'left',
    resizable: true,
    sorter: {
      compare: (a, b) => a.QuantityLocationDescription.localeCompare(b.QuantityLocationDescription),
    },
    sortDirections: ['descend', 'ascend', 'descend'],
  },
  {
    title: '量名称',
    dataIndex: 'QuantityName',
    width: 200,
    ellipsis: true,
    align: 'left',
    resizable: true,
    sorter: {
      compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
    },
    sortDirections: ['descend', 'ascend', 'descend'],
  },
])
const dataremotesignalQ = ref([]) as any
const columnsremotecontrolQ = columnsremotesignalQ
const dataremotecontrolQ = ref([]) as any
const columnsremotetuneQ = columnsremotesensingQ
const dataremotetuneQ = ref([]) as any
const columnsunknownQ = ref<TableColumnsType>([
  {
    title: '序号',
    dataIndex: 'key',
    width: 20,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量ID',
    dataIndex: 'QuantityID',
    width: 180,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量描述',
    dataIndex: 'QuantityLocationDescription',
    width: 160,
    ellipsis: true,
    align: 'left',
    resizable: true,
    sorter: {
      compare: (a, b) => a.QuantityLocationDescription.localeCompare(b.QuantityLocationDescription),
    },
    sortDirections: ['descend', 'ascend', 'descend'],
  },
  {
    title: '量名称',
    dataIndex: 'QuantityName',
    width: 200,
    ellipsis: true,
    align: 'left',
    resizable: true,
    sorter: {
      compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
    },
    sortDirections: ['descend', 'ascend', 'descend'],
  },
  {
    title: '量类型',
    dataIndex: 'QuantityTypeString',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量状态',
    dataIndex: 'QuantityStateString',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '告警级别',
    dataIndex: 'AlertLevel',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '上限阀值',
    dataIndex: 'UpValue',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '上限恢复值',
    dataIndex: 'UpReconverValue',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '越上限告警级别',
    dataIndex: 'UpAlarmLevel',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '上上限阀值',
    dataIndex: 'Up2Value',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '上上限恢复值',
    dataIndex: 'Up2ReconverValue',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '越上上限告警级别',
    dataIndex: 'Up2AlarmLevel',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '下限阀值',
    dataIndex: 'LowValue',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '下限恢复值',
    dataIndex: 'LowReconverValue',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '越下限告警级别',
    dataIndex: 'LowAlarmLevel',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '下下限阀值',
    dataIndex: 'Low2Value',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '下下限恢复值',
    dataIndex: 'Low2ReconverValue',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '越下下限告警级别',
    dataIndex: 'Low2AlarmLevel',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '单位',
    dataIndex: 'QuantityUnit',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '遥信告警触发值',
    dataIndex: 'AlertTrigger',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量是否告警',
    dataIndex: 'QuantityAlarmEnable',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量告警时间',
    dataIndex: 'QuantityAlarmTime',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量告警UUID',
    dataIndex: 'QuantityAlarmUUID',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量描述',
    dataIndex: 'QuantityDescription',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
    sorter: {
      compare: (a, b) => a.QuantityDescription.localeCompare(b.QuantityDescription),
    },
    sortDirections: ['descend', 'ascend', 'descend'],
  },
  {
    title: '量告警确认标志',
    dataIndex: 'QuantityAlarmAckFlag',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量告警确认信息',
    dataIndex: 'QuantityAlarmAckInfo',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量告警确认时间',
    dataIndex: 'QuantityAlarmAckTime',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量告警清除时间',
    dataIndex: 'QuantityAlarmClearTime',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '遥信显示规则(关)',
    dataIndex: 'Alert0Show',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '遥信显示规则(开)',
    dataIndex: 'Alert1Show',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '采集单元ID',
    dataIndex: 'CUID',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '设备ID',
    dataIndex: 'DeviceID',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量类型',
    dataIndex: 'QuantityType',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
  {
    title: '量状态',
    dataIndex: 'QuantityState',
    width: 0.1,
    ellipsis: true,
    align: 'left',
    resizable: true,
  },
])
const ResourceInformation = [
  { value: 'VoltageLevel', label: '电压等级' },
  { value: 'DeviceType', label: '设备类型' },
  { value: 'DeviceTypeTms', label: '设备类型tms' },
  { value: 'DeviceBand', label: '设备厂家' },
  { value: 'DeviceRunTime', label: '投运时间' },
  { value: 'recCount', label: '整流模块数量' },
  { value: 'PowerKey', label: '电源组号' },
  { value: 'batCount', label: '蓄电池数量' },
  { value: 'DCOutputBranchCount', label: '直流输出支路数量' },
  { value: 'ACOutputBranchCount', label: '交流输出支路数量' },
  { value: 'outsideATS', label: 'ATS类型' },
  { value: 'DeviceBatteryVlevel', label: '电压等级' },
  // { value: 'PowerKey', label: '电源组号' },
  // { value: 'HRStationID', label: '前台站号' },
  { value: 'HRCorporateName', label: '分公司名称' },
  { value: 'HRMaintenancePersonnel', label: '维护人员' },
  { value: 'HRContactPhoneNumber', label: '联系电话' },
  { value: 'HRTestingCompany', label: '测试公司' },
  { value: 'HRTestingTime', label: '测试日期' },
  { value: 'DeviceModal', label: '电池型号' },
  { value: 'DeviceProductionDate', label: '生产日期' },
  { value: 'DeviceBatteryCapacity', label: '标称容量' },
  { value: 'DeviceBatteryGroup', label: '电池组组号' },
  { value: 'DeviceBatteryDischargeRate', label: '放电率' },
  { value: 'MaintenanceCycle', label: '维护周期(月)' },
]
const dataunknownQ = ref([]) as any
const currenttree = ref(-1) as any
const currenttreenodeid = ref(-1) as any

onActivated(() => {
  expandedKeys.value = []
  IsDelNode.value = true
  pagination2.value.current = 1
  pagination2.value.pageSize = 20
  pagination1.value.current = 1
  pagination1.value.pageSize = 20
  InitPageInfo()
})
onDeactivated(() => {
  // console.log("组件销毁") 这里应该移除监听
})
function InitPageInfo() {
  NodeactiveKey.value == '节点信息'
  if (localStorage.getItem('GroupID') === '0000') {
    //判断用户组是不是最高权限
    ISOperatedTree.value = true
  } else {
    ISOperatedTree.value = false
  }
  if (TreeMenuRouteStore.getMengageTreeNodeInfos.length > 0) {
    devicenameData.value = TreeMenuRouteStore.getMengageTreeNodeInfos
    if (
      localStorage.getItem('TreeNodeID') != '' &&
      localStorage.getItem('TreeNodeID') != null &&
      localStorage.getItem('TreeNodeID') != undefined
    ) {
      //判断是不是其他页面跳转过来的
      let TreeID = JSON.parse(localStorage.getItem('TreeNodeID')).HisTreeID as any
      if (TreeID) {
        selectedKeys.value = [TreeID]
        HandleNodeExpend(TreeID)
        dataChildnodesrefresh(devicenameData.value, TreeID)
        Record_node = { TreeNodeID: TreeID }
      } else {
        const TreeID = devicenameData.value[0].key
        selectedKeys.value = [TreeID]
        HandleNodeExpend(TreeID)
        dataChildnodesrefresh(devicenameData.value, TreeID)
        Record_node = { TreeNodeID: TreeID }
      }
    } else {
      // if (localStorage.getItem('MangeTreeNodeID')) {
      //   let TreeID = localStorage.getItem('MangeTreeNodeID')
      //   selectedKeys.value = [TreeID]
      //   //expandedKeys.value = [TreeID]
      //   HandleNodeExpend(TreeID)
      //   dataChildnodesrefresh(devicenameData.value, TreeID)
      //   Record_node = { TreeNodeID: TreeID }
      // } else {
        const TreeID = devicenameData.value[0].key
        selectedKeys.value = [TreeID]
        //expandedKeys.value = [TreeID];
        HandleNodeExpend(TreeID)
        dataChildnodesrefresh(devicenameData.value, selectedKeys.value[0])
      // }
    }
  } else {
    TreeMenuRouteStore.getTreeMenuList()
  }
  setTimeout(() => {
    if (document.getElementsByClassName('ant-tree-treenode-selected')[0]) {
      document.getElementsByClassName('ant-tree-treenode-selected')[0].scrollIntoView({
        block: 'center',
      })
    }
  }, 10)
}
//选中tab标签并且选中表格
function SelectTabTable(data) {
  //QuantityID state.selectedRowKeys = []
  // 如果有记录的activeKey，优先恢复到该tab（用于"详细数据"等场景）
  if (RecordactiveKey != '') {
    activeKey.value = RecordactiveKey
    RecordactiveKey = ''
    return
  }
  if (!data) {
    if (dataremotesensingQ.value.length > 0) {
      activeKey.value = '1'
    } else if (dataremotesignalQ.value.length > 0) {
      activeKey.value = '2'
    } else if (dataremotecontrolQ.value.length > 0) {
      activeKey.value = '3'
    } else if (dataremotetuneQ.value.length > 0) {
      activeKey.value = '4'
    } else {
      activeKey.value = '5'
    }
  } else {
    if (data?.NodeType == '遥测') {
      activeKey.value = '1'
      let Q = dataremotesensingQ.value.find((item) => item.QuantityID === data?.QuantityID)
      if (Q != undefined) {
        state.selectedRowKeys = [Q.key]
      }
    } else if (data?.NodeType == '遥信') {
      activeKey.value = '2'
      let Q = dataremotesignalQ.value.find((item) => item.QuantityID === data?.QuantityID)
      if (Q != undefined) {
        state.selectedRowKeys = [Q.key]
      }
    } else if (data?.NodeType == '遥控') {
      activeKey.value = '3'
      let Q = dataremotecontrolQ.value.find((item) => item.QuantityID === data?.QuantityID)
      if (Q != undefined) {
        state.selectedRowKeys = [Q.key]
      }
    } else if (data?.NodeType == '遥调') {
      activeKey.value = '4'
      let Q = dataremotetuneQ.value.find((item) => item.QuantityID === data?.QuantityID)
      if (Q != undefined) {
        state.selectedRowKeys = [Q.key]
      }
    } else {
      activeKey.value = '5'
      let Q = dataunknownQ.value.find((item) => item.QuantityID === data?.QuantityID)
      if (Q != undefined) {
        state.selectedRowKeys = [Q.key]
      }
    }
  }
}
//树左键
let Record_node = '' as any
function onSelect(selectedKeys, info) {
  localStorage.setItem('TreeNodeID', JSON.stringify({ HisTreeID: selectedKeys[0] }))
  RecordactiveKey = ''
  IsDelNode.value = true
  pagination2.value.current = 1
  pagination2.value.pageSize = 20
  pagination1.value.current = 1
  pagination1.value.pageSize = 20
  selectedRowKeysNode.value = []
  activeKey.value = '1'
  selectedRows.value = []
  TreeEvent(info.node)
}
//树右键 function treeRClick({ event, node }) {
function treeRClick({ node }) {
  RecordactiveKey = ''
  IsDelNode.value = true
  selectedRows.value = []
  TreeEvent(node)
}
function TreeEvent(node) {
  if (node.TreeNodeType == 'ntDevice') {
    //只显示量层 和其他节点区分
    IShowNodeQinfo.value = false
  } else {
    IShowNodeQinfo.value = true
  }
  Record_node = node
  TreeNode.value = node
  const key = node.TreeNodeID;
  (selectedKeys.value as any) = [key]
  datacfgInstance.createCurrentTreeNode(node)
  dataChildnodesrefresh(devicenameData.value, key)
  // localStorage.setItem('MangeTreeNodeID', Record_node.key)
  expandedKeys.value.push(devicenameData.value[0].key)
  expandedKeys.value = [...new Set(expandedKeys.value)]
}
//节点展开
function HandleNodeExpend(key) {
  let parts = key.split('@')
  for (let i = 0; i < parts.length; i++) {
    let sub_s = parts.slice(0, i + 1).join('@')
    expandedKeys.value.push(sub_s)
  }
  expandedKeys.value = [...new Set(expandedKeys.value)]
}

function dataChildnodesrefresh(tree, treenodeid) {
  currenttree.value = tree
  currenttreenodeid.value = treenodeid
  for (let i = 0; i < tree.length; i++) {
    if (tree[i].key == treenodeid) {
      TreeNode.value = tree[i]
      datacfgInstance.createCurrentTreeNode(TreeNode.value)
      PageShow(tree[i])
      if (tree[i].children && tree[i].children.length > 0) {
        dataChildnodes.value = []
        tablejudgment.value = true
        const data = tree[i].children as any
        // 目前站点层、设备层有资源信息，其余层无。
        for (let j = 0; j < data.length; j++) {
          let describeText = ''
          let ifadd = true
          // 是否存在至少一个属性
          if (data[j].TreeNodeResData.EpolicyResourceinfo) {
            // 干掉没值的字段
            for (let key in omitFalsy(data[j].TreeNodeResData.EpolicyResourceinfo)) {
              if (key === 'PowerKey') continue
              // 是否有此属性并值不为空
              // if (data[j].TreeNodeResData.EpolicyResourceinfo[key] != null && data[j].TreeNodeResData.EpolicyResourceinfo[key] !== "") {
              ifadd = true
              // ResourceInformation.sort((a, b) => a.value.localeCompare(b.value)).forEach(info => {  // 排序（可选）
              ResourceInformation.forEach((info) => {
                if (info.value === key) {
                  if (key === 'VoltageLevel') {
                    describeText += `${info.label}：${
                      StationVoltageLevel.find(
                        (level) =>
                          level.value === data[j].TreeNodeResData?.EpolicyResourceinfo?.VoltageLevel.replace('KV', 'kV')
                      )?.label || '未知电压等级'
                    } ； `
                  } else if (key === 'DeviceType') {
                    describeText += `${info.label}：${
                      DeviceTypeMap[data[j].TreeNodeResData.EpolicyResourceinfo[key]] || '未知设备类型'
                    } ； `
                  } else if (key === 'DeviceTypeTms') {
                    describeText += `${info.label}：${
                      DeviceTypeMap[data[j].TreeNodeResData.EpolicyResourceinfo[key]] || '未知设备类型'
                    } ； `
                  } else if (key === 'outsideATS') {
                    if (data[j].TreeNodeResData.EpolicyResourceinfo[key] == 0) {
                      describeText += `${info.label}：内置ATS ； `
                    } else if (data[j].TreeNodeResData.EpolicyResourceinfo[key] == 1) {
                      describeText += `${info.label}：外置单ATS ； `
                    } else if (data[j].TreeNodeResData.EpolicyResourceinfo[key] == 2) {
                      describeText += `${info.label}：外置双ATS ； `
                    }
                  } else if (key === 'DeviceRunTime' || key === 'DeviceProductionDate') {
                    describeText += `${info.label}：${dayjs(data[j].TreeNodeResData.EpolicyResourceinfo[key]).format('YYYY-MM-DD HH:mm:ss')}；`
                  } else {
                    describeText += `${info.label}：${data[j].TreeNodeResData.EpolicyResourceinfo[key]} ； `
                  }
                  ifadd = false //ifadd为false时为数组中已经定义过的属性, 为true时表示用户自定义的属性,需要添加一次
                }
              })
              if (ifadd) describeText += `${key}：${data[j].TreeNodeResData.EpolicyResourceinfo[key]} ； `
              // }
            }
          }
          dataChildnodes.value.push({
            TreeNodeName: data[j].TreeNodeName,
            TreeNodeType: TreeNodeTypeMaps[data[j].TreeNodeType],
            TreeNodeDisplayType: TreeNodeDisplayTypeMaps[data[j].TreeNodeDisplayType],
            TreeNodeDescribe: describeText,
            TreeNodeID: data[j].TreeNodeID,
          })
        }
        NodeactiveKey.value = '节点信息'
      } else {
        tablejudgment.value = false
        NodeactiveKey.value = ''
        treenodeidbackup.value = treenodeid
      }
      // const GroupID = TreeMenuRouteStore.getMengageTreeNodeInfos[0].GroupID
      const DataSetID = TreeMenuRouteStore.getMengageTreeNodeInfos[0].DataSetID
      datacfgInstance.createTreeNodeID(treenodeid)
      getQInfo(DataSetID, treenodeid)
      break
    } else {
      if (tree[i].children && tree[i].children.length > 0) {
        dataChildnodesrefresh(tree[i].children, treenodeid)
      }
    }
  }
}
//获取量信息
function getQInfo(DataSetID, treenodeid) {
  TreeMenuRouteStore.GetRelateQuantitys(DataSetID, treenodeid).then((Qdata) => {
    if (Qdata.result.CUQuantityIDs.length > 0) {
      const IDs = {
        QuantityIDs: Qdata.result.CUQuantityIDs.map((item) => item.QuantityID),
      }
      let Qinfo = [] as any
      let EplicyIDs = IDs.QuantityIDs.filter((item) => item.indexOf('EPOLICY') != -1)
      const CUQID = IDs.QuantityIDs.filter((item) => !item.startsWith('EPOLICY_'))
      Promise.all([
        CUQID.length ? AMcfgStore.GetQuantityInfosFormIDs({ QuantityIDs: CUQID }) : Promise.resolve(null),
        EplicyIDs.length > 0 ? epolicyStore.GetQuantityInfosFormIDs({ QuantityIDs: EplicyIDs }) : Promise.resolve(null),
      ]).then((results) => {
        const amcfgResult = results[0]?.result
        const epolicyResult = results[1]?.result
        if (amcfgResult && epolicyResult) {
          Qinfo = [...amcfgResult, ...epolicyResult]
        } else if (results[1]) {
          Qinfo = epolicyResult
        } else if (amcfgResult) {
          Qinfo = amcfgResult
        }
        dataRelationalQ.value = []
        for (let i = 0; i < Qinfo.length; i++) {
          dataRelationalQ.value.push({
            QuantityLocationDescription: Qinfo[i].QuantityLocationDescription,
            QuantityName: Qinfo[i].QuantityName,
            QuantityTypeString: Qinfo[i].QuantityTypeString,
            QuantityStateString: Qinfo[i].QuantityStateString,
            AlertLevel: Qinfo[i].AlertLevel,
            AlertTrigger: Qinfo[i].AlertTrigger,
            QuantityAlarmTime: DelMilliseconds(Qinfo[i].QuantityAlarmTime),
            QuantityAlarmEnable: Qinfo[i].QuantityAlarmEnable == true ? 'true' : 'false',
            QuantityAlarmUUID: Qinfo[i].QuantityAlarmUUID,
            QuantityDescription: Qinfo[i].QuantityDescription,
            QuantityAlarmAckFlag: Qinfo[i].QuantityAlarmAckFlag,
            QuantityAlarmAckInfo: Qinfo[i].QuantityAlarmAckInfo,
            QuantityAlarmAckTime: DelMilliseconds(Qinfo[i].QuantityAlarmAckTime),
            QuantityAlarmClearTime: DelMilliseconds(Qinfo[i].QuantityAlarmClearTime),
            UpValue: Qinfo[i].UpValue,
            UpReconverValue: Qinfo[i].UpReconverValue,
            UpAlarmLevel: Qinfo[i].UpAlarmLevel,
            Up2Value: Qinfo[i].Up2Value,
            Up2ReconverValue: Qinfo[i].Up2ReconverValue,
            Up2AlarmLevel: Qinfo[i].Up2AlarmLevel,
            LowValue: Qinfo[i].LowValue,
            LowReconverValue: Qinfo[i].LowReconverValue,
            LowAlarmLevel: Qinfo[i].LowAlarmLevel,
            Low2Value: Qinfo[i].Low2Value,
            Low2ReconverValue: Qinfo[i].Low2ReconverValue,
            Low2AlarmLevel: Qinfo[i].Low2AlarmLevel,
            QuantityUnit: Qinfo[i].QuantityUnit,
            Alert0Show: Qinfo[i].Alert0Show,
            Alert1Show: Qinfo[i].Alert1Show,
            CUID: Qinfo[i].CUID,
            DeviceID: Qinfo[i].DeviceID,
            QuantityID: Qinfo[i].QuantityID,
            QuantityType: QuantityTypeMap[Qinfo[i].QuantityType],
            QuantityState: Qinfo[i].QuantityState,
            key: Qinfo[i].QuantityID,
          })

          if (i == Qinfo.length - 1) {
            dataRelationalQfun()
            datacfgInstance.createdataRelationalQinfo(dataRelationalQ.value)
          }
        }
      })
    } else {
      dataRelationalQ.value = []
      dataremotesensingQ.value = []
      dataremotesignalQ.value = []
      dataremotecontrolQ.value = []
      dataremotetuneQ.value = []
      dataunknownQ.value = []
      if (ISHKVideoCfg.value == true) {
        activeKey.value = '6'
      }
      datacfgInstance.createdataRelationalQinfo(dataRelationalQ.value)
    }
  })
}
function dataRelationalQfun() {
  //获取量实时数据
  const quantityids = dataRelationalQ.value.map((item) => item.QuantityID)
  const IDs = { QuantityIDs: quantityids }
  AMcfgStore.GetRealDataInfo(IDs).then((res) => {
    dataremotesensingQ.value = []
    dataremotesignalQ.value = []
    dataremotecontrolQ.value = []
    dataremotetuneQ.value = []
    dataunknownQ.value = []
    for (let i = 0; i < dataRelationalQ.value.length; i++) {
      if (dataRelationalQ.value[i].QuantityTypeString == '遥测') {
        dataremotesensingQ.value.push({
          QuantityLocationDescription: dataRelationalQ.value[i].QuantityLocationDescription,
          QuantityName: dataRelationalQ.value[i].QuantityName,
          QuantityValueString:
            res?.result[i].QuantityValid == true
              ? res?.result[i].QuantityValue + res?.result[i].QuantityUnit
              : '无效',
          //QuantityStateString: dataRelationalQ.value[i].QuantityStateString,
          QuantityStateString: AlarmLevelMaps[res?.result[i].QuantityState],
          QuantityAlarmEnable: AlarmEnableMaps[dataRelationalQ.value[i].QuantityAlarmEnable],
          QuantityUnit: dataRelationalQ.value[i].QuantityUnit,
          UpValue: dataRelationalQ.value[i].UpValue,
          UpReconverValue: dataRelationalQ.value[i].UpReconverValue,
          UpAlarmLevel: AlarmLevelMaps[dataRelationalQ.value[i].UpAlarmLevel],
          Up2Value: dataRelationalQ.value[i].Up2Value,
          Up2ReconverValue: dataRelationalQ.value[i].Up2ReconverValue,
          Up2AlarmLevel: AlarmLevelMaps[dataRelationalQ.value[i].Up2AlarmLevel],
          LowValue: dataRelationalQ.value[i].LowValue,
          LowReconverValue: dataRelationalQ.value[i].LowReconverValue,
          LowAlarmLevel: AlarmLevelMaps[dataRelationalQ.value[i].LowAlarmLevel],
          Low2Value: dataRelationalQ.value[i].Low2Value,
          Low2ReconverValue: dataRelationalQ.value[i].Low2ReconverValue,
          Low2AlarmLevel: AlarmLevelMaps[dataRelationalQ.value[i].Low2AlarmLevel],
          QuantityAlarmTime:
            dataRelationalQ.value[i].QuantityAlarmTime == ''
              ? ''
              : new Date(dataRelationalQ.value[i].QuantityAlarmTime).toLocaleString().replace(/\//g, '-'),
          QuantityAlarmAckFlag: AlarmFlagMaps[dataRelationalQ.value[i].QuantityAlarmAckFlag],
          QuantityAlarmAckTime:
            dataRelationalQ.value[i].QuantityAlarmAckTime == ''
              ? ''
              : new Date(dataRelationalQ.value[i].QuantityAlarmAckTime).toLocaleString().replace(/\//g, '-'),
          QuantityAlarmAckInfo: dataRelationalQ.value[i].QuantityAlarmAckInfo,
          QuantityAlarmClearTime:
            dataRelationalQ.value[i].QuantityAlarmClearTime == ''
              ? ''
              : new Date(dataRelationalQ.value[i].QuantityAlarmClearTime).toLocaleString().replace(/\//g, '-'),
          QuantityID: dataRelationalQ.value[i].QuantityID,
          //key: dataRelationalQ.value[i].QuantityID,
          key: dataremotesensingQ.value.length + 1,
          CUID: dataRelationalQ.value[i].CUID,
          DeviceID: dataRelationalQ.value[i].DeviceID,
        })
      } else if (dataRelationalQ.value[i].QuantityTypeString == '遥信') {
        dataremotesignalQ.value.push({
          QuantityLocationDescription: dataRelationalQ.value[i].QuantityLocationDescription,
          QuantityName: dataRelationalQ.value[i].QuantityName,
          QuantityValueString:
            res?.result[i].QuantityValid == true ? res?.result[i].QuantityValueString : '无效',
          QuantityStateString: AlarmLevelMaps[res?.result[i].QuantityState],
          QuantityAlarmEnable: AlarmEnableMaps[dataRelationalQ.value[i].QuantityAlarmEnable],
          AlertLevel: AlarmLevelMaps[dataRelationalQ.value[i].AlertLevel],
          AlertTrigger: dataRelationalQ.value[i].AlertTrigger,
          Alert0Show: dataRelationalQ.value[i].Alert0Show,
          Alert1Show: dataRelationalQ.value[i].Alert1Show,
          QuantityID: dataRelationalQ.value[i].QuantityID,
          //key: dataRelationalQ.value[i].QuantityID,
          key: dataremotesignalQ.value.length + 1,
          CUID: dataRelationalQ.value[i].CUID,
          DeviceID: dataRelationalQ.value[i].DeviceID,
        })
      } else if (dataRelationalQ.value[i].QuantityTypeString == '遥控') {
        dataremotecontrolQ.value.push({
          QuantityLocationDescription: dataRelationalQ.value[i].QuantityLocationDescription,
          QuantityName: dataRelationalQ.value[i].QuantityName,
          QuantityValueString:
            res?.result[i].QuantityValid == true ? res?.result[i].QuantityValueString : '无效',
          QuantityStateString: AlarmLevelMaps[res?.result[i].QuantityState],
          QuantityAlarmEnable: AlarmEnableMaps[dataRelationalQ.value[i].QuantityAlarmEnable],
          AlertLevel: AlarmLevelMaps[dataRelationalQ.value[i].AlertLevel],
          AlertTrigger: dataRelationalQ.value[i].AlertTrigger,
          Alert0Show: dataRelationalQ.value[i].Alert0Show,
          Alert1Show: dataRelationalQ.value[i].Alert1Show,
          QuantityID: dataRelationalQ.value[i].QuantityID,
          //key: dataRelationalQ.value[i].QuantityID,
          key: dataremotecontrolQ.value.length + 1,
          CUID: dataRelationalQ.value[i].CUID,
          DeviceID: dataRelationalQ.value[i].DeviceID,
        })
      } else if (dataRelationalQ.value[i].QuantityTypeString == '遥调') {
        dataremotetuneQ.value.push({
          QuantityLocationDescription: dataRelationalQ.value[i].QuantityLocationDescription,
          QuantityName: dataRelationalQ.value[i].QuantityName,
          QuantityValueString:
            res?.result[i].QuantityValid == true ? res?.result[i].QuantityValueString : '无效',
          QuantityStateString: AlarmLevelMaps[res?.result[i].QuantityState],
          QuantityAlarmEnable: AlarmEnableMaps[dataRelationalQ.value[i].QuantityAlarmEnable],
          QuantityUnit: dataRelationalQ.value[i].QuantityUnit,
          UpValue: dataRelationalQ.value[i].UpValue,
          UpReconverValue: dataRelationalQ.value[i].UpReconverValue,
          UpAlarmLevel: AlarmLevelMaps[dataRelationalQ.value[i].UpAlarmLevel],
          Up2Value: dataRelationalQ.value[i].Up2Value,
          Up2ReconverValue: dataRelationalQ.value[i].Up2ReconverValue,
          Up2AlarmLevel: AlarmLevelMaps[dataRelationalQ.value[i].Up2AlarmLevel],
          LowValue: dataRelationalQ.value[i].LowValue,
          LowReconverValue: dataRelationalQ.value[i].LowReconverValue,
          LowAlarmLevel: AlarmLevelMaps[dataRelationalQ.value[i].LowAlarmLevel],
          Low2Value: dataRelationalQ.value[i].Low2Value,
          Low2ReconverValue: dataRelationalQ.value[i].Low2ReconverValue,
          Low2AlarmLevel: AlarmLevelMaps[dataRelationalQ.value[i].Low2AlarmLevel],
          QuantityAlarmTime:
            dataRelationalQ.value[i].QuantityAlarmTime == ''
              ? ''
              : new Date(dataRelationalQ.value[i].QuantityAlarmTime).toLocaleString().replace(/\//g, '-'),
          QuantityAlarmAckFlag: AlarmFlagMaps[dataRelationalQ.value[i].QuantityAlarmAckFlag],
          QuantityAlarmAckTime:
            dataRelationalQ.value[i].QuantityAlarmAckTime == ''
              ? ''
              : new Date(dataRelationalQ.value[i].QuantityAlarmAckTime).toLocaleString().replace(/\//g, '-'),
          QuantityAlarmAckInfo: dataRelationalQ.value[i].QuantityAlarmAckInfo,
          QuantityAlarmClearTime:
            dataRelationalQ.value[i].QuantityAlarmClearTime == ''
              ? ''
              : new Date(dataRelationalQ.value[i].QuantityAlarmClearTime).toLocaleString().replace(/\//g, '-'),
          QuantityID: dataRelationalQ.value[i].QuantityID,
          //key: dataRelationalQ.value[i].QuantityID,
          key: dataremotetuneQ.value.length + 1,
          CUID: dataRelationalQ.value[i].CUID,
          DeviceID: dataRelationalQ.value[i].DeviceID,
        })
      } else {
        dataunknownQ.value.push({
          QuantityLocationDescription: dataRelationalQ.value[i].QuantityLocationDescription,
          QuantityName: dataRelationalQ.value[i].QuantityName,
          QuantityTypeString: dataRelationalQ.value[i].QuantityTypeString,
          QuantityStateString: AlarmLevelMaps[res?.result[i].QuantityState] || '',
          AlertLevel: dataRelationalQ.value[i].AlertLevel,
          AlertTrigger: dataRelationalQ.value[i].AlertTrigger,
          QuantityAlarmTime:
            dataRelationalQ.value[i].QuantityAlarmTime == ''
              ? ''
              : new Date(dataRelationalQ.value[i].QuantityAlarmTime).toLocaleString().replace(/\//g, '-'),
          QuantityAlarmEnable: dataRelationalQ.value[i].QuantityAlarmEnable,
          QuantityAlarmUUID: dataRelationalQ.value[i].QuantityAlarmUUID,
          QuantityDescription: dataRelationalQ.value[i].QuantityDescription,
          QuantityAlarmAckFlag: dataRelationalQ.value[i].QuantityAlarmAckFlag,
          QuantityAlarmAckInfo: dataRelationalQ.value[i].QuantityAlarmAckInfo,
          QuantityAlarmAckTime:
            dataRelationalQ.value[i].QuantityAlarmAckTime == ''
              ? ''
              : new Date(dataRelationalQ.value[i].QuantityAlarmAckTime).toLocaleString().replace(/\//g, '-'),
          QuantityAlarmClearTime:
            dataRelationalQ.value[i].QuantityAlarmClearTime == ''
              ? ''
              : new Date(dataRelationalQ.value[i].QuantityAlarmClearTime).toLocaleString().replace(/\//g, '-'),
          UpValue: dataRelationalQ.value[i].UpValue,
          UpReconverValue: dataRelationalQ.value[i].UpReconverValue,
          UpAlarmLevel: dataRelationalQ.value[i].UpAlarmLevel,
          Up2Value: dataRelationalQ.value[i].Up2Value,
          Up2ReconverValue: dataRelationalQ.value[i].Up2ReconverValue,
          Up2AlarmLevel: dataRelationalQ.value[i].Up2AlarmLevel,
          LowValue: dataRelationalQ.value[i].LowValue,
          LowReconverValue: dataRelationalQ.value[i].LowReconverValue,
          LowAlarmLevel: dataRelationalQ.value[i].LowAlarmLevel,
          Low2Value: dataRelationalQ.value[i].Low2Value,
          Low2ReconverValue: dataRelationalQ.value[i].Low2ReconverValue,
          Low2AlarmLevel: dataRelationalQ.value[i].Low2AlarmLevel,
          QuantityUnit: dataRelationalQ.value[i].QuantityUnit,
          Alert0Show: dataRelationalQ.value[i].Alert0Show,
          Alert1Show: dataRelationalQ.value[i].Alert1Show,
          CUID: dataRelationalQ.value[i].CUID,
          DeviceID: dataRelationalQ.value[i].DeviceID,
          QuantityID: dataRelationalQ.value[i].QuantityID,
          QuantityType: dataRelationalQ.value[i].QuantityType,
          QuantityState: dataRelationalQ.value[i].QuantityState,
          //key: dataRelationalQ.value[i].QuantityID,
          key: dataunknownQ.value.length + 1,
        })
      }
      if (i == dataRelationalQ.value.length - 1) {
        if (localStorage.getItem('TreeNodeID') && localStorage.getItem('TreeNodeID') != '') {
          setTimeout(() => {
            // RecordactiveKey = ''
            // NodeactiveKey.value = '关联量信息'
            const Qinfo = JSON.parse(localStorage.getItem('TreeNodeID') as any).Qinfo
            SelectTabTable(Qinfo)
            // localStorage.removeItem('TreeNodeID')
          }, 200)
        } else {
          //NodeactiveKey.value = '关联量信息'
          SelectTabTable('')
        }
      }
    }
  })
}
function Searchtreenode() {
  handleShow.value = true
  SeachName.value = '' //每次打开是否清空之前内容 目前否
  Searchcurrent.value = 0
  SearchAll.value = 0
}
function SearchNode(flag) {
  if (SeachName.value != SearchNamecopy.value) {
    Searchcurrent.value = 0
    SearchAll.value = 0
    SearchNamecopy.value = SeachName.value
  }
  let { matchedNodes, matchedPaths } = SearchTree(devicenameData.value) as any
  SearchAll.value = matchedNodes.length
  if (SearchAll.value == 0) return
  if (flag == 'previous') {
    Searchcurrent.value = Searchcurrent.value <= 1 ? SearchAll.value : Searchcurrent.value - 1
  } else if (flag == 'next') {
    Searchcurrent.value = Searchcurrent.value >= SearchAll.value ? 1 : Searchcurrent.value + 1
  }
  selectedKeys.value = [matchedNodes[Searchcurrent.value - 1].key]
  if (ischecked.value) {
    // 关闭其他节点
    expandedKeys.value = matchedPaths[Searchcurrent.value - 1]
  } else {
    // 不关闭其他节点
    matchedPaths[Searchcurrent.value - 1].forEach((node) => {
      expandedKeys.value.push(node)
    })
    expandedKeys.value = Array.from(new Set(expandedKeys.value))
  }
  //窗口视图居中
  setTimeout(() => {
    document.getElementsByClassName('ant-tree-treenode-selected')[0].scrollIntoView({
      block: 'center',
    })
  }, 10)
}
function SearchTree(tree) {
  let matchedNodes = [] as any
  let matchedPaths = [] as any
  function traverse(nodes, currentPath = []) {
    for (let node of nodes) {
      let newPath = [...currentPath, node.key] as any // 构建新路径
      if (node.TreeNodeName && node.TreeNodeName.includes(SeachName.value)) {
        // 节点匹配，添加到结果中
        matchedNodes.push(node)
        matchedPaths.push(newPath) // 同时保存路径
      }
      //子节点递归搜索
      if (node.children) {
        traverse(node.children, newPath)
      }
    }
  }
  traverse(tree)
  // 返回包含匹配节点和它们路径的对象
  return { matchedNodes, matchedPaths }
}

function Addtreenode() {
  openModalAddTreeNode(true)
}
function HandleAddNode(nodeinfo) {
  setTimeout(() => {
    //currenttreenodeid.value = nodeinfo.TreeNodeID
    Record_node = nodeinfo
    datacfgInstance.createCurrentTreeNode(nodeinfo)
    openModalEditTreeNode(true)
    // localStorage.setItem('MangeTreeNodeID', nodeinfo.TreeNodeID)
    selectedKeys.value = [nodeinfo.TreeNodeID]
    //expandedKeys.value = [nodeinfo.TreeNodeID]
    HandleNodeExpend(nodeinfo.TreeNodeID)
    dataChildnodesrefresh(devicenameData.value, nodeinfo.TreeNodeID)
  }, 500)
}
function Edittreenode() {
  openModalEditTreeNode(true)
}
function Deltreenode() {
  openModalDelTreeNode(true)
}
function Ledgercfg(key) {
  if (key === 4) {
    ISLedgercfg.value = true
  } else {
    ISLedgercfg.value = false
  }
  setTimeout(() => {
    openModalLedger(true)
  }, 20)
}
function RelationalQuantity() {
  openModalRelationalQuantity(true)
}

datacfgInstance.$onAction(({ name, args }) => {
  if (name == 'setnewdataRelationalQinfo' && args.length == 1) {
    setTimeout(() => {
      dataRelationalQ.value = datacfgInstance.getnewdataRelationalQinfo
      datacfgInstance.createdataRelationalQinfo(dataRelationalQ.value)
      dataRelationalQfun()
    }, 10)
  }
})
//页面控制显示
function PageShow(node) {
  RecordCurrentNode.value = node
  RecordVideoDeviceInfo.value = null
  if (node && DeviceTypeMap[node.TreeNodeResData?.EpolicyResourceinfo?.DeviceType] == '视频') {
    //页面展示视频
    ISHKVideoCfg.value = true
    GetVideoDevice()
  } else {
    ISHKVideoCfg.value = false
  }
}
//视频设备获取
function GetVideoDevice() {
  //判断 视频设备存储是否为空为空 就请求
  if (cameraStore.GetCameraDeviceInfos.length === 0) {
    cameraStore
      .getCameraDeviceInfos()
      .then((res) => {
        cameraStore.setCameraDeviceInfos(res?.result)
        message.success({ content: '视频设备获取成功', key: '1' })
      })
      .catch((err) => {
        ErrorHandle(err)
        //message.error({ content: ((err as any).message == "")?"视频设备获取失败":(err as any).message, key: '1' });
      })
  } else {
    getCurrentVideoDevice()
  }
}
//获取对应视频设备的信息
function getCurrentVideoDevice() {
  RecordVideoDeviceInfo.value = null
  if (RecordCurrentNode.value != null) {
    if (RecordCurrentNode.value.TreeNodeResData?.TreeOlineVideoData != undefined) {
      let CameraDeviceInfos = cameraStore.GetCameraDeviceInfos as any
      for (let i = 0; i < CameraDeviceInfos.length; i++) {
        if (CameraDeviceInfos[i].DeviceID == RecordCurrentNode.value.TreeNodeResData.TreeOlineVideoData.V_ViedeoID) {
          RecordVideoDeviceInfo.value = CameraDeviceInfos[i]
          if (
            RecordVideoDeviceInfo.value.DeviceChannelInfos != undefined &&
            RecordVideoDeviceInfo.value.DeviceChannelInfos.length > 0
          ) {
            CloseTimer()
          }
          break
        }
      }
    }
  }
}
//删除摄像设备隐藏当前界面
function DelVideo() {
  ISHKVideoCfg.value = false
  activeKey.value = ''
}
function DelTNode() {
  IsDelNode.value = false
  localStorage.removeItem('MangeTreeNodeID')
}
//获取视频设备运行状态
let getCameraTimer = null as any
function DeviceState(data) {
  let CameraDeviceInfos = cameraStore.GetCameraDeviceInfos as any
  for (let i = 0; i < CameraDeviceInfos.length; i++) {
    if (CameraDeviceInfos[i].DeviceID == RecordCurrentNode.value.TreeNodeResData.TreeOlineVideoData.V_ViedeoID) {
      getCameraTimer = setInterval(() => {
        cameraStore
          .getCameraDeviceInfos()
          .then((res) => {
            cameraStore.setCameraDeviceInfos(res?.result)
          })
          .catch((err) => {
            ErrorHandle(err)
          })
      }, 2000)
      break
    }
  }
}
function CloseTimer() {
  clearInterval(getCameraTimer)
}
function handleTabClick(tab) {
  pagination2.value.current = 1
  // 不重置 pageSize，保持当前分页设置
  // 切换 tab 时清空选中状态，避免不同 tab 之间的选中状态互相影响
  state.selectedRowKeys = []
  activeKey.value = tab
}

function handleResizeColumn(w, col) {
  col.width = w
}
//更新量关联
function UPdateRelateInfo() {
  dataChildnodesrefresh(devicenameData.value, Record_node.TreeNodeID)
}

function handleNodeTabClick(tab) {
  NodeactiveKey.value = tab
  if (tab == '关联量信息') {
    pagination2.value.current = 1
    // 不重置 pageSize，保持当前分页设置
    if (dataremotesensingQ.value.length > 0) {
      activeKey.value = '1'
    } else if (dataremotesignalQ.value.length > 0) {
      activeKey.value = '2'
    } else if (dataremotecontrolQ.value.length > 0) {
      activeKey.value = '3'
    } else if (dataremotetuneQ.value.length > 0) {
      activeKey.value = '4'
    } else if (dataunknownQ.value.length > 0) {
      activeKey.value = '5'
    }
  } else {
    pagination1.value.current = 1
    // 不重置 pageSize，保持当前分页设置
  }
}
//页面跳转  查看信息
function GoNewPage(type) {
  if (type == '1') {
    if (Record_Tablenode.value) {
      //表格
      if (Record_Tablenode.value.TreeNodeDescribe.includes('视频')) {
        let path = '/datacfg/videocfg'
        router.push(path)
      } else {
        let path = '/datacfg/aMconfig'
        router.push(path)
      }
    }
  } else {
    let path = '/monitorsystem/N' + Record_node.TreeNodeID.replace(/@/g, 'r') + 'S'
    router.push(path)
  }
}
function GoTreeNewPage(type) {
  if (ISHKVideoCfg.value) {
    let path = '/datacfg/videocfg'
    router.push(path)
  } else {
    let path = '/datacfg/aMconfig'
    router.push(path)
  }
}
//table右键 以及选中事件
const Record_Table = ref() as any
const TablecustomRow = computed(() => (record) => {
  return {
    style: {
      color: 'white',
    },
    onContextmenu: (event) => {
      event.preventDefault()
      Record_Table.value = record
      SelectRow(record, 2)
    },
    onClick: () => {
      Record_Table.value = record
      SelectRow(record, 1)
    },
  }
})
const state = reactive<{
  selectedRowKeys: Key[]
}>({
  selectedRowKeys: [],
})
const TablerowSelection = computed(() => {
  return {
    getCheckboxProps: () => ({
      // style: { display: 'none' },
    }),
    hideSelectAll: false,
    columnWidth: 15,
    selectedRowKeys: state.selectedRowKeys,
    onChange: (selectedRowKeys) => {
      state.selectedRowKeys = selectedRowKeys
    },
  }
})
function SelectRow(data, e) {
  let record = null as any

  if (e == 1) {
    if (data.key == state.selectedRowKeys[0]) {
      state.selectedRowKeys = []
    } else {
      state.selectedRowKeys = [data.key]
    }
  } else {
    if (data.key != state.selectedRowKeys[0]) {
      state.selectedRowKeys = [data.key]
    }
  }

  for (let i = 0; i < dataRelationalQ.value.length; i++) {
    if (data.QuantityID === dataRelationalQ.value[i].QuantityID) {
      record = dataRelationalQ.value[i]
      break
    }
  }
  // Populate AckInfo for ThresholdModal
  AckInfo.value = []
  
  const getQuantityIDByKey = (key) => {
      let list = []
      if (activeKey.value == '1') list = dataremotesensingQ.value
      else if (activeKey.value == '2') list = dataremotesignalQ.value
      else if (activeKey.value == '3') list = dataremotecontrolQ.value
      else if (activeKey.value == '4') list = dataremotetuneQ.value
      const row = list.find((r) => r.key == key)
      return row ? row.QuantityID : null
  }

  if (state.selectedRowKeys.length > 0) {
     for(let key of state.selectedRowKeys){
        const qid = getQuantityIDByKey(key)
        let item = null
        if (qid) {
             item = dataRelationalQ.value.find(q => q.QuantityID === qid)
        }
        // Fallback for direct match if keys matched QID (mostly legacy)
        if (!item) item = dataRelationalQ.value.find(q => q.key === key || q.QuantityID === key)
        
        if(item) AckInfo.value.push(item)
     }
  } else if (record) {
      AckInfo.value.push(record)
  }
  SjKeysl.createthresholddata([
    false,
    [
      record.QuantityID,
      record.QuantityName,
      record.QuantityType,
      record.QuantityAlarmEnable == 'true' ? '否' : '是',
      record.QuantityDescription,
      record.QuantityUnit,
      record.AlertLevel == 'UNKNOWN' || record.AlertLevel == 'CLEAR' ? '' : record.AlertLevel,
      record.Up2Value,
      record.Up2ReconverValue,
      record.Up2AlarmLevel == 'UNKNOWN' || record.Up2AlarmLevel == 'CLEAR' ? '' : record.Up2AlarmLevel,
      record.UpValue,
      record.UpReconverValue,
      record.UpAlarmLevel == 'UNKNOWN' || record.UpAlarmLevel == 'CLEAR' ? '' : record.UpAlarmLevel,

      record.LowReconverValue,
      record.LowValue,
      record.LowAlarmLevel == 'UNKNOWN' || record.LowAlarmLevel == 'CLEAR' ? '' : record.LowAlarmLevel,
      record.Low2ReconverValue,
      record.Low2Value,
      record.Low2AlarmLevel == 'UNKNOWN' || record.Low2AlarmLevel == 'CLEAR' ? '' : record.Low2AlarmLevel,
      record.AlertTrigger,
      record.Alert0Show,
      record.Alert1Show,
    ],
  ])
}
//节点信息列表Table
const Record_Tablenode = ref(null) as any
const ChildnodescustomRow = computed(() => (record) => {
  return {
    onContextmenu: (event) => {
      event.preventDefault()
      Record_Tablenode.value = record
      selectRowRelationalQ(record, 2)
    },
    onClick: () => {
      Record_Tablenode.value = record
      selectRowRelationalQ(record, 1)
    },
  }
})
// 点击行选中
const selectRowRelationalQ = (record, e) => {
  const RowKeys = [...selectedRowKeysNode.value]
  if (e == 1) {
    if (RowKeys.indexOf(record.TreeNodeID) >= 0) {
      RowKeys.splice(RowKeys.indexOf(record.TreeNodeID), 1)
      selectedRows.value = selectedRows.value.filter(item => item.TreeNodeID === record.TreeNodeID)
    } else {
      RowKeys.push(record.TreeNodeID)
      selectedRows.value.push(record)
    }
  } else if (e == 2) {
    if (RowKeys.indexOf(record.TreeNodeID) == -1) {
      RowKeys.push(record.TreeNodeID)
      selectedRows.value.push(record)
    }
  }
  selectedRowKeysNode.value = RowKeys
}
const AckInfo = ref([]) as any

function BatchQcompleteInfo() {
  if (state.selectedRowKeys.length == 0) {
    message.warning('请选择量')
    return
  }
  
  AckInfo.value = []
  
  const getQuantityIDByKey = (key) => {
      let list = []
      if (activeKey.value == '1') list = dataremotesensingQ.value
      else if (activeKey.value == '2') list = dataremotesignalQ.value
      else if (activeKey.value == '3') list = dataremotecontrolQ.value
      else if (activeKey.value == '4') list = dataremotetuneQ.value
      const row = list.find((r) => r.key == key)
      return row ? row.QuantityID : null
  }

  for (let key of state.selectedRowKeys) {
    const qid = getQuantityIDByKey(key)
    let item = null
    if (qid) {
         item = dataRelationalQ.value.find(q => q.QuantityID === qid)
    }
    if (!item) item = dataRelationalQ.value.find((q) => q.key === key || q.QuantityID === key)
    if (item) AckInfo.value.push(item)
  }
  
  if(AckInfo.value.length > 0){
      const firstItem = AckInfo.value[0]
      // Check if all selected items have same type? ThresholdModal might require it.
      // Assuming they are same type or ThresholdModal handles mixed types (AMConfig usually filters).
      // For now, take type from first item.
      
      SjKeysl.createthresholddata([
        true,
        [null, null, firstItem.QuantityTypeString] 
      ])
      setTimeout(() => {
        openModalThreshold(true)
      }, 100)
  }
}

function Upadtedata3() {
  if(TreeMenuRouteStore.getMengageTreeNodeInfos[0]){
      // 保存当前tab，防止刷新数据后跳转到其他页面
      RecordactiveKey = activeKey.value
      const DataSetID = TreeMenuRouteStore.getMengageTreeNodeInfos[0].DataSetID
      let treenodeid = datacfgInstance.getTreeNodeID
      getQInfo(DataSetID, treenodeid)
  }
}

let RecordactiveKey = ''
function QuaitCompleteInfo() {
  RecordactiveKey = activeKey.value
  // const GroupID = TreeMenuRouteStore.getMengageTreeNodeInfos[0].GroupID
  const DataSetID = TreeMenuRouteStore.getMengageTreeNodeInfos[0].DataSetID
  let treenodeid = datacfgInstance.getTreeNodeID
  getQInfo(DataSetID, treenodeid)
  setTimeout(() => {
    openModalThreshold(true)
  }, 500)
}
function GoAmPage() {
  let INFO = {
    QuantityLocationDescription: Record_Table.value.QuantityLocationDescription,
    QuantityID: Record_Table.value.QuantityID,
  }
  localStorage.setItem('QINFO', JSON.stringify(INFO))
  let path = '/aMconfig/' + encodeURIComponent(Record_Table.value.CUID) + '/' + encodeURIComponent(Record_Table.value.DeviceID)
  router.push(path)
}
//跳转策略管理
async function GoEplPage() {
  const { result } = await getInstancesInfosByID(Record_Table.value.DeviceID.split('@')[1])
  const TemID = result[0].TemplateID
  const R_node_info = {
    type: 'Ins',
    ID: Record_Table.value.DeviceID.split('@')[1],
    key: `${TemID}S${Record_Table.value.DeviceID.split('@')[1]}`,
    parent: { key: TemID },
    title: '',
    InstancesType: 'COMPUTED',
  }
  localStorage.setItem('EpolicyTreeNode', JSON.stringify(R_node_info))
  setTimeout(() => {
    router.push('/datacfg/epolicycfg')
  }, 20)
}

function ReportModal(type) {
  let MapKbool = {
    true: true,
    false: false,
  }
  let param = {}
  if (type === 'ok') {
    param = {
      KString: KString.value,
      KInt: KInt.value != '' ? parseInt(KInt.value) : 0,
      KDouble: KDouble.value != '' ? parseFloat(KDouble.value) : 0,
      KBoolT: KBoolT.value != '' ? MapKbool[KBoolT.value] : true,
      KBoolF: KBoolF.value != '' ? MapKbool[KBoolF.value] : false,
      KNull: KNull.value,
    }
    message.loading('报告正在下载中。。。')
    if (MenuKey === 1) {
      TreeMenuRouteStore.GetReportAllTreeNodes(Record_node.DataSetID, param)
        .then((res) => {
          LoadReport(res.data)
        })
        .catch((err) => {
          ErrorHandle(err)
        })
    } else if (MenuKey === 2) {
      //异步返回的是报告ID
      TreeMenuRouteStore.GetReportAllTreeNodesAsync(Record_node.DataSetID, param)
        .then((res) => {
          setTimeout(() => {
            TreeMenuRouteStore.GetReportAsyncResult(res.result)
              .then((res1) => {
                LoadReport(res1)
              })
              .catch((err) => {
                ErrorHandle(err)
              })
          }, 1000)
        })
        .catch((err) => {
          ErrorHandle(err)
        })
    } else if (MenuKey === 3) {
      TreeMenuRouteStore.GetReportTreeNodeQuantityAlarmInfos(Record_node.DataSetID, param)
        .then((res) => {
          LoadReport(res.data)
        })
        .catch((err) => {
          ErrorHandle(err)
        })
    } else if (MenuKey === 4) {
      //异步返回的是报告ID
      TreeMenuRouteStore.GetReportTreeNodeQuantityAlarmInfosAsync(Record_node.DataSetID, param)
        .then((res) => {
          setTimeout(() => {
            TreeMenuRouteStore.GetReportAsyncResult(res.result)
              .then((res1) => {
                LoadReport(res1)
              })
              .catch((err) => {
                ErrorHandle(err)
              })
          }, 1000)
        })
        .catch((err) => {
          ErrorHandle(err)
        })
    }
  } else {
    IsShowReportModal.value = false
  }
}
function GetReportAllTreeNodes(key) {
  MenuKey = key
  IsShowReportModal.value = true
  KString.value = ''
  KInt.value = ''
  KDouble.value = ''
  KBoolT.value = ''
  KBoolF.value = ''
  KNull.value = ''
}
function LoadReport(data) {
  message.destroy()
  const blob = new Blob([data], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = Record_node.TreeNodeName + '.xlsx'
  link.click()
  setTimeout(() => {
    // 清除临时资源
    URL.revokeObjectURL(link.href)
    // 移除链接元素
    link.remove()
  }, 1500) // 延迟1秒执行移除操作
}
// 查找节点

const selectedNodes = ref<TreeNodeType[]>([])
function batchEdit() {
  const list = flattenTree(cloneDeep(TreeMenuRouteStore.getMengageTreeNodeInfos)).filter(
    (item: TreeNodeType) => item.TreeNodeType === 'ntDevice' && selectedRowKeysNode.value.includes(item.TreeNodeID)
  )
  selectedNodes.value = list
  openBatchEditModal()
}
function closeBatchEditModal() {
  selectedNodes.value = []
}

function updatePageSize(size: number, pagination: typeof pagination1.value) {
  pagination.current = 1
  pagination.pageSize = size
}
</script>

<template>
  <div class="lhx_manageconfig DefaultTable" @contextmenu.prevent>
    <div class="lhx_manageconfigdivleft">
      <a-directory-tree
        v-model:selectedKeys="selectedKeys"
        v-model:expandedKeys="expandedKeys"
        :tree-data="devicenameData"
        :show-icon="false"
        @select="onSelect"
        @rightClick="treeRClick"
      >
        <template #switcherIcon></template>
        <template #title="{ data }">
          <a-dropdown :trigger="['contextmenu']">
            <div style="display: flex">
              <div style="width: 16px" v-if="data.TreeNodeType !== 'ntDevice'">
                <Icon v-if="data.TreeNodeType == 'ntRoot'" icon="globe|svg" />
                <Icon v-else-if="data.TreeNodeType == 'ntArea'" icon="map|svg" />
                <Icon v-else-if="data.TreeNodeType == 'ntStation'" icon="folder|svg" />
                <Icon v-else-if="data.TreeNodeType == 'ntRoom'" icon="站点|svg" />
              </div>
              <div style="width: 16px" v-else>
                <Icon v-if="data?.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '700'" icon="电源|svg" />
                <Icon v-else-if="data?.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '701'" icon="电池|svg" />
                <Icon v-else-if="data?.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '800'" icon="空调|svg" />
                <Icon v-else-if="data?.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '801'" icon="视频|svg" />
                <Icon v-else-if="data?.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '802'" icon="电池|svg" />
                <Icon v-else-if="data?.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '803'" icon="环境|svg" />
                <Icon v-else icon="其他|svg" />
              </div>
              <a-tooltip :title="data.title" placement="right" color="cyan">
                <div style="white-space: nowrap; text-overflow: ellipsis; overflow: hidden; max-width: 150px">{{
                  data.title
                }}</div>
              </a-tooltip>
            </div>
            <template #overlay>
              <a-menu>
                <a-menu-item key="0" @click="Searchtreenode()">
                  <template #icon> <Icon icon="SearchOut|svg" /> </template>搜索节点
                </a-menu-item>
                <a-menu-item key="1" @click="Addtreenode()" v-show="ISOperatedTree" :disabled="ISHKVideoCfg">
                  <template #icon> <Icon icon="添加节点|svg" /> </template>添加节点
                </a-menu-item>
                <a-menu-item key="2" @click="Edittreenode()" v-show="ISOperatedTree"
                  ><template #icon>
                    <Icon icon="修改节点|svg" />
                  </template>
                  编辑节点
                </a-menu-item>
                <a-menu-item
                  v-if="data.TreeNodeType != 'ntRoot'"
                  key="3"
                  @click="Deltreenode()"
                  v-show="ISOperatedTree"
                >
                  <template #icon>
                    <Icon icon="删除节点|svg" />
                  </template>
                  删除节点
                </a-menu-item>
                <a-menu-item key="5" @click="RelationalQuantity()" :disabled="ISHKVideoCfg"
                  ><template #icon>
                    <Icon icon="关联采集量|svg" />
                  </template>
                  关联量
                </a-menu-item>
                <a-menu-item key="7" @click="GoNewPage('')">
                  <template #icon>
                    <Icon icon="跳转|svg" />
                  </template>
                  跳转监控数据
                </a-menu-item>
                <a-menu-item @click="GoTreeNewPage('1')" v-if="ISHKVideoCfg">
                  <template #icon> <Icon icon="跳转|svg" /> </template>跳转视频管理
                </a-menu-item>
                <a-menu-item @click="GoTreeNewPage('1')" v-if="!ISHKVideoCfg">
                  <template #icon> <Icon icon="跳转|svg" /> </template>跳转采集管理
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </template>
      </a-directory-tree>
    </div>
    <div class="lhx_manageconfigdivright" v-show="IsDelNode">
      <div v-if="tablejudgment" class="BatteryTab">
        <a-tabs v-model:activeKey="NodeactiveKey" @tabClick="handleNodeTabClick" class="Alarmtab">
          <a-tab-pane key="节点信息" tab="节点信息" />
          <a-tab-pane key="关联量信息" tab="关联量信息" />
        </a-tabs>
      </div>
      <div v-if="NodeactiveKey == '节点信息'" style="height: calc(100% - 46px)">
        <a-dropdown :trigger="['contextmenu']">
          <div style="height: 100%; overflow: hidden" @contextmenu="handleTableContextmenu" v-auto-page-size="{
            callback: (size) => updatePageSize(size, pagination1),
          }" >
            <a-table
              :columns="columnsChildnodes"
              :data-source="dataChildnodes"
              :scroll="{ x: '100%' }"
              :pagination="pagination1"
              style="height: 100%;"
              @change="handleChange1"
              size="small"
              bordered
              @resizeColumn="handleResizeColumn"
              :customRow="ChildnodescustomRow"
              :rowKey="(record) => record.TreeNodeID"
              :row-selection="rowSelectionNodes"
            />
          </div>
          <template #overlay>
            <a-menu v-if="isRowRelated">
              <a-menu-item @click="EditTreeInfo" :disabled="selectedRowKeysNode.length > 1">
                <template #icon> <Icon icon="修改节点|svg" /> </template>编辑
              </a-menu-item>
              <a-menu-item @click="batchEdit" v-if="showBatchEditBtn">
                <template #icon> <Icon icon="修改节点|svg" /> </template>批量编辑设备资源
              </a-menu-item>
              <a-menu-item @click="GoNewPage('')" :disabled="selectedRowKeysNode.length > 1">
                <template #icon> <Icon icon="跳转|svg" /> </template>跳转监控数据
              </a-menu-item>
              <a-menu-item
                @click="GoNewPage('1')"
                :disabled="selectedRowKeysNode.length > 1"
                v-if="Record_Tablenode.TreeNodeDescribe.includes('视频')"
              >
                <template #icon> <Icon icon="跳转|svg" /> </template>跳转视频管理
              </a-menu-item>
              <a-menu-item
                @click="GoNewPage('1')"
                :disabled="selectedRowKeysNode.length > 1"
                v-if="!Record_Tablenode.TreeNodeDescribe.includes('视频')"
              >
                <template #icon> <Icon icon="跳转|svg" /> </template>跳转采集管理
              </a-menu-item>
              <a-menu-item
                @click="Ledgercfg(6)"
                v-if="
                  showVoltageLevelBtn ||
                  (TreeNode.TreeNodeType == 'ntArea' &&
                  TreeNode.children &&
                  TreeNode.children[0].TreeNodeType == 'ntStation')
                "
              >
                <template #icon> <Icon icon="台账配置|svg" /> </template>电压等级配置
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
      <div
        v-if="NodeactiveKey == '关联量信息' || !tablejudgment"
        style="display: flex; flex-direction: column; height: 95%"
      >
        <div style="width: 100%" class="BatteryTab">
          <a-tabs v-model:activeKey="activeKey" @tabClick="handleTabClick" class="Alarmtab">
            <a-tab-pane v-if="dataremotesensingQ.length > 0" key="1" tab="遥测" />
            <a-tab-pane v-if="dataremotesignalQ.length > 0" key="2" tab="遥信" />
            <a-tab-pane v-if="dataremotecontrolQ.length > 0" key="3" tab="遥控" />
            <a-tab-pane v-if="dataremotetuneQ.length > 0" key="4" tab="遥调" />
            <a-tab-pane v-if="dataunknownQ.length > 0" key="5" tab="未知" />
            <a-tab-pane v-if="ISHKVideoCfg" key="6" tab="视频设备信息" />
            <a-tab-pane v-if="ISHKVideoCfg" key="7" tab="视频关联量信息" />
          </a-tabs>
        </div>
        <div style="width: 99.6%; height: calc(100% - 46px)">
          <div style="padding: 5px; display: flex; justify-content: flex-end;" v-if="activeKey !== '6' && activeKey !== '7'">
             <a-button type="primary" size="small" @click="BatchQcompleteInfo" :disabled="state.selectedRowKeys.length <= 1">批量修改</a-button>
          </div>
          <a-dropdown :trigger="['contextmenu']" v-if="activeKey !== '6' && activeKey !== '7'">
            <div style="height: calc(100% - 35px); overflow: hidden" @contextmenu="handleTableContextmenu" v-auto-page-size="{
            callback: (size) => updatePageSize(size, pagination2),
          }" >
              <a-table
                :columns="columnsremotesensingQ"
                :data-source="dataremotesensingQ"
                style="height: 100%;"
                :pagination="pagination2"
                @change="handleChange2"
                size="small"
                bordered
                v-if="activeKey == '1' && dataremotesensingQ.length > 0"
                @resizeColumn="handleResizeColumn"
                :customRow="TablecustomRow"
                :row-selection="TablerowSelection"
              />
              <a-table
                :columns="columnsremotesignalQ"
                :data-source="dataremotesignalQ"
                style="height: 100%;"
                :pagination="pagination2"
                @change="handleChange2"
                size="small"
                bordered
                v-if="activeKey == '2' && dataremotesignalQ.length > 0"
                @resizeColumn="handleResizeColumn"
                :customRow="TablecustomRow"
                :row-selection="TablerowSelection"
              />
              <a-table
                :columns="columnsremotecontrolQ"
                :data-source="dataremotecontrolQ"
                style="height: 100%;"
                :pagination="pagination2"
                @change="handleChange2"
                size="small"
                bordered
                v-if="activeKey == '3' && dataremotecontrolQ.length > 0"
                @resizeColumn="handleResizeColumn"
                :customRow="TablecustomRow"
                :row-selection="TablerowSelection"
              />
              <a-table
                :columns="columnsremotetuneQ"
                :data-source="dataremotetuneQ"
                style="height: 100%;"
                :pagination="pagination2"
                @change="handleChange2"
                size="small"
                bordered
                v-if="activeKey == '4' && dataremotetuneQ.length > 0"
                @resizeColumn="handleResizeColumn"
                :customRow="TablecustomRow"
                :row-selection="TablerowSelection"
              />
              <!-- scroll="{ x: '100%', y: 'calc(100vh - 260px)' }" -->
              <a-table
                :columns="columnsunknownQ"
                :data-source="dataunknownQ"
                :scroll="{ y: 720 }"
                style="height: calc(100vh - 160px);"
                :pagination="pagination2"
                @change="handleChange2"
                size="small"
                bordered
                v-if="activeKey == '5' && dataunknownQ.length > 0"
                @resizeColumn="handleResizeColumn"
                :customRow="TablecustomRow"
                :row-selection="TablerowSelection"
              />
            </div>
            <template #overlay>
              <a-menu v-if="isRowRelated">
                <a-menu-item @click="QuaitCompleteInfo"
                  ><template #icon> <Icon icon="详细信息|svg" /> </template>详细数据</a-menu-item
                >
                <a-menu-item @click="GoNewPage('')">
                  <template #icon>
                    <Icon icon="跳转|svg" />
                  </template>
                  跳转监控数据
                </a-menu-item>
                <a-menu-item @click="GoAmPage" v-if="Record_Table.QuantityID.indexOf('EPOLICY') == -1"
                  ><template #icon> <Icon icon="跳转|svg" /> </template>跳转采集管理</a-menu-item
                >
                <a-menu-item @click="GoEplPage" v-if="Record_Table.QuantityID.indexOf('EPOLICY') !== -1"
                  ><template #icon> <Icon icon="跳转|svg" /> </template>跳转策略管理</a-menu-item
                >
              </a-menu>
            </template>
          </a-dropdown>
          <HKVideoCfg
            v-if="ISHKVideoCfg && activeKey == '6'"
            :RecordVideoDeviceInfo="RecordVideoDeviceInfo"
            @DeviceState="DeviceState"
            @CloseTimer="CloseTimer"
          />
          <PTZPreatData v-if="ISHKVideoCfg && activeKey == '7'" :TreeNode="TreeNode" />
        </div>
      </div>
    </div>
  </div>
  <AddTreeNodeModal @register="registerMAddTreeNode" @HandleAddNode="HandleAddNode" />
  <DelTreeNodeModal @register="registerMDelTreeNode" @DelVideo="DelVideo" @DelTNode="DelTNode" />
  <EditTreeNodeModal @register="registerMEditTreeNode" :TreeNode="TreeNode" />
  <LedgerModal @register="registerMLedger" :ISLedgercfg="ISLedgercfg" :selectedRowKeysNode="selectedRowKeysNode" />
  <RelationalQuantityModal @register="registerMRelationalQuantity" @UPdateRelateInfo="UPdateRelateInfo" />
  <ThresholdModal @register="registerMThreshold" :ISManage="true" :AckInfo="AckInfo" @Upadtedata3="Upadtedata3" />
  <BasicModal
    title="搜索节点"
    v-model:visible="handleShow"
    wrapClassName="DefaultModal"
    :centered="true"
    @enter-confirm="SearchNode('next')"
  >
    <div class="h-[200px] p-4 flex justify-start gap-[50px]">
      <span class="flex-grow-0">节点名称</span>
      <div>
        <a-input class="lhx_AddTreeNodeModalnr" v-model:value="SeachName" />
        <p class="lhx_AddTreeNodeModallx">第 {{ Searchcurrent }} 个，共 {{ SearchAll }} 个</p>
      </div>
    </div>
    <template #footer>
      <a-checkbox class="lhx_AddTreeNodeModallx" v-model:checked="ischecked">关闭其他节点</a-checkbox>
      <a-button type="primary" @click="SearchNode('previous')">查找上一个</a-button>
      <a-button type="primary" @click="SearchNode('next')">查找下一个</a-button>
      <a-button @click="handleShow = false">关闭</a-button>
    </template>
  </BasicModal>

  <BasicModal
    title="下载报告"
    :canFullscreen="false"
    v-model:visible="IsShowReportModal"
    centered
    :minHeight="300"
    :useWrapper="true"
  >
    <div style="width: 100%; height: 100%; overflow: auto; display: flex; flex-direction: column">
      <div v-if="false" style="margin-top: 2%; margin-left: 5%">
        <a-range-picker
          v-model:value="DateTimeReport"
          show-time
          format="YYYY-MM-DD HH:mm:ss"
          :placeholder="['选择开始时间', '选择结束时间']"
      /></div>
      <div style="margin-top: 2%; margin-left: 5%; display: flex; flex-direction: column">
        <div style="display: flex">
          <div style="width: 180px"><div style="margin-top: 2%">KString</div></div>
          <div style="width: 180px"><a-input v-model:value="KString" /></div>
        </div>
        <div style="display: flex; margin-top: 2%">
          <div style="width: 180px"><div style="margin-top: 2%">KInt</div></div>
          <div style="width: 180px"><a-input v-model:value="KInt" /></div>
        </div>
        <div style="display: flex; margin-top: 2%">
          <div style="width: 180px"><div style="margin-top: 2%">KDouble</div></div>
          <div style="width: 180px"><a-input v-model:value="KDouble" /></div>
        </div>
        <div style="display: flex; margin-top: 2%">
          <div style="width: 180px"><div style="margin-top: 2%">KBoolT</div></div>
          <div style="width: 180px">
            <a-select v-model:value="KBoolT" style="width: 100%">
              <a-select-option value="true">是</a-select-option>
              <a-select-option value="false">否</a-select-option>
            </a-select>
          </div>
        </div>
        <div style="display: flex; margin-top: 2%">
          <div style="width: 180px"><div style="margin-top: 2%">KBoolF</div></div>
          <div style="width: 180px">
            <a-select v-model:value="KBoolF" style="width: 100%">
              <a-select-option value="true">是</a-select-option>
              <a-select-option value="false">否</a-select-option>
            </a-select>
          </div>
        </div>
        <div style="display: flex; margin-top: 2%">
          <div style="width: 180px"><div style="margin-top: 2%">KNull</div></div>
          <div style="width: 180px"><a-input v-model:value="KNull" /></div>
        </div>
      </div>
    </div>
    <template #footer>
      <a-button type="primary" @click="ReportModal('ok')">下载</a-button>
      <a-button type="primary" @click="ReportModal('canl')">取消</a-button>
    </template>
  </BasicModal>

  <BatchEditModal @register="registerBatchEditModal" :nodes="selectedNodes" @close="closeBatchEditModal" />
</template>
