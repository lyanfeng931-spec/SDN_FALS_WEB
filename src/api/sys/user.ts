import type { UploadFileParams } from '/#/axios'
import type { LoginParams } from './model/userModel'
import type { Dataset } from '@/views/powercomweb/userCfg/dataset/type'
import { defHttp } from '@/utils/http/axios'

export function setSMSInfo(params: any) {
  return defHttp.post({ url: '/euser/esms/setUserInfo', params })
}

export function getSMSInfo() {
  return defHttp.get({ url: '/euser/esms/getUserInfos' })
}

export function loginApi(params: LoginParams) {
  return defHttp.post({ url: '/euser/login', params })
}
export function LoginImage(params: LoginParams) {
  return defHttp.post({ url: '/euser/image/recognizeUserImage', params })
}

export function validateFace(data: UploadFileParams) {
  return defHttp.uploadFile({ url: '/euser/image/recognizeUserImage' }, data)
}

export function fetchDataSets() {
  return defHttp.get<Dataset[]>({ url: '/euser/getDataSets' })
}

export function addDataSet(data: Dataset) {
  return defHttp.post({ url: '/euser/addDataSet', data })
}

export function editDataSet(data: Dataset) {
  return defHttp.post({ url: '/euser/editDataSet', data })
}

export function deleteDataSet(data: any) {
  return defHttp.post({ url: '/euser/delDataSet', data })
}
