<script lang="ts">
import { defineComponent, ref,  onMounted, onBeforeUnmount, nextTick, provide, watch } from 'vue'
import { useModal } from '@/components/Modal'
import { message } from 'ant-design-vue'
import Area from './Manage/ManageMap.vue'
import ListtypeModal from '@/views/powercomweb/monitorsystem/components/ListtypeModal.vue'
import VisualMachineRoom from './Manage/MaageVisualMachineRoom.vue'
import Battery from './Manage/ManageBattery.vue'
import Air from './airconditioner.vue'
import { useRouter, useRoute, onBeforeRouteLeave } from 'vue-router'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import { SjKey } from '@/components/Application/src/AlarmDistribution'
import Env from './Env.vue'
import Camera from './Manage/Camera/Camera.vue'
import { EpolicyStore } from '@/store/modules/EpolicycfgStore'
import ATS from '@/views/powercomweb/monitorsystem/MonitoringComponents/ATS/Ats.vue'
import { ErrorHandle, DelMilliseconds } from '@/common/common'
import { useEcameraStore } from '@/store/modules/VideoCfgStore'
import { cloneDeep } from 'es-toolkit'
import dayjs, { Dayjs } from 'dayjs'
import GetBlockQAInfoModal from '@/views/powercomweb/datacfg/AMconfig/components/GetBlockQAInfoModal.vue'
import Room from '@/views/powercomweb/monitorsystem/MonitoringComponents/Room.vue'
import { useWS } from '@/hooks/webscoket'

