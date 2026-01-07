import type { AllRoles, functioninfos } from '@/api/sys/model/usersCfg'
import { message } from 'ant-design-vue'
/** 角色管理 */
import { defineStore } from 'pinia'

import {
  CreatNewRole,
  DelRole,
  getAllfunctions,
  getAllRolesApi,
  GetfunctionByid,
  PutRole,
} from '../../api/sys/RolesManage/getAllroles'

export const key = 'rolepd'
export const RolesInfoStore = defineStore('RolesInfo', {
  // 角色存储
  state: () => ({
    rolesInfo: [] as AllRoles[],
    functioninfos: [] as functioninfos[],
    functioninfo: [] as AllRoles[],
    RoleFlag: true,
  }),
  getters: {
    getAllroles(): AllRoles[] {
      // 获取角色
      return this.rolesInfo
    },
    getAllfunctioninfos(): functioninfos[] {
      // 存储所有功能点
      return this.functioninfos
    },
    getAllfunctioninfo(): AllRoles[] {
      // 根据id获取对应功能点
      return this.functioninfo
    },
  },
  actions: {
    setRoles(roles) {
      this.rolesInfo = roles
    },
    setFunction(functioninfos) {
      this.functioninfos = functioninfos
    },
    setFunctionByid(functioninfo) {
      this.functioninfo = functioninfo
    },
    /** 获取所有功能点 */
    async getAllfunctions() {
      try {
        let Allfunctions = (await getAllfunctions()) as functioninfos
        this.setFunction(Allfunctions)
      }
      catch (error) {
        console.error(error)
      }
    },
    /** 获取所有角色信息 */
    async getAllRoles() {
      let AllRoles: AllRoles = [] as any
      try {
        AllRoles = (await getAllRolesApi()) as AllRoles
        this.getAllfunctions() // 获取所有功能点
        this.setRoles(AllRoles)
      }
      catch (error) {
        console.error(error)
        message.error({ content: '用户登录过期，请重新登录', key })
      }
    },
    /** 创建新角色 */
    async creatRole(RolePaparm) {
      // RolePaparm 该参数需要全部功能点
      try {
        const result = await CreatNewRole(RolePaparm)
        this.AddLoaclRoles(RolePaparm) // 更新本地数据
        return result
      }
      catch (error) {
        console.error(error)
      }
    },
    // 删除角色
    async delRole(roleId) {
      try {
        await DelRole(roleId)
        this.DelLocalRoles(roleId) // 更新本地角色数据
      }
      catch (error) {
      }
    },
    // 更新角色信息
    async UpdateRole(roleId, params) {
      // params需要带有当前节点的功能点
      try {
        const result = await PutRole(roleId, params)
        this.UpdateLocalRoles(roleId, params) // 更新本地数据
        return result
      }
      catch (error) {
        console.error(error)
      }
    },
    // 根据id获取对应功能点
    async GetfunctionByid(roleId) {
      try {
        const result = await GetfunctionByid(roleId)
        this.setFunctionByid(result)
        return result
      }
      catch (error) {
        console.error(error)
        return 'error'
      }
    },
    // 编辑功能点 编辑完功能点还得发送回去使用用户更新的方法(可能会有问题)
    UpdateLoaclFun(roleID, params) {
      if (roleID == this.functioninfo.RoleID) {
        this.functioninfo.FunctionInfos = params.FunctionInfos || null // 直接替换
        this.setFunctionByid(this.functioninfo) // 更新本地存储的功能点
        this.RoleFlag = false
        this.UpdateRole(roleID, params) // 更新对应角色
      }
    },
    // 更新本地角色数据(添加删除都调用)
    AddLoaclRoles(newRole) {
      this.rolesInfo.push(newRole)
      this.setRoles(this.rolesInfo)
    },
    DelLocalRoles(roleId) {
      for (let i = 0; i < this.rolesInfo.length; i++) {
        if (this.rolesInfo[i].RoleID == roleId) {
          this.rolesInfo.splice(i, 1)
          this.setRoles(this.rolesInfo)
          break
        }
      }
    },
    UpdateLocalRoles(roleId, params) {
      if (this.RoleFlag == true) {
        for (let i = 0; i < this.rolesInfo.length; i++) {
          if (this.rolesInfo[i].RoleID == roleId) {
            this.rolesInfo[i].RoleID = params.RoleID
            this.rolesInfo[i].RoleName = params.RoleName
            this.rolesInfo[i].Description = params.Description
            this.setRoles(this.rolesInfo)
            break
          }
        }
      }
      else {
        this.RoleFlag = true
      }
    },
  },
})
