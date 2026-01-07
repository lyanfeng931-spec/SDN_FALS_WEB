import type { AllviewGroups } from '@/api/sys/model/usersCfg'
// interface groupInfoState{
//   rolesInfo:AllviewGroups[],
// }
import { message } from 'ant-design-vue'
/** 视图组管理 */
import { defineStore } from 'pinia'

import { CreatNewGroup, DelGroupByid, getAllgroupApi, UpdGroupByid } from '../../api/sys/ViewGroupManage/getAllgroup'
import { key } from './roleManage'

// 获取所有角色
export const groupInfoStore = defineStore('groupInfo', {
  state: () => ({
    GruopInfos: [] as AllviewGroups[],
  }),
  getters: {
    getgroup(): AllviewGroups[] {
      return this.GruopInfos
    },
  },
  actions: {
    setGroup(info) {
      this.GruopInfos = info
    },
    /** 获取所有视图组信息 */
    async getAllgroup() {
      let Allgroup: AllviewGroups = [] as any
      try {
        Allgroup = (await getAllgroupApi()) as AllviewGroups
        this.setGroup(Allgroup)
      }
      catch (error) {
        console.error(error)
        message.error({ content: '用户登录过期，请重新登录', key })
      }
    },
    // 添加新的视图组
    async creatNewGroup(Grouparam) {
      try {
        const result = await CreatNewGroup(Grouparam)
        this.AddLocalGroup(result)
        return result
      }
      catch (error) {
        console.error(error)
        return 'error'
      }
    },
    // 通过id删除视图组
    async delgroup(groupid) {
      try {
        const result = await DelGroupByid(groupid)
        this.deLocalGroup(groupid)
        return result
      }
      catch (error) {
        console.error(error)
      }
    },
    // 通过id编辑视图组
    async UpdateGroup(groupid, grouparam) {
      try {
        const result = await UpdGroupByid(groupid, grouparam)
        this.UpDloaclGroup(groupid, grouparam)
        // console.log(grouparam, JSON.stringify(grouparam));
        return result
      }
      catch (error) {
        console.error(error)
        return 'error'
      }
    },
    AddLocalGroup(groupinfo) {
      (this.GruopInfos).push(groupinfo)
      this.setGroup(this.GruopInfos)
    },
    deLocalGroup(groupid) {
      for (let i = 0; i < (this.GruopInfos).length; i++) {
        if ((this.GruopInfos)[i].GroupID == groupid) {
          (this.GruopInfos).splice(i, 1)
          this.setGroup(this.GruopInfos)
          break
        }
      }
    },
    UpDloaclGroup(groupid, grouparam) {
      for (let i = 0; i < (this.GruopInfos).length; i++) {
        if (groupid == (this.GruopInfos)[i].GroupID) {
          (this.GruopInfos).splice(i, 1, grouparam)
          // (this.GruopInfos)[i].GroupID = grouparam.GroupID;
          // (this.GruopInfos)[i].GroupName = grouparam.GroupName;
          // (this.GruopInfos)[i].Description = grouparam.Description;
          // (this.GruopInfos)[i].GroupRelationInfos =  grouparam.GroupRelationInfos || null;
          this.setGroup(this.GruopInfos)
          break
        }
      }
    },

  },
})
