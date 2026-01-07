<script lang="ts" setup>
import { useMultipleTabStore } from '@/store/modules/multipleTab'
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick, watch, h } from 'vue'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import { useModal, BasicModal } from '@/components/Modal'
import AddAMInfoModal from './AddAMInfoModal.vue'
import EditAMInfoModal from './EditAMInfoModal.vue'
import ThresholdModal from './ThresholdModal.vue'
import AMhistroyCurve from './AMhistroyCurve.vue'
import AMRemoteYTYK from './AMRemoteYTYK.vue'
import AMhistroyAlarmInfos from './AMhistroyAlarmInfos.vue'
import AMAckQuantityAlarms from './AMAckQuantityAlarms.vue'
import GetQAInfoModal from './GetQAInfoModal.vue'
import GetBlockQAInfoModal from './GetBlockQAInfoModal.vue'
import GetHisCUStateInfoModal from './GetHisCUStateInfoModal.vue'
import GetHisDeviceStateInfoModal from './GetHisDeviceStateInfoModal.vue'
import DeviceInfosModal from './DeviceInfosModal.vue'
import AckCommunicationStateMoadl from './AckCommunicationStateMoadl.vue'
import { Button, message, Modal, notification } from 'ant-design-vue'
import { SjKey } from '@/components/Application/src/AlarmDistribution'
import { router } from '@/router'
import { useRouter } from 'vue-router'
import type { TableColumnsType } from 'ant-design-vue'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'
import { usePermissionStore } from '@/store/modules/permission'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { DelMilliseconds, ErrorHandle, CUDeviceType1, HanlldeIP } from '@/common/common'
import { getDevice } from '@/api/sys/AmConfig/Amcfg'
import dayjs, { Dayjs } from 'dayjs'
import { Icon } from '@/components/Icon'
import { useEcameraStore } from '@/store/modules/VideoCfgStore'
import HistoryAlarmVideo from '@/components/Application/src/HistoryAlarmVideo.vue'
import AMHisQuantityShieldInfos from '@/views/powercomweb/datacfg/AMconfig/components/AMHisQuantityShieldInfos.vue'
import ComputeMethodInfoModal from '@/views/powercomweb/datacfg/AMconfig/components/ComputeMethodInfoModal.vue'
import QuantityShieldInfosMoadl from '@/views/powercomweb/datacfg/AMconfig/components/QuantityShieldInfosMoadl.vue'
import CUStateModal from '@/views/powercomweb/datacfg/AMconfig/components/CUStateModal.vue'
import CancleShieldModal from '@/views/powercomweb/datacfg/AMconfig/components/CancleShieldModal.vue'
import AMHistoryAlarmVideo from '@/views/powercomweb/datacfg/AMconfig/components/AMHistoryAlarmVideo.vue'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import 'dayjs/locale/zh-cn'
import { useWS } from '@/hooks/webscoket'
import { getRelateQuantity } from '@/api/ecamera/ecamera'

dayjs.extend(customParseFormat)

type RangeValue = [Dayjs, Dayjs]
type Key = string | number


const ShielTitle = ref('量屏蔽')
const IShieldparm = ref(true)
let DeviceManageState = {
  "true": '在线',
  "false": "离线"
};
let DeviceAlarmEnable = {
  "true": '允许',
  "false": "禁止"
}
const cameraStore = useEcameraStore()
const TreeMenuRouteStore = getTreeMenuRouteStore();
//监听告警
TreeMenuRouteStore.$onAction(({ name, args }) => {
  if (name == 'setAlarmlist') {
    setTimeout(() => {
      if (AckInfo.value !== '') {
        const IDs = {
          QuantityIDs: AckInfo.value.map(
            (item) => item.QuantityID
          )
        };
        amcfgStore.GetQuantityInfosFormIDs(IDs).then((res) => {
          let result = res?.result as any;
          for (let i = 0; i < data3.value.length; i++) {
            for (let j = 0; j < result.length; j++) {
              if (result[j].QuantityID == data3.value[i].QuantityID) {
                data3.value[i].QuantityValueTime = DelMilliseconds(result[j].QuantityAlarmTime)
                data3.value[i].QuantityAlarmClearTime = DelMilliseconds(result[j].QuantityAlarmClearTime)
                data3.value[i].QuantityAlarmTime = DelMilliseconds(result[j].QuantityAlarmTime)
                break;
              }
            }
          }
        }).catch((err) => {
          ErrorHandle(err, '')
        })
      }
    }, 100)
  }
});
const permissionStore = usePermissionStore() as any;
//系统颜色监听
let SystemColror = [] as any;
let ChannelColor = [] as any;
const datacfgInstance = datacfgStore(); //实例化，获取颜色 
//颜色获取 setSystemConfigInfos
let colorMap = null as any;//data3
let ColorMap = null as any;
datacfgInstance.$onAction(({ name, args }) => {
  if (name == 'setSystemConfigInfos' && args.length == 1) {
    setTimeout(() => {
      CreatColorMap()
      setTimeout(() => {
        GetCollectInfo()
      }, 100)
    }, 10);
  }
});
//统计状态颜色
async function CreatColorMap() {
  const res = await datacfgInstance.getSystemConfigInfos
  if (res?.result) {
    SystemColror = res.result.Colors;
    ChannelColor = res.result.ChannelColors;
    colorMap = {
      '未知/无效': { background: SystemColror[0].TreeNodeStateColor, color: ColorReverse(SystemColror[0].TreeNodeStateColor) },
      '屏蔽': { background: SystemColror[2].TreeNodeStateColor },
      '有效': {
        '正常': { background: SystemColror[1].TreeNodeStateColor, color: ColorReverse(SystemColror[1].TreeNodeStateColor) },
        "正常/已确认": { background: SystemColror[1].TreeNodeStateColor, color: ColorReverse(SystemColror[1].TreeNodeStateColor) },
        '告警恢复': { background: SystemColror[1].TreeNodeStateColor },
        '提示告警/已确认': { background: SystemColror[3].TreeNodeStateColor, color: ColorReverse(SystemColror[2].TreeNodeStateColor) },
        '次要告警/已确认': { background: SystemColror[4].TreeNodeStateColor, color: ColorReverse(SystemColror[3].TreeNodeStateColor) },
        '主要告警/已确认': { background: SystemColror[5].TreeNodeStateColor, color: ColorReverse(SystemColror[4].TreeNodeStateColor) },
        '紧急告警/已确认': { background: SystemColror[6].TreeNodeStateColor, color: ColorReverse(SystemColror[5].TreeNodeStateColor) },
        '提示告警': { background: SystemColror[7].TreeNodeStateColor, color: ColorReverse(SystemColror[6].TreeNodeStateColor) },
        '次要告警': { background: SystemColror[8].TreeNodeStateColor, color: ColorReverse(SystemColror[7].TreeNodeStateColor) },
        '主要告警': { background: SystemColror[9].TreeNodeStateColor, color: ColorReverse(SystemColror[8].TreeNodeStateColor) },
        '紧急告警': { background: SystemColror[10].TreeNodeStateColor, color: ColorReverse(SystemColror[9].TreeNodeStateColor) },
      },
    };
    ColorMap = {
      '离线': { background: ChannelColor[0].ChannelStateColor },
      '停止': { background: ChannelColor[0].ChannelStateColor },
      '禁用': { background: ChannelColor[0].ChannelStateColor },
      '运行连接': { background: ChannelColor[1].ChannelStateColor },
      '运行断开确认': { background: ChannelColor[2].ChannelStateColor },
      '运行断开': { background: ChannelColor[3].ChannelStateColor },
      '采集单元未连接': { background: ChannelColor[3].ChannelStateColor },
      '采集单元未连接确认': { background: ChannelColor[2].ChannelStateColor },
    };
  }
}
  
