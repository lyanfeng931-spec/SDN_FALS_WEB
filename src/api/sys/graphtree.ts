import type { ErrorMessageMode } from '/#/axios'
import type { SvgJson, SvgResult } from './model/getsvgData'
import type { TreeNodeStateType } from './system.model'
import { defHttp } from '@/utils/http/axios'

export interface TreeNodeState {
  DataSetID: string
  TreeNodeID: string
  TreeNodeState: TreeNodeStateType
  TreeNodeStateString: string
  TreeNodeRefObjectID: string
  TreeNodePictureFile: string
}

/**
 * @description: Get GraphTree Info
 */

// export function getAllTreeNodeStateApi() {
//   return defHttp.get<AllGraphTreeApiResult>({ url: '/EAGLE_DS/getAllTreeNodeState?HaveExtraData=true' })
// }

export function getSvgData(data: SvgJson, mode: ErrorMessageMode = 'modal') {
  return defHttp.post<SvgResult>(
    {
      url: '/EAGLE_DS/getNodesStateByNodesID',
      data,
    },
    {
      errorMessageMode: mode,
    },
  )
}

// export function postAllTreeNodeStateApi(data: any) {
//   return defHttp.post<TreeResult>({
//     url: Api.PostAllTreeNodeState + dispositionid,
//     data,
//     headers: {
//       'Content-Type': 'application/json,',
//     },
//   })
// }
// export function getStationExtraDataApi(objid) {
//   return defHttp.get<TreeResult>({
//     url: `${Api.GetStationExtraData}?StationID=${objid}`,
//   })
// }
// export function setStationExtraDataApi(objid, judgment, params) {
//   return defHttp.post<TreeResult>({
//     url: `${Api.SetStationExtraData}?StationID=${objid}&DeleteExtraData=${judgment}`,
//     params,
//   })
// }

// 配置管理(manageconfig)
// 获取全部树节点信息
export function getAllTreeNodes(DataSetID: string) {
  return defHttp.get({ url: `/econf/getAllTreeNodes?DataSetID=${DataSetID}&HaveExtraData=true` })
}
// 删除树节点信息
export function delTreeNode(DataSetID: string, TreeNodeID: string) {
  return defHttp.get({ url: `/econf/delTreeNode?DataSetID=${DataSetID}&TreeNodeID=${TreeNodeID}` })
}
// 增加树节点信息
export function addTreeNode(data: any) {
  return defHttp.post({ url: `/econf/addTreeNode?HaveExtraData=true`, data })
}
// 修改树节点信息
export function editTreeNode(data: any) {
  return defHttp.post({ url: `/econf/editTreeNode?HaveExtraData=true`, data })
}
// 批量修改树节点资源信息
export function editMultiTreeNodeResData(data: any) {
  return defHttp.post({ url: '/econf/editMultiTreeNodeResData', data })
}
// 设置树节点映射量
export function setRelateQuantity(data: any) {
  return defHttp.post({ url: '/econf/setRelateQuantitys', data })
}
// 获取树节点映射量
export function getRelateQuantity(DataSetID: string, TreeNodeID: string, config: any = {}) {
  return defHttp.get({ url: `/econf/getRelateQuantitys?DataSetID=${DataSetID}&TreeNodeID=${TreeNodeID}`, signal: config.signal })
}
// 根据树节点ID获取状态
export function getTreeNodeStates(data: any) {
  return defHttp.post<TreeNodeState[]>({ url: '/econf/getTreeNodeStates', data })
}
// 获取采集单元映射量ID
export function getCURelateQuantity(DataSetID: string, CUID: string) {
  return defHttp.get({ url: `/econf/getCURelateQuantitys?DataSetID=${DataSetID}&CUID=${CUID}` })
}
// 获取设备映射量ID
export function getDeviceRelateQuantity(DataSetID: string, DeviceID: string) {
  return defHttp.get({ url: `/econf/getDeviceRelateQuantitys?DataSetID=${DataSetID}&DeviceID=${DeviceID}` })
}

// 根据组ID获取全部树节点信息报告
export function getReportAllTreeNodes(ID: string, data: any) {
  return defHttp.post({ url: `/econf/getReportAllTreeNodes?DataSetID=${ID}`, data, responseType: 'blob' })
}
// 根据组ID获取全部树节点信息报告异步
export function getReportAllTreeNodesAsync(ID: string, data: any) {
  return defHttp.post({ url: `/econf/getReportAllTreeNodes?Async=true&DataSetID=${ID}`, data })
}
// 根据组ID获取全部树节点下面告警量信息报告
export function getReportTreeNodeQuantityAlarmInfos(ID: string, data: any) {
  return defHttp.post({ url: `/econf/getReportTreeNodeQuantityAlarmInfos?DataSetID=${ID}`, data, responseType: 'blob' })
}
// 根据组ID获取全部树节点下面告警量信息报告异步
export function getReportTreeNodeQuantityAlarmInfosAsync(ID: string, data: any) {
  return defHttp.post({ url: `/econf/getReportTreeNodeQuantityAlarmInfos?Async=true&DataSetID=${ID}`, data })
}
// 获取异步报告结果
export function getReportAsyncResult(DataSetID: string) {
  return defHttp.get({ url: `/econf/getReportAsyncResult?ReportUUID=${DataSetID}`, responseType: 'blob' })
}
// 蓄电池备电时间
export function getDeviceBatteryDurationTime(DataSetID: string) {
  return defHttp.get({ url: `/econf/getDeviceBatteryDurationTime?DataSetID=${DataSetID}` })
}
// 蓄电池负载率
export function getDeviceLoadRate(DataSetID) {
  return defHttp.get({ url: `/econf/getDeviceLoadRate?DataSetID=${DataSetID}` })
}
// 24小时极值
export function getTwentyFourExtremeValues(data: any) {
  return defHttp.post({ url: '/econf/getTwentyFourExtremeValues?IncludeHisData=false', data })
}
// 获取量和树节点关联信息
export function getQuantityRelateTreeNodeInfo(DataSetID: string, QuantityID: string) {
  return defHttp.get({ url: `/econf/getQuantityRelateTreeNodeInfo?DataSetID=${DataSetID}&QuantityID=${QuantityID}` })
}
// 克隆树节点
export function cloneTreeNode(data: any) {
  return defHttp.post({ url: '/econf/cloneTreeNode', data })
}
// 获取量和树节点关联信息
export function getStorageBatteryStateCount(DataSetID, TreeNodeID) {
  return defHttp.get({ url: `/econf/getStorageBatteryStateCount?DataSetID=${DataSetID}&TreeNodeID=${TreeNodeID}` })
}
