import type { RPAInfo } from './type'
import { defHttp } from '@/utils/http/axios'

// 获取巡检功能信息
export function getAvailablePatrolInspectionFunctionInfos() {
  return defHttp.get({ url: '/eautopi/getAvailablePatrolInspectionFunctionInfos' })
}
// 获取巡检功能信息
export function getPatrolInspectionInfos(data: any) {
  return defHttp.get<RPAInfo[]>({ url: '/eautopi/getPatrolInspectionInfos', params: data })
}
export function addPatrolInspectionInfo(data: any) {
  return defHttp.post({ url: '/eautopi/addPatrolInspectionInfo', data })
}
export function editPatrolInspectionInfo(data: any) {
  return defHttp.post({ url: '/eautopi/editPatrolInspectionInfo', data })
}
export function delPatrolInspectionInfo(data: any) {
  return defHttp.post({ url: '/eautopi/delPatrolInspectionInfo', data })
}
export function enablePatrolInspectionInfo(data: any) {
  return defHttp.post({ url: '/eautopi/enablePatrolInspectionInfo', data })
}
export function getHisPatrolInspectionJson(DID: string, PIID: string, FNAME: string) {
  return defHttp.get({ url: `/eautopi/getHisPatrolInspectionJson?DID=${DID}&PIID=${PIID}&FNAME=${FNAME}&FTYPE=Summarys` })
}
export function getHisPatrolInspectionJsonExcel(DID: string, PIID: string, FNAME: string) {
  return defHttp.get<never, Blob>(
    { url: `/eautopi/getHisPatrolInspectionJson?DID=${DID}&PIID=${PIID}&FNAME=${FNAME}&FTYPE=Excel`, responseType: 'blob' },
    { isTransformResponse: false },
  )
}
export function manualPatrolInspectionInfo(data: any) {
  return defHttp.post({ url: '/eautopi/manualPatrolInspectionInfo', data })
}
export function delHisPatrolInspectionFiles(data: any) {
  return defHttp.post({ url: '/eautopi/delHisPatrolInspectionFiles', data })
}

export function setReviewState(data: any) {
  return defHttp.post({ url: '/eautopi/setReviewState', data })
}
