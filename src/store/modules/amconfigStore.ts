import type {
  CollectUnit,
  DeviceInfo,
  HisAlarmInfos,
  HisDataInfos,
  QAlarmData,
  Quantityinfo,
  RealData,
  TDAlramData,
} from '@/api/sys/model/amcongfig'
import { cloneDeep } from 'es-toolkit'
import { defineStore } from 'pinia'
import {
  ackCommunicationState,
  ackQuantityAlarms,
  checkTime,
  getClockQuantity,
  getCollectUnit,
  getCommunicationStateInfos,
  getDevice,
  getHisAlarmInfos,
  getHisCUStateInfos,
  getHisDataInfos,
  getHisDeviceStateInfos,
  getHisQuantityShieldInfos,
  getMultipleHisDataInfos,
  getQuantity,
  getQuantityAlarmInfos,
  getQuantityComputeMethodInfo,
  getQuantityInfosFormIDs,
  getRealData,
  getReportAsyncResult,
  getReportCollectUnits,
  getReportCollectUnitsAsync,
  getReportDeviceInfos,
  getReportDeviceInfosAsync,
  getReportHisAlarmInfos,
  getReportHisAlarmInfosAsync,
  getReportHisDataInfos,
  getReportHisDataInfosAsync,
  getReportQuantityInfos,
  getReportQuantityInfosAsync,
  runCollectUnit,
  runCollectUnits,
  sendRemoteAdjustment,
  sendRemoteControl,
  setCollectUnit,
  setDeviceInfos,
  setQuantityComputeMethodInfo,
  setQuantityInfos,
  setQuantityShieldInfos,
  setThreshold,
  stopCollectUnit,
  stopCollectUnits,
} from '@/api/sys/AmConfig/Amcfg'
import {
  getRelateQuantity,
} from '@/api/sys/graphtree'
import { ErrorHandle } from '@/common/common'
import { router } from '@/router'
import { usePermissionStore } from '@/store/modules/permission'
// import { contentbackup } from '@/views/powercomweb/datacfg/AMconfig/components/AMconfig.vue'

