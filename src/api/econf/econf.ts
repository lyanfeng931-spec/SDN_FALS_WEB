import { defHttp } from '@/utils/http/axios'

export function getTreeNodeQuantityAlarmInfos(data: { groupId: string, treeNodeId: string }) {
  return defHttp.get({ url: `/econf/getTreeNodeQuantityAlarmInfos?GroupID=${data.groupId}&TreeNodeID=${data.treeNodeId}&HaveNotAlarm=false`,
  })
}

export function getQuantityAlarmInfos(data: any) {
  return defHttp.post({ url: '/econf/getQuantityAlarmInfos', data })
}

export function getAreaWithAlarm(data: any) {
  return defHttp.post({ url: '/econf/getAreaWithAlarm', data })
}

export function getStationWithAlarm(data: any) {
  return defHttp.post({ url: '/econf/getStationWithAlarm', data })
}

export function getAllLastHisAlarmInfo(params: any) {
  return defHttp.get({ url: '/econf/getAllLastHisAlarmInfo', params })
}

export function getQuantityAlarmCount(params: any) {
  return defHttp.get({ url: '/econf/getQuantityAlarmCount', params })
}

export function getInvalidQuantityInfos(params: any) {
  return defHttp.get({ url: '/econf/getInvalidQuantityInfos', params })
}

export function saveSvgImage(filename: string, data: any) {
  return defHttp.put({ url: `/econf/svg/saveSvgImage?SvgName=${filename}`, data, headers: { 'Content-Type': 'image/svg+xml;charset=utf-8' } })
}

export function renameRoomImage(data: any) {
  return defHttp.post({ url: '/econf/svg/renameRoomImage', data })
}

export function jsonToExcel(data: any) {
  return defHttp.post<never, Blob>({ url: '/econf/pwimage/jsonToExcel', data, responseType: 'blob' }, { isTransformResponse: false })
}

export function fetchTreeNode({ DataSetID, TreeNodeID, HaveChildData = false }: { DataSetID: string, TreeNodeID: string, HaveChildData?: boolean }) {
  return defHttp.get({ url: `/econf/getTreeNode?DataSetID=${DataSetID}&TreeNodeID=${TreeNodeID}&HaveExtraData=true&HaveChildData=${HaveChildData}` })
}

export function saveWebFile(filename: string, data: any) {
  return defHttp.put({ url: `/econf/webfile/saveWebFile?FileName=${filename}`, data })
}