export default defineComponent({
  components: {
    Room,
    Area,
    ListtypeModal,
    VisualMachineRoom,
    Battery,
    Air,
    Env,
    Camera,
    ATS,
    GetBlockQAInfoModal,
  },
  setup() {
    const [registerMGetBlockQAInfo, { openModal: openModalGetBlockQAInfo }] = useModal()
    const SjKeysl = SjKey()
    const JKSJ_Data = ref([]) as any 
    SjKeysl.$onAction(({ name, args }) => {
      if (name == 'setcuIDmenukey') {
        setTimeout(() => {
          if (SjKeysl.getcuIDmenukey[1] == 'GetCurrentShieldInfos') {
            GetBlockQAInfos()
          }
        }, 30)
      }
    })
    const controller = ref<AbortController>(new AbortController())
    // 请求封装函数
    const createRequest = () => {
      cancelRequest() // 发起新请求前先取消之前的
      controller.value = new AbortController()
      return controller.value.signal
    }

    // 取消请求的方法
    const cancelRequest = () => {
      if (controller.value) {
        controller.value.abort()
      }
    }
    let PageTimer = null as any
    let VideoQID = [] as any
    const route = useRoute()
    const epolicyStore = EpolicyStore()
    let timer = null as any
    const router = useRouter()
    const amcfgStore = AmcfgStore()
    const quantitytimeinterval = ref(null) as any
    const cameraStore = useEcameraStore()
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    TreeMenuRouteStore.$onAction(({ name, args }) => {
      if (name == 'setReshQuantityInfosFormIDs') {
        //重新更新数据
        setTimeout(() => {
          CurrentNodeInfo.value = FinallTreeInfo.value
          listdatafun(FinallTreeInfo.value)
          SjKeysl.setAreaName(FinallTreeInfo.value)
          GetQinfo(FinallTreeInfo.value)
        }, 10)
      }
    })

    interface QuantityInfoType { QuantityID: string, CUID: string, DeviceID: string, QuantityValue: string | number }

    const updateQuantityInfo = ref<Nullable<QuantityInfoType>>(null)
    function getUpdatedQuantityInfo(qInfo?: any) {
      updateQuantityInfo.value = qInfo
    }

    provide('getUpdatedQuantityInfo', getUpdatedQuantityInfo)

    const { confWS } = useWS()

    watch(confWS.data, (newValue: string) => {
      const wsData = JSON.parse(newValue)
      const name = wsData.FunctionName
      const data: QuantityInfoType[] = wsData.FunctionDataInfos
      if (updateQuantityInfo.value && name === 'ECONF_SEND_QUANTITY_ALARM') {
        const { CUID, DeviceID } = updateQuantityInfo.value
        const target = data.find(item => item.CUID === CUID && item.DeviceID === DeviceID && item.QuantityID.endsWith('.StaNum'))
        if (target) {
          CurrentDataInfo.value.forEach(item => {
            if (item.QuantityID === target.QuantityID) {
              item.QuantityValue = target.QuantityValue
            }
          })
        }
      }
    })

    onMounted(() => {
      //InitShow()
      if (timer) {
        clearInterval(timer)
      }
      quantitytimeinterval.value = parseInt(localStorage.getItem('JKDataRefreshTime')) * 1000 || 60000
      nextTick(() => {
        if (PageTimer) {
          clearTimeout(PageTimer)
        }
        PageTimer = setTimeout(() => {
          getTreeIDInfo(router.currentRoute.value.path, router)
          SelectCurrentMenu()
          CountVideoQID()
        }, 200)
      })
    })
    onBeforeUnmount(() => {
      currentTreeNodeID.value = ''

      stopTimer()
      cancelRequest()

      clearTimeout(PageTimer)
    })
    onBeforeRouteLeave((to, from, next) => {
      currentTreeNodeID.value = ''

      stopTimer()
      //去掉选中
      const element = document.getElementById(from.path)
      if (element) {
        const targetElement = element.querySelector('.vben-menu-submenu-title') as any
        if (targetElement) {
          targetElement.style.color = 'white'
          targetElement.style.backgroundColor = ''
        }
      }
      next()
    })
    function CountVideoQID() {
      VideoQID = []
      let YZDRelateQuantitys = cameraStore.GetYZDRelateQuantitys
      YZDRelateQuantitys.forEach((item) => {
        item.CUQuantityRelationInfos.forEach((CUitem) => {
          VideoQID.push(CUitem.CUQuantityID)
        })
      })
    }
    //菜单颜色赋初值空
    function InitMenuColor(treeInfo) {
      if (!Array.isArray(treeInfo)) return

      treeInfo.forEach((node) => {
        const element = document.getElementById(node.path)
        if (element) {
          const targetElement = element.querySelector('.vben-menu-submenu-title') as any
          if (targetElement) {
            targetElement.style.color = 'white'
            targetElement.style.backgroundColor = ''
          }
          if (Array.isArray(node.ChildTreeNodeExInfos) && node.ChildTreeNodeExInfos.length > 0) {
            InitMenuColor(node.ChildTreeNodeExInfos)
          }
        }
      })
    }
    //当前菜单选中
    function SelectCurrentMenu() {
      let color = '#40aeff' as any
      nextTick(() => {
        setTimeout(() => {
          if (
            document.getElementById(router.currentRoute.value.path) != null &&
            document.getElementById(router.currentRoute.value.path) != undefined
          ) {
            let parentDiv = document.getElementById(router.currentRoute.value.path) as any
            const targetElement = parentDiv.querySelector(`.${'vben-menu-submenu-title'}`)
            if (targetElement) {
              targetElement.style.color = 'black'
              targetElement.style.backgroundColor = color
              //parentDiv.scrollIntoView({  block: 'center' });
              // targetElement.scrollIntoView({ block: 'center' })
            }
          }
        }, 50)
      })
    }
    let RecordListData = [] as any
    //地图页面数据定义以及方法
    const showMap = ref(false) as any
    function ChangModel(id) {
      // getDispositionid(id);
      //sjhfun();
    }
    const CurrentNodeInfo = ref()
    const CurrentDataInfo = ref<any[]>([])
    //列表页面数据定义
    let showlist = ref(false)

    //机房数据定义
    const showmodel = ref(false)

    //蓄电池数据定义
    const showBattery = ref(false)
    const nodetype = ref([]) as any

    //空调数据定义
    const showAir = ref(false)
    //环境采集
    const showEnv = ref(false)
    //视频监控数据定义
    const showCamera = ref() as any
    //ATS 数据定义
    const showATS = ref(false) as any
    //机房缩略图
    const shwoPicture = ref(false)

    const currentTreeNodeID = ref('')
    function getTreeIDInfo(StrRoute, router) {
      let color = '#0960bd' as any
      let indexN = StrRoute.indexOf('N')
      let indexS = StrRoute.indexOf('S')
      let NodeID = StrRoute.slice(indexN + 1, indexS) //树节点ID
      if (NodeID.indexOf('r') != -1) {
        NodeID = NodeID.replace(/r/g, '@')
      }
      currentTreeNodeID.value = NodeID
      FirstPageloading(NodeID)
      SjKeysl.createcurrenttreenodeid(NodeID)
    }

    //根据节点ID 判断节点类型 显示具体页面
    let FinallTreeInfo = ref<any>('') 
    function FirstPageloading(NodeID) {
      FinallTreeInfo.value = null
      SjKeysl.createlistdata([])
      const TreeInfo = cloneDeep(TreeMenuRouteStore.getMengageTreeNodeInfos)
      FinallTreeInfo.value = SerchTreeInfo(TreeInfo, NodeID)
      PageshowType(FinallTreeInfo.value)
    }
    function PageshowType(FinallTreeInfo) {
      CurrentNodeInfo.value = FinallTreeInfo
      listdatafun(FinallTreeInfo)
      SjKeysl.setAreaName(FinallTreeInfo)
      if (FinallTreeInfo.TreeNodeType == 'ntRoot') {
        //根节点 默认只加载地图
        displayType('dtMap')
      } else if (FinallTreeInfo.TreeNodeType == 'ntArea') {
        //地区节点 默认只加载地图
        displayType('dtMap')
        GetQinfo()
      } else if (FinallTreeInfo.TreeNodeType == 'ntStation') {
        //通信站层 默认加载3D
        displayType('Picture')
        GetQinfo()
      } else if (FinallTreeInfo.TreeNodeType == 'ntRoom') {
        //机房 默认加载3d
        displayType('dt3D')
        GetQinfo()
      } else if (FinallTreeInfo.TreeNodeType == 'ntDevice') {
        if (
          FinallTreeInfo.TreeNodeResData != undefined &&
          FinallTreeInfo.TreeNodeResData.EpolicyResourceinfo != undefined
        ) {
          const { DeviceType } = FinallTreeInfo.TreeNodeResData.EpolicyResourceinfo || ''
          if (DeviceType == '802') {
            //蓄电池核容
            displayType('BatteryCheckCapacity')
            nodetype.value = []
            nodetype.value.push('Batterynuclearcapacity')
            GetQinfo()
          } else if (DeviceType == '701') {
            //蓄电池采集
            nodetype.value = []
            displayType('BatteryCheckCapacity')
            nodetype.value.push('Battery')
            GetQinfo()
          } else if (DeviceType == '800') {
            displayType('AirCondition')
            GetQinfo()
          } else if (DeviceType == '803') {
            displayType('Enviacquisition')
            GetQinfo()
          } else if (DeviceType == '801') {
            displayType('OlineVideo')
          } else if (DeviceType == '700') {
            displayType('ATS')
            GetQinfo()
          } else {
            GetQinfo()
            displayType('dtList')
          }
        } else {
          GetQinfo()
          displayType('dtList')
        }
      } else {
        //router.push('/exception')
        GetQinfo()
        displayType('dtList')
      }
    }
    function GetQinfo(data = FinallTreeInfo.value) {
      if (!currentTreeNodeID.value) return
      if (timer) {
        stopTimer()
      }
      GetNodeQuality(data)
      timer = setInterval(() => {
        GetQinfo(data)
      }, quantitytimeinterval.value)
    }

    function stopTimer() {
      clearInterval(timer)
      timer = null
    }
    function startTimer() {
      GetQinfo()
    }
    provide('stopTimer', stopTimer)
    provide('startTimer', startTimer)

    function listdatafun(FinallTreeInfo) {
      SjKeysl.createinfotitle(FinallTreeInfo.TreeNodeName)
      setTimeout(() => {
        if (FinallTreeInfo.ChildTreeNodeExInfos && FinallTreeInfo.ChildTreeNodeExInfos.length > 0) {
          const treenodeids = FinallTreeInfo.ChildTreeNodeExInfos.map((item) => item.TreeNodeID)
          const treenodenames = FinallTreeInfo.ChildTreeNodeExInfos.map((item) => item.TreeNodeName)
          const treenodetypes = FinallTreeInfo.ChildTreeNodeExInfos.map((item) => item.TreeNodeTypeString)
          const treenodepaths = FinallTreeInfo.ChildTreeNodeExInfos.map((item) => item.path)
          SjKeysl.createtreenodeids([treenodeids, treenodenames, treenodetypes, treenodepaths])
        } else {
          //量层
          //GetNodeQuality(FinallTreeInfo);
          SjKeysl.createtreenodeids([[], [], [], []])
        }
        //GetNodeQuality(FinallTreeInfo);
      }, 100)
    }
    function SerchTreeInfo(TreeInfo, NodeID) {
      if (TreeInfo != undefined && Array.isArray(TreeInfo)) {
        for (let i = 0; i < TreeInfo.length; i++) {
          if (TreeInfo[i].TreeNodeID == NodeID) {
            return TreeInfo[i]
          } else if (TreeInfo[i].ChildTreeNodeExInfos != undefined && TreeInfo[i].ChildTreeNodeExInfos.length > 0) {
            let result = SerchTreeInfo(TreeInfo[i].ChildTreeNodeExInfos, NodeID)
            if (result) {
              return result
            }
          }
        }
      }
      return null
    }

    function displayType(type) {
      switch (type) {
        case 'dtMap':
          showMap.value = true
          showlist.value = false
          showmodel.value = false
          showBattery.value = false
          showEnv.value = false
          showAir.value = false
          showCamera.value = false
          showATS.value = false
          shwoPicture.value = false
          break
        case 'dt3D':
          shwoPicture
          showmodel.value = true
          showlist.value = false
          showMap.value = false
          showBattery.value = false
          showAir.value = false
          showCamera.value = false
          showEnv.value = false
          showATS.value = false
          shwoPicture.value = false
          break
        case 'Picture':
          shwoPicture
          shwoPicture.value = true
          showmodel.value = false
          showlist.value = false
          showMap.value = false
          showBattery.value = false
          showAir.value = false
          showCamera.value = false
          showEnv.value = false
          showATS.value = false
          break
        case 'dtList':
          showlist.value = true
          showMap.value = false
          showmodel.value = false
          showBattery.value = false
          showAir.value = false
          showEnv.value = false
          showCamera.value = false
          showATS.value = false
          shwoPicture.value = false
          break
        case 'BatteryCheckCapacity':
          showBattery.value = true
          showlist.value = false
          showMap.value = false
          showmodel.value = false
          showAir.value = false
          showEnv.value = false
          showCamera.value = false
          showATS.value = false
          shwoPicture.value = false
          break
        case 'AirCondition':
          showAir.value = true
          showEnv.value = false
          showBattery.value = false
          showlist.value = false
          showMap.value = false
          showmodel.value = false
          showCamera.value = false
          showATS.value = false
          shwoPicture.value = false
          break
        case 'Enviacquisition':
          showEnv.value = true
          showAir.value = false
          showBattery.value = false
          showlist.value = false
          showMap.value = false
          showmodel.value = false
          showCamera.value = false
          showATS.value = false
          shwoPicture.value = false
          break
        case 'OlineVideo':
          showCamera.value = true
          showEnv.value = false
          showAir.value = false
          showBattery.value = false
          showlist.value = false
          showMap.value = false
          showmodel.value = false
          showATS.value = false
          shwoPicture.value = false
          break
        case 'ATS':
          showATS.value = true
          showCamera.value = false
          showEnv.value = false
          showAir.value = false
          showBattery.value = false
          showlist.value = false
          showMap.value = false
          showmodel.value = false
          shwoPicture.value = false
          break
      }
    }
    //初始化显示变量
    function InitShow() {
      showMap.value = false
      showlist.value = false
      showmodel.value = false
      showBattery.value = false
      showAir.value = false
      showEnv.value = false
      showCamera.value = false
      showATS.value = false
      shwoPicture.value = false
    }
    //获取树节点映射量
    function GetNodeQuality(data) {
      const signal = createRequest() // 创建新信号
      TreeMenuRouteStore.GetRelateQuantitys(data.DataSetID, currentTreeNodeID.value, { signal })
        .then((res) => {
          let RelateQuantitysData = res.result.CUQuantityIDs
          if (RelateQuantitysData.length > 0) {
            let QuantityIDs = RelateQuantitysData.map((item) => item.QuantityID)
            let list = {
              QuantityIDs: QuantityIDs,
            }
            let RealDataInfo = null as any
            let QuantityInfosFormIDs = [] as any
            getQuantityRealDataInfos(list, RealDataInfo, QuantityInfosFormIDs, signal)
          } else {
            CurrentDataInfo.value = []
            SjKeysl.createlistdata([])
          }
        })
        .catch((err) => {
          ErrorHandle(err)
        })
    }
    //根据上面 获取的映射量list  去采集管理获取实时数据
    function getQuantityRealDataInfos(list, RealDataInfo, QuantityInfosFormIDs, signal) {
      amcfgStore
        .GetRealDataInfo(list, { signal })
        .then((res) => {
          //量实时数据
          let Qstate = JSON.parse(JSON.stringify(res.result))
          if (Qstate[0].QuantityValid == false) {
          }
          RealDataInfo = res.result
          getQuantityInfosFormIDs(list, RealDataInfo, QuantityInfosFormIDs, signal)
        })
        .catch((err) => {
          ErrorHandle(err)
        })
    }
    //获取量信息 因为得需要 CUID 。。。。
    const QuantityAlarmEnableMap = {
      true: '否',
      false: '是',
    }
    async function getQuantityInfosFormIDs(list, RealDataInfo, QuantityInfosFormIDs, signal) {
      RecordListData = []
      let amcfgResult = []
      const EplicyIDs = list.QuantityIDs.filter((item) => item.indexOf('EPOLICY') != -1)
      const Qlist = list.QuantityIDs.filter((item) => item.indexOf('EPOLICY') == -1)
      try {
        // 使用Promise.all等待两个异步操作完成
        const results = await Promise.all([
          Qlist.length > 0
            ? amcfgStore.GetQuantityInfosFormIDs({ QuantityIDs: Qlist }, { signal })
            : Promise.resolve(null),
          EplicyIDs.length > 0
            ? epolicyStore.GetQuantityInfosFormIDs({ QuantityIDs: EplicyIDs }, { signal })
            : Promise.resolve(null),
        ])
        // 第一个异步操作结果
        amcfgResult = results[0] !== null ? results[0]?.result : []
        // 如果存在第二个异步操作，合并结果
        if (results[1]) {
          const epolicyResult = results[1] !== null ? results[1].result : []
          QuantityInfosFormIDs = [...amcfgResult, ...epolicyResult]
        } else {
          QuantityInfosFormIDs = amcfgResult
        }
        // RealDataInfo 采集管理和策略管理总的实时数据 下面分开处理 详细信息
        const epolicyRealDataInfo = RealDataInfo.filter((item) => item.QuantityID.indexOf('EPOLICY') != -1) // 策略量实时数据
        await HandlAmfData(RealDataInfo, QuantityInfosFormIDs)
        await HandleEpoData(epolicyRealDataInfo, QuantityInfosFormIDs)
        setTimeout(() => {
          CurrentDataInfo.value = RecordListData
          SjKeysl.createlistdata(RecordListData)
          setTimeout(() => {
            message.destroy()
          }, 10)
        }, 100)
      } catch (err) {
        console.log(err)
      }
    }
    let TableKey = 0

    function getTerminationReason(text: string, input: unknown) {
      // 使用正则匹配编号对应的描述
      const regex = new RegExp(`\\b${input}[：:]([^\\s]+)`, 'u')
      const match = text.match(regex)

      return match ? match[1] : input
    }

    function getDescribeMap(value: string) {
      const regex = /(\d+)[：:]\s*([\s\S]*?)(?=\d+[：:]|$)/g
      return [...value.matchAll(regex)].map(item => ({
        code: Number(item[1]),
        desc: item[2].trim(),
      }))
    }

    function HandlAmfData(RealDataInfo, QuantityInfosFormIDs) {
      //采集管理量处理
      TableKey = 0
      //for(let i = 0; i < RealDataInfo.length; i++) {
      for (let j = 0; j < QuantityInfosFormIDs.length; j++) {
        for (let i = 0; i < RealDataInfo.length; i++) {
          if (
            RealDataInfo[i].QuantityID == QuantityInfosFormIDs[j].QuantityID &&
            QuantityInfosFormIDs[j].QuantityID.indexOf('EPOLICY') === -1
          ) {
            //160
            let Qvalue = ''
            if (
              QuantityInfosFormIDs[j].QuantityTypeString == '遥测' ||
              QuantityInfosFormIDs[j].QuantityTypeString == '遥调'
            ) {
              if (
                QuantityInfosFormIDs[j].QuantityName.indexOf('时间') !== -1 &&
                RealDataInfo[i].QuantityValue.toString().length == 10
              ) {
                Qvalue = dayjs.unix(RealDataInfo[i].QuantityValue - 28800).format('YYYY-MM-DD HH:mm:ss')
              } else {
                Qvalue = RealDataInfo[i].QuantityValue
              }
              //Qvalue = RealDataInfo[i].QuantityValue
            } else {
              Qvalue = RealDataInfo[i].QuantityValueString
            }
            let Block = ''
            if (QuantityAlarmEnableMap[QuantityInfosFormIDs[j].QuantityAlarmEnable] == '是') {
              Block = '♦'
            } else {
              Block = ''
            }
            TableKey = TableKey + 1
            let nodestate = '无效'
            let QuantityStateString = '无效'
            if (RealDataInfo[i].QuantityValid) {
              if (QuantityAlarmEnableMap[QuantityInfosFormIDs[j].QuantityAlarmEnable] == '是') {
                nodestate = '屏蔽'
                QuantityStateString =
                  RealDataInfo[i].QuantityAlarmAckFlag == true
                    ? RealDataInfo[i].QuantityStateString + '/已确认'
                    : RealDataInfo[i].QuantityStateString
              } else {
                nodestate =
                  RealDataInfo[i].QuantityAlarmAckFlag == true
                    ? RealDataInfo[i].QuantityStateString + '/已确认'
                    : RealDataInfo[i].QuantityStateString
                QuantityStateString =
                  RealDataInfo[i].QuantityAlarmAckFlag == true
                    ? RealDataInfo[i].QuantityStateString + '/已确认'
                    : RealDataInfo[i].QuantityStateString
              }
            } else {
              nodestate = '无效'
              QuantityStateString = '无效'
            }
            const y =
              (QuantityInfosFormIDs[j].QuantityTypeString == '遥测' || QuantityInfosFormIDs[j].QuantityTypeString == '遥调') && QuantityInfosFormIDs[j].QuantityDescription.trim()
            RecordListData.push({
              key: TableKey,
              NodeState: nodestate,
              QuantityStateString: QuantityStateString,
              NodesID: RealDataInfo[i].QuantityID,
              NodesName: QuantityInfosFormIDs[j].QuantityName, //(RealDataInfo[i].QuantityName == "")?QuantityInfosFormIDs[j].QuantityName:RealDataInfo[i].QuantityName,
              CLNodesName: Block + QuantityInfosFormIDs[j].QuantityName,
              Block: Block,
              NodesValue:
                RealDataInfo[i].QuantityValid == true
                  ? y
                    ? getTerminationReason(QuantityInfosFormIDs[j].QuantityDescription, Qvalue)
                    : Qvalue
                  : '无效',
              NodeType: QuantityInfosFormIDs[j].QuantityTypeString,
              CUID: QuantityInfosFormIDs[j].CUID,
              DeviceID: QuantityInfosFormIDs[j].DeviceID,
              QuantityName: QuantityInfosFormIDs[j].QuantityName, //(RealDataInfo[i].QuantityName == "")?QuantityInfosFormIDs[j].QuantityName:RealDataInfo[i].QuantityName,
              QuantityValue: RealDataInfo[i].QuantityValid == true ? Qvalue : '无效',
              QuantityUnit: QuantityInfosFormIDs[j].QuantityUnit, //RealDataInfo[i].QuantityUnit,
              QuantityID: RealDataInfo[i].QuantityID,
              QuantityValid: RealDataInfo[i].QuantityValid,
              QuantityTypeString: QuantityInfosFormIDs[j].QuantityTypeString,
              QuantityLocationDescription: QuantityInfosFormIDs[j].QuantityLocationDescription,
              UpValue: QuantityInfosFormIDs[j].UpValue,
              UpReconverValue: QuantityInfosFormIDs[j].UpReconverValue,
              UpAlarmLevel: QuantityInfosFormIDs[j].UpAlarmLevel,
              Up2Value: QuantityInfosFormIDs[j].Up2Value,
              Up2ReconverValue: QuantityInfosFormIDs[j].Up2ReconverValue,
              Up2AlarmLevel: QuantityInfosFormIDs[j].Up2AlarmLevel,
              LowValue: QuantityInfosFormIDs[j].LowValue,
              LowReconverValue: QuantityInfosFormIDs[j].LowReconverValue,
              LowAlarmLevel: QuantityInfosFormIDs[j].LowAlarmLevel,
              Low2Value: QuantityInfosFormIDs[j].Low2Value,
              Low2ReconverValue: QuantityInfosFormIDs[j].Low2ReconverValue,
              Low2AlarmLevel: QuantityInfosFormIDs[j].Low2AlarmLevel,
              QuantityValueUnit:
                RealDataInfo[i].QuantityValid == true ? Qvalue + QuantityInfosFormIDs[j].QuantityUnit : '无效',
              AlertTrigger: QuantityInfosFormIDs[j].AlertTrigger,
              AlertLevel: QuantityInfosFormIDs[j].AlertLevel,
              QuantityDescription: QuantityInfosFormIDs[j].QuantityDescription,
              QuantityAlarmEnable: QuantityAlarmEnableMap[QuantityInfosFormIDs[j].QuantityAlarmEnable],
              QuantityType: QuantityInfosFormIDs[j].QuantityType,
              Alert0Show: QuantityInfosFormIDs[j].Alert0Show || '正常',
              Alert1Show: QuantityInfosFormIDs[j].Alert1Show || '告警',
              QuantityValueTime: DelMilliseconds(RealDataInfo[i].QuantityValueTime),
              ISVideo: VideoQID.includes(RealDataInfo[i].QuantityID) ? '有' : '无',
              QuantityAlarmAckFlag: RealDataInfo[i].QuantityAlarmAckFlag == true ? '是' : '否',
              QuantityAlarmUUID: QuantityInfosFormIDs[j].QuantityAlarmUUID,
              QuantityAlarmTime: DelMilliseconds(QuantityInfosFormIDs[j].QuantityAlarmTime),
              QuantityDescMap: getDescribeMap(QuantityInfosFormIDs[j].QuantityDescription),
              QuantityValueString: RealDataInfo[i].QuantityValueString,
              OriginQuantityValue: RealDataInfo[i].QuantityValue,
            })

            break
          }
        }
      }
      //}
    }
    function HandleEpoData(epolicyRealDataInfo, QuantityInfosFormIDs) {
      //策略管理量处理
      TableKey = RecordListData.length
      //for(let i = 0; i < epolicyRealDataInfo.length; i++){
      for (let j = 0; j < QuantityInfosFormIDs.length; j++) {
        for (let i = 0; i < epolicyRealDataInfo.length; i++) {
          if (
            epolicyRealDataInfo[i].QuantityID == QuantityInfosFormIDs[j].QuantityID &&
            QuantityInfosFormIDs[j].QuantityID.indexOf('EPOLICY') !== -1
          ) {
            let Qvalue = ''
            if (
              QuantityInfosFormIDs[j].QuantityTypeString == '遥测' ||
              QuantityInfosFormIDs[j].QuantityTypeString == '遥调'
            ) {
              Qvalue = epolicyRealDataInfo[i].QuantityValue
            } else {
              Qvalue = epolicyRealDataInfo[i].QuantityValueString
            }
            let Block = ''
            if (QuantityAlarmEnableMap[QuantityInfosFormIDs[j].QuantityAlarmEnable] == '是') {
              Block = '♦'
            } else {
              Block = ''
            }
            TableKey = TableKey + 1
            let nodestate = '无效'
            let QuantityStateString = '无效'
            if (epolicyRealDataInfo[i].QuantityValid) {
              if (QuantityAlarmEnableMap[QuantityInfosFormIDs[j].QuantityAlarmEnable] == '是') {
                nodestate = '屏蔽'
                QuantityStateString =
                  epolicyRealDataInfo[i].QuantityAlarmAckFlag == true
                    ? epolicyRealDataInfo[i].QuantityStateString + '/已确认'
                    : epolicyRealDataInfo[i].QuantityStateString
              } else {
                nodestate =
                  epolicyRealDataInfo[i].QuantityAlarmAckFlag == true
                    ? epolicyRealDataInfo[i].QuantityStateString + '/已确认'
                    : epolicyRealDataInfo[i].QuantityStateString
                QuantityStateString =
                  epolicyRealDataInfo[i].QuantityAlarmAckFlag == true
                    ? epolicyRealDataInfo[i].QuantityStateString + '/已确认'
                    : epolicyRealDataInfo[i].QuantityStateString
              }
            } else {
              nodestate = '无效'
              QuantityStateString = '无效'
            }
            RecordListData.push({
              key: TableKey,
              NodeState: nodestate,
              QuantityStateString: QuantityStateString,
              NodesID: epolicyRealDataInfo[i].QuantityID,
              NodesName:
                epolicyRealDataInfo[i].QuantityName == ''
                  ? QuantityInfosFormIDs[j].QuantityName
                  : epolicyRealDataInfo[i].QuantityName,
              CLNodesName: Block + QuantityInfosFormIDs[j].QuantityName,
              Block: Block,
              NodesValue: epolicyRealDataInfo[i].QuantityValid == true ? Qvalue : '无效',
              NodeType: QuantityInfosFormIDs[j].QuantityTypeString,
              CUID: QuantityInfosFormIDs[j].CUID,
              DeviceID: QuantityInfosFormIDs[j].DeviceID,
              QuantityName: QuantityInfosFormIDs[j].QuantityName, //QuantityInfosFormIDs[j].QuantityName,//(epolicyRealDataInfo[i].QuantityName == "")?QuantityInfosFormIDs[j].QuantityName:epolicyRealDataInfo[i].QuantityName,
              QuantityValue: epolicyRealDataInfo[i].QuantityValid == true ? Qvalue : '无效',
              QuantityUnit: QuantityInfosFormIDs[j].QuantityUnit, //epolicyRealDataInfo[i].QuantityUnit,
              QuantityID: epolicyRealDataInfo[i].QuantityID,
              QuantityValid: epolicyRealDataInfo[i].QuantityValid,
              QuantityTypeString: QuantityInfosFormIDs[j].QuantityTypeString,
              QuantityLocationDescription: QuantityInfosFormIDs[j].QuantityLocationDescription,
              UpValue: QuantityInfosFormIDs[j].UpValue,
              UpReconverValue: QuantityInfosFormIDs[j].UpReconverValue,
              UpAlarmLevel: QuantityInfosFormIDs[j].UpAlarmLevel,
              Up2Value: QuantityInfosFormIDs[j].Up2Value,
              Up2ReconverValue: QuantityInfosFormIDs[j].Up2ReconverValue,
              Up2AlarmLevel: QuantityInfosFormIDs[j].Up2AlarmLevel,
              LowValue: QuantityInfosFormIDs[j].LowValue,
              LowReconverValue: QuantityInfosFormIDs[j].LowReconverValue,
              LowAlarmLevel: QuantityInfosFormIDs[j].LowAlarmLevel,
              Low2Value: QuantityInfosFormIDs[j].Low2Value,
              Low2ReconverValue: QuantityInfosFormIDs[j].Low2ReconverValue,
              Low2AlarmLevel: QuantityInfosFormIDs[j].Low2AlarmLevel,
              QuantityValueUnit:
                epolicyRealDataInfo[i].QuantityValid == true ? Qvalue + QuantityInfosFormIDs[j].QuantityUnit : '无效',
              AlertTrigger: QuantityInfosFormIDs[j].AlertTrigger,
              Alert0Show: QuantityInfosFormIDs[j].Alert0Show || '正常',
              Alert1Show: QuantityInfosFormIDs[j].Alert1Show || '告警',
              AlertLevel: QuantityInfosFormIDs[j].AlertLevel,
              QuantityDescription: QuantityInfosFormIDs[j].QuantityDescription,
              QuantityAlarmEnable: QuantityAlarmEnableMap[QuantityInfosFormIDs[j].QuantityAlarmEnable],
              QuantityType: QuantityInfosFormIDs[j].QuantityType,
              ISVideo: VideoQID.includes(epolicyRealDataInfo[i].QuantityID) ? '有' : '无',
              QuantityAlarmAckFlag: epolicyRealDataInfo[i].QuantityAlarmAckFlag == true ? '是' : '否',
              QuantityValueTime: DelMilliseconds(epolicyRealDataInfo[i].QuantityValueTime),
              QuantityAlarmUUID: QuantityInfosFormIDs[j].QuantityAlarmUUID,
              QuantityAlarmTime: DelMilliseconds(QuantityInfosFormIDs[j].QuantityAlarmTime),
            })
          }
        }
      }
    }
    function HandleHR(node) {
      GetQinfo(node)
    }
    function GetBlockQAInfos() {
      JKSJ_Data.value = []
      if (RecordListData.length > 0) {
        JKSJ_Data.value = [RecordListData[0]]
        setTimeout(() => {
          openModalGetBlockQAInfo(true)
        }, 10)
      } else {
        message.info({ content: '当前节点未关联量', key: '1' })
      }
    }

    return {
      HandleHR,
      showlist,
      showMap,
      ChangModel,
      showmodel,
      showBattery,
      nodetype,
      showAir,
      showCamera,
      showATS,
      showEnv,
      CurrentNodeInfo,
      CurrentDataInfo,
      shwoPicture,
      JKSJ_Data,
      registerMGetBlockQAInfo,
    }
  },
})
</script>