let RediectPath = null as any
interface TreeData {
  title: string
  key: string
  type: string
  children: [
    {
      title: string
      key: string
      type: string
    },
  ]
}
export const AmcfgStore = defineStore('amcfgStore', {
  // 角色存储
  state: () => ({
    CollectUnitInfo: [] as any,
    DeviceInfo: [] as DeviceInfo[],
    Quantityinfo: [] as Quantityinfo[],
    QuantityInfos: [] as any,
    RealData: [] as RealData[],
    TreeData: [] as TreeData[],
    QAlarmData: [] as QAlarmData[],
    TDAlramData: [] as TDAlramData[],
    HisDataInfos: [] as HisDataInfos[], // 历史数据
    HisAlarmInfos: [] as HisAlarmInfos[], // 历史告警
    AMTree: [],
    CameraQuantityInfos: [],
    COLLECTIONUNITSTATE: '',
    COLLCUID: [],
  }),
  getters: {
    getCollectUnitInfo(): CollectUnit[] {
      // 获取所有采集单元信息
      return this.CollectUnitInfo
    },
    getDeviceInfo(): DeviceInfo[] {
      // 获取采集单元下设备信息
      return this.DeviceInfo
    },
    getQuantityInfo(): Quantityinfo[] {
      // 获取设备下量信息
      return this.Quantityinfo
    },
    getQuantityInfos(): RealData[] {
      return this.QuantityInfos
    },
    getRealDataInfo(): RealData[] {
      return this.RealData
    },
    getTreeData(): TreeData[] {
      return this.TreeData
    },
    getQAlarmData(): QAlarmData[] {
      return this.QAlarmData
    },
    getTDAlramData(): TDAlramData[] {
      return this.TDAlramData
    },
    getHisDataInfos(): HisDataInfos[] {
      return this.HisDataInfos
    },
    getHisAlarmInfos(): HisAlarmInfos[] {
      return this.HisAlarmInfos
    },
    getAMTree(): any {
      return this.AMTree
    },
    // 配置管理 与 量管理数据获取
    GetCameraQuantityInfos(): any {
      return this.CameraQuantityInfos
    },
    // 采集单元启动停止 信息
    GetCOLLECTIONUNITSTATE(): any {
      return this.COLLECTIONUNITSTATE
    },
    GetCOLLCUID(): any {
      return this.COLLCUID
    },
  },
  actions: {
    SetCollectUnitInfo(info) {
      this.CollectUnitInfo = info
      // this.CreateAMTree(JSON.parse(JSON.stringify(info)));
      this.CreateAMTree(cloneDeep(info))
    },
    SetDeviceInfo(info) {
      this.DeviceInfo = info
    },
    SetQuantityInfo(info) {
      this.Quantityinfo = info
    },
    SetQuantityInfosFormIDs(info) {
      this.QuantityInfos = info
    },
    SetCameraQuantityInfosFormIDs(info) {
      this.CameraQuantityInfos = info
    },
    SetRealDataInfo(info) {
      this.RealData = info
    },
    SetTreeData(tree) {
      this.TreeData = tree
    },
    SetQAlarmData(info) {
      this.QAlarmData = info
    },
    SetTDAlramData(info) {
      this.TDAlramData = info
    },
    SetHisDataInfos(info) {
      this.HisDataInfos = info
    },
    SetHisAlarmInfos(info) {
      this.HisAlarmInfos = info
    },
    SetAMTree(AMTree) {
      this.AMTree = AMTree
    },
    // GetCOLLECTIONUNITSTATE()
    SetCOLLECTIONUNITSTATE(info) {
      this.COLLECTIONUNITSTATE = info
    },
    SetCOLLCUID(CUID) {
      this.COLLCUID = CUID
    },
    // 获取采集单元信息
    async getAmcTreeMenuList() {
      let dashboardRoute1 = {
        path: 'aMconfig',
        name: 'AMconfig',
        component: '/powercomweb/datacfg/AMconfig/index',
        meta: {
          icon: 'AMconfig|svg',
          title: '采集管理',
        },
        children: [] as any,
      }
      try {
        const { result } = await getCollectUnit()
        let CollectUnitInfos = result.slice().sort((a, b) => {
          return a.CUName.localeCompare(b.CUName) // 按字符串排序
        })
        let FinallRoute = await this.CreateTreeRoute(CollectUnitInfos, dashboardRoute1) // 此方法用来生成树结构
        this.SetCollectUnitInfo(CollectUnitInfos)
        return FinallRoute
      }
      catch (err) {
        ErrorHandle(err)
        return [dashboardRoute1]
      }
    },
    // 生成树路由  和 采集单元树结构
    async CreateTreeRoute(data, dashboardRoute1) {
      for (let i = 0; i < data.length; i++) {
        let ChildrenData = [] as any
        try {
          const res = await getDevice(data[i].CUID)
          let result = res.result
          if (result != undefined) {
            for (let j = 0; j < result.length; j++) {
              (result[j].component = '/powercomweb/datacfg/AMconfig/index'),
              result[j].path = `/aMconfig/${encodeURIComponent(result[j].CUID)}/${encodeURIComponent(result[j].DeviceID)}`
              result[j].name = `/AMconfig/${encodeURIComponent(result[j].CUID)}/${encodeURIComponent(result[j].DeviceID)}`
              result[j].children = []
              result[j].meta = {
                title: result[j].DeviceName,
                icon: 'ACdevice|svg',
              }
              ChildrenData.push(result[j])
            }
          }
        }
        catch (err) {
          console.log(err)
        }
        data[i].path = '/aMconfig/' + `${encodeURIComponent(data[i].CUID)}`
        data[i].component = '/powercomweb/datacfg/AMconfig/index'
        data[i].name = '/AMconfig/' + `${encodeURIComponent(data[i].CUID)}`
        data[i].children = ChildrenData
        let icon_view = data[i].CUType == 'RTDB' ? 'RTDB|svg' : data[i].CUType == 'BINTERFACE' ? 'B接口|svg' : 'IEC61850|svg'
        data[i].meta = {
          title: data[i].CUName,
          // icon: 'RTDB|svg',
          icon: icon_view,
        }
        if (i == 0) {
          RediectPath = '/aMconfig/' + `${encodeURIComponent(data[i].CUID)}`
        }
        dashboardRoute1.children.push(data[i])
      }
      return [dashboardRoute1]
    },
    // 生成采集单元树结构
    async CreateAMTree(AMTree) {
      for (let i = 0; i < AMTree.length; i++) {
        let ChildrenData = [] as any
        let result = AMTree[i].children || []
        for (let j = 0; j < result.length; j++) {
          result[j].title = result[j].DeviceName
          result[j].key = result[j].DeviceID
          result[j].children = []
          ChildrenData.push(result[j])
        }
        AMTree[i].title = AMTree[i].CUName
        AMTree[i].key = AMTree[i].CUID
        AMTree[i].children = ChildrenData
      }
      this.SetAMTree(AMTree)
    },
    async EditCollectUnitInfo(param) {
      // 设置采集单元信息
      const res = await setCollectUnit(param)
      // this.EditLocalTreeData(param);
      return res
    },
    async RunCollectUnit(param) {
      // 启动一个采集单元
      const { result } = await runCollectUnit(param)
      return result
    },
    async StopCollectUnit(param) {
      // 停止采集单元
      const { result } = await stopCollectUnit(param)
      return result
    },
    async GetDeviceInfo(ID) {
      const { result } = await getDevice(ID)
      return result
    },
    async GetQuantityinfo(deviceID) {
      // 获取设备下量信息
      try {
        const { result } = await getQuantity(deviceID)
        this.SetQuantityInfo(result)
        return result
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    // 获取当前屏蔽量
    async GetBlockQuantityinfo(CUID: string, DeviceID: string) {
      // 获取设备下量信息
      try {
        const { result } = await getClockQuantity(CUID, DeviceID)
        return result
      }
      catch (error) {
        ErrorHandle(error)
      }
    },

    // 右键动态编辑路由和菜单
    RClickEditRouteMenu(MenuList, Type) {
      // 区分添加和删除 修改 //Add Del Edit
      const permissionStore = usePermissionStore() as any
      // 设置图标
      let icon_view1 = MenuList.type == 'RTDB' ? 'RTDB|svg' : MenuList.type == 'BINTERFACE' ? 'B接口|svg' : 'IEC61850|svg'
      if (Type == 'Add') {
        for (let i = 0; i < permissionStore.getBackMenuList.length; i++) {
          if (permissionStore.getBackMenuList[i].name == 'routes.datacfg.datacfg') {
            for (let j = 0; j < permissionStore.getBackMenuList[i].children?.length; j++) {
              if (permissionStore.getBackMenuList[i].children[j].name == '采集管理') {
                console.log('左侧目录菜单', MenuList)
                permissionStore.getBackMenuList[i].children[j].children?.push({
                  hideMenu: false,
                  title: MenuList.title,
                  name: MenuList.title,
                  path: '/aMconfig/' + `${encodeURIComponent(MenuList.CUID)}`,
                  // icon: 'RTDB|svg',
                  icon: icon_view1,
                  children: [],
                })
                break
              }
            }
          }
        }
      }
      else {
        for (let i = 0; i < permissionStore.getBackMenuList.length; i++) {
          if (permissionStore.getBackMenuList[i].name == 'routes.datacfg.datacfg') {
            for (let j = 0; j < permissionStore.getBackMenuList[i].children?.length; j++) {
              if (permissionStore.getBackMenuList[i].children[j].name == '采集管理') {
                for (
                  let k = 0;
                  k < permissionStore.getBackMenuList[i].children[j].children.length;
                  k++
                ) {
                  let DelPath = '/aMconfig/' + `${encodeURIComponent(MenuList.CUID)}`
                  if (permissionStore.getBackMenuList[i].children[j].children[k].path == DelPath) {
                    if (Type == 'Del') {
                      permissionStore.getBackMenuList[i].children[j].children.splice(k, 1)
                    }
                    else if (Type == 'Edit') {
                      permissionStore.getBackMenuList[i].children[j].children[k].name
                        = MenuList.title
                      permissionStore.getBackMenuList[i].children[j].children[k].title
                        = MenuList.title
                    }
                    break
                  }
                }
                break
              }
            }
          }
        }
      }
      permissionStore.setBackMenuList(permissionStore.getBackMenuList) // 设置左侧目录菜单

      // 下面是设置路由
      let NewRoute = {
        name: '/AMconfig/' + `${encodeURIComponent(MenuList.CUID)}`,
        path: '/aMconfig/' + `${encodeURIComponent(MenuList.CUID)}`,
        component: () => import('@/views/powercomweb/datacfg/AMconfig/index.vue'),
        meta: {
          title: MenuList.title,
          // icon: 'RTDB|svg',
          icon: icon_view1,
        },
      }
      if (Type == 'Add') {
        router.addRoute('Datacfg', NewRoute)
      }
      else {
        if (Type == 'Edit') {
          router.removeRoute(MenuList.title)
          router.addRoute('Datacfg', NewRoute)
        }
        else if (Type == 'Del') {
          router.removeRoute(MenuList.title)
        }
      }
      permissionStore.setDynamicAddedRoute(true)
    },
    // 本地采集单元的添加 删除 和 编辑
    EditLocalCollectUnitInfo(Ldata) {
      const { ModifyState } = Ldata
      if (ModifyState == 'Add') {
        Ldata.ECUCollectUnitInfo.name = `/AMconfig/${encodeURIComponent(Ldata.ECUCollectUnitInfo.CUID)}`
        Ldata.ECUCollectUnitInfo.path = `/aMconfig/${encodeURIComponent(Ldata.ECUCollectUnitInfo.CUID)}`
        Ldata.ECUCollectUnitInfo.meta = {
          title: Ldata.ECUCollectUnitInfo.CUName,
        }
        Ldata.ECUCollectUnitInfo.component = '/powercomweb/datacfg/AMconfig/index'
        Ldata.ECUCollectUnitInfo.CURunState = 'STOP'
        this.getCollectUnitInfo.push(Ldata.ECUCollectUnitInfo)
      }
      else {
        for (let i = 0; i < this.getCollectUnitInfo.length; i++) {
          if (this.getCollectUnitInfo[i].CUID == Ldata.ECUCollectUnitInfo.CUID) {
            if (ModifyState == 'Del') {
              this.getCollectUnitInfo.splice(i, 1)
            }
            else if (ModifyState == 'Edit') {
              this.getCollectUnitInfo[i].name = `/AMconfig/${encodeURIComponent(Ldata.ECUCollectUnitInfo.CUID)}`
              this.getCollectUnitInfo[i].path = `/aMconfig/${encodeURIComponent(Ldata.ECUCollectUnitInfo.CUID)}`
              this.getCollectUnitInfo[i].meta.title = Ldata.ECUCollectUnitInfo.CUName

              this.getCollectUnitInfo[i].CUID = Ldata.ECUCollectUnitInfo.CUID
              this.getCollectUnitInfo[i].CUName = Ldata.ECUCollectUnitInfo.CUName
              this.getCollectUnitInfo[i].CUType = Ldata.ECUCollectUnitInfo.CUType
              this.getCollectUnitInfo[i].CUAddressInfo = Ldata.ECUCollectUnitInfo.CUAddressInfo
              // this.getCollectUnitInfo[i].ThriftParams[0].RTDBIPAddr = Ldata.ECUCollectUnitInfo.ThriftParams[0].RTDBIPAddr;
              // this.getCollectUnitInfo[i].ThriftParams[0].RTDBPort = parseInt(Ldata.ECUCollectUnitInfo.ThriftParams[0].RTDBPort);
              this.getCollectUnitInfo[i].CUEnable = Ldata.ECUCollectUnitInfo.CUEnable
              this.getCollectUnitInfo[i].CUDescription = Ldata.ECUCollectUnitInfo.CUDescription
              if (Ldata.ECUCollectUnitInfo.CUType == 'RTDB') {
                // 如果存在ThriftParams属性则直接编辑,如果不存在则说明是从其他设备修改为RTDB的,直接添加就好
                if (this.getCollectUnitInfo[i].ThriftParams) {
                  // 当备用ip被删除时,界面的ip栏也要清空(移除该数据的第二个元素即可)
                  if (Ldata.ECUCollectUnitInfo.ThriftParams.length == 1) {
                    if (this.getCollectUnitInfo[i].ThriftParams.length > 1)
                      this.getCollectUnitInfo[i].ThriftParams.splice(1, 1)
                  }
                  for (let k = 0; k < Ldata.ECUCollectUnitInfo.ThriftParams.length; k++) {
                    // 当this.getCollectUnitInfo[i]中只有一个元素时,直接操作[1]时会报错,要先置空  跟上面逻辑类似,可以考虑合并
                    this.getCollectUnitInfo[i].ThriftParams[k] = this.getCollectUnitInfo[i].ThriftParams[k] || {}
                    // 这两个是后加的,移除了前面的
                    this.getCollectUnitInfo[i].ThriftParams[k].RTDBIPAddr = Ldata.ECUCollectUnitInfo.ThriftParams[k].RTDBIPAddr
                    this.getCollectUnitInfo[i].ThriftParams[k].RTDBPort = Number.parseInt(Ldata.ECUCollectUnitInfo.ThriftParams[k].RTDBPort)

                    this.getCollectUnitInfo[i].ThriftParams[k].ConnTimeout = Number.parseInt(Ldata.ECUCollectUnitInfo.ThriftParams[0].ConnTimeout)
                    this.getCollectUnitInfo[i].ThriftParams[k].SendTimeout = Number.parseInt(Ldata.ECUCollectUnitInfo.ThriftParams[0].SendTimeout)
                    this.getCollectUnitInfo[i].ThriftParams[k].RecvTimeout = Number.parseInt(Ldata.ECUCollectUnitInfo.ThriftParams[0].RecvTimeout)
                    this.getCollectUnitInfo[i].ThriftParams[k].UserName = Ldata.ECUCollectUnitInfo.ThriftParams[0].UserName
                    this.getCollectUnitInfo[i].ThriftParams[k].Password = Ldata.ECUCollectUnitInfo.ThriftParams[0].Password
                    this.getCollectUnitInfo[i].ThriftParams[k].CallbackIPAddr = Ldata.ECUCollectUnitInfo.ThriftParams[0].CallbackIPAddr
                    this.getCollectUnitInfo[i].ThriftParams[k].ReConnectTime = Ldata.ECUCollectUnitInfo.ThriftParams[0].ReConnectTime
                    this.getCollectUnitInfo[i].ThriftParams[k].ReRealDataTime = Ldata.ECUCollectUnitInfo.ThriftParams[0].ReRealDataTime
                  }
                } else {
                  this.getCollectUnitInfo[i].ThriftParams = Ldata.ECUCollectUnitInfo.ThriftParams
                }
                this.getCollectUnitInfo[i].BInterfaceParam = null
                this.getCollectUnitInfo[i].IEC61850Params = null
              }
              else if (Ldata.ECUCollectUnitInfo.CUType == 'BINTERFACE') {
                // 如果存在BInterfaceParam属性则直接编辑,如果不存在则说明是从其他设备修改为BInterfaceParam的,直接添加就好
                this.getCollectUnitInfo[i].BInterfaceParams = Ldata.ECUCollectUnitInfo.BInterfaceParams
                this.getCollectUnitInfo[i].ThriftParams = null
                this.getCollectUnitInfo[i].IEC61850Params = null
              }
              else if (Ldata.ECUCollectUnitInfo.CUType == 'IEC61850') {
                // 如果存在IEC61850Params属性则直接编辑,如果不存在则说明是从其他设备修改为61850的,直接添加就好
                if (this.getCollectUnitInfo[i].IEC61850Params) {
                  if (Ldata.ECUCollectUnitInfo.IEC61850Params.length == 1) {
                    if (this.getCollectUnitInfo[i].IEC61850Params.length > 1)
                      this.getCollectUnitInfo[i].IEC61850Params.splice(1, 1)
                  }
                  for (let k = 0; k < Ldata.ECUCollectUnitInfo.IEC61850Params.length; k++) {
                    this.getCollectUnitInfo[i].IEC61850Params[k] = this.getCollectUnitInfo[i].IEC61850Params[k] || {}
                    this.getCollectUnitInfo[i].IEC61850Params[k].IPAddr = Ldata.ECUCollectUnitInfo.IEC61850Params[k].IPAddr
                    this.getCollectUnitInfo[i].IEC61850Params[k].Port = Number.parseInt(Ldata.ECUCollectUnitInfo.IEC61850Params[k].Port)
                    this.getCollectUnitInfo[i].IEC61850Params[k].Password = Ldata.ECUCollectUnitInfo.IEC61850Params[0].Password
                    this.getCollectUnitInfo[i].IEC61850Params[k].ReConnectSecond = Number.parseInt(Ldata.ECUCollectUnitInfo.IEC61850Params[0].ReConnectSecond)
                    this.getCollectUnitInfo[i].IEC61850Params[k].ConnectTimeoutMs = Number.parseInt(Ldata.ECUCollectUnitInfo.IEC61850Params[0].ConnectTimeoutMs)
                    this.getCollectUnitInfo[i].IEC61850Params[k].RequestTimeoutMs = Number.parseInt(Ldata.ECUCollectUnitInfo.IEC61850Params[0].RequestTimeoutMs)
                    this.getCollectUnitInfo[i].IEC61850Params[k].ReGeneralInterrogationSecond = Number.parseInt(Ldata.ECUCollectUnitInfo.IEC61850Params[0].ReGeneralInterrogationSecond)
                    this.getCollectUnitInfo[i].IEC61850Params[k].HeartbeatReference = Ldata.ECUCollectUnitInfo.IEC61850Params[0].HeartbeatReference
                    this.getCollectUnitInfo[i].IEC61850Params[k].NeedSigned = Ldata.ECUCollectUnitInfo.IEC61850Params[0].NeedSigned
                    this.getCollectUnitInfo[i].IEC61850Params[k].PinCode = Ldata.ECUCollectUnitInfo.IEC61850Params[0].PinCode
                    this.getCollectUnitInfo[i].IEC61850Params[k].UKeyID = Ldata.ECUCollectUnitInfo.IEC61850Params[0].UKeyID
                    this.getCollectUnitInfo[i].IEC61850Params[k].DeviceSN = Ldata.ECUCollectUnitInfo.IEC61850Params[0].DeviceSN
                    this.getCollectUnitInfo[i].IEC61850Params[k].SignValue = Ldata.ECUCollectUnitInfo.IEC61850Params[0].SignValue
                    this.getCollectUnitInfo[i].IEC61850Params[k].SignReturn = Ldata.ECUCollectUnitInfo.IEC61850Params[0].SignReturn
                  }
                } else {
                  this.getCollectUnitInfo[i].IEC61850Params = Ldata.ECUCollectUnitInfo.IEC61850Params
                }
                this.getCollectUnitInfo[i].BInterfaceParam = null
                this.getCollectUnitInfo[i].ThriftParams = null
              }
            }
          }
        }
      }
      this.SetCollectUnitInfo(this.getCollectUnitInfo)
      // console.log(this.getCollectUnitInfo);
    },

    async GetQuantityInfosFormIDs(param, config = {}) {
      // 根据量ID获取量信息
      let reslut = await getQuantityInfosFormIDs(param, config)
      this.SetQuantityInfosFormIDs(reslut)
      return reslut
    },
    async GetRealDataInfo(ID, config = {}) {
      // 获取量的实时数据及状态
      const result = await getRealData(ID, config)
      this.SetRealDataInfo(result)
      return result
    },
    async SetThreshold(param) {
      // 配置量的门限信息
      try {
        let result = await setThreshold(param)
        return result
      }
      catch (err) {
        console.log(err)
      }
    },
    async CheckTime(param) {
      try {
        let result = await checkTime(param)
        return result
      }
      catch (err) {
        console.log(err)
      }
    },
    // 通过 WebSocket 上送后，刷新相关节点 数据同步直接重新生成树
    ReshData() {
      // this.GetCollectUnitInfo();
    },
    // 通过 WebSocket 上送告警信息，告警由底层上送，这里直接转发，包括量告警和通信中断告警。
    GetQAlarmData(data) {
      // 量告警数据
      let Qdata = [] as any
      for (let i = 0; i < data.length; i++) {
        Qdata.push({
          CUID: data[i].CUID,
          CUName: data[i].CUName,
          QID: data[i].QID,
          QName: data[i].QName,
          QUnit: data[i].QUnit,
          QState: data[i].QState,
          AlarmValue: data[i].AlarmValue,
          OldValue: data[i].OldValue,
          AlarmLevel: data[i].AlarmLevel,
          AlarmTime: data[i].AlarmTime,
          AlarmDesc: data[i].AlarmDesc,
        })
      }
      this.SetQAlarmData(Qdata)
    },
    GetTDAlarmData(data) {
      // 通信中断数据
      let Tdata = [] as any
      for (let i = 0; i < data.length; i++) {
        Tdata.push({
          CUID: data[i].CUID,
          CUName: data[i].CUName,
          InterruptType: data[i].InterruptType,
          DeviceID: data[i].DeviceID,
          DeviceName: data[i].DeviceName,
          NetType: data[i].NetType,
          DeviceIP: data[i].DeviceIP,
          DevicePort: data[i].DevicePort,
          DeviceCom: data[i].DeviceCom,
        })
      }
      this.SetTDAlramData(Tdata)
    },
    // 设备的添加、删除、修改。
    WSocketEditDeviceInfo(DeivceID, DeviceModifyState, data) {
      // this.GetCollectUnitInfo();
    },
    WSocketEditQuanityInfo(QID) {
      // 量的添加、删除、修改
      // 根据量ID刷新 进行数据同步
      // let id = contentbackup.DeivceID
      // if (QID.includes(id)) {
      //   this.GetQuantityinfo(id)
      // }
      // else {
      // }
    },
    // 获取历史数据
    async GetHisDataInfos(param) {
      let reslut = await getHisDataInfos(param)
      this.SetHisDataInfos(reslut)
      return reslut
    },
    async GetMultipleHisDataInfos(param) {
      let reslut = await getMultipleHisDataInfos(param)
      return reslut
    },
    // 发送遥控
    async SendRemoteControl(params) {
      let reslut = await sendRemoteControl(params)
      // console.log(reslut)
      return reslut
    },
    // 发送遥调
    async SendRemoteAdjustment(params) {
      let result = await sendRemoteAdjustment(params)
      return result
    },
    // 获取历史告警
    async GetHisAlarmInfos(params) {
      let result = await getHisAlarmInfos(params)
      this.SetHisAlarmInfos(result)
      return result
    },
    // 量告警确认
    async AckQuantityAlarms(params) {
      let result = await ackQuantityAlarms(params)
      return result
    },
    // 获取当前量告警信息
    async GetQuantityAlarmInfos(CUID, DeivceID) {
      let result = await getQuantityAlarmInfos(CUID, DeivceID)
      return result
    },
    // 获取当前通信状态
    async GetCommunicationStateInfos(CUID, DeivceID) {
      let result = await getCommunicationStateInfos(CUID, DeivceID)
      return result
    },
    // 通信状态确认
    async AckCommunicationState(params) {
      let result = await ackCommunicationState(params)
      return result
    },
    // 获取历史CU通信状态
    async GetHisCUStateInfos(params) {
      let result = await getHisCUStateInfos(params)
      return result
    },
    // 获取历史设备通信状态
    async GetHisDeviceStateInfos(params) {
      let result = await getHisDeviceStateInfos(params)
      return result
    },
    // 设置设备信息
    async SetDeviceInfos(params) {
      let result = await setDeviceInfos(params)
      return result
    },
    // 设置量信息
    async SetQuantityInfos(params) {
      let result = await setQuantityInfos(params)
      return result
    },
    // 获取采集单元信息报告
    GetReportCollectUnits(param = {}) {
      return getReportCollectUnits(param)
    },
    // 获取采集单元信息报告异步
    GetReportCollectUnitsAsync(param = {}) {
      return getReportCollectUnitsAsync(param)
    },
    // 获取设备信息报告
    GetReportDeviceInfos(CUID, param = {}) {
      return getReportDeviceInfos(CUID, param)
    },
    // 获取设备信息报告异步
    GetReportDeviceInfosAsync(CUID, param = {}) {
      return getReportDeviceInfosAsync(CUID, param)
    },
    // 获取量信息报告
    GetReportQuantityInfos(CUID, param = {}) {
      return getReportQuantityInfos(CUID, param)
    },
    // 获取量信息报告异步
    GetReportQuantityInfosAsync(CUID, DeviceID, param = {}) {
      return getReportQuantityInfosAsync(CUID, DeviceID, param)
    },
    // 获取历史量告警信息报告
    GetReportHisAlarmInfos(param = {}) {
      return getReportHisAlarmInfos(param)
    },
    // 获取历史量告警信息报告异步
    GetReportHisAlarmInfosAsync(param = {}) {
      return getReportHisAlarmInfosAsync(param)
    },
    // 获取历史量数据信息报告
    GetReportHisDataInfos(param = {}) {
      return getReportHisDataInfos(param)
    },
    // 获取历史量数据信息报告异步
    GetReportHisDataInfosAsync(param = {}) {
      return getReportHisDataInfosAsync(param)
    },
    // 获取异步报告结果
    GetReportAsyncResult(ReportUUID) {
      return getReportAsyncResult(ReportUUID)
    },
    // 配置管理
    // 获取当前节点需要和视频设备关联所需要的关联量
    async GetEconfRelateQuantitys(DataSetID, TreeNodeID) {
      let result = await getRelateQuantity(DataSetID, TreeNodeID)
      return result
    },
    async GetCameraQuantityInfosFormIDs(param) {
      // 根据量ID获取量信息
      try {
        const reslut = await getQuantityInfosFormIDs(param)

        return reslut
      }
      catch (error) {
        console.log(error)
      }
    },
    async GetHisQuantityShieldInfos(param) {
      try {
        const { result } = await getHisQuantityShieldInfos(param)
        return result
      }
      catch (err) {
        ErrorHandle(err)
      }
    },
    async GetQuantityComputeMethodInfo(CUID, DeviceID, QuantityID) {
      try {
        const { result } = await getQuantityComputeMethodInfo(CUID, DeviceID, QuantityID)
        return result
      }
      catch (err) {
        ErrorHandle(err)
      }
    },
    SetQuantityComputeMethodInfo(parpm) {
      return setQuantityComputeMethodInfo(parpm)
    },
    SetQuantityShieldInfos(parpm) {
      return setQuantityShieldInfos(parpm)
    },
    RunCollectUnits(parpm) {
      return runCollectUnits(parpm)
    },
    StopCollectUnits(parpm) {
      return stopCollectUnits(parpm)
    },

  },
})
