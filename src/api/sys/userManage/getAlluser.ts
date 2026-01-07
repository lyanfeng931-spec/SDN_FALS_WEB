import type { AllUser } from '../model/usersCfg'
import { defHttp } from '@/utils/http/axios'

// 获取所有用户信息
export function getAllUser() {
  return defHttp.get<AllUser>({ url: '/euser/getUsers' })
}

// 获取用户组
export function getAllUserGroup() {
  return defHttp.get<AllUser>({ url: '/euser/getGroups' })
}

// 增加用户组
export function addUserGroup(data: any) {
  return defHttp.post({ url: '/euser/addGroup', data })
}

// 编辑用户组
export function editUserGroup(data: any) {
  return defHttp.post({ url: '/euser/editGroup', data })
}

// 删除用户组
export function delUserGroup(data: any) {
  return defHttp.post({ url: '/euser/delGroup', data })
}

// 添加用户
export function addUserInfo(data: any) {
  return defHttp.post({ url: '/euser/addUser', data })
}

// 编辑用户
export function editUserInfo(data: any) {
  return defHttp.post({ url: '/euser/editUser', data })
}

// 删除用户
export function delUserInfo(data: any) {
  return defHttp.post({ url: '/euser/delUser', data })
}

// 修改密码
export function EditPassword(data: any) {
  return defHttp.post({ url: '/euser/changePassword', data })
}

// 获取功能类型信息
export function getFunctionTypes() {
  return defHttp.get<AllUser>({ url: '/euser/getFunctionTypes' })
}

// 获取日志信息
export function getLogInfos(data: any) {
  return defHttp.post({ url: '/euser/getLogInfos', data })
}

// 创建新用户
export function createNewUser(data: any) {
  return defHttp.post<AllUser>({ url: '/euser/users', data })
}

// 更新用户信息
export function updateUser(userName: string, data: any) {
  return defHttp.put<AllUser>({ url: `/euser/users/${userName}`, data })
}

// 根据name获取用户信息
export function getUserByName(userName: string) {
  return defHttp.get<AllUser>({ url: `/euser/users/${userName}` })
}

// 根据用户名删除用户
export function delUserByName(UserName) {
  return defHttp.delete({ url: `/euser/users/${UserName}` })
}