<template>
  <!-- <div class="wk_bottom" id="wk_container"> -->
  <Area
    style="width: 100%; height: 100%; position: relative"
    v-if="showMap"
    ref="map"
    @mapModel="ChangModel"
    :mapCurrentInfo="CurrentNodeInfo"
    :Qinfo="CurrentDataInfo"
    @HandleHR="HandleHR"
  />
  <VisualMachineRoom
    style="width: 100%; height: 100%; position: absolute"
    v-if="showmodel"
    :stationInfo="CurrentNodeInfo"
    :staionDataInfo="CurrentDataInfo"
  />
  <Air v-if="showAir" :tvalue="CurrentDataInfo" :airInfo="CurrentNodeInfo" />
  <Env v-if="showEnv" :Envalue="CurrentNodeInfo" :QINFO="CurrentDataInfo" />
  <Battery v-if="showBattery" :voltage="CurrentDataInfo" :nodetype="nodetype" :BatteryInfo="CurrentNodeInfo" />

  <div v-if="showlist" style="height: 100%; width: 100%">
    <ListtypeModal :ListInfo="CurrentNodeInfo" />
  </div>
  <Camera v-if="showCamera" :CameraInfo="CurrentNodeInfo" />
  <ATS v-if="showATS" :ATSInfo="CurrentNodeInfo" :QINFO="CurrentDataInfo" />
  <Room  v-if="shwoPicture" :nodeInfo="CurrentNodeInfo" :QINFO="CurrentDataInfo"/>
  <GetBlockQAInfoModal @register="registerMGetBlockQAInfo" :JKSJ_Data="JKSJ_Data" />
  <!-- </div> -->
</template>
