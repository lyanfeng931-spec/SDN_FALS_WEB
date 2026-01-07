import type { Result } from '/#/axios'
import { ErrorHandle } from '@/common/common'
import { SjKey } from '@/components/Application/src/AlarmDistribution'
import { defHttp } from '@/utils/http/axios'
import { defineStore } from 'pinia'

// 获取系统配置 颜色等等
export function getSystemConfig() {
  return defHttp.get({ url: '/econf/getSystemConfig' })
}
// 设置系统配置 颜色等等
export function setSystemConfig(data: any) {
  return defHttp.post({ url: '/econf/setSystemConfig', data })
}
// 获取指定树节点下告警量信息
export function getTreeNodeQuantityAlarmInfos(GroupID, TreeNodeID) {
  return defHttp.get(
    { url: `/econf/getTreeNodeQuantityAlarmInfos?DataSetID=${GroupID}&TreeNodeID=${TreeNodeID}&HaveNotAlarm=false` },
  )
}

export const datacfgStore = defineStore('datacfgstore', {
  state: () => ({
    UserID: '',
    CurrentTreeNode: [],
    AllsubDevices: [],
    NewsubDevice: [],
    CurrentsubDevice: [],
    EditsubDevice: [],
    dataRelationalQinfo: [],
    TreeNodeID: '',
    newdataRelationalQinfo: [],
    SystemConfig: {} as Result<any>,
    TreeNodeQuantityAlarmInfos: [],
    notconfirmalarmlist: [] as any, // 未确认量告警列表
    allalarmlist: [] as any, // 总量告警列表
    currentalarmlist: [] as any, // 当前节点量告警列表
    menageAlarmInfo: [] as any,
    areaname: '', // 地区名
    sitename: '', // 站点名
    roomname: '', // 机房名
    devicename: '', // 设备名
    UpdateColorPage: '',
  }),
  getters: {
    getUserID(): any {
      return this.UserID
    },
    getCurrentTreeNode(): any {
      return this.CurrentTreeNode
    },
    getAllsubDevices(): any {
      return this.AllsubDevices
    },
    getNewsubDevice(): any {
      return this.NewsubDevice
    },
    getCurrentsubDevice(): any {
      return this.CurrentsubDevice
    },
    getEditsubDevice(): any {
      return this.EditsubDevice
    },
    getdataRelationalQinfo(): any {
      return this.dataRelationalQinfo
    },
    getTreeNodeID(): any {
      return this.TreeNodeID
    },
    getnewdataRelationalQinfo(): any {
      return this.newdataRelationalQinfo
    },
    getSystemConfigInfos(): any {
      return this.SystemConfig
    },
    getTreeNodeQuantityAlarmInfos(): any {
      return this.TreeNodeQuantityAlarmInfos
    },
    getnotconfirmalarmlist(): any {
      return this.notconfirmalarmlist as any
    },
    getallalarmlist(): any {
      return this.allalarmlist
    },
    getcurrentalarmlist(): any {
      return this.currentalarmlist
    },
    getmenageAlarmInfo(): any {
      return this.menageAlarmInfo
    },
  },
  actions: {
    setUpdateColorPage() {
      return '更新'
    },
    createUserID(UserID) {
      try {
        this.setUserID(UserID)
      }
      catch (error) {
        console.error(error)
      }
    },
    setUserID(UserID) {
      this.UserID = UserID
    },
    createCurrentTreeNode(CurrentTreeNode) {
      try {
        this.setCurrentTreeNode(CurrentTreeNode)
      }
      catch (error) {
        console.error(error)
      }
    },
    setCurrentTreeNode(CurrentTreeNode) {
      this.CurrentTreeNode = CurrentTreeNode
    },
    createAllsubDevices(AllsubDevices) {
      try {
        this.setAllsubDevices(AllsubDevices)
      }
      catch (error) {
        console.error(error)
      }
    },
    setAllsubDevices(AllsubDevices) {
      this.AllsubDevices = AllsubDevices
    },
    createNewsubDevice(NewsubDevice) {
      try {
        this.setNewsubDevice(NewsubDevice)
      }
      catch (error) {
        console.error(error)
      }
    },
    setNewsubDevice(NewsubDevice) {
      this.NewsubDevice = NewsubDevice
    },
    createCurrentsubDevice(CurrentsubDevice) {
      try {
        this.setCurrentsubDevice(CurrentsubDevice)
      }
      catch (error) {
        console.error(error)
      }
    },
    setCurrentsubDevice(CurrentsubDevice) {
      this.CurrentsubDevice = CurrentsubDevice
    },
    createEditsubDevice(EditsubDevice) {
      try {
        this.setEditsubDevice(EditsubDevice)
      }
      catch (error) {
        console.error(error)
      }
    },
    setEditsubDevice(EditsubDevice) {
      this.EditsubDevice = EditsubDevice
    },
    createdataRelationalQinfo(dataRelationalQinfo) {
      try {
        this.setdataRelationalQinfo(dataRelationalQinfo)
      }
      catch (error) {
        console.error(error)
      }
    },
    setdataRelationalQinfo(dataRelationalQinfo) {
      this.dataRelationalQinfo = dataRelationalQinfo
    },
    createTreeNodeID(TreeNodeID) {
      try {
        this.setTreeNodeID(TreeNodeID)
      }
      catch (error) {
        console.error(error)
      }
    },
    setTreeNodeID(TreeNodeID) {
      this.TreeNodeID = TreeNodeID
    },
    createnewdataRelationalQinfo(newdataRelationalQinfo) {
      try {
        this.setnewdataRelationalQinfo(newdataRelationalQinfo)
      }
      catch (error) {
        console.error(error)
      }
    },
    setnewdataRelationalQinfo(newdataRelationalQinfo) {
      this.newdataRelationalQinfo = newdataRelationalQinfo
    },

    // 获取系统配置 颜色等等
    async createSystemConfigInfos() {
      const res = await getSystemConfig()
      this.setSystemConfigInfos(res)
      return res
    },
    setSystemConfigInfos(infos) {
      this.SystemConfig = infos
    },
    // 设置系统配置 颜色等等
    SetSystemConfig(param) {
      const setres = setSystemConfig(param)
      return setres
    },
    // 获取指定树节点下告警量信息
    createTreeNodeQuantityAlarmInfos(GroupID, TreeNodeID) {
      let getres = [] as any
      getTreeNodeQuantityAlarmInfos(GroupID, TreeNodeID)
        .then((res) => {
          this.setTreeNodeQuantityAlarmInfos(res.result)
          getres = res.result
          // console.log(res)
          this.notconfirmalarmlist = []
          this.allalarmlist = []
          this.currentalarmlist = []
          const SjKeysl = SjKey()
          const currenttreenodeid = SjKeysl.getcurrenttreenodeid
          this.quantityalarminfo(res.result, currenttreenodeid)
        })
        .catch((err) => {
          ErrorHandle(err)
          getres = []
        })
      return getres
    },
    setTreeNodeQuantityAlarmInfos(infos) {
      this.TreeNodeQuantityAlarmInfos = infos
    },
    quantityalarminfo(treenodeinfos, currenttreenodeid) {
      // console.log(treenodeinfos.TreeNodeID, currenttreenodeid);
      if (treenodeinfos.TreeNodeType == 'ntArea') {
        this.areaname = treenodeinfos.TreeNodeName
        this.sitename = ''
        this.roomname = ''
        this.devicename = ''
      }
      else if (treenodeinfos.TreeNodeType == 'ntStation') {
        this.sitename = treenodeinfos.TreeNodeName
        this.roomname = ''
        this.devicename = ''
      }
      else if (treenodeinfos.TreeNodeType == 'ntRoom') {
        this.roomname = treenodeinfos.TreeNodeName
        this.devicename = ''
      }
      else if (treenodeinfos.TreeNodeType == 'ntDevice') {
        this.devicename = treenodeinfos.TreeNodeName
      }
      if (treenodeinfos.QuantityAlarmInfos && treenodeinfos.QuantityAlarmInfos.length > 0) {
        for (let i = 0; i < treenodeinfos.QuantityAlarmInfos.length; i++) {
          treenodeinfos.QuantityAlarmInfos[i].areaname = this.areaname
          treenodeinfos.QuantityAlarmInfos[i].sitename = this.sitename
          treenodeinfos.QuantityAlarmInfos[i].roomname = this.roomname
          treenodeinfos.QuantityAlarmInfos[i].devicename = this.devicename
          if (
            ['紧急告警', '主要告警', '次要告警', '提示告警'].includes(
              treenodeinfos.QuantityAlarmInfos[i].QuantityStateString,
            )
          ) {
            this.notconfirmalarmlist.push(treenodeinfos.QuantityAlarmInfos[i])
          }
          this.allalarmlist.push(treenodeinfos.QuantityAlarmInfos[i])
        }
        if (treenodeinfos.TreeNodeID.includes(currenttreenodeid)) {
          for (let i = 0; i < treenodeinfos.QuantityAlarmInfos.length; i++) {
            treenodeinfos.QuantityAlarmInfos[i].areaname = this.areaname
            treenodeinfos.QuantityAlarmInfos[i].sitename = this.sitename
            treenodeinfos.QuantityAlarmInfos[i].roomname = this.roomname
            treenodeinfos.QuantityAlarmInfos[i].devicename = this.devicename
            this.currentalarmlist.push(treenodeinfos.QuantityAlarmInfos[i])
          }
        }
      }
      if (treenodeinfos.ChildTreeNodeQuantityAlarmInfos && treenodeinfos.ChildTreeNodeQuantityAlarmInfos.length > 0) {
        for (let i = 0; i < treenodeinfos.ChildTreeNodeQuantityAlarmInfos.length; i++) {
          this.quantityalarminfo(treenodeinfos.ChildTreeNodeQuantityAlarmInfos[i], currenttreenodeid)
        }
      }
    },
    // 获取指定树节点下告警量信息
    async WGetAlarmInfos(GroupID, TreeNodeID) {
      let getres = [] as any
      await getTreeNodeQuantityAlarmInfos(GroupID, TreeNodeID)
        .then((res) => {
          getres = res.result
        })
        .catch((err) => {
          ErrorHandle(err)
          getres = []
        })
      return getres
    },
    // 处理不同 的告警数量
    HandleAlarmInfoNum(alarmInfo) {
      // console.log(alarmInfo,99999)
    },
    setAlarmAllInfos(infos) {
      this.menageAlarmInfo = infos
    },
  },
})