const colorlist = ref([]) as any;
const colorreverselist = ref([]) as any;
function ColorReverse(OldColorValue) {
  OldColorValue = '0x' + OldColorValue.replace(/#/g, '');
  const str = '000000' + (0xffffff - OldColorValue).toString(16);
  return '#' + str.substring(str.length - 6, str.length);
}
//变量监听(菜单点击)
const SjKeysl = SjKey();
SjKeysl.$onAction(({ name, args }) => {
  if (name == 'setcuIDmenukey' && args.length == 1) {
    setTimeout(() => {
      const cuIDmenukey = SjKeysl.getcuIDmenukey;
      let CUinfo = JSON.parse(JSON.stringify(amcfgStore.getCollectUnitInfo));
      let CUName;
      let CURunState;
      for (let i = 0; i < CUinfo.length; i++) {
        if (cuIDmenukey[0] == CUinfo[i].CUID) {
          CUName = CUinfo[i].CUName;
          CURunState = CUinfo[i].CURunState;
          break;
        }
      }
      if (cuIDmenukey[1] == 1) {
        AddAMinfo();
      } else if (cuIDmenukey[1] == 2) {
        DelAMinfo(CURunState, CUName, cuIDmenukey[0]);
      } else if (cuIDmenukey[1] == 3) {
        EditAMinfo(CURunState, cuIDmenukey[0]);
      } else if (cuIDmenukey[1] == 4) {
        RunAM(cuIDmenukey[0]);
      } else if (cuIDmenukey[1] == 5) {
        StopAM(cuIDmenukey[0]);
      } else if (cuIDmenukey[1] == 6) {
        GetQAinfos();
      } else if (cuIDmenukey[1] == 7) {
        GetCommStateinfos();
      } else if (cuIDmenukey[1] == 8) {
        GetHisCUStateinfos();
      } else if (cuIDmenukey[1] == 9) {
        GetHisDeviceStateinfos();
      } else if (cuIDmenukey[1] == 10) {
        GetHisAlertinfos();
      } else if (cuIDmenukey[1] == 11) {
        clearInterval(Number(quantityvaluetimer));
      } else if (cuIDmenukey[1] == 12) {
        Upadtedata3()
      } else if (cuIDmenukey[1] == 13) {
        //清空table3 的选中
        ClearTable3Select()
      } else if (cuIDmenukey[1] == 14) {
        setTimeout(() => {
          openModalGetBlockQAInfo(true)
        }, 500)
      } else if (cuIDmenukey[1] == 25) {
        IShieldparm.value = false
        setTimeout(() => {
          openAMHisQuantityShieldInfos(true)
        }, 500)
      }
      else if (cuIDmenukey[1] == 15 || cuIDmenukey[1] == 16 || cuIDmenukey[1] == 21 || cuIDmenukey[1] == 22 || cuIDmenukey[1] == 23 || cuIDmenukey[1] == 24) {
        GetReportCollectUnits(cuIDmenukey[1])
      } else if (cuIDmenukey[1] == 17) {
        GetReportCollectUnits("device", cuIDmenukey[0])
      } else if (cuIDmenukey[1] == 18) {
        GetReportCollectUnits("deviceAsync", cuIDmenukey[0])
      } else if (cuIDmenukey[1] == 19) {
        GetReportCollectUnits("QInfo", cuIDmenukey[0])
      } else if (cuIDmenukey[1] == 20) {
        GetReportCollectUnits("QInfoAsync", cuIDmenukey[0])
      } else if (cuIDmenukey[1] == 'CancleCancleQuantityShieldInfos') {
        // SjKeysl.createlistdata(data3.value);
        SjKeysl.createlistdata(RecordData3);
        setTimeout(() => {
          openCancleShieldModal(true)
        }, 200)
      } else if (cuIDmenukey[1] == 'GetHisvideo') {
        setTimeout(() => {
          openAMHistoryAlarmVideoModal(true)
        }, 200)
      }
    }, 10);
  }
  if (name == 'setdatalist' && args.length == 1) {
    setTimeout(() => {
      GetCommStateinfos();
    }, 10);
  }
  if (name == 'setAMwebsocket' && args.length == 1) {
    setTimeout(() => {//监测到某一个单元启动或停止。
      amcfgStore.getAmcTreeMenuList()//重新获取采集单元信息
    }, 200)

  }
});
//采集管理数据
const amcfgStore = AmcfgStore();
//数据监听
let RecordData3 = [] as any
amcfgStore.$onAction(({ name, args }) => {
  if (name == 'SetQuantityInfo' && args.length == 1) {
    setTimeout(() => {
      quantityinfo.value = amcfgStore.getQuantityInfo;
      const { transformedData, quantityIDs } = transformQuantityData(quantityinfo.value,);
      RecordData3 = transformedData
      GetQDescription(transformedData)
    }, 5);
  }
  if (name == 'SetCollectUnitInfo' && args.length == 1) {
    setTimeout(() => {
      clearInterval(Number(quantityvaluetimer));
      menulist.value = [{ children: amcfgStore.getCollectUnitInfo }]
      GetCommStateinfos()//程序入口---------------
      UpdateMenuListByCuname()
      if (amcfgStore.GetCOLLCUID.length !== 0 && amcfgStore.GetCOLLCUID[1] == 'del') {
        let cuIDcutype = SjKeysl.getcuIDcutype;
        if (cuIDcutype[1] == "device" && cuIDcutype[0] == amcfgStore.GetCOLLCUID[0].DelDeviceIDs[0]) {
          const tabStore = useMultipleTabStore();
          let path = '/aMconfig/' + encodeURIComponent(cuIDcutype[2]) + `/${encodeURIComponent(cuIDcutype[0])}`;
          tabStore.closeTabByKey(path, router);
          amcfgStore.SetCOLLCUID([])
        }
      }
    }, 3 * 1000)
  }
  if (name == 'SetCOLLCUID' && args.length == 1) {//监测到RTDB后台增加删除修改设备
    setTimeout(() => {
      if (amcfgStore.GetCOLLCUID.length !== 0) {
        if (amcfgStore.GetCOLLCUID[1] == "EditQuantityIDs") {//说明通过RTDB修改量的内容
          GetCommStateinfos()
        } else if (amcfgStore.GetCOLLCUID[1] == "EditDeviceIDs") {//修改了设备信息
          GetDeviceInfoByCUID(amcfgStore.GetCOLLCUID[0].CUID)
        } else if (amcfgStore.GetCOLLCUID[1] == "EditCU") {
          GetCommStateinfos()
        } else {
          GetDeviceInfoByCUID(amcfgStore.GetCOLLCUID[0].CUID)
        }

      }
    }, 300)

  }
});

let quantityvaluetimer: NodeJS.Timer | null = null;
const CUEnableMap = {
  true: '否',
  false: '是',
};
const CURunStateMap = {
  STOP: '停止',
  //OFFLINE: '离线',
  OFFLINE: '禁用',
  RUNNING_CONNECTED: '运行连接',
  RUNNING_DISCONNECT: '运行断开',
  RUNNING_DISCONNECT_ACK: '运行断开确认',
  COLLECT_UNIT_NOT_CONNECTED: '采集单元未连接',
};
const ISGoNewPage = ref(false)
let VideoQID = ref<string[]>([])
const isTHres = ref(false)
const lsgjSpInfo = ref('') as any;
const showlsgjSp = ref(false) as any;
const menulist = ref();
const IsGjQr = ref(false); //是否可以告警确认
const IsAllGjQr = ref(false)
const HStationName = ref(null) as any;
const HQuantityid = ref(null) as any;
const YTYKInfo = ref(null) as any;
const RecordClick = ref(null) as any
let RecordClicks = [] as any
const YKYType = ref('') as any;
const HAlarmInfo = ref('') as any;
const AckInfo = ref<any>('')
const isClick = ref(false);
const showHisAlarm = ref(false)
//报告变量
let MenuKey = '' as any;
let MenuCUID = '' as any;
const IsShowReportModal = ref(false)
const DateTimeReport = ref<RangeValue>() as any;
const KString = ref('')
const KInt = ref('')
const KDouble = ref('')
const KBoolT = ref('')
const KBoolF = ref('')
const KNull = ref('')
const ISQueryParam = ref(false)
const Quantitytype = ref('yc');
const [registerMAddAMInfo, { openModal: openModalAddAMInfo }] = useModal();
const [registerMEditAMInfo, { openModal: openModalEditAMInfo }] = useModal();
const [registerMThreshold, { openModal: openModalThreshold }] = useModal();
const [registerComputeMethodInfoModal, { openModal: openComputeMethodInfoModal }] = useModal();
const [registerQuantityShieldInfosMoadl, { openModal: openQuantityShieldInfosMoadl }] = useModal();
const [registerCUStateModal, { openModal: openCUStateModal }] = useModal();
const [registerAMhistroyCurve, { openModal: openAMhistroyCurve }] = useModal();
const [registerAMRemoteYTYK, { openModal: openAMRemoteYTYK }] = useModal();
const [registerAMhisAlarmInfos, { openModal: openAMhisAlarmInfos }] = useModal();
const [registerAMHisQuantityShieldInfos, { openModal: openAMHisQuantityShieldInfos }] = useModal();
const [registerAck, { openModal: openAckModal }] = useModal();
const [registerMGetQAInfo, { openModal: openModalGetQAInfo }] = useModal();
const [registerMGetBlockQAInfo, { openModal: openModalGetBlockQAInfo }] = useModal();
const [registerMGetHisCUStateInfo, { openModal: openModalGetHisCUStateInfo }] = useModal();
const [registerMGetHisDeviceStateInfo, { openModal: openModalGetHisDeviceStateInfo }] = useModal();
const [registerDeviceInfo, { openModal: openDeviceInfo }] = useModal();
const [registerAckCommunicationStateMoadl, { openModal: openAckCommunicationStateMoadl }] = useModal();
const [registerHistoryAlarmVideo, { openModal: openAlarmVideo }] = useModal();
const [registerCancleShieldModal, { openModal: openCancleShieldModal }] = useModal();
const [registerAMHistoryAlarmVideo, { openModal: openAMHistoryAlarmVideoModal }] = useModal();
const data1 = ref<any>([]);
const data2 = ref<any>([]);
const data3 = ref<any>([]);
const data1info = ref<any>([]);
const data2info = ref<any>([]);
const deviceinfo = ref<any>([]);
const expandedKeys = ref(['0']);
const selectedKeys = ref([]);
const devicenameData = ref([{ title: '所有采集单元', key: '0', children: [] }]);
const quantityinfo = ref();
const quantityids = ref();
const pagejudgment = ref(1);
const batch = ref(true);
//table分页器和列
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
    pagination1.value.current = 1;
  } else {
    pagination1.value.current = p.current;
  }
  pagination1.value.pageSize = p.pageSize
}
const columns1 = ref<TableColumnsType>([
  {
    title: '序号',
    dataIndex: 'key',
    width: 80,
    ellipsis: true,
    align: 'center',
    resizable: true,
    customRender: (record) => {
      if (pagination1.value.current > 1) {
        return record.index + 1 + (pagination1.value.current - 1) * (pagination1.value.pageSize)
      } else {
        return record.index + 1
      }
    },
  },
  {
    title: '单元ID',
    dataIndex: 'CUID',
    width: 120,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: (a, b) => a.CUID.localeCompare(b.CUID),
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '单元名称',
    dataIndex: 'CUName',
    width: 120,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.CUName.localeCompare(b.CUName),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '单元地址',
    dataIndex: 'CUAddressInfo',
    // dataIndex: 'CUIPort',
    sorter: {
      compare: (a, b) => a.CUAddressInfo.localeCompare(b.CUAddressInfo),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend"],
    width: 180,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '类型',
    dataIndex: 'CUType',
    width: 100,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.CUType.localeCompare(b.CUType),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend"],
  },
  {
    title: '状态',
    dataIndex: 'CURunState',
    width: 120,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.CURunState.localeCompare(b.CURunState),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '运行连接时间',
    dataIndex: 'CURunConnectedTime',
    width: 160,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.CURunConnectedTime.localeCompare(b.CURunConnectedTime),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '运行断开连接时间',
    dataIndex: 'CURunDisconnectTime',
    width: 160,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.CURunDisconnectTime.localeCompare(b.CURunDisconnectTime),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '运行状态原因',
    dataIndex: 'CURunDisconnectReason',
    width: 160,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.CURunDisconnectReason.localeCompare(b.CURunDisconnectReason),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend"],
  },
  {
    title: '运行断开连接确认时间',
    dataIndex: 'CURunDisconnectAckTime',
    width: 160,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.CURunDisconnectAckTime.localeCompare(b.CURunDisconnectAckTime),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '运行断开连接确认标志',
    dataIndex: 'CURunDisconnectAckFlag',
    width: 0,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  // {
  //   title: 'B接口参数',
  //   dataIndex: 'BInterfaceParam',
  //   width: 120,
  //   ellipsis: true,
  //   align: 'center',
  // },
  // {
  //   title: '61850参数',
  //   dataIndex: 'IEC61850Param',
  //   width: 120,
  //   ellipsis: true,
  //   align: 'center',
  // },
  // {
  //   title: '状态',
  //   dataIndex: 'CURunStateString',
  //   width: 120,
  //   ellipsis: true,
  //   align: 'center',
  // },
  {
    title: '运行断开连接确认信息',
    dataIndex: 'CURunDisconnectAckInfo',
    width: 160,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '运行断开连接UUID',
    dataIndex: 'CURunDisconnectUUID',
    width: 0.1,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  // {
  //   title: '操作',
  //   key: 'action',
  //   fixed: 'right',
  //   width: 0.1,
  //   align: 'center',
  //   ellipsis: true,
  // },
  {
    title: '单元ID',
    dataIndex: 'CUID',
    width: 0.1,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: 'IP地址',
    dataIndex: 'CUIPAddr',
    width: 0.1,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '端口',
    dataIndex: 'CUPort',
    width: 0.1,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '是否启用',
    dataIndex: 'CUEnable',
    width: 0.1,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '描述',
    dataIndex: 'CUDescription',
    width: 0.1,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },

]);
//Table1的右键菜单功能
const stateTable1 = reactive<{
  selectedRowKeys: Key[];
}>({
  selectedRowKeys: [],
});
const Record_data1 = ref([]) as any;
const rowSelectionTable1 = computed(() => {
  return {
    // getCheckboxProps: () => ({
    //   style: { display: 'none' },
    // }),
    //hideSelectAll: true,
    columnWidth: 50,
    selectedRowKeys: stateTable1.selectedRowKeys,
    onChange: (selectedRowKeys, record) => {
      stateTable1.selectedRowKeys = selectedRowKeys;
      Record_data1.value = record
    },
  };
});
//是否通信状态确认
const ISAckCstate = ref(true);
const rightTable1Click = computed(() => (record) => {
  return {
    style: {
      color: (JSON.stringify(ColorMap) === '{}') ? 'white' : `${ColorMap?.[record.CURunStateString]?.background}!important`,
    },
    onContextmenu: (event) => {
      event.preventDefault();
      selectRowTable1(record, 2)
      // Record_data1.value = [record]
      // if(record.CURunState == "运行断开"){
      //   ISAckCstate.value = false;
      // }else{
      //   ISAckCstate.value = true;
      // }
    },
    onClick: () => {
      selectRowTable1(record, 1);
    },
  };
});
function selectRowTable1(record, e) {
  let selectedRowKeys = [...stateTable1.selectedRowKeys];
  if (e == 1) {
    if (selectedRowKeys.length < 2) {
      selectedRowKeys = [record.key];
      Record_data1.value = [record]
    }
  } else if (e == 2) {
    if (selectedRowKeys.length < 2) {
      selectedRowKeys = [record.key];
      Record_data1.value = [record]
    }
  }
  stateTable1.selectedRowKeys = selectedRowKeys;

}
const Isruns = ref(true)
const Istops = ref(true)
watch(
  () => Record_data1.value,
  (data) => {
    Isruns.value = true
    Istops.value = true
    //判断是否全部是停止 或者 启动  或者确认
    if (data.length > 1) {
      let numrun = 0; let numstop = 0; let Acknum = 0;
      for (let i = 0; i < data.length; i++) {
        const { CURunState } = data[i]
        if (['停止', '离线', '禁用'].includes(CURunState)) {
          numrun++
        }
        if (!['停止', '离线', '禁用'].includes(CURunState)) {
          numstop++
        }
        if (data[i].CURunState == "运行断开") {
          Acknum++
        }
        if (i == data.length - 1) {
          if (numrun == data.length) {
            Isruns.value = true
          } else {
            Isruns.value = false
          }
          if (numstop == data.length) {
            Istops.value = true
          } else {
            Istops.value = false
          }
          if (Acknum == data.length) {
            ISAckCstate.value = false;
          } else {
            ISAckCstate.value = true;
          }
        }
      }
    } else if (data.length == 1) {
      if (data[0].CURunState == "运行断开") {
        ISAckCstate.value = false;
      } else {
        ISAckCstate.value = true;
      }
    }
  },
  { deep: true }
)
function ClearTable1Select() {
  stateTable1.selectedRowKeys = []
  Record_data1.value = []
}
const pagination2 = ref({
  current: 1,
  pageSize: 20,
  defaultPageSize: 20,
  pageSizeOptions: ['20', '40', '100'],
  showSizeChanger: true,
})
function handleChange2(p) {
  // pagination2.value.current  = p.current;//当前也页码
  // pagination2.value.pageSize = p.pageSize;//当前一页显示的数量
  if (p.pageSize !== pagination2.value.pageSize) {
    pagination2.value.current = 1;
  } else {
    pagination2.value.current = p.current;
  }
  pagination2.value.pageSize = p.pageSize
}
const columns2 = ref<TableColumnsType>([
  {
    title: '序号',
    dataIndex: 'key',
    width: 70,
    ellipsis: true,
    align: 'center',
    resizable: true,
    customRender: (record) => {
      if (pagination2.value.current > 1) {
        return record.index + 1 + (pagination2.value.current - 1) * (pagination2.value.pageSize)
      } else {
        return record.index + 1
      }
    },
  },
  {
    title: '设备ID',
    dataIndex: 'DeviceID',
    width: 180,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.DeviceID.localeCompare(b.DeviceID),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '设备类型',
    dataIndex: 'DeviceType',
    width: 100,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.DeviceType.localeCompare(b.DeviceType),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '设备名称',
    dataIndex: 'DeviceName',
    width: 210,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.DeviceName.localeCompare(b.DeviceName),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '站点名称',
    dataIndex: 'DeviceSiteName',
    width: 160,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.DeviceSiteName.localeCompare(b.DeviceSiteName),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '机房名称',
    dataIndex: 'DeviceRoomName',
    width: 160,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.DeviceRoomName.localeCompare(b.DeviceRoomName),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '设备型号',
    dataIndex: 'DeviceModel',
    width: 120,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.DeviceModel.localeCompare(b.DeviceModel),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '额定容量',
    dataIndex: 'DeviceRatedCapacity',
    width: 100,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.DeviceRatedCapacity.localeCompare(b.DeviceRatedCapacity),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '启用时间',
    dataIndex: 'DeviceBeginRunTime',
    width: 140,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.DeviceBeginRunTime.localeCompare(b.DeviceBeginRunTime),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '额外参数',
    dataIndex: 'DeviceExtraParams',
    width: 0,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '描述',
    dataIndex: 'Description',
    width: 0,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '运行状态',
    dataIndex: 'DeviceRunState',
    width: 120,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.DeviceRunState.localeCompare(b.DeviceRunState),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '管理状态',
    dataIndex: 'DeviceManageState',
    width: 100,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.DeviceManageState.localeCompare(b.DeviceManageState),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '通信告警',
    dataIndex: 'DeviceAlarmEnable',
    width: 100,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.DeviceAlarmEnable.localeCompare(b.DeviceAlarmEnable),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '状态字符',
    dataIndex: 'DeviceRunStateString',
    width: 0,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '运行连接时间',
    dataIndex: 'DeviceRunConnectedTime',
    width: 0.1,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '运行断开连接时间',
    dataIndex: 'DeviceRunDisconnectTime',
    width: 0.1,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '运行断开连接确认标志',
    dataIndex: 'DeviceRunDisconnectAckFlag',
    width: 0.1,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '运行断开连接确认时间',
    dataIndex: 'DeviceRunDisconnectAckTime',
    width: 0.1,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '运行断开连接确认信息',
    dataIndex: 'DeviceRunDisconnectAckInfo',
    width: 0.1,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '运行状态原因',
    dataIndex: 'DeviceRunDisconnectReason',
    width: 0.1,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '运行断开连接UUID',
    dataIndex: 'DeviceRunDisconnectUUID',
    width: 0.1,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  // {
  //   title: '操作',
  //   key: 'action',
  //   fixed: 'right',
  //   width: 160,
  //   align: 'center',
  //   resizable: true,
  // },
]);
//Table2 的右键功能 设置设备信息   可单选 可多选 rightTable2Click
const stateTable2 = reactive<{
  selectedRowKeys: Key[];
}>({
  selectedRowKeys: [],
});
const Record_data2 = ref([]) as any;
const rowSelectionTable2 = computed(() => {
  return {
    getCheckboxProps: () => ({
      style: { display: 'none' },
    }),
    hideSelectAll: true,
    columnWidth: 0,
    selectedRowKeys: stateTable2.selectedRowKeys,
    onChange: (selectedRowKeys) => {
      stateTable2.selectedRowKeys = selectedRowKeys;
    },
  };
});
//设备层通信状态
const ISDevAckCstate = ref(true) as any;
const rightTable2Click = computed(() => (record) => {
  return {
    style: {
      //background: "black",
      color: (JSON.stringify(ColorMap) === '{}') ? 'white' : ColorMap[record.DeviceRunState]?.background,
    },
    onContextmenu: (event) => {
      event.preventDefault();
      selectRowTable2(record, 2);
      Record_data2.value = [record]
      if (record.DeviceRunDisconnectUUID != "" && record.DeviceRunState == "运行断开") {
        if (!record.DeviceRunDisconnectAckFlag) {
          ISDevAckCstate.value = false;
        } else {
          ISDevAckCstate.value = true;
        }
      } else {
        ISDevAckCstate.value = true;
      }
    },
    onClick: () => {
      selectRowTable2(record, 1);
    },
  };
});
function selectRowTable2(record, e) {
  const selectedRowKeys = [...stateTable2.selectedRowKeys];
  if (e == 1) {
    if (stateTable2.selectedRowKeys[0] == record.key) {
      stateTable2.selectedRowKeys = [];
    } else {
      stateTable2.selectedRowKeys = [record.key];
    }
  } else {
    if (stateTable2.selectedRowKeys[0] != record.key) {
      stateTable2.selectedRowKeys = [record.key];
    }
  }
}
const pagination = ref({
  current: 1,
  pageSize: 100,
  defaultPageSize: 100,
  pageSizeOptions: ['100', '150', '200', '300'],
  showSizeChanger: true,
})
function handleChange3(p, filters, sorter) {
  // pagination.value.current = p.current;//当前也页码
  // pagination.value.pageSize = p.pageSize;//当前一页显示的数量

  if (p.pageSize !== pagination.value.pageSize) {
    pagination.value.current = 1;
  } else {
    pagination.value.current = p.current;
  }
  pagination.value.pageSize = p.pageSize
}
const columns3 = ref<TableColumnsType>([
  {
    title: '序号',
    dataIndex: 'key',
    width: 60,
    ellipsis: true,
    align: 'center',
    customRender: (record) => {
      if (pagination.value.current > 1) {
        return record.index + 1 + (pagination.value.current - 1) * (pagination.value.pageSize)
      } else {
        return record.index + 1
      }
    },
    // fixed: 'left',
    //resizable: true,
  },
  {
    title: '量描述',
    dataIndex: 'QuantityLocationDescription',
    width: 0.1,
    ellipsis: true,
    align: 'center',
    // fixed: 'left',
    //resizable: true,
  },
  {
    title: '量ID',
    dataIndex: 'QuantityID',
    width: 220,
    ellipsis: true,
    align: 'center',
      sorter: {
      compare: (a, b) => a.QuantityID.localeCompare(b.QuantityID),
    },
  },
  {
    title: '量名称',
    dataIndex: 'QuantityName',
    ellipsis: true,
    align: 'center',
    width: 220,
    resizable: true,
    sorter: {
      compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '量类型',
    dataIndex: 'QuantityType',
    width: 100,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.QuantityType.localeCompare(b.QuantityType),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '量状态',
    dataIndex: 'QuantityStateString',
    width: 100,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.QuantityType.localeCompare(b.QuantityType),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '量值',
    dataIndex: 'QuantityValueString',
    customRender: ({record}) => {
      if(record.NodeType === '遥调' && record.QuantityName.includes('设定')) {
        return HanlldeIP(record)
      } else if (record.QuantityName.includes('时间')) {
        return record.QuantityValue // 这里直接返回是已经在获取数据的时候格式化了，懒得改了
      } else {
        return record.QuantityValueString + record.QuantityUnit // 这里不用QuantityValue是直接用接口返回的数据，懒得去看QuantityValue怎么格式化的
      }
    },
    width: 100,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '单位',
    dataIndex: 'QuantityUnit',
    width: 0,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '状态',
    dataIndex: 'QuantityValid',
    width: 0.1,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '是否屏蔽',
    dataIndex: 'QuantityAlarmEnable',
    width: 80,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '是否关联',
    dataIndex: 'ISRelate',
    width: 80,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '告警视频',
    dataIndex: 'ISVideo',
    width: 80,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },
  {
    title: '获取时间',
    dataIndex: 'QuantityValueTime',
    width: 160,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.QuantityValueTime.localeCompare(b.QuantityValueTime),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '告警时间',
    dataIndex: 'QuantityAlarmTime',
    width: 160,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.QuantityAlarmTime.localeCompare(b.QuantityAlarmTime),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '清除时间',
    dataIndex: 'QuantityAlarmClearTime',
    width: 160,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.QuantityAlarmClearTime.localeCompare(b.QuantityAlarmClearTime),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '确认时间',
    dataIndex: 'QuantityAlarmAckTime',
    width: 160,
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.QuantityAlarmAckTime.localeCompare(b.QuantityAlarmAckTime),
      //multiple: 5,
    },
    sortDirections: ["descend", "ascend", "descend"],
  },
  {
    title: '确认信息',
    dataIndex: 'QuantityAlarmAckInfo',
    width: 120,
    ellipsis: true,
    align: 'center',
    resizable: true,
  },

  // {
  //   title: '告警状态',
  //   dataIndex: 'QuantityState',
  //   width: 80,
  //   ellipsis: true,
  //   align: 'center',
  // },
  // {
  //   title: '量类型',
  //   dataIndex: 'QuantityType',
  //   width: 60,
  //   ellipsis: true,
  //   align: 'center',
  // },
  // {
  //   title: '量告警是否确认',
  //   dataIndex: 'QuantityAlarmAckFlag',
  //   width: 120,
  //   ellipsis: true,
  //   align: 'center',
  // },
  // {
  //   title: '量描述',
  //   dataIndex: 'QuantityDescription',
  //   width: 100,
  //   ellipsis: true,
  //   align: 'center',
  // },
  // {
  //   title: '量ID',
  //   dataIndex: 'QuantityID',
  //   width: 220,
  //   ellipsis: true,
  //   align: 'center',
  // },
  // {
  //   title: '量告警ID',
  //   dataIndex: 'QuantityAlarmUUID',
  //   width: 0,
  //   ellipsis: true,
  //   align: 'center',
  // },
]);

const state = reactive<{ selectedRowKeys: Key[]; }>({ selectedRowKeys: [], });
const selectRow = (record, e) => {
  let selectedRowKeys = [...state.selectedRowKeys];
  if (e == 1) {
    if (selectedRowKeys.length < 2) {
      selectedRowKeys = [record.key];
      RecordClicks = [record]
    }
  } else if (e == 2) {
    if (selectedRowKeys.length < 2) {
      selectedRowKeys = [record.key];
      RecordClicks = [record]
    }
    SjKeysl.createrealdataQID(record.QuantityID);
    batch.value = true;//多选
    if (selectedRowKeys.length == 1) {
      batch.value = false;//单选
    }
    SjKeysl.createthresholddata([
      batch.value,
      [
        record.QuantityID,
        record.QuantityName,
        record.QuantityType,
        record.QuantityAlarmEnable == "是" ? 'false' : 'true',
        record.QuantityDescription,
        record.QuantityUnit,
        (record.AlertLevel == "UNKNOWN" || record.AlertLevel == "CLEAR") ? '' : record.AlertLevel,

        record.Up2Value,
        record.Up2ReconverValue,
        (record.Up2AlarmLevel == "UNKNOWN" || record.Up2AlarmLevel == "CLEAR") ? '' : record.Up2AlarmLevel,

        record.UpValue,
        record.UpReconverValue,
        (record.UpAlarmLevel == "UNKNOWN" || record.UpAlarmLevel == "CLEAR") ? '' : record.UpAlarmLevel,

        record.LowReconverValue,
        record.LowValue,
        (record.LowAlarmLevel == "UNKNOWN" || record.LowAlarmLevel == "CLEAR") ? '' : record.LowAlarmLevel,

        record.Low2ReconverValue,
        record.Low2Value,
        (record.Low2AlarmLevel == "UNKNOWN" || record.Low2AlarmLevel == "CLEAR") ? '' : record.Low2AlarmLevel,

        record.AlertTriger,
        record.Alert0Show,
        record.Alert1Show,

      ],
    ]);
    if (record.QuantityType == '遥测') {
      Quantitytype.value = 'yc';
    } else if (record.QuantityType == '遥信') {
      Quantitytype.value = 'yx';
    } else if (record.QuantityType == '遥控') {
      Quantitytype.value = 'yk';
    } else if (record.QuantityType == '遥调') {
      Quantitytype.value = 'yt';
    }
  }
  state.selectedRowKeys = selectedRowKeys;
  ShowThreshold()
  if (selectedRowKeys.length > 1) {
    let IsGjQrNum = 0; let IspbNum = 0; let IsWpbNum = 0; let ISYKYT = false
    isClick.value = true;//多选
    IsGjQr.value = true
    for (let j = 0; j < RecordClicks.length; j++) {//
      if (RecordClicks[j].QuantityStateString.indexOf('正常') == -1 && RecordClicks[j].QuantityValid !== '无效' && RecordClicks[j].QuantityAlarmAckFlag == '否') {//告警并且有效
        IsGjQrNum++
      }
      if (RecordClicks[j].QuantityType == '遥控' || RecordClicks[j].QuantityType == '遥调') {
        ISYKYT = true
      }
      if (RecordClicks[j].QuantityAlarmEnable == '是') {
        IspbNum++
      } else {
        IsWpbNum++
      }
      if (j == RecordClicks.length - 1) {
        //---告警确认右键
        if (IsGjQrNum === RecordClicks.length) {//全部告警
          IsAllGjQr.value = false;
        } else {//有正常 有告警
          IsAllGjQr.value = true;
        }
        //---量屏蔽右键
        ShielTitle.value = ''
        if (ISYKYT) {//存在遥控遥调 那就不可以屏蔽 
          ShielTitle.value = ''
        } else {
          if (IspbNum == RecordClicks.length) {
            ShielTitle.value = '取消屏蔽'
          }
          if (IsWpbNum == RecordClicks.length) {
            ShielTitle.value = '量屏蔽'
          }
        }
      }
    }
  } else {
    isClick.value = false;//单选
    if (record.QuantityValid == "无效" || record.QuantityAlarmAckFlag == '是') {
      IsGjQr.value = true;
    } else {
      if (record.QuantityStateString.indexOf('正常') != -1) {//正常
        IsGjQr.value = true;
      } else {//告警
        IsGjQr.value = false;
      }
    }
    if (record.QuantityAlarmEnable == '是') {
      ShielTitle.value = '取消屏蔽'
    } else {
      ShielTitle.value = '量屏蔽'
    }
  }
};
const rowSelection = computed(() => {
  return {
    // getCheckboxProps: () => ({
    //   style: { display: 'none' },
    // }),
    //hideSelectAll: true,
    columnWidth: 35,
    selectedRowKeys: state.selectedRowKeys,
    onChange: (selectedRowKeys, record) => {
      state.selectedRowKeys = selectedRowKeys;
      RecordClicks = record
    },
  };
});
const rightClick = computed(() => (record) => {
  if (!record.QuantityValid || colorMap == null) return;
  let backgroundvalue = 'white';
  // if(record.QuantityAlarmEnable.trim() == "是"){
  //   backgroundvalue = colorMap['未知/无效'].background;
  // }else{//判断量是否有效
  //   if (record.QuantityValid && record.QuantityValid != '无效') {
  //     const { background, color } = record.QuantityValid.indexOf('无效') != -1? colorMap['未知/无效']: colorMap['有效'][record.QuantityStateString];
  //     backgroundvalue = background;
  //   }else{
  //     backgroundvalue = colorMap['未知/无效'].background;
  //   }
  // } 

  if (record.QuantityValid && record.QuantityValid != '无效') {
    if (record.QuantityAlarmEnable.trim() == "是") {
      //backgroundvalue = colorMap['有效'][record.QuantityStateString].background;
      backgroundvalue = colorMap['屏蔽'].background;
    } else {
      const res = record.QuantityValid.indexOf('无效') != -1 ? colorMap['未知/无效'] : colorMap['有效'][record.QuantityStateString];
      backgroundvalue = res?.background;
    }
  } else {
    backgroundvalue = colorMap['未知/无效'].background;
  }
  return {
    style: {////background: backgroundvalue,
      color: backgroundvalue,
    },
    onContextmenu: (event) => {
      ISGoNewPage.value = false;
      if (record.ISRelate == '是') {
        ISGoNewPage.value = false;
      } else {
        ISGoNewPage.value = true;
      }
      CountVideoQID()
      RecordClick.value = record;
      selectRow(record, 2);
      event.preventDefault();
      if (VideoQID.value.includes(record.QuantityID)) {
        lsgjSpInfo.value = record
        showlsgjSp.value = false
      } else {
        lsgjSpInfo.value = ''
        showlsgjSp.value = true
      }
      if (record.QuantityType == "遥控" || record.QuantityType == "遥调") {
        showHisAlarm.value = true
      } else {
        showHisAlarm.value = false
      }
    },
    onClick: () => {
      RecordClick.value = record;
      selectRow(record, 1);
    },
  };
});
function ShowThreshold() {
  AckInfo.value = RecordClicks
  let IsType = true;
  if (RecordClicks.length > 1) {
    let FirstType = RecordClicks[0].QuantityType;
    for (let i = 1; i < RecordClicks.length; i++) {
      if (RecordClicks[i].QuantityType != FirstType) {
        IsType = false;
      }
      if (i == RecordClicks.length - 1) {
        if (IsType) {
          isTHres.value = false
        } else {
          isTHres.value = true
        }
      }
    }
  } else {
    isTHres.value = false
  }
}
onMounted(() => {// 
  const router = useRouter();
  let routerName = router.currentRoute.value.name
  SjKeysl.setAmPageName(routerName)
  colorlist.value = [];
  colorreverselist.value = [];
  CreatColorMap()
  setTimeout(() => {
    GetCollectInfo()
  }, 100)
});
onBeforeUnmount(() => {
  clearInterval(Number(quantityvaluetimer));
});
//获取采集单元信息
function GetCollectInfo() {
  clearInterval(Number(quantityvaluetimer));
  menulist.value = [{ children: amcfgStore.getCollectUnitInfo }]
  GetCommStateinfos()//程序入口---------------
}
//获取当前通信状态 
let menucuidtype = [] as any;
async function GetCommStateinfos() {
  let cuIDcutype = SjKeysl.getcuIDcutype;
  if (cuIDcutype[1] == 'root') {
    data1info.value = [];
    amcfgStore.GetCommunicationStateInfos('', '').then((res) => {
      data1info.value = res.result.CollectUnitAlarmInfos;
      datalist('root');
    });
  } else if (cuIDcutype[1] == 'unit') {
    data2info.value = [];
    amcfgStore.GetCommunicationStateInfos(cuIDcutype[0], '').then((res) => {
      data2info.value = res.result.DeviceAlarmInfos;
      menucuidtype = SjKeysl.getmenucuid
      datalist('unit');
    });
  } else if (cuIDcutype[1] == 'device') {
    await GetGuanlianID(cuIDcutype[0])//获取当前设备层量关联关系(量ID)
    setTimeout(async () => {
      menucuidtype = SjKeysl.getmenucuid;
      await datalist('device');
    }, 300)
  }
}

const openNotification = () => {
  const key = 'GET_CONFIG'
  notification.open({
    message: '更新提示',
    duration: null,
    description: '采集数据有更新，是否刷新',
    key,
    btn: () => 
      h(
        Button,
        {
          type: 'primary',
          size: 'small',
          onClick: () => {
            location.reload()
            notification.close(key)
          },
        },
        { default: () => '刷新' },
      ),
  });
};

const { collectionWS } = useWS()
watch(collectionWS.data, (newVal: string) => {
  const obj = JSON.parse(newVal)
  if (obj.FunctionName == "SEND_COLLECTION_UNIT_SWITCH") {
    for (let i = 0; i < data1.value.length; i++) {
      if (data1.value && (obj.FunctionDataInfos.CUID == data1.value[i].CUID)) {
        data1.value[i].CUAddressInfo = obj.FunctionDataInfos.NewCUAddressInfo
        data1.value[i].CUChannelIndex = obj.FunctionDataInfos.NewCUChannelIndex
        break
      }
    }
  } else if(obj.FunctionName === 'GET_CONFIG') {
    openNotification()
  }
})

//列表赋值
function datalist(type) {
  if (type == 'root') {
    pagejudgment.value = 1;
    let CUinfo = JSON.parse(JSON.stringify(amcfgStore.getCollectUnitInfo));
    data1.value = [];
    let cuenable;
    let curunstate;
    let curunstatestring = '';
    let curunconnectedtime = '';
    let curundisconnecttime = '';
    let curundisconnectackflag = '';
    let curundisconnectacktime = '';
    let curundisconnectackinfo = '';
    let curundisconnectreason = '';
    let curundisconnectuuid = '';
    for (let i = 0; i < CUinfo.length; i++) {
      curunstatestring = '';
      curunconnectedtime = '';
      curundisconnecttime = '';
      curundisconnectackflag = '';
      curundisconnectacktime = '';
      curundisconnectackinfo = '';
      curundisconnectreason = '';
      curundisconnectuuid = '';
      if (data1info.value.length > 0) {
        for (let j = 0; j < data1info.value.length; j++) {
          if (data1info.value[j].CUID == CUinfo[i].CUID) {//CURunStateString
            curunstatestring = data1info.value[j].CURunStateString;
            curunconnectedtime = DelMilliseconds(data1info.value[j].CURunConnectedTime);
            curundisconnecttime = DelMilliseconds(data1info.value[j].CURunDisconnectTime);
            curundisconnectackflag = data1info.value[j].CURunDisconnectAckFlag == true ? '是' : '否';
            curundisconnectacktime = DelMilliseconds(data1info.value[j].CURunDisconnectAckTime);
            curundisconnectackinfo = data1info.value[j].CURunDisconnectAckInfo;
            curundisconnectreason = data1info.value[j].CURunDisconnectReason;
            curundisconnectuuid = data1info.value[j].CURunDisconnectUUID;
            cuenable = data1info.value[j].CUEnable;//CUEnableMap[data1info.value[j].CUEnable];
            curunstate = CURunStateMap[data1info.value[j].CURunState];
            break;
          }
        }
        //这里因为添加了IEC61850设备,所以无法获取RTDB的ThriftParams变量了, 暂时写成判断,等再添加B接口设备时,考虑直接在ThriftParams的父级也加入IP和端口变量,防止从该设备独有的变量中寻找地址
        // 上边注释不知道啥意思，无视
        let IPAddrinfo = ''
        let Portinfo = ''
        if(CUinfo[i].CUType === 'RTDB') {
          IPAddrinfo = CUinfo[i]?.ThriftParams[0]?.RTDBIPAddr
          Portinfo = CUinfo[i]?.ThriftParams[0]?.RTDBPort
        } else if(CUinfo[i].CUType === 'IEC61850') {
          IPAddrinfo = CUinfo[i]?.IEC61850Params[0]?.IPAddr
          Portinfo = CUinfo[i]?.IEC61850Params[0]?.Port
        } else if (CUinfo[i].CUType === 'BINTERFACE') {
        }
        data1.value.push({
          CUID: CUinfo[i].CUID,
          // CUIPAddr: CUinfo[i].ThriftParams[0].RTDBIPAddr,
          CUIPAddr: IPAddrinfo,
          // CUPort: CUinfo[i].ThriftParams[0].RTDBPort,
          CUPort: Portinfo,
          CUType: CUinfo[i].CUType,
          CUName: CUinfo[i].CUName,
          // CUIPort:`${CUinfo[i].ThriftParams[0].RTDBIPAddr}:${CUinfo[i].ThriftParams[0].RTDBPort}`,
          CUIPort: `${IPAddrinfo}:${Portinfo}`,
          CUAddressInfo: CUinfo[i].CUAddressInfo,//这是采集单元主用的IP地址
          CUChannelIndex: CUinfo[i].CUChannelIndex,//这是下标，即0或1，使用主用或备用ip
          CURunState: curunstate,
          CUEnable: cuenable,
          CUDescription: CUinfo[i].CUDescription,
          // BInterfacePatam: CUinfo[i].BInterfacePatam,
          // IEC61850Param: CUinfo[i].IEC61850Param,
          CURunStateString: curunstatestring,
          CURunConnectedTime: curunconnectedtime,
          CURunDisconnectTime: curundisconnecttime,
          CURunDisconnectAckFlag: curundisconnectackflag,
          CURunDisconnectAckTime: curundisconnectacktime,
          CURunDisconnectAckInfo: curundisconnectackinfo,
          CURunDisconnectReason: curundisconnectreason,
          CURunDisconnectUUID: curundisconnectuuid,
          key: i + 1,
          path: CUinfo[i].path,
        });
        if (i == CUinfo.length - 1) {
          UpDateDataPagination('root')
        }
      } else {
        pagination1.value.current = 1;
        pagination1.value.pageSize = 20;
      }
    }

  } else if (type == 'unit') {
    pagejudgment.value = 2;
    data2.value = [];
    for (let i = 0; i < menulist.value[0].children.length; i++) {
      if (menucuidtype[0] == menulist.value[0].children[i].CUID) {
        deviceinfo.value = menulist.value[0].children[i];
      }
    }
    let devicerunstate = '';
    let devicerunstatestring = '';
    let devicerunconnectedtime = '';
    let devicerundisconnecttime = '';
    let devicerundisconnectackflag = '';
    let devicerundisconnectacktime = '';
    let devicerundisconnectackinfo = '';
    let devicerundisconnectreason = '';
    let devicerundisconnectuuid = '';
    let deviceManageState = '';
    let deviceAlarmEnable = '';
    if (deviceinfo.value.children.length > 0) {
      for (let i = 0; i < deviceinfo.value.children.length; i++) {
        if (data2info.value.length > 0) {
          for (let j = 0; j < data2info.value.length; j++) {
            if (data2info.value[j].DeviceID == deviceinfo.value.children[i].DeviceID) {
              // if(data2info.value[j].DeviceRunDisconnectAckFlag && data2info.value[j].DeviceRunDisconnectAckInfo !== '' ){
              //   devicerunstate = CURunStateMap[data2info.value[j].DeviceRunState];
              // }
              devicerunstate = CURunStateMap[data2info.value[j].DeviceRunState];
              devicerunstatestring = data2info.value[j].DeviceRunStateString;
              devicerunconnectedtime = DelMilliseconds(data2info.value[j].DeviceRunConnectedTime);
              if (devicerunstate == '运行连接') {
                devicerundisconnecttime = '';
              } else {
                devicerundisconnecttime = DelMilliseconds(data2info.value[j].DeviceRunDisconnectTime);
              }
              devicerundisconnectackflag = data2info.value[j].DeviceRunDisconnectAckFlag;
              devicerundisconnectacktime = DelMilliseconds(data2info.value[j].DeviceRunDisconnectAckTime);
              devicerundisconnectackinfo = data2info.value[j].DeviceRunDisconnectAckInfo;
              devicerundisconnectreason = data2info.value[j].DeviceRunDisconnectReason;
              devicerundisconnectuuid = data2info.value[j].DeviceRunDisconnectUUID;
              deviceManageState = DeviceManageState[data2info.value[j].DeviceManageState];
              deviceAlarmEnable = DeviceAlarmEnable[data2info.value[j].DeviceAlarmEnable];
              break;
            }
          }
          let beginRunTime = deviceinfo.value.children[i].DeviceBeginRunTime;
          if (beginRunTime == "启用时间" || beginRunTime == "") {
            beginRunTime = "";
          } else {
            beginRunTime = DelMilliseconds(beginRunTime);
          }
          const time = dayjs(deviceinfo.value.children[i].DeviceBeginRunTime, ['YYYY年MM月DD日', 'YYYY年M月DD日', 'YYYY年M月D日', 'YYYY-MM-DD'], 'zh-cn')
          data2.value.push({
            CUID: deviceinfo.value.children[i].CUID,
            CUType: deviceinfo.value.CUType,
            DeviceID: deviceinfo.value.children[i].DeviceID,
            DeviceName: deviceinfo.value.children[i].DeviceName,
            DeviceType: CUDeviceType1[deviceinfo.value.children[i].DeviceType] || '其他',
            DeviceSiteName: deviceinfo.value.children[i].DeviceSiteName,
            DeviceRoomName: deviceinfo.value.children[i].DeviceRoomName,
            DeviceModel: deviceinfo.value.children[i].DeviceModel,
            DeviceRatedCapacity: deviceinfo.value.children[i].DeviceRatedCapacity,
            DeviceBeginRunTime: time.isValid() ? time.format('YYYY-MM-DD') : '',
            DeviceExtraParams: deviceinfo.value.children[i].DeviceExtraParams,
            Description: deviceinfo.value.children[i].Description,
            DeviceManageState: deviceManageState,
            DeviceAlarmEnable: deviceAlarmEnable,
            DeviceRunState: devicerunstate,//(devicerunstate === '')?deviceinfo.value.children[i].DeviceRunStateString:devicerunstate,
            DeviceRunStateString: devicerunstatestring,
            DeviceRunConnectedTime: devicerunconnectedtime,
            DeviceRunDisconnectTime: devicerundisconnecttime,
            DeviceRunDisconnectAckFlag: devicerundisconnectackflag,
            DeviceRunDisconnectAckTime: devicerundisconnectacktime,
            DeviceRunDisconnectAckInfo: devicerundisconnectackinfo,
            DeviceRunDisconnectReason: devicerundisconnectreason,
            DeviceRunDisconnectUUID: devicerundisconnectuuid,
            key: i + 1,
            path: deviceinfo.value.children[i].path,
          });
        } else {
          pagination2.value.current = 1;//当前也页码
          pagination2.value.pageSize = 20;//当前一页显示的数量
        }
        if (i === deviceinfo.value.children.length - 1) {
          UpDateDataPagination('unit')
        }
      }
    } else {
      pagination2.value.current = 1;//当前也页码
      pagination2.value.pageSize = 20;//当前一页显示的数量
    }
  } else {
    pagejudgment.value = 3;
    amcfgStore.GetQuantityinfo(menucuidtype[0]);//设备ID
  }
}
function UpDateDataPagination(type) {
  let recorpageSize: number = 20
  let pageCountMax: number = 1
  if (type == 'root') {
    recorpageSize = pagination1.value.pageSize//上一次的pageSize
    pageCountMax = Math.ceil((data1 as any).value.length / recorpageSize) //计算出当前最大页码数
    if (pagination1.value.current > pageCountMax) {
      pagination1.value.current = pageCountMax
    }
  } else {
    recorpageSize = pagination2.value.pageSize
    pageCountMax = Math.ceil((data2 as any).value.length / recorpageSize)
    if (pagination2.value.current > pageCountMax) {
      pagination2.value.current = pageCountMax
    }
  }
}
function transformQuantityData(quantityData) {
  const QuantityTypeMap = {
    DO: '遥控',
    AO: '遥调',
    AI: '遥测',
    DI: '遥信',
  };
  const QuantityAlarmEnableMap = {
    true: '否',
    false: '是',
  };
  const QuantityAlarmAckFlagMap = {
    true: '是',
    false: '否',
  };
  const QuantityStateMap = {
    CRITICAL: '紧急告警',
    MAJOR: '主要告警',
    MINOR: '次要告警',
    HINT: '提示告警',
    CLEAR: '正常',
    UNKNOWN: '未知',
  };
  CountVideoQID()
  const transformedData = [] as any;
  const quantityIDs = [] as any;
  for (let i = 0; i < quantityData.length; i++) {
    let Block = '';
    const item = quantityData[i];
    const quantitytype = QuantityTypeMap[item.QuantityType];
    const quantityalarmenable = QuantityAlarmEnableMap[item.QuantityAlarmEnable];
    if (quantityalarmenable == '是') {
      Block = '♦'
    }
    const quantityalarmackflag = QuantityAlarmAckFlagMap[item.QuantityAlarmAckFlag];
    const quantitystate = QuantityStateMap[item.QuantityState];
    for (let m = 0; m < RecordClicks.length; m++) {
      if (RecordClicks[m].QuantityID == item.QuantityID) {
        RecordClicks[m].QuantityAlarmEnable = quantityalarmenable
        break;
      }
    }
    transformedData.push({
      Block: Block,
      CLNodesName: Block + item.QuantityName,
      NodesID: item.QuantityID,
      NodeType: quantitytype,
      QuantityLocationDescription: item.QuantityLocationDescription,
      QuantityID: item.QuantityID,
      QuantityName: item.QuantityName,
      QuantityType: quantitytype,
      QuantityAlarmEnable: quantityalarmenable,
      QuantityAlarmAckFlag: quantityalarmackflag,
      QuantityAlarmAckInfo: item.QuantityAlarmAckInfo,
      QuantityAlarmAckTime: DelMilliseconds(item.QuantityAlarmAckTime),
      QuantityAlarmClearTime: DelMilliseconds(item.QuantityAlarmClearTime),
      QuantityAlarmTime: DelMilliseconds(item.QuantityAlarmTime),
      QuantityState: quantitystate,
      QuantityStateString: (quantityalarmackflag == '否') ? item.QuantityStateString : quantityalarmackflag + '/已确认',
      QuantityDescription: item.QuantityDescription,
      key: i + 1,

      CUID: item.CUID,
      DeviceID: item.DeviceID,
      QuantityUnit: item.QuantityUnit,
      UpValue: item.UpValue,
      UpReconverValue: item.UpReconverValue,
      UpAlarmLevel: item.UpAlarmLevel == "CLEAR" ? '' : item.UpAlarmLevel,
      Up2Value: item.Up2Value,
      Up2ReconverValue: item.Up2ReconverValue,
      Up2AlarmLevel: item.Up2AlarmLevel == "CLEAR" ? '' : item.Up2AlarmLevel,
      LowValue: item.LowValue,
      LowReconverValue: item.LowReconverValue,
      LowAlarmLevel: item.LowAlarmLevel == "CLEAR" ? '' : item.LowAlarmLevel,
      Low2Value: item.Low2Value,
      Low2ReconverValue: item.Low2ReconverValue,
      Low2AlarmLevel: item.Low2AlarmLevel == "CLEAR" ? '' : item.Low2AlarmLevel,

      AlertTriger: item.AlertTrigger,
      AlertLevel: item.AlertLevel == "CLEAR" ? '' : item.AlertLevel,
      Alert0Show: item.Alert0Show,
      Alert1Show: item.Alert1Show,
      QuantityAlarmUUID: item.QuantityAlarmUUID,
      // ISRelate:(Record_DeviceYQID.length > 0)?Record_DeviceYQID.includes(item.QuantityID)?"是":"否":"否",
      // ISVideo:(VideoQID.includes(item.QuantityID)?'有':'无')//VideoQID
    });
    quantityIDs.push(item.QuantityID);
  }
  return { transformedData, quantityIDs };
}
//添加采集单元
function AddAMinfo() {
  openModalAddAMInfo(true);
}
//删除采集单元
function DelAMinfo(CURunState, CUName, CUID) {
  if (['停止', '离线', '禁用'].includes(CURunState)) {
    Modal.confirm({
      title: '请确认是否要删除当前采集单元?',
      onOk() {
        const data = {
          ModifyState: 'Del',
          ECUCollectUnitInfo: {
            CUID: CUID,
          },
        };
        amcfgStore.EditCollectUnitInfo(data).then((res: any) => {
          if (res.code == 200) {
            // amcfgStore.getAmcTreeMenuList().then(() => {
            //   GetCommStateinfos();
            // });
            amcfgStore.EditLocalCollectUnitInfo(data);
            amcfgStore.RClickEditRouteMenu(
              {
                title: CUName,
                CUID: CUID,
              },
              'Del',
            );
            stateTable1.selectedRowKeys = []
            message.success(CUID + '删除成功');
          } else {
            //message.info({content: res.response.data.message,key:'1'});
            ErrorHandle(res)
          }
        });
      },
      onCancel() { },
      class: "DefaultConfirm",
    });
  } else {
    Modal.info({
      title: '提示信息',
      content: '当前单元已启动，请停止后再执行删除操作。',
    });
  }
}
//编辑采集单元
const IsEdit = ref(true) as any;
function EditAMinfo(CURunState, CUID) {
  if (['停止', '离线', '禁用'].includes(CURunState)) {
    SjKeysl.createCUID(CUID);
    IsEdit.value = false;
    setTimeout(() => {
      openModalEditAMInfo(true);
    }, 10);
  } else {
    // Modal.info({
    //   title: '提示信息',
    //   content: '当前单元已启动，请停止后再执行编辑操作。',
    // });
    IsEdit.value = true;
    SjKeysl.createCUID(CUID);
    setTimeout(() => {
      openModalEditAMInfo(true);
    }, 10);
  }
}
//运行采集单元
const CUqdState = ref([]) as any;
let Record_CUNAME = '' as any;
function RunAM(CUID) {
  for (let i = 0; i < data1.value.length; i++) {
    if (data1.value[i].CUID == CUID) {
      Record_CUNAME = data1.value[i].CUName;
      break;
    }
  }
  amcfgStore.RunCollectUnit({ CUID: CUID, }).then((res) => {
    message.success(CUID + '启动成功');
  }).catch((err) => {
    ErrorHandle(err)
  });
}
function RunAMS() {
  Record_CUNAME = ''
  let CUIDs = [] as any;
  CUIDs = Record_data1.value.map((item) => item.CUID)
  amcfgStore.RunCollectUnits({ CUIDs }).then((res) => {
    let result = res.result || []
    CUqdState.value[0] = result
    CUqdState.value[1] = '启动'
    setTimeout(() => {
      openCUStateModal(true)
      stateTable1.selectedRowKeys = []
      Record_data1.value = []
    }, 500);
    //打开对话框
  }).catch((err) => {
    ErrorHandle(err)
  })
}
//停止采集单元
function StopAM(CUID) {
  for (let i = 0; i < data1.value.length; i++) {
    if (data1.value[i].CUID == CUID) {
      Record_CUNAME = data1.value[i].CUName;
      break;
    }
  }
  amcfgStore.StopCollectUnit({ CUID: CUID, }).then(() => {
    message.success(CUID + '停止成功');
  }).catch((err) => {
    ErrorHandle(err)
  });
}
function StopAMS() {
  Record_CUNAME = ''
  let CUIDs = [] as any;
  CUIDs = Record_data1.value.map((item) => item.CUID)
  amcfgStore.StopCollectUnits({ CUIDs }).then((res) => {
    let result = res.result
    CUqdState.value[0] = result
    CUqdState.value[1] = '停止'
    setTimeout(() => {
      openCUStateModal(true)
      stateTable1.selectedRowKeys = []
      Record_data1.value = []
    }, 500);
    //打开对话框
  }).catch((err) => {
    ErrorHandle(err)
  })
}
//获取当前告警量信息
function GetQAinfos() {
  openModalGetQAInfo(true);
}
//通信状态确认
const AckCommStateInfo = ref([]) as any;
function AckCommState(record, type) {
  if (type == 'root') {
    AckCommStateInfo.value = [record, type, ''];
  } else {
    AckCommStateInfo.value = [record, type, ''];
  }
  setTimeout(() => {
    openAckCommunicationStateMoadl(true)
  }, 10)
}
//获取历史CU通信状态
function GetHisCUStateinfos() {
  openModalGetHisCUStateInfo(true);
}
//获取历史设备通信状态
function GetHisDeviceStateinfos() {
  openModalGetHisDeviceStateInfo(true);
}
//获取历史告警
function GetHisAlertinfos() {
  let cuIDcutype = SjKeysl.getcuIDcutype;
  let CUinfo = JSON.parse(JSON.stringify(amcfgStore.getCollectUnitInfo));
  if (cuIDcutype[1] == 'unit') {
    let cuname;
    for (let i = 0; i < CUinfo.length; i++) {
      if (cuIDcutype[0] == CUinfo[i].CUID) {
        cuname = CUinfo[i].CUName;
        break;
      }
    }
    HAlarmInfo.value = { CUID: cuIDcutype[0], CUName: cuname, CUType: cuIDcutype[1], };
  } else if (cuIDcutype[1] == 'device') {
    let devicename;
    for (let i = 0; i < CUinfo.length; i++) {
      if (cuIDcutype[2] == CUinfo[i].CUID) {
        for (let j = 0; j < CUinfo[i].children.length; j++) {
          if (cuIDcutype[0] == CUinfo[i].children[j].DeviceID) {
            devicename = CUinfo[i].children[j].DeviceName;
            break;
          }
        }
        break;
      }
    }
    HAlarmInfo.value = {
      DeviceID: cuIDcutype[0],
      DeviceName: devicename,
      CUID: cuIDcutype[2],
      CUType: cuIDcutype[1],
    };
  } else if (cuIDcutype[1] == 'root') {
    HAlarmInfo.value = {};
  }

  setTimeout(() => {
    openAMhisAlarmInfos(true);
  }, 500)

}
//量信息详细数据
function Threshold() {
  openModalThreshold(true);
}
const computeMethod = ref()
function SetQuantityComputeMethodInfo() {
  message.info({ content: '正在查询', key: 'queryComputeMethod', duration: 0 })
  amcfgStore.GetQuantityComputeMethodInfo(RecordClick.value.CUID, RecordClick.value.DeviceID, RecordClick.value.QuantityID)
    .then((result) => {
      if (result) {
        computeMethod.value = result
        openComputeMethodInfoModal(true)
      }
    })
    .catch((err) => {
      ErrorHandle(err)
    }).finally(() => {
      message.destroy('queryComputeMethod')
    })
}

function batchSetQuantityComputeMethodInfo() {
  RecordClick.value = AckInfo.value[0]
  message.info({ content: '正在查询', key: 1 })
  amcfgStore.GetQuantityComputeMethodInfo(RecordClick.value.CUID, RecordClick.value.DeviceID, RecordClick.value.QuantityID)
  .then((result) => {
    if (result) {
      computeMethod.value = undefined
      openComputeMethodInfoModal(true)
      message.destroy(1)
    }
  })
  .catch((err) => {
    ErrorHandle(err)
  })
}

function setQuantityShieldInfos() {
  openQuantityShieldInfosMoadl(true)
}

let HQuantityidCount = 0;
function HistoryCurve() {
  HQuantityidCount++;
  HStationName.value = RecordClick.value.QuantityName;
  HQuantityid.value = [RecordClick.value, HQuantityidCount];
  openAMhistroyCurve(true);
}
function HistoryAlarm() {
  HAlarmInfo.value = RecordClick.value;
  setTimeout(() => {
    openAMhisAlarmInfos(true);
  })
}
function HistoryShieldInfos() {
  HAlarmInfo.value = RecordClick.value;
  IShieldparm.value = true
  setTimeout(() => {
    openAMHisQuantityShieldInfos(true);
  })
}

function RemoteYTTK(e) {
  HStationName.value = RecordClick.value.QuantityName;
  YTYKInfo.value = RecordClick.value;
  YKYType.value = e;
  openAMRemoteYTYK(true);
}
function AckQuantityAlarms() {
  //AckInfo.value = RecordClick.value;
  AckInfo.value = RecordClicks
  openAckModal(true);
}
function AckALLQuantityAlarms() {
  AckInfo.value = RecordClicks
  openAckModal(true);
}


function UpdateTable(data) {
  let time = data[0];
  let Info = data[1];
  if (RecordClicks.length > 0) {
    for (let i = 0; i < data3.value.length; i++) {
      for (let j = 0; j < RecordClicks.length; j++) {
        if ((data3.value[i] as any).QuantityID == RecordClicks[j].QuantityID) {
          (data3.value[i] as any).QuantityAlarmAckTime = time;
          (data3.value[i] as any).QuantityAlarmAckInfo = Info;
          (data3.value[i] as any).QuantityAlarmAckFlag = '是';
          break;
        }
      }
    }
  }
}
function EnterNext(path) {
  router.push(path);
}

function handleResizeColumn(w, col) {
  col.width = w;
}
//设备层统计量描述 并且去重
const activeKey = ref('') as any;
const Record_QDescription = ref([]) as any;
function GetQDescription(data) {
  if (!data) return
  Record_QDescription.value = []
  for (let i = 0; i < data.length; i++) {
    Record_QDescription.value.push(
      data[i].QuantityLocationDescription
    )
    if (i == data.length - 1) {
      Record_QDescription.value = [...new Set(Record_QDescription.value)];
      if (activeKey.value == '') {
        activeKey.value = Record_QDescription.value[0]
      }
      if (localStorage.getItem('QINFO')) {
        let StorageQuantityLocationDescription = JSON.parse(localStorage.getItem('QINFO')).QuantityLocationDescription
        if (Record_QDescription.value.includes(StorageQuantityLocationDescription)) {
          activeKey.value = StorageQuantityLocationDescription
        } else {
          activeKey.value = Record_QDescription.value[0]
          message.error({ content: "当前查看的量不存在", key: '1' })
        }
      }
      Filiterdata3(activeKey.value)
    }
  }
}
function handleTabClick(tab) {//页码需要重新恢复
  pagination.value.current = 1;
  // pagination.value.pageSize = 100;
  activeKey.value = tab
  Filiterdata3(activeKey.value)
  state.selectedRowKeys = []
  RecordClicks = []
}
//过滤data3
function Filiterdata3(tab) {
  nextTick(() => {
    Realdatainfo(tab);
  })
}

function getDescribeMap(value: string) {
  const regex = /(\d+)[：:]\s*([\s\S]*?)(?=\d+[：:]|$)/g
  return [...value.matchAll(regex)].map(item => ({
    code: Number(item[1]),
    desc: item[2].trim(),
  }))
}

//定时刷新量数据
function Realdatainfo(tab) {//data3.value
  clearInterval(Number(quantityvaluetimer));
  let filterData = RecordData3.filter(item => item.QuantityLocationDescription === tab);
  quantityids.value = filterData.map(item => item.QuantityID);
  const QuantityValidMap = {
    true: '有效',
    false: '无效',
  };
  const QuantityAlarmAckFlagMap = {
    true: '是',
    false: '否',
  };
  amcfgStore.GetRealDataInfo({ QuantityIDs: quantityids.value, }).then(async (res) => {
    for (let i = 0; i < res?.result.length; i++) {
      if (filterData[i].QuantityType === '遥测' || filterData[i].QuantityType === "遥调") {
        if (QuantityValidMap[res?.result[i].QuantityValid] == "有效") {
          if (filterData[i].QuantityName.indexOf('时间') !== -1 && res?.result[i].QuantityValue.toString().length == 10) {
            filterData[i].QuantityValue = dayjs.unix(res?.result[i].QuantityValue - 28800).format('YYYY-MM-DD HH:mm:ss')
            filterData[i].NodesValue = res?.result[i].QuantityValue;
            filterData[i].QuantityValueUnit = dayjs.unix(res?.result[i].QuantityValue - 28800).format('YYYY-MM-DD HH:mm:ss')
          } else {
            // if (filterData[i].QuantityName.indexOf('设定') !== -1) {
            //   filterData[i].NodesValue = res?.result[i].QuantityValue;
            //   filterData[i].QuantityValueUnit = res?.result[i].QuantityValue + filterData[i].QuantityUnit
            //   filterData[i].QuantityValue = HanlldeIP(filterData[i]);
            // } else {
              filterData[i].QuantityValue = res?.result[i].QuantityValue + filterData[i].QuantityUnit;
              filterData[i].NodesValue = res?.result[i].QuantityValue;
              filterData[i].QuantityValueUnit = res?.result[i].QuantityValue + filterData[i].QuantityUnit
            // }
          }
        } else {
          filterData[i].QuantityValue = "无效"
          filterData[i].NodesValue = "无效";
          filterData[i].QuantityValueUnit = "无效";
        }
      } else {
        filterData[i].NodesValue = ((QuantityValidMap[res?.result[i].QuantityValid] == "有效") ? res?.result[i].QuantityValue : "无效");
        filterData[i].QuantityValue = ((QuantityValidMap[res?.result[i].QuantityValid] == "有效") ? res?.result[i].QuantityValueString : "无效");
      }
      filterData[i].QuantityValid = QuantityValidMap[res?.result[i].QuantityValid];
      filterData[i].QuantityValueTime = DelMilliseconds(res?.result[i].QuantityValueTime);
      filterData[i].QuantityAlarmAckFlag = QuantityAlarmAckFlagMap[res?.result[i].QuantityAlarmAckFlag];
      filterData[i].QuantityState = res?.result[i].QuantityState;
      if (res?.result[i].QuantityValid) {
        filterData[i].QuantityStateString = (res?.result[i].QuantityAlarmAckFlag !== true) ? res?.result[i].QuantityStateString : res?.result[i].QuantityStateString + '/已确认';
        filterData[i].NodeState = (res?.result[i].QuantityAlarmAckFlag !== true) ? res?.result[i].QuantityStateString : res?.result[i].QuantityStateString + '/已确认';

      } else {
        filterData[i].QuantityStateString = '无效'
        filterData[i].NodeState = '无效'
      }

      filterData[i].QuantityAlarmAckTime = DelMilliseconds(res?.result[i].QuantityAlarmAckTime);
      filterData[i].QuantityAlarmAckInfo = res?.result[i].QuantityAlarmAckInfo;
      filterData[i].ISRelate = (Record_DeviceYQID.length > 0) ? Record_DeviceYQID.includes(filterData[i].QuantityID) ? "是" : "否" : "否",
      filterData[i].ISVideo = (VideoQID.value.includes(filterData[i].QuantityID) ? '有' : '无')//VideoQID
      filterData[i].QuantityDescMap = getDescribeMap(filterData[i].QuantityDescription)
      filterData[i].QuantityValueString = res.result[i].QuantityValueString
      filterData[i].OriginQuantityValue = res.result[i].QuantityValue

      if (i === res?.result.length - 1) {
        data3.value = filterData
        if (localStorage.getItem('QINFO')) {
          let TZ_item = data3.value.filter((item) => item.QuantityID == JSON.parse(localStorage.getItem('QINFO')).QuantityID)
          if (TZ_item) {
            state.selectedRowKeys = [TZ_item[0].key];
          }
          localStorage.removeItem('QINFO')
        }
      }
    }
  }).catch((err) => {
    ErrorHandle(err)
  });
  quantityvaluetimer = setInterval(() => {
    Upadtedata3()
  }, 6 * 1000);
}
//更新所点击采集单元的目录菜单 和 路由 这是添加新的RTDB 点击启动之后 或者点击某一项的启动或则停止
function UpdateMenuListByCuname() {
  let SerchMenuNum = 0;
  if (Record_CUNAME == '') {
    Record_CUNAME = amcfgStore.GetCOLLECTIONUNITSTATE.CUName
  }
  for (let i = 0; i < permissionStore.getBackMenuList.length; i++) {
    if (permissionStore.getBackMenuList[i].name == 'routes.datacfg.datacfg') {
      for (let j = 0; j < permissionStore.getBackMenuList[i].children?.length; j++) {
        if (permissionStore.getBackMenuList[i].children[j].name == '采集管理') {
          for (let k = 0; k < permissionStore.getBackMenuList[i].children[j].children.length; k++) {
            if (permissionStore.getBackMenuList[i].children[j].children[k].name == Record_CUNAME) {
              //把对应采集单元的子信息加进去
              let CUinfo = JSON.parse(JSON.stringify(amcfgStore.getCollectUnitInfo));
              for (let m = 0; m < CUinfo.length; m++) {
                if (CUinfo[m].CUName == Record_CUNAME) {
                  permissionStore.getBackMenuList[i].children[j].children[k].children = [];
                  for (let n = 0; n < CUinfo[m].children?.length; n++) {
                    permissionStore.getBackMenuList[i].children[j].children[k].children.push(
                      {
                        hideMenu: false,
                        icon: "package|svg",
                        title: CUinfo[m].children[n].DeviceName,
                        name: CUinfo[m].children[n].DeviceName,
                        children: [],
                        path: '/aMconfig/' + encodeURIComponent(CUinfo[m].CUID) + `/${encodeURIComponent(CUinfo[m].children[n].DeviceID)}`,
                        meta: {
                          title: CUinfo[m].children[n].DeviceName,
                          icon: 'package|svg',
                        }
                      }
                    )
                    let NewRoute = {
                      path: '/aMconfig/' + encodeURIComponent(CUinfo[m].CUID) + `/${encodeURIComponent(CUinfo[m].children[n].DeviceID)}`,
                      name: '/AMconfig/' + encodeURIComponent(CUinfo[m].CUID) + `/${encodeURIComponent(CUinfo[m].children[n].DeviceID)}`,
                      component: () => import('@/views/powercomweb/datacfg/AMconfig/index.vue'),
                      meta: {
                        title: CUinfo[m].children[n].DeviceName,
                        icon: 'desktop|svg',
                      },
                    };
                    router.removeRoute('/AMconfig/' + encodeURIComponent(CUinfo[m].CUID) + `/${encodeURIComponent(CUinfo[m].children[n].DeviceID)}`);
                    UpdateRoutelistBycuname(NewRoute)
                    if (n == CUinfo[m].children.length - 1) {
                      Record_CUNAME = '';
                      permissionStore.setBackMenuList(permissionStore.getBackMenuList);
                    }
                  }
                  break;
                }
              }
              break;
            } else {
              SerchMenuNum++;
            }
            if (SerchMenuNum == permissionStore.getBackMenuList[i].children[j].children.length) {//如果找不到相同的那就说明此路由和菜单之前就没有直接重新添加
              AddNewRouteMenu(permissionStore.getBackMenuList[i].children[j])
            }
          }
          break;
        }
      }
    }
  }
}
//更新路由
function UpdateRoutelistBycuname(NewRoute) {
  router.addRoute('Datacfg', NewRoute);
  permissionStore.setDynamicAddedRoute(true);
}
function AddNewRouteMenu(menu) {
  let CUinfo = JSON.parse(JSON.stringify(amcfgStore.getCollectUnitInfo));
  for (let i = 0; i < CUinfo.length; i++) {
    if (CUinfo[i].CUName == Record_CUNAME) {
      menu.children?.push(
        {
          hideMenu: false,
          icon: "package|svg",
          title: CUinfo[i].CUName,
          name: CUinfo[i].CUName,
          children: [],
          path: '/aMconfig/' + `${encodeURIComponent(CUinfo[i].CUID)}`,
          meta: {
            title: CUinfo[i].CUName,
            icon: 'package|svg',
          }
        }
      )
      let NewRoute = {
        name: '/AMconfig/' + `${encodeURIComponent(CUinfo[i].CUID)}`,
        path: '/aMconfig/' + `${encodeURIComponent(CUinfo[i].CUID)}`,
        component: () => import('@/views/powercomweb/datacfg/AMconfig/index.vue'),
        meta: {
          title: CUinfo[i].CUName,
          icon: 'desktop|svg',
        },
      };
      UpdateRoutelistBycuname(NewRoute)
      for (let k = 0; k < CUinfo[i].children?.length; k++) {
        menu.children?.children.push(
          {
            hideMenu: false,
            icon: "package|svg",
            title: CUinfo[i].children[k].DeviceName,
            name: CUinfo[i].children[k].DeviceName,
            children: [],
            path: '/aMconfig/' + encodeURIComponent(CUinfo[i].CUID) + `/${encodeURIComponent(CUinfo[i].children[k].DeviceID)}`,
            meta: {
              title: CUinfo[i].children[k].DeviceName,
              icon: 'package|svg',
            }
          }
        )
        let NewRoute1 = {
          name: '/AMconfig/' + encodeURIComponent(CUinfo[i].CUID) + `/${encodeURIComponent(CUinfo[i].children[k].DeviceID)}`,
          path: '/aMconfig/' + encodeURIComponent(CUinfo[i].CUID) + `/${encodeURIComponent(CUinfo[i].children[k].DeviceID)}`,
          component: () => import('@/views/powercomweb/datacfg/AMconfig/index.vue'),
          meta: {
            title: CUinfo[i].children[k].DeviceName,
            icon: 'desktop|svg',
          },
        };
        UpdateRoutelistBycuname(NewRoute1)
      }
      permissionStore.setBackMenuList(permissionStore.getBackMenuList); //设置左侧目录菜单
    }
  }

}
//根据采集单元ID获取设备更新采集单元信息
function GetDeviceInfoByCUID(CUID) {
  let ChildrenData = [] as any;
  getDevice(CUID).then((res) => {
    let result = res.result
    let CUinfo = JSON.parse(JSON.stringify(amcfgStore.getCollectUnitInfo));
    for (let j = 0; j < result.length; j++) {
      result[j].path = '/aMconfig/' + encodeURIComponent(result[j].CUID) + `/${encodeURIComponent(result[j].DeviceID)}`;
      result[j].name = '/AMconfig/' + encodeURIComponent(result[j].CUID) + `/${encodeURIComponent(result[j].DeviceID)}`;
      result[j].component = '/powercomweb/datacfg/AMconfig/index';
      result[j].children = [];
      result[j].meta = {
        title: result[j].DeviceName,
        icon: 'package|svg',
      };
      ChildrenData.push(result[j]);
    }
    for (let i = 0; i < CUinfo.length; i++) {
      if (CUinfo[i].CUID == CUID) {
        Record_CUNAME = CUinfo[i].CUName;
        CUinfo[i].children = ChildrenData;
        amcfgStore.SetCollectUnitInfo(CUinfo)
        break;
      }
    }
  }).catch((err) => {
    ErrorHandle(err, '/ecu/getDeviceInfos')
  })
}
function setDeviceInfos() {
  XiangxiInfo.value = ''
  setTimeout(() => {
    openDeviceInfo(true)
  }, 10)
}
function Upadtedata3() {//更新data3 //还得获取量信息
  GetCommStateinfos()
}
//通信状态确认后需要更新表格
async function UpdateTableAckState(data) {
  let CollectUnitInfo = amcfgStore.getCollectUnitInfo as any
  if (AckCommStateInfo.value[1] == 'root') {
    for (let i = 0; i < CollectUnitInfo.length; i++) {
      if (CollectUnitInfo[i].CUID == AckCommStateInfo.value[0].CUID) {
        CollectUnitInfo[i].CURunDisconnectAckTime = data[0];
        CollectUnitInfo[i].CURunDisconnectAckInfo = data[1];
        //amcfgStore.SetCollectUnitInfo(CollectUnitInfo)
        break;
      }
    }

  } else if (AckCommStateInfo.value[1] == 'unit') {
    for (let i = 0; i < CollectUnitInfo.length; i++) {
      if (CollectUnitInfo[i].CUID == AckCommStateInfo.value[0].CUID) {
        let DeviceInfo = CollectUnitInfo[i].children || [];
        for (let j = 0; j < DeviceInfo.length; j++) {
          if (DeviceInfo[j].DeviceID == AckCommStateInfo.value[0].DeviceID) {
            DeviceInfo[j].DeviceRunDisconnectAckTime = data[0];
            DeviceInfo[j].DeviceRunDisconnectAckInfo = data[1];
            DeviceInfo[j].DeviceRunState = DeviceInfo[j].DeviceRunState + '确认'
          }
        }
        break;
      }
    }
  }
  await GetCommStateinfos();
}
//更新Table2
async function UpdateTable2(data) {
  let CollectUnitInfo = amcfgStore.getCollectUnitInfo as any;
  for (let i = 0; i < CollectUnitInfo.length; i++) {
    if (CollectUnitInfo[i].CUID == Record_data2.value[0].CUID) {
      let DeviceInfo = CollectUnitInfo[i].children || [];
      for (let j = 0; j < DeviceInfo.length; j++) {
        if (DeviceInfo[j].DeviceID == Record_data2.value[0].DeviceID) {
          let beginRunTime = data.DeviceInfos[0].DeviceBeginRunTime;
          if (beginRunTime == "启用时间" || beginRunTime == "") {
            beginRunTime = "";
          } else {
            beginRunTime = DelMilliseconds(beginRunTime);
          }
          DeviceInfo[j].Description = data.DeviceInfos[0].Description;
          DeviceInfo[j].DeviceAlarmEnable = data.DeviceInfos[0].DeviceAlarmEnable;
          DeviceInfo[j].DeviceBeginRunTime = data.DeviceInfos[0].DeviceBeginRunTime;
          DeviceInfo[j].DeviceExtraParams = data.DeviceInfos[0].DeviceExtraParams;
          DeviceInfo[j].DeviceManageState = data.DeviceInfos[0].DeviceManageState;
          DeviceInfo[j].DeviceModel = data.DeviceInfos[0].DeviceModel;
          DeviceInfo[j].DeviceName = data.DeviceInfos[0].DeviceName;
          DeviceInfo[j].DeviceRatedCapacity = data.DeviceInfos[0].DeviceRatedCapacity;
          DeviceInfo[j].DeviceRoomName = data.DeviceInfos[0].DeviceRoomName;
          DeviceInfo[j].DeviceSiteName = data.DeviceInfos[0].DeviceSiteName;
          DeviceInfo[j].DeviceType = data.DeviceInfos[0].DeviceType
          //这里差DeviceManageState，DeviceAlarmEnable
          break;
        }
      }
      break;
    }
  }
  //await GetCommStateinfos();
}
//设备层查看详细信息
const XiangxiInfo = ref('') as any;
function CKDeviceInfo(record, type) {
  XiangxiInfo.value = '详细信息'
  setTimeout(() => {
    openDeviceInfo(true)
  }, 10)
}
//设备层获取关联量ID 用来判断该设备下的量是否关联过
let Record_DeviceYQID = [] as any;
function GetGuanlianID(DeviceID) {
  Record_DeviceYQID = [];
  TreeMenuRouteStore.GetDeviceRelateQuantitys(localStorage.getItem('DataSetID'), DeviceID).then((res) => {
    if (res.result.length > 0) {
      let result = res.result;
      for (let i = 0; i < result.length; i++) {
        for (let j = 0; j < result[i].CUQuantityIDs.length; j++) {
          Record_DeviceYQID.push(
            result[i].CUQuantityIDs[j].QuantityID
          )
        }
      }
    }
  }).catch((err) => {
    ErrorHandle(err)
  })

}
function ClearTable3Select() {
  state.selectedRowKeys = []
  RecordClicks = []
}
//报告下载
function ReportModal(type) {
  let MapKbool = {
    "true": true,
    "false": false,
  }
  let StartTime = ''
  let EndTime = ''
  let param = {}
  let QueryParam = {}
  let ReportName = '采集单元'
  if (type === "ok") {

    if (ISQueryParam.value) {
      if (DateTimeReport.value == undefined || DateTimeReport.value === "") {
        message.info('请先选择日期。。。')
        return
      }
      StartTime = DateTimeReport.value[0].format('YYYY-MM-DD HH:mm:ss')
      EndTime = DateTimeReport.value[1].format('YYYY-MM-DD HH:mm:ss')
      if (MenuKey == 21 || MenuKey == 22 || MenuKey == 23 || MenuKey == 24) {
        QueryParam = {
          CUID: Record_data1.value[0].CUID,
          DeviceID: "",
          QuantityID: "",
          StartTime: StartTime,
          EndTime: EndTime
        }
        ReportName = Record_data1.value[0].CUID
      } else if (MenuKey == 25 || MenuKey == 26 || MenuKey == 27 || MenuKey == 28) {
        QueryParam = {
          CUID: Record_data2.value[0].CUID,
          DeviceID: Record_data2.value[0].DeviceID,
          QuantityID: "",
          StartTime: StartTime,
          EndTime: EndTime
        }
        ReportName = Record_data2.value[0].DeviceName
      } else if (MenuKey == 29 || MenuKey == 30 || MenuKey == 31 || MenuKey == 32) {
        QueryParam = {
          CUID: RecordClick.value.CUID,
          DeviceID: RecordClick.value.DeviceID,
          QuantityID: RecordClick.value.QuantityID,
          StartTime: StartTime,
          EndTime: EndTime
        }
        ReportName = RecordClick.value.QuantityLocationDescription + RecordClick.value.QuantityName
      }
      param = {
        KString: KString.value,
        KInt: (KInt.value != '') ? parseInt(KInt.value) : 0,
        KDouble: (KDouble.value != '') ? parseFloat(KDouble.value) : 0,
        KBoolT: (KBoolT.value != '') ? MapKbool[KBoolT.value] : true,
        KBoolF: (KBoolF.value != '') ? MapKbool[KBoolF.value] : false,
        KNull: KNull.value,
        QueryParam: QueryParam
      }
    } else {
      param = {
        KString: KString.value,
        KInt: (KInt.value != '') ? parseInt(KInt.value) : 0,
        KDouble: (KDouble.value != '') ? parseFloat(KDouble.value) : 0,
        KBoolT: (KBoolT.value != '') ? MapKbool[KBoolT.value] : true,
        KBoolF: (KBoolF.value != '') ? MapKbool[KBoolF.value] : false,
        KNull: KNull.value
      }
    }
    message.loading('报告正在下载中。。。')
    if (MenuKey == 15) {
      amcfgStore.GetReportCollectUnits(param).then((res) => {
        LoadReport(res, '采集单元')
      }).catch((err) => {
        ErrorHandle(err)
      })
    } else if (MenuKey == 16) {//异步
      amcfgStore.GetReportCollectUnitsAsync(param).then((res) => {
        setTimeout(() => {
          amcfgStore.GetReportAsyncResult(res.result).then((res1) => {
            LoadReport(res1, '采集单元')
          }).catch((err) => {
            ErrorHandle(err)
          })
        }, 1000)
      }).catch((err) => {
        ErrorHandle(err)
      })
    } else if (MenuKey == "device") {
      let CID = ''
      let CName = ''
      if (MenuCUID != "") {
        CID = MenuCUID
        CName = MenuCUID
      } else {
        CID = Record_data1.value[0].CUID
        CName = Record_data1.value[0].CUName
      }
      amcfgStore.GetReportDeviceInfos(CID, param).then((res) => {
        LoadReport(res, CName)
      }).catch((err) => {
        ErrorHandle(err)
      })
    } else if (MenuKey == "deviceAsync") {//异步
      let CID = ''
      let CName = ''
      if (MenuCUID != "") {
        CID = MenuCUID
        CName = MenuCUID
      } else {
        CID = Record_data1.value[0].CUID
        CName = Record_data1.value[0].CUName
      }
      amcfgStore.GetReportDeviceInfosAsync(CID, param).then((res) => {
        setTimeout(() => {
          amcfgStore.GetReportAsyncResult(res.result).then((res1) => {
            LoadReport(res1, CName)
          }).catch((err) => {
            ErrorHandle(err)
          })
        }, 1000)
      }).catch((err) => {
        ErrorHandle(err)
      })
    } else if (MenuKey == 'QInfo') {
      let CID = ''
      let CName = ''
      if (MenuCUID != "") {
        CID = MenuCUID
        CName = MenuCUID
      } else {
        CID = Record_data1.value[0].CUID
        CName = Record_data1.value[0].CUName
      }
      amcfgStore.GetReportQuantityInfos(CID, param).then((res) => {
        LoadReport(res, CName)
      }).catch((err) => {
        ErrorHandle(err)
      })
    } else if (MenuKey == 'QInfoAsync') {//异步
      let CID = ''
      let CName = ''
      let DeviceID = ''
      if (MenuCUID != "") {
        CID = MenuCUID
        CName = MenuCUID
      } else {
        CID = Record_data2.value[0].CUID
        CName = Record_data2.value[0].DeviceName
        DeviceID = Record_data2.value[0].DeviceID
      }
      amcfgStore.GetReportQuantityInfosAsync(CID, DeviceID, param).then((res) => {
        setTimeout(() => {
          amcfgStore.GetReportAsyncResult(res.result).then((res1) => {
            LoadReport(res1, CName)
          }).catch((err) => {
            message.destroy()
            ErrorHandle(err)
          })
        }, 1000)
      }).catch((err) => {
        ErrorHandle(err)
      })
    } else if (MenuKey == 21 || MenuKey == 25 || MenuKey == 29) {
      amcfgStore.GetReportHisAlarmInfos(param).then((res) => {
        LoadReport(res, ReportName)
      }).catch((err) => {
        ErrorHandle(err)
      })
    } else if (MenuKey == 22 || MenuKey == 26 || MenuKey == 30) {//异步
      amcfgStore.GetReportHisAlarmInfosAsync(param).then((res) => {
        setTimeout(() => {
          amcfgStore.GetReportAsyncResult(res.result).then((res1) => {
            LoadReport(res1, ReportName)
          }).catch((err) => {
            ErrorHandle(err)
          })
        }, 1000)
      }).catch((err) => {
        ErrorHandle(err)
      })
    } else if (MenuKey == 23 || MenuKey == 27 || MenuKey == 31) {
      amcfgStore.GetReportHisDataInfos(param).then((res) => {
        LoadReport(res, ReportName)
      }).catch((err) => {
        ErrorHandle(err)
      })
    } else if (MenuKey == 24 || MenuKey == 28 || MenuKey == 32) {//异步
      amcfgStore.GetReportHisDataInfosAsync(param).then((res) => {
        setTimeout(() => {
          amcfgStore.GetReportAsyncResult(res.result).then((res1) => {
            LoadReport(res1, ReportName)
          }).catch((err) => {
            ErrorHandle(err)
          })
        }, 1000)
      }).catch((err) => {
        ErrorHandle(err)
      })
    }
  } else {
    IsShowReportModal.value = false
  }

}
function GetReportCollectUnits(key, CUID = '') {
  DateTimeReport.value = ''
  KString.value = ''
  KInt.value = ''
  KDouble.value = ''
  KBoolT.value = ''
  KBoolF.value = ''
  KNull.value = ''
  ISQueryParam.value = false
  MenuKey = key
  MenuCUID = CUID
  if (key == 21 || key == 22 || key == 23 || key == 24 || key == 25 || key == 26 || key == 27 || key == 28 || key == 29 || key == 30 || key == 31 || key == 32) {
    ISQueryParam.value = true
  }
  IsShowReportModal.value = true
}
function LoadReport(data, name) {
  message.destroy()
  const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name + '.xlsx';
  link.click();
  setTimeout(() => {
    // 清除临时资源
    URL.revokeObjectURL(link.href);
    // 移除链接元素
    link.remove();
    IsShowReportModal.value = true
  }, 1500); // 延迟1秒执行移除操作
}
function lsgjSpclick() {
  openAlarmVideo(true)
}
async function CountVideoQID() {
  const { result } = await getRelateQuantity()
  VideoQID.value = result.flatMap(item => item.CUQuantityRelationInfos).filter(item => item.AlarmSaveVideo).map(item => item.CUQuantityID)
}
function GoNewPage() {
  if (!RecordClick.value) return
  TreeMenuRouteStore.GetQuantityRelateTreeNodeInfo(localStorage.getItem('DataSetID'), RecordClick.value.QuantityID).then((res) => {
    let TreeNodeIDs = res.result.TreeNodeIDs || []
    if (TreeNodeIDs.length > 0) {
      let PathID = TreeNodeIDs[TreeNodeIDs.length - 1].replace(/@/g, 'r')
      let Path = `/monitorsystem/N${PathID}S`
      router.push(Path)
    }
  }).catch((err) => {
    ErrorHandle(err)
  })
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

function updatePageSize(size: number, pagination: typeof pagination1.value) {
  pagination.pageSize = size
  pagination.current = 1
}
</script>

<template>
  <div class="lhx_AMconfig DefaultTable" @contextmenu.prevent>
    <div class="lhx_AMconfigdiv2">
      <div v-if="pagejudgment == 1">
        <a-dropdown :trigger="['contextmenu']">
          <div v-auto-page-size="{
            callback: (size) => updatePageSize(size, pagination1),
          }" 
           @contextmenu="handleTableContextmenu"
           >
            <a-table :columns="columns1" :data-source="data1" :scroll="{ x: '100%', y: '81vh' }"
            style="height: calc(100vh - 140px);"
              :pagination="pagination1" bordered @resizeColumn="handleResizeColumn" :customRow="rightTable1Click"
              :row-selection="rowSelectionTable1" @change="handleChange1" size="small" />
          </div>
          <template #overlay v-if="Record_data1.length == 1">
            <a-menu v-if="isRowRelated">
              <a-menu-item @click="EnterNext(Record_data1[0].path)"><template #icon>
                  <Icon icon="进入|svg" />
                </template>进入</a-menu-item>
              <a-menu-item
                @click="DelAMinfo(Record_data1[0].CURunState, Record_data1[0].CUName, Record_data1[0].CUID)"><template
                  #icon>
                  <Icon icon="删除节点|svg" />
                </template>删除</a-menu-item>
              <a-menu-item v-if="['停止', '离线', '禁用'].includes(Record_data1[0].CURunState)"
                @click="EditAMinfo(Record_data1[0].CURunState, Record_data1[0].CUID)"><template #icon>
                  <Icon icon="修改节点|svg" />
                </template>编辑</a-menu-item>
              <a-menu-item v-else @click="EditAMinfo(Record_data1[0].CURunState, Record_data1[0].CUID)"><template #icon>
                  <Icon icon="查看|svg" />
                </template>查看</a-menu-item>
              <a-menu-item v-if="['停止', '离线', '禁用'].includes(Record_data1[0].CURunState)"
                @click="RunAM(Record_data1[0].CUID)"><template #icon>
                  <Icon icon="进入|svg" />
                </template>启动</a-menu-item>
              <a-menu-item v-else @click="StopAM(Record_data1[0].CUID)"><template #icon>
                  <Icon icon="停止|svg" />
                </template>停止</a-menu-item>
              <a-menu-item @click="AckCommState(Record_data1, 'root')" v-if="!ISAckCstate"><template #icon>
                  <Icon icon="通信状态确认|svg" />
                </template>通信状态确认</a-menu-item>
              <a-menu-item @click="ClearTable1Select()"><template #icon>
                  <Icon icon="清除选中行|svg" />
                </template>清除所选行</a-menu-item>


              <!-- <a-menu-item  @click="GetReportCollectUnits('device')">下载设备信息报告</a-menu-item>
              <a-menu-item  @click="GetReportCollectUnits('deviceAsync')">异步下载设备信息报告</a-menu-item>
              <a-menu-item  @click="GetReportCollectUnits('QInfo')">下载量信息报告</a-menu-item>
              <a-menu-item  @click="GetReportCollectUnits('21')">下载历史量告警信息报告</a-menu-item>
              <a-menu-item  @click="GetReportCollectUnits('22')">异步下载历史量告警信息报告</a-menu-item>
              <a-menu-item  @click="GetReportCollectUnits('23')">下载历史量数据信息报告</a-menu-item>  
              <a-menu-item  @click="GetReportCollectUnits('24')">异步下载历史量数据信息报告</a-menu-item>  -->
            </a-menu>
          </template>
          <template #overlay v-else-if="Record_data1.length > 1">
            <a-menu>
              <a-menu-item v-if="Isruns" @click="RunAMS()"><template #icon>
                  <Icon icon="进入|svg" />
                </template>启动</a-menu-item>
              <a-menu-item v-if="Istops" @click="StopAMS()"><template #icon>
                  <Icon icon="停止|svg" />
                </template>停止</a-menu-item>
              <a-menu-item @click="AckCommState(Record_data1, 'root')" v-if="!ISAckCstate"><template #icon>
                  <Icon icon="通信状态确认|svg" />
                </template>通信状态确认</a-menu-item>
              <a-menu-item @click="ClearTable1Select()"><template #icon>
                  <Icon icon="清除选中行|svg" />
                </template>清除所选行</a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
      <div v-else-if="pagejudgment == 2">
        <a-dropdown :trigger="['contextmenu']">
          <div @contextmenu="handleTableContextmenu" v-auto-page-size="{
            callback: (size) => updatePageSize(size, pagination2),
          }" >
            <a-table :columns="columns2" :data-source="data2" :scroll="{ x: '100%', y: '81vh' }" style="height: calc(100vh - 140px);"
              :pagination="pagination2" @resizeColumn="handleResizeColumn" bordered :customRow="rightTable2Click"
              :row-selection="rowSelectionTable2" @change="handleChange2" size="small">
            </a-table>
          </div>
          <template #overlay>
            <a-menu v-show="Record_data2.length > 0 && isRowRelated">
              <a-menu-item @click="EnterNext(Record_data2[0].path)">
                <template #icon>
                  <Icon icon="进入|svg" />
                </template>进入</a-menu-item>
              <a-menu-item @click="AckCommState(Record_data2[0], 'unit')" :disabled="Record_data2[0].DeviceRunState === '运行连接'"><template #icon>
                  <Icon icon="通信状态确认|svg" />
                </template>通信状态确认</a-menu-item>
              <a-menu-item @click="CKDeviceInfo(Record_data2[0], 'unit')"><template #icon>
                  <Icon icon="详细信息|svg" />
                </template>详细信息</a-menu-item>

              <!-- <a-menu-item  @click="GetReportCollectUnits('QInfoAsync')">异步下载量信息报告</a-menu-item>
                <a-menu-item  @click="GetReportCollectUnits('25')">下载历史量告警信息报告</a-menu-item>
                <a-menu-item  @click="GetReportCollectUnits('26')">异步下载历史量告警信息报告</a-menu-item>
                <a-menu-item  @click="GetReportCollectUnits('27')">下载历史量数据信息报告</a-menu-item>  
                <a-menu-item  @click="GetReportCollectUnits('28')">异步下载历史量数据信息报告</a-menu-item>  -->
            </a-menu>
          </template>
        </a-dropdown>
      </div>
      <div v-else-if="pagejudgment == 3">
        <div class="BatteryTab">
          <a-tabs @tabClick="handleTabClick" v-model:activeKey="activeKey" class="Alarmtab">
            <a-tab-pane v-for="item in Record_QDescription" :key="item" :tab="item"></a-tab-pane>
          </a-tabs>
        </div>
        <div style="height:calc(100% - 28px);">
          <a-dropdown :trigger="['contextmenu']">
            <div @contextmenu="handleTableContextmenu" v-auto-page-size="{
            callback: (size) => updatePageSize(size, pagination),
          }" >
              <!-- 'calc(100vh - 12px)' -->
              <a-table :columns="columns3" :data-source="data3" :scroll="{ x: 800, y: '76vh' }"
                :row-selection="rowSelection" :customRow="rightClick" @resizeColumn="handleResizeColumn" style="height: calc(100vh - 160px);"
                :pagination="pagination" size="small" bordered @change="handleChange3" />
            </div>
            <!-- 单选 -->
            <template #overlay v-if="!isClick">
              <a-menu v-if="isRowRelated">
                <a-menu-item key="1" @click="Threshold()"><template #icon>
                    <Icon icon="详细信息|svg" />
                  </template>详细数据</a-menu-item>
                <a-menu-item @click="SetQuantityComputeMethodInfo()"
                  v-if="RecordClick.QuantityType === '遥测'"><template #icon>
                    <Icon icon="详细信息|svg" />
                  </template>设置计算量方法</a-menu-item>
                <a-menu-item @click="setQuantityShieldInfos()"
                  v-if="!(RecordClick.QuantityType == '遥控' || RecordClick.QuantityType == '遥调')"><template #icon>
                    <Icon icon="详细信息|svg" />
                  </template>{{ ShielTitle }}</a-menu-item>
                <a-menu-item key="2" @click="HistoryAlarm()" v-if="!showHisAlarm"><template #icon>
                    <Icon icon="历史告警|svg" />
                  </template>历史告警</a-menu-item>
                <a-menu-item @click="HistoryShieldInfos()"
                  v-if="!(RecordClick.QuantityType == '遥控' || RecordClick.QuantityType == '遥调')"><template #icon>
                    <Icon icon="历史告警|svg" />
                  </template>历史屏蔽量</a-menu-item>
                <a-menu-item key="7" @click="lsgjSpclick()" v-if="!showlsgjSp"><template #icon>
                    <Icon icon="告警视频|svg" />
                  </template>历史告警视频</a-menu-item>
                <a-menu-item key="3" @click="HistoryCurve()" v-if="RecordClick.QuantityType === '遥测'"><template
                    #icon>
                    <Icon icon="历史曲线|svg" />
                  </template>历史曲线</a-menu-item>
                <a-menu-item key="4" @click="RemoteYTTK('YK')"
                  v-if="!(RecordClick.QuantityType !== '遥控' || RecordClick.QuantityValid === '无效')"><template #icon>
                    <Icon icon="遥控|svg" />
                  </template>远程遥控</a-menu-item>
                <a-menu-item key="5" @click="RemoteYTTK('YT')"
                  v-if="!(RecordClick.QuantityType !== '遥调' || RecordClick.QuantityValid === '无效')"><template #icon>
                    <Icon icon="遥调|svg" />
                  </template>远程遥调</a-menu-item>
                <a-menu-item key="6" @click="AckQuantityAlarms()" v-if="!IsGjQr"><template #icon>
                    <Icon icon="告警确认|svg" />
                  </template>告警确认</a-menu-item>
                <a-menu-item key="7" @click="ClearTable3Select()"><template #icon>
                    <Icon icon="清除选中行|svg" />
                  </template>清除所选行</a-menu-item>
                <a-menu-item @click="GoNewPage()" v-if="!ISGoNewPage"> <template #icon>
                    <Icon icon="跳转|svg" />
                  </template> 跳转监控数据 </a-menu-item>
              </a-menu>
            </template>
            <!-- 多选 -->
            <template #overlay v-else>
              <a-menu>
                <a-menu-item key="1" @click="Threshold()" v-if="!isTHres"><template #icon>
                    <Icon icon="详细信息|svg" />
                  </template>详细数据</a-menu-item>
                <a-menu-item 
                  @click="batchSetQuantityComputeMethodInfo()"
                  v-if="RecordClick.QuantityType === '遥测' && !isTHres"
                >
                  <template #icon><Icon icon="详细信息|svg" /></template>
                  设置计算量方法
                </a-menu-item>
                <a-menu-item @click="setQuantityShieldInfos()" v-if="ShielTitle != ''"><template #icon>
                    <Icon icon="详细信息|svg" />
                  </template>{{ ShielTitle }}</a-menu-item>
                <a-menu-item key="6" @click="AckALLQuantityAlarms()" v-if="!IsAllGjQr"><template #icon>
                    <Icon icon="告警确认|svg" />
                  </template>确认所选行</a-menu-item>
                <a-menu-item key="7" @click="ClearTable3Select()"><template #icon>
                    <Icon icon="清除选中行|svg" />
                  </template>清除所选行</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </div>
    </div>
  </div>
  <AddAMInfoModal @register="registerMAddAMInfo" />
  <EditAMInfoModal @register="registerMEditAMInfo" :IsEdit="IsEdit" />
  <ThresholdModal @register="registerMThreshold" :AckInfo="AckInfo" :ISManage="false" @Upadtedata3="Upadtedata3" />
  <ComputeMethodInfoModal @register="registerComputeMethodInfoModal" :ack-info="AckInfo" :RecordClick="RecordClick" :compute-method="computeMethod">
  </ComputeMethodInfoModal>
  <QuantityShieldInfosMoadl @register="registerQuantityShieldInfosMoadl" :AckInfo="AckInfo" @Upadtedata3="Upadtedata3"
    :ShielTitle="ShielTitle"></QuantityShieldInfosMoadl>
  <AMhistroyCurve @register="registerAMhistroyCurve" :HStationName="HStationName" :HQuantityid="HQuantityid">
  </AMhistroyCurve>
  <AMRemoteYTYK @register="registerAMRemoteYTYK" :YTYKInfo="YTYKInfo" :YKYType="YKYType"></AMRemoteYTYK>
  <AMhistroyAlarmInfos @register="registerAMhisAlarmInfos" :HAlarmInfo="HAlarmInfo"></AMhistroyAlarmInfos>
  <AMHisQuantityShieldInfos @register="registerAMHisQuantityShieldInfos" :HAlarmInfo="HAlarmInfo"
    :IShieldparm="IShieldparm"></AMHisQuantityShieldInfos>
  <AMAckQuantityAlarms @register="registerAck" :AckInfo="AckInfo" @UpdateTable="UpdateTable" />
  <GetQAInfoModal @register="registerMGetQAInfo" />
  <GetBlockQAInfoModal @register="registerMGetBlockQAInfo" />
  <GetHisCUStateInfoModal @register="registerMGetHisCUStateInfo" />
  <GetHisDeviceStateInfoModal @register="registerMGetHisDeviceStateInfo" />
  <DeviceInfosModal @register="registerDeviceInfo" :Record_data2="Record_data2" @UpdateTable2="UpdateTable2"
    :XiangxiInfo="XiangxiInfo"></DeviceInfosModal>
  <AckCommunicationStateMoadl @register="registerAckCommunicationStateMoadl" :AckCommStateInfo="AckCommStateInfo"
    @UpdateTableAckState="UpdateTableAckState"></AckCommunicationStateMoadl>
  <HistoryAlarmVideo @register="registerHistoryAlarmVideo" :lsgjSpInfo="lsgjSpInfo"></HistoryAlarmVideo>
  <BasicModal title="下载报告" :canFullscreen="false" v-model:visible="IsShowReportModal" centered minHeight="300"
    :useWrapper="true">
    <div style="width:100%;height:100%;overflow:auto;display:flex;flex-direction: column">
      <div v-if="ISQueryParam" style="margin-top:2%;margin-left:5%"> <a-range-picker v-model:value="DateTimeReport"
          show-time format="YYYY-MM-DD HH:mm:ss" :placeholder="['选择开始时间', '选择结束时间']" /></div>
      <div style="margin-top:2%;margin-left:5%;display:flex;flex-direction:column">
        <div style="display:flex;">
          <div style="width:180px">
            <div style="margin-top:2%">KString</div>
          </div>
          <div style="width:180px;"><a-input v-model:value="KString"> </a-input></div>
        </div>
        <div style="display:flex;margin-top:2%;">
          <div style="width:180px">
            <div style="margin-top:2%">KInt</div>
          </div>
          <div style="width:180px;"><a-input v-model:value="KInt"> </a-input></div>
        </div>
        <div style="display:flex;margin-top:2%;">
          <div style="width:180px">
            <div style="margin-top:2%">KDouble</div>
          </div>
          <div style="width:180px;"><a-input v-model:value="KDouble"> </a-input></div>
        </div>
        <div style="display:flex;margin-top:2%;">
          <div style="width:180px">
            <div style="margin-top:2%">KBoolT</div>
          </div>
          <div style="width:180px;">
            <a-select v-model:value="KBoolT" style="width:100%">
              <a-select-option value="true">是</a-select-option>
              <a-select-option value="false">否</a-select-option>
            </a-select>
          </div>
        </div>
        <div style="display:flex;margin-top:2%;">
          <div style="width:180px">
            <div style="margin-top:2%">KBoolF</div>
          </div>
          <div style="width:180px;">
            <a-select v-model:value="KBoolF" style="width:100%">
              <a-select-option value="true">是</a-select-option>
              <a-select-option value="false">否</a-select-option>
            </a-select>
          </div>
        </div>
        <div style="display:flex;margin-top:2%;">
          <div style="width:180px">
            <div style="margin-top:2%">KNull</div>
          </div>
          <div style="width:180px;"><a-input v-model:value="KNull"> </a-input></div>
        </div>

      </div>

    </div>
    <template v-slot:footer>
      <a-button type="primary" @click="ReportModal('ok')">下载</a-button>
      <a-button type="primary" @click="ReportModal('canl')">取消</a-button>
    </template>
  </BasicModal>
  <CUStateModal @register="registerCUStateModal" :CUqdState="CUqdState"></CUStateModal>
  <CancleShieldModal @register="registerCancleShieldModal" @Upadtedata3="Upadtedata3"></CancleShieldModal>
  <AMHistoryAlarmVideo @register="registerAMHistoryAlarmVideo"></AMHistoryAlarmVideo>
</template>
