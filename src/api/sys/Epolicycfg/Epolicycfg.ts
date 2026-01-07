import { defHttp } from '@/utils/http/axios'

// 获取默认Python脚本
export function getDefaultPythonScript() {
  return defHttp.get({ url: '/epolicy/getDefaultPythonScript' })
}
// 获取策略模板信息
export function getTemplateInfos() {
  return defHttp.get({ url: '/epolicy/getTemplateInfos' })
}
// 根据ID获取策略模板信息
export function getTemplateInfosByID(ID) {
  return defHttp.get({ url: `/epolicy/getTemplateInfos?TemplateID=${ID}` })
}
// 增加策略模板信息
export function addTemplateInfo(data: any) {
  return defHttp.post({ url: '/epolicy/addTemplateInfo', data })
}
// 编辑策略模板信息
export function editTemplateInfo(data: any) {
  return defHttp.post({ url: '/epolicy/editTemplateInfo', data })
}
// 删除策略模板信息
export function delTemplateInfo(data: any) {
  return defHttp.post({ url: '/epolicy/delTemplateInfo', data })
}
// 获取策略实例信息
export function getInstancesInfos() {
  return defHttp.get({ url: '/epolicy/getInstancesInfos' })
}
// 根据ID获取策略实例信息
export function getInstancesInfosByID(ID) {
  return defHttp.get({ url: `/epolicy/getInstancesInfos?InstancesID=${ID}` })
}
// 增加策略实例信息
export function addInstancesInfo(data: any) {
  return defHttp.post({ url: '/epolicy/addInstancesInfo', data })
}
// 编辑策略实例信息
export function editInstancesInfo(data: any) {
  return defHttp.post({ url: '/epolicy/editInstancesInfo', data })
}
// 删除策略实例信息
export function delInstancesInfo(data: any) {
  return defHttp.post({ url: '/epolicy/delInstancesInfo', data })
}
// 查询历史信息
export function getHisResultInfos(data: any) {
  return defHttp.post({ url: '/epolicy/getHisResultInfos', data })
}
// 根据ID手动执行并保存历史
export function manualExecutionByID(ID: string) {
  return defHttp.get({ url: `/epolicy/manualExecution?InstancesID=${ID}` })
}
// 手动输入参数并测试执行
export function manualTestExecution(data: any) {
  return defHttp.post({ url: '/epolicy/manualTestExecution', data })
}
// 获取量信息
export function getQuantityInfosByInsID(data: any) {
  if (data === '') {
    return defHttp.get({ url: `/epolicy/getQuantityInfos/${data}` })
  }
  else {
    return defHttp.get({ url: `/epolicy/getQuantityInfos?InstancesID=${data}` })
  }
}
// 设置量信息
export function setQuantityInfos(data: any) {
  return defHttp.post({ url: '/epolicy/setQuantityInfos', data })
}

// 获取计算量历史数据
export function getHisDataInfos(data: any) {
  return defHttp.post({ url: '/epolicy/getHisDataInfos', data })
}
// 获取计算量历史告警
export function getHisAlarmInfos(data: any) {
  return defHttp.post({ url: '/epolicy/getHisAlarmInfos', data })
}
// 根据ID获取量信息
export function getQuantityInfosFormIDs(data: any, config: any = {}) {
  return defHttp.post({ url: '/epolicy/getQuantityInfosFormIDs', data, signal: config.signal })
}
// 根据ID获取量实时数据
export function getQRealDataInfos(data: any) {
  return defHttp.post({ url: '/epolicy/getQuantityRealDataInfos', data })
}
// 量告警确认
export function ackQuantityAlarms(data: any) {
  return defHttp.post({ url: '/epolicy/ackQuantityAlarms', data })
}
