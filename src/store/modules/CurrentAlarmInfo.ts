import type { AlarmStatistics, CurrentAlarmInfo } from '@/api/sys/model/getAlarmInfo'
import { message, Modal } from 'ant-design-vue'
import axios from 'axios'
import { defineStore } from 'pinia'
import { getCurrentAlarmInfoApi } from '@/api/sys/getCurrentAlarmInfo'

interface AlarmInfoList {}
interface AlarmStatislist {}
interface AlarmInfo {
  alarmInfo: CurrentAlarmInfo[]
}
interface alarmStatistics {
  varInfo: AlarmStatistics[]
}
interface AlarmNotf {
  alarmNotf:
  {
    alarmName: string
    alatmTime: string
  }
}
let qrzlgj
let qrtdgj
let qrwbdgj
let wqrzlgj
let wqrtdgj
let wqrwbdgj
export const CurrentAlarmInfoStore = defineStore('CurrentAlarmInfoStore', {
  state: (): AlarmInfo => ({
    alarmInfo: [] as any,
  }),
  getters: {
    getCurrentAlarmInfo(): AlarmInfoList[] {
      // 原数据
      return this.alarmInfo
    },
    // getAlarmInfoCount(){
    //   return this.alarmInfo.;
    // }
  },
  actions: {
    async getAlarmInfo() {
      let tree: CurrentAlarmInfo = [] as any
      try {
        tree = (await getCurrentAlarmInfoApi()) as CurrentAlarmInfo
        // console.log(tree);
        // this.setTreelistseq(tree);
      }
      catch (error) {
        console.log('getSystemCurrentAlarmInfo', error)
        message.error({
          content: '接口请求超时,请检查数据服务是否断开,或者网络是否连接',
          key: '1',
        })
        // console.error(error,11111);
      }
    },
    getAlarmInfo1(): Promise {
      let that = this
      return new Promise((resolve, reject) => {
        const strUrl = '/EAGLE_DASHBOARD/getSystemCurrentAlarmInfo'
        axios({
          method: 'GET',
          url: strUrl,
        })
          .then((response) => {
            // varTDALARMINFOSeq
            let list = {
              varAlarmInfoSeq: response.data.varAlarmInfoSeq,
              varNotConfigAlarmInfoSeq: response.data.varNotConfigAlarmInfoSeq,
              varTDALARMINFOSeq: response.data.varTDALARMINFOSeq,
            }
            that.setAlarmInfo(list)
          })
          .catch((error) => {
            // reject(error);
            console.log('getSystemCurrentAlarmInfo', error)
            message.error({
              content: '接口请求超时,请检查数据服务是否断开,或者网络是否连接',
              key: '1',
            })
          })
      })
    },
    setAlarmInfo(alarmInfo) {
      this.alarmInfo = alarmInfo
      // this.getNoAckAlarmList();
    },
    getAlarmInfoNum1() {
      let num = 0
      // 告警数量
      if (this.alarmInfo.varAlarmInfoSeq != undefined) {
        num += this.alarmInfo.varAlarmInfoSeq.length
      }
      if (this.alarmInfo.varNotConfigAlarmInfoSeq != undefined) {
        num += this.alarmInfo.varNotConfigAlarmInfoSeq.length
      }
      if (this.alarmInfo.varTDALARMINFOSeq != undefined) {
        num += this.alarmInfo.varTDALARMINFOSeq.length
      }
      return num
    },
    getAlarmInfoNum2() {
      // 总量告警
      let num = 0
      if (this.alarmInfo.varAlarmInfoSeq != undefined) {
        num = this.alarmInfo.varAlarmInfoSeq.length
      }
      return num
    },
    // 大屏界面 总量告警获取
    getBSAlarmInfoNum() {
      // 总量告警
      let num = 0
      if (this.alarmInfo.varAlarmInfoSeq != undefined) {
        num = this.alarmInfo.varAlarmInfoSeq.length
      }
      return num
    },
    getNAlarmInfoNum() {
      // 其他告警
      let num = 0
      if (this.alarmInfo.varNotConfigAlarmInfoSeq != undefined) {
        num = this.alarmInfo.varNotConfigAlarmInfoSeq.length
      }
      return num
    },
    getAlarmList() {
      // 总告警列表
      let AlarmList = [] as any // 总告警
      // let NoAcknowlist= [] as any;//告警未确认
      let Acknow = '未确认'
      qrzlgj = 0
      wqrzlgj = 0
      if (this.alarmInfo.varAlarmInfoSeq != undefined) {
        for (let i = 0; i < this.alarmInfo.varAlarmInfoSeq.length; i++) {
          let alarmlist
          if ((this.alarmInfo as any).varAlarmInfoSeq[i].Acknowledge == true) {
            Acknow = '已确认'
            qrzlgj++
          }
          else {
            Acknow = '未确认'
            wqrzlgj++
          }
          alarmlist = {
            varState: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.varState.value,
            AlarmTime: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.AlarmTime,
            AreaName: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.AreaName,
            StationName: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.StationName,
            IEquipmentName: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.IEquipmentName,
            Value: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.Value,
            AlarmName: '',
            AlarmLevel: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.AlarmLevel.value,
            Acknowledge: Acknow,
            AcknowledgeInfo: (this.alarmInfo as any).varAlarmInfoSeq[i].AcknowledgeInfo,
            DepartmentName: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.DepartmentName,
            NamingseverAdder: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.NamingseverAdder,
            ServerID: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.ServerID,
            AreaID: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.AreaID,
            StationID: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.StationID,
            IEquipmentID: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.IEquipmentID,
            ManufacturerID: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.ManufacturerID,
            ManufacturerName: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.ManufacturerName,
            ClassifyID: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.ClassifyID,
            ClassifyName: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.ClassifyName,
            QuantityID: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.QuantityID,
            QuantityName: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.QuantityName,
            Unit: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.Unit,
            OldValue: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.OldValue,
            AckAlarmTime: (this.alarmInfo as any).varAlarmInfoSeq[i].AckAlarmTime,
          }
          AlarmList.push(alarmlist)
          // if(Acknow == "未确认"){
          //   NoAcknowlist.push(alarmlist)
          // }
        }
      }

      return AlarmList
    },
    getNoAckAlarmList() {
      // 未确认告警
      let NoAcknowlist = [] as any // 告警未确认
      if (this.alarmInfo.varAlarmInfoSeq != undefined) {
        for (let i = 0; i < this.alarmInfo.varAlarmInfoSeq.length; i++) {
          if ((this.alarmInfo as any).varAlarmInfoSeq[i].Acknowledge == false) {
            NoAcknowlist.push({
              varState: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.varState.value,
              AlarmTime: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.AlarmTime,
              AreaName: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.AreaName,
              StationName: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.StationName,
              IEquipmentName: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.IEquipmentName,
              Value: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.Value,
              AlarmName: '',
              AlarmLevel: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.AlarmLevel.value,
              Acknowledge: '未确认',
              AcknowledgeInfo: (this.alarmInfo as any).varAlarmInfoSeq[i].AcknowledgeInfo,
              DepartmentName: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.DepartmentName,
              NamingseverAdder: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.NamingseverAdder,
              ServerID: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.ServerID,
              AreaID: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.AreaID,
              StationID: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.StationID,
              IEquipmentID: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.IEquipmentID,
              ManufacturerID: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.ManufacturerID,
              ManufacturerName: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.ManufacturerName,
              ClassifyID: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.ClassifyID,
              ClassifyName: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.ClassifyName,
              QuantityID: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.QuantityID,
              QuantityName: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.QuantityName,
              Unit: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.Unit,
              OldValue: (this.alarmInfo as any).varAlarmInfoSeq[i].varAlarmInfo.OldValue,
              AckAlarmTime: (this.alarmInfo as any).varAlarmInfoSeq[i].AckAlarmTime,
            })
          }
        }
      }
      return NoAcknowlist
    },
    getTdalarMminfo() {
      // 获取通道告警
      let ToalarmInfo = [] as any
      let isAck = '未确认'
      qrtdgj = 0
      wqrtdgj = 0
      if ((this.alarmInfo as any).varTDALARMINFOSeq != undefined) {
        for (let i = 0; i < (this.alarmInfo as any).varTDALARMINFOSeq.length; i++) {
          if ((this.alarmInfo as any).varTDALARMINFOSeq[i].Acknowledge == true) {
            isAck = '已确认'
            qrtdgj++
          }
          else {
            isAck = '未确认'
            wqrtdgj++
          }
          ToalarmInfo.push({
            AlarmType: (this.alarmInfo as any).varTDALARMINFOSeq[i].AlarmType.value,
            AlarmChanleNum: (this.alarmInfo as any).varTDALARMINFOSeq[i].AlarmChanleNum,
            AlarmChanleName: (this.alarmInfo as any).varTDALARMINFOSeq[i].AlarmChanleName,
            AlarmLevel: (this.alarmInfo as any).varTDALARMINFOSeq[i].AlarmLevel,
            state: (this.alarmInfo as any).varTDALARMINFOSeq[i].state.value,
            Acknowledge: isAck,
            AlarmTime: (this.alarmInfo as any).varTDALARMINFOSeq[i].AlarmTime,
            AckTime: (this.alarmInfo as any).varTDALARMINFOSeq[i].AckTime,
            AcknowledgeInfo: (this.alarmInfo as any).varTDALARMINFOSeq[i].AcknowledgeInfo,
            varBackObjects: (this.alarmInfo as any).varTDALARMINFOSeq[i].varBackObjects,
          })
        }
      }

      return ToalarmInfo
    },
    getNAlarmList() {
      // 其他告警列表
      let AlarmList = [] as any // 其他告警
      let Acknow = '未确认'
      qrwbdgj = 0
      wqrwbdgj = 0
      if (this.alarmInfo.varNotConfigAlarmInfoSeq != undefined) {
        for (let i = 0; i < this.alarmInfo.varNotConfigAlarmInfoSeq.length; i++) {
          let alarmlist
          if ((this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].Acknowledge == true) {
            Acknow = '已确认'
            qrwbdgj++
          }
          else {
            Acknow = '未确认'
            wqrwbdgj++
          }
          alarmlist = {
            varState: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.varState.value,
            AlarmTime: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.AlarmTime,
            AreaName: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.AreaName,
            StationName: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.StationName,
            IEquipmentName: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.IEquipmentName,
            Value: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.Value,
            AlarmName: '',
            AlarmLevel: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.AlarmLevel.value,
            Acknowledge: Acknow,
            AcknowledgeInfo: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].AcknowledgeInfo,
            DepartmentName: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.DepartmentName,
            NamingseverAdder: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.NamingseverAdder,
            ServerID: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.ServerID,
            AreaID: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.AreaID,
            StationID: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.StationID,
            IEquipmentID: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.IEquipmentID,
            ManufacturerID: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.ManufacturerID,
            ManufacturerName: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.ManufacturerName,
            ClassifyID: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.ClassifyID,
            ClassifyName: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.ClassifyName,
            QuantityID: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.QuantityID,
            QuantityName: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.QuantityName,
            Unit: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.Unit,
            OldValue: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].varAlarmInfo.OldValue,
            AckAlarmTime: (this.alarmInfo as any).varNotConfigAlarmInfoSeq[i].AckAlarmTime,
          }
          AlarmList.push(alarmlist)
          // if(Acknow == "未确认"){
          //   NoAcknowlist.push(alarmlist)
          // }
        }
      }
      return AlarmList
    },
    // 获取确认告警数量
    getQrgjsl() {
      let qrgjsl = qrzlgj + qrtdgj + qrwbdgj
      return qrgjsl
    },
    // 获取未确认告警数量
    getWqrgjsl() {
      let wqrgjsl = wqrzlgj + wqrtdgj + wqrwbdgj
      return wqrgjsl
    },
  },
})
export const AlarmStatisStore = defineStore({
  id: 'AlarmStatisStore',
  state: (): alarmStatistics => ({
    varInfo: [] as any,
  }),
  getters: {
    getAlarmStatis(): AlarmStatislist[] {
      return this.varInfo
    },
  },
  actions: {
    getSystemAlarmStatistics(): Promise {
      let that = this
      return new Promise((resolve, reject) => {
        const strUrl = '/EAGLE_DASHBOARD/getSystemAlarmStatistics/'
        const myDate = new Date() // 获取系统当前时间
        const ran = myDate.getTime()
        axios({
          method: 'GET',
          url: strUrl,
          params: { _t: ran },
        })
          .then((response) => {
            if (response.data.success) {
              that.setAlarmStatistics(response.data.varInfo)
            }
            else {
              console.log('getSystemAlarmStatistics 数据无效')
              Modal.info({
                title: '错误提示',
                content: 'getSystemAlarmStatistics 数据无效',
              })
            }
          })
          .catch((error) => {
            console.log('getSystemAlarmStatistics', error)
            message.error({
              content: '接口请求超时,请检查数据服务是否断开,或者网络是否连接',
              key: '1',
            })
          })
      })
    }, // varInfo
    setAlarmStatistics(list) {
      this.varInfo = list
      this.getnTDAlarmIDNum()
    },
    // 紧急
    getnCritalAlarmNum() {
      return (this.varInfo as any).nCritalAlarmNum
    },
    // 主要
    getnMajorAlarmNum() {
      return (this.varInfo as any).nMajorAlarmNum
    },
    // 次要
    getnMinnerAlarmNum() {
      return (this.varInfo as any).nMinnerAlarmNum
    },
    // 警告
    getnWarningAlarmNum() {
      return (this.varInfo as any).nWarningAlarmNum
    },
    // 通道
    getnTDAlarmIDNum() {
      return (this.varInfo as any).nTDAlarmIDNum
    },
  },
})
export const AlarmNotficationStore = defineStore('AlarmNotfication', {
  state: (): AlarmNotf => ({
    alarmNotf: [] as any,
  }),
  getters: {
    getAlarmNotfication() {
      return this.alarmNotf
    },
  },
  actions: {
    setAlarmNotfication(info) {
      this.alarmNotf = info
    },
    setDrawerState(state) {
      return state
    },
  },
})
