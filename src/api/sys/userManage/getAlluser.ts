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

// 获取照片列表 GetUserImages
export function getUserImage(userName: string) {
  return defHttp.get({ url: `/euser/image/getUserImages?UserName=${userName}` })
}

// 根据图片ID删除照片 DelUserImageBYID
export function delUserImage(userName: string, id: string) {
  return defHttp.get({ url: `/euser/image/delUserImage?UserName=${userName}&image_id=${id}` })
}

// 删除所有照片 DelUserImage
export function delAllImage(data: any) {
  return defHttp.get({ url: `/euser/image/delUserImage?UserName=${data}` })
}

// 用户增加照片 AddUserImage
export function addImage(data: any, userName: string) {
  // return defHttp.post({ url: `/euser/image/addUserImage?UserName=${userName}`, data })
  return defHttp.uploadFile({ url: `/euser/image/addUserImage?UserName=${userName}` }, data)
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

// 根据用户名添加照片
export function addPhotoByName(userName: string, data: any) {
  return defHttp.post<AllUser>({ url: `/euser/users/image/${userName}`, data })
}

// 根据用户名删除照片
export function delPhotoByName(userName: string, data: any) {
  return defHttp.delete<AllUser>({ url: `/euser/users/image/${userName}`, data })
}

// 根据用户名获取照片列表
export function getPhotolistByUserName(userName: string) {
  return defHttp.get({ url: `/euser/users/image/${userName}` })
}
