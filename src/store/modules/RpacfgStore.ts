import { message } from 'ant-design-vue'
import { defineStore } from 'pinia'
import {
  addPatrolInspectionInfo,
  // delHisPatrolInspectionJson,
  delPatrolInspectionInfo,
  editPatrolInspectionInfo,
  enablePatrolInspectionInfo,
  getAvailablePatrolInspectionFunctionInfos,
  getHisPatrolInspectionJson,
  getHisPatrolInspectionJsonExcel,
  getPatrolInspectionInfos,
  manualPatrolInspectionInfo,

} from '@/api/sys/RPAcfg/Rpacfg'
import { ErrorHandle } from '@/common/common'

export const RpacfgStore = defineStore('RpacfgStore', {
  state: () => ({
    PatrolInspectionFunctionInfos: [] as any,
    PatrolInspectionInfos: [] as any,
    // PatrolInspectionFunID:[] as any,//统计功能ID

  }),
  getters: {
    GetPatrolInspectionFunctionInfos(): any {
      return this.PatrolInspectionFunctionInfos
    },
    GetPatrolInspectionInfos(): any {
      return this.PatrolInspectionInfos
    },

  },
  actions: {
    SetPatrolInspectionFunctionInfos(info) {
      this.PatrolInspectionFunctionInfos = info
    },
    SetPatrolInspectionInfos(info) {
      this.PatrolInspectionInfos = info
    },
    // SetPatrolInspectionFunID(ID){
    //   this.PatrolInspectionFunID = ID
    // },
    // 接口
    async GetAvailablePatrolInspectionFunctionInfos() {
      try {
        const res = await getAvailablePatrolInspectionFunctionInfos()
        this.SetPatrolInspectionFunctionInfos(res.result)
      }
      catch (err) {
        this.SetPatrolInspectionFunctionInfos([])
        ErrorHandle(err)
      }
    },
    async GetInspectionInfos() {
      try {
        const res = await getPatrolInspectionInfos()
        this.SetPatrolInspectionInfos(res.result)
      }
      catch (err) {
        this.SetPatrolInspectionInfos([])
        ErrorHandle(err)
      }
    },
    async AddPatrolInspectionInfo(param) {
      try {
        const res = await addPatrolInspectionInfo(param)
        return res
      }
      catch (err) {
        ErrorHandle(err)
      }
    },
    async EditPatrolInspectionInfo(param) {
      try {
        let res = [] as any
        res = await editPatrolInspectionInfo(param)
        return res
      }
      catch (err) {
        ErrorHandle(err)
      }
    },
    async DelPatrolInspectionInfo(param) {
      try {
        await delPatrolInspectionInfo(param)
        message.success('删除成功')
        this.GetInspectionInfos()
      }
      catch (err) {
        ErrorHandle(err)
      }
    },
    async RunPatrolInspectionInfo(param) {
      try {
        await enablePatrolInspectionInfo(param)
      }
      catch (err) {
        ErrorHandle(err)
      }
    },
    async GetHisPatrolInspectionJson(DID, PIID, FNAME) {
      try {
        return await getHisPatrolInspectionJson(DID, PIID, FNAME)
      }
      catch (err) {
        ErrorHandle(err)
      }
    },
    GetHisPatrolInspectionJsonExcel(DID, PIID, FNAME) {
      return getHisPatrolInspectionJsonExcel(DID, PIID, FNAME)
    },
    ManualPatrolInspectionInfo(param) {
      return manualPatrolInspectionInfo(param)
    },
    DelHisPatrolInspectionJsons(param) {
      return delHisPatrolInspectionJson(param)
    },
  },

})
