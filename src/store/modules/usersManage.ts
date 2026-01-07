import type { AllUser } from '@/api/sys/model/usersCfg'
import { ErrorHandle } from '@/common/common'
import { message } from 'ant-design-vue'
/** 用户管理 */
import { defineStore } from 'pinia'
import {
  addImage,
  addPhotoByName,
  addUserGroup,
  addUserInfo,
  createNewUser,
  delAllImage,
  delPhotoByName,
  delUserByName,
  delUserGroup,
  delUserImage,
  delUserInfo,
  EditPassword,
  editUserGroup,
  editUserInfo,
  getAllUser,
  getAllUserGroup,
  getFunctionTypes,
  getLogInfos,
  getPhotolistByUserName,
  getUserByName,
  getUserImage,
  updateUser,
} from '../../api/sys/userManage/getAlluser'

// 获取所有用户
export const UsersInfoStore = defineStore('user', {
  state: () => ({
    usersInfo: [] as AllUser[],
    userInfo: [] as AllUser[],
    groupInfo: [] as any, // 用户组信息
    CurrentUserInfo: [] as any, // 当前用户信息
    FunctionInfo: [] as any, // 具体功能信息
  }),
  getters: {
    getUsers(): AllUser[] { // 所有用户
      return this.usersInfo
    },
    getUser(): AllUser[] {
      return this.userInfo
    },
    getGroup(): any {
      return this.groupInfo
    },
    getCurrentUserInfo(): any {
      return this.CurrentUserInfo
    },
    getFunctionInfo(): any {
      return this.FunctionInfo
    },

  },
  actions: {
    setUsers(users) {
      this.usersInfo = users
    },
    setUserByname(user) {
      this.userInfo = user
    },
    setGroupInfo(info) {
      this.groupInfo = info
    },
    setCurrentUserInfo(info): any {
      this.CurrentUserInfo = info
    },
    setFunctionInfo(info): any {
      this.FunctionInfo = info
    },

    /** 获取所有用户组信息 getAllGroups */
    async getGroups() {
      try {
        const { result } = await getAllUserGroup()
        this.setGroupInfo(result)
      }
      catch (error) {
        ErrorHandle(error)
        this.setGroupInfo([])
      }
    },
    /**  添加用户组 */
    async addGroup(list, RecordFtypes) { // 添加成功之后  需要更新之前获取的用户组信息
      try {
        const { result } = await addUserGroup(list)
        if (RecordFtypes.length == 0) {
          this.groupInfo.push(
            {...result, DataSetName: list.DataSetName},
          )
          this.setGroupInfo(this.groupInfo)
        }
        else {
          for (let i = 0; i < RecordFtypes.length; i++) {
            for (let j = 0; j < result.GroupFunctionTypeInfos.length; j++) {
              if (result.GroupFunctionTypeInfos[j].FunctionType == RecordFtypes[i].FunctionType) {
                result.GroupFunctionTypeInfos[j].FunctionTypeName = RecordFtypes[i].FunctionTypeName
                result.GroupFunctionTypeInfos[j].FunctionTypeDescribe = RecordFtypes[i].FunctionTypeDescribe
                break
              }
            }
            if (i == RecordFtypes.length - 1) {
              this.groupInfo.push(
                {...result, DataSetName: list.DataSetName},
              )
              this.setGroupInfo(this.groupInfo)
            }
          }
        }

        message.success({ content: '用户组添加成功', key: '1' })
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    /** 编辑用户组 editUserGroup */
    async editGroup(list, RecordFtypes) {
      try {
        await editUserGroup(list)
        for (let i = 0; i < this.groupInfo.length; i++) {
          if (this.groupInfo[i].GroupID == list.GroupID) {
            this.groupInfo[i].GroupDescribe = list.GroupDescribe
            this.groupInfo[i].GroupName = list.GroupName
            this.groupInfo[i].DataSetName = list.DataSetName
            this.groupInfo[i].DataSetID = list.DataSetID
            if (RecordFtypes.length == 0) {
              this.groupInfo[i].GroupFunctionTypeInfos = []
            }
            else {
              this.groupInfo[i].GroupFunctionTypeInfos = []
              for (let j = 0; j < RecordFtypes.length; j++) {
                this.groupInfo[i].GroupFunctionTypeInfos.push(
                  {
                    GroupID: list.GroupID,
                    FunctionType: RecordFtypes[j].FunctionType,
                    FunctionTypeName: RecordFtypes[j].FunctionTypeName,
                    FunctionTypeDescribe: RecordFtypes[j].FunctionTypeDescribe,
                  },
                )
              }
              // 如果修改的用户组ID 和当前登录用户的组ID相同 那就在浏览器重新设置一下用户的信息
            }
            if (list.GroupID == localStorage.getItem('GroupID')) {
              const CurrentUserInfo = JSON.parse(localStorage.getItem('LoginUserInfo') as any)
              CurrentUserInfo[0].GroupInfo.GroupFunctionTypeInfos = this.groupInfo[i].GroupFunctionTypeInfos
              CurrentUserInfo[0].GroupInfo.GroupDescribe = this.groupInfo[i].GroupDescribe
              CurrentUserInfo[0].GroupInfo.DataSetID = this.groupInfo[i].DataSetID
              CurrentUserInfo[0].GroupInfo.DataSetName = this.groupInfo[i].DataSetName
              localStorage.setItem('LoginUserInfo', JSON.stringify(CurrentUserInfo))
              this.CurrentUserInfo = CurrentUserInfo
            }
            this.setGroupInfo(this.groupInfo)
            break
          }
        }
        message.success({ content: '用户组修改成功', key: '1' })
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    /** 获取功能类型信息 getFunctionTypes */
    async getFTypes() {
      try {
        const { result } = await getFunctionTypes()
        this.setFunctionInfo(result)
        return result
      }
      catch (error) {
        ErrorHandle(error)
        this.setFunctionInfo([])
        return []
      }
    },
    /** 删除用户组 */
    async delGroup(list) {
      try {
        await delUserGroup(list)
        for (let i = 0; i < this.groupInfo.length; i++) {
          if (this.groupInfo[i].GroupID === list.GroupID) {
            this.groupInfo.splice(i, 1)
            this.setGroupInfo(this.groupInfo)
            break
          }
        }
        message.success({ content: '当前用户组删除成功', key: '1' })
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    /** 获取所有用户信息 */
    async getAllUser() {
      try {
        const { result } = await getAllUser()
        this.setUsers(result)
      }
      catch (error) {
        // message.error({ content: '用户登录过期，请重新登录', key }); 返回当前用户的登陆信息即可
        ErrorHandle(error)
        this.setUsers([])
      }
    },
    /** 添加用户  addUserInfo, */
    async AddUser(list) {
      try {
        await addUserInfo(list)
        this.usersInfo.push(list)
        this.setUsers(this.usersInfo)
        message.success({ content: '用户添加成功', key: '1' })
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    /** 编辑用户 editUserInfo, */
    async EditUser(list, UserName) {
      try {
        await editUserInfo(list)
        for (let i = 0; i < this.usersInfo.length; i++) {
          if (this.usersInfo[i].UserName === UserName) {
            this.usersInfo[i].UserDescribe = list.UserDescribe
            let CurrentUserInfo = JSON.parse(localStorage.getItem('LoginUserInfo') as any)
            CurrentUserInfo[0].UserInfo.UserDescribe = list.UserDescribe
            localStorage.setItem('LoginUserInfo', JSON.stringify(CurrentUserInfo))
            this.CurrentUserInfo = CurrentUserInfo
            this.setUsers(this.usersInfo)
            break
          }
        }
        message.success({ content: '用户信息修改成功', key: '1' })
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    /** 删除用户  delUserInfo, */
    async DelUser(list) {
      try {
        await delUserInfo(list)
        for (let i = 0; i < this.usersInfo.length; i++) {
          if (this.usersInfo[i].UserName === list.UserName) {
            this.usersInfo.splice(i, 1)
            this.setUsers(this.usersInfo)
            break
          }
        }
        message.success({ content: '用户信息删除成功', key: '1' })
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    /** 修改密码 */
    ChangePassword(list) {
      let result = EditPassword(list)
      return result
    },
    /** 获取照片列表 GetUserImage */
    GetUserFace(UserName) {
      let result = getUserImage(UserName)
      return result
    },
    /** 根据ID删除照片 DelUserImage */
    DelUserFace(UserName, ID) {
      let result = delUserImage(UserName, ID)
      return result
    },
    /** 删除所有照片 DelAllImage */
    DelAllFace(parpm) {
      let result = delAllImage(parpm)
      return result
    },
    /** 添加照片 AddImage */
    AddFace(list, UserName) {
      let result = addImage(list, UserName)
      return result
    },
    /** 获取日志信息 getLogInfos */
    GetLogInfo(list) {
      let result = getLogInfos(list)
      return result
    },

    // 根据用户名获取用户信息
    async getUserByname(UserName) {
      try {
        const result = await getUserByName(UserName)
        this.setUserByname(result)
      }
      catch (error) {
        console.error(error)
      }
    },
    // 根据用户名删除用户信息
    async delUserByname(UserName) {
      try {
        const result = await delUserByName(UserName)
        this.DelLocalUserInfo(UserName)
        return result
      }
      catch (error) {
        console.error(error)
        return 'error'
      }
    },
    // 添加新用户
    async addNewUser(Userparam) {
      try {
        const result = await createNewUser(Userparam)
        this.AddLocalUser(Userparam)
        return result
      }
      catch (error) {
        console.error(error)
      }
    },
    // 根据用户名编辑用户信息
    async UpdateUserByname(UserName, Userparam) {
      try {
        const result = await updateUser(UserName, Userparam)
        this.UpLocalUser(UserName, Userparam)
        return result
      }
      catch (error) {
        console.error(error)
        return 'error'
      }
    },
    // 根据用户名添加照片
    async addPhotoByname(UserName, Userparam) {
      try {
        const result = await addPhotoByName(UserName, Userparam)
        // this.UpLocalUser(UserName,Userparam);
        return result
      }
      catch (error) {
        console.error(error)
        return 'error'
      }
    },
    // 根据用户名删除照片
    async delPhotoByname(UserName, Userparam) {
      try {
        const result = await delPhotoByName(UserName, Userparam)
        // this.UpLocalUser(UserName,Userparam)
        return result
      }
      catch (error) {
        console.error(error)
        return 'error'
      }
    },
    // 根据用户名获取照片列表
    async getPhotolistByname(UserName) {
      try {
        const result = await getPhotolistByUserName(UserName)
        // this.UpLocalUser(UserName,Userparam);
        return result
      }
      catch (error) {
        console.error(error)
      }
    },

    // 删除本地用户信息
    DelLocalUserInfo(UserName) {
      if (this.usersInfo.length != 0) {
        for (let i = 0; i < this.usersInfo.length; i++) {
          if (this.usersInfo[i].UserName == UserName) {
            this.usersInfo.splice(i, 1)
            this.setUsers(this.usersInfo)
            break
          }
        }
      }
      else {
        console.log('用户信息不存在')
      }
    },
    // 添加本地用户
    AddLocalUser(Userparam) {
      this.usersInfo.push(Userparam)
      this.setUsers(this.usersInfo)
    },
    // 编辑本地用户信息
    UpLocalUser(UserName, Userparam) {
      if (this.usersInfo.length != 0) {
        for (let i = 0; i < this.usersInfo.length; i++) {
          if (this.usersInfo[i].UserName == UserName) {
            this.usersInfo.splice(i, 1, Userparam)
            this.setUsers(this.usersInfo)
            break
          }
        }
      }
      else {
        console.log('用户信息不存在')
      }
    },
    //  //删除本地用户信息
    //  DelLocalPhotoInfo(UserName,Userparam){
    //   if((this.usersInfo).length != 0){
    //     for(let i = 0;i< (this.usersInfo).length;i++){
    //       if((this.usersInfo)[i].UserName == UserName){
    //         (this.usersInfo).splice(i,1,Userparam)
    //         this.setUsers(this.usersInfo);
    //         break;
    //       }
    //     }
    //   }else{
    //     console.log("用户信息不存在")
    //   }
    //  },
  },
})
