import { defHttp } from '@/utils/http/axios'

/**
 * @description: Get user menu based on id
 */

// 获取采集单元信息
export function getCollectUnit() {
  return defHttp.get({ url: '/ecu/getCollectUnits' })
}

// 配置采集单元信息
export function setCollectUnit(data: any) {
  return defHttp.post({ url: '/ecu/setCollectUnit', data })
}

// 启动采集单元
export function runCollectUnit(data: any) {
  return defHttp.post({ url: '/ecu/runCollectUnit', data })
}

// 停止采集单元
export function stopCollectUnit(data: any) {
  return defHttp.post({ url: '/ecu/stopCollectUnit', data })
}

// 获取采集单元设备信息
export function getDevice(id: string) {
  return defHttp.get({ url: `/ecu/getDeviceInfos?CUID=${id}` })
}

// 获取设备量信息
export function getQuantity(deviceId: string) {
  return defHttp.get({ url: `/ecu/getQuantityInfos?DeviceID=${deviceId}` })
}

// 获取当前屏蔽量
export function getClockQuantity(CUID = '', DeviceID = '') {
  return defHttp.get({ url: `/ecu/getQuantityInfos?CUID=${CUID}&DeviceID=${DeviceID}&OnlyShield=true` })
}

// 根据量ID获取量信息
export function getQuantityInfosFormIDs(data: any, config: any = {}) {
  return defHttp.post({ url: '/ecu/getQuantityInfosFormIDs', data, signal: config.signal })
}

export type QuantityState = 'UNKNOWN' | 'CRITICAL' | 'MAJOR' | 'MINOR' | 'HINT' | 'CLEAR'

export interface QuantityRealData {
  QuantityState: QuantityState
  QuantityValue: number
  QuantityID: string
  QuantityAlarmAckFlag: boolean
  [x: string]: any
}

// 获取量实时数据及状态
export function getRealData(data: any, config: any = {}) {
  return defHttp.post<QuantityRealData[]>({ url: '/ecu/getQuantityRealDataInfos', data, signal: config.signal })
}

// 获取量的门限信息
export function setThreshold(data: any) {
  return defHttp.post({ url: '/ecu/setThreshold', data })
}
// 校时
export function checkTime(data: any) {
  return defHttp.post({ url: '/ecu/CheckTime', data })
}
// 获取历史数据
export function getHisDataInfos(data: any) {
  return defHttp.post({ url: '/ecu/getHisDataInfos', data })
}
export function getMultipleHisDataInfos(data: any) {
  return defHttp.post({ url: '/ecu/getMultipleHisDataInfos', data })
}
// 发送遥控
export function sendRemoteControl(data: any) {
  return defHttp.post({ url: '/ecu/sendRemoteControl', data })
}
// 发送遥调
export function sendRemoteAdjustment(data: any) {
  return defHttp.post({ url: '/ecu/sendRemoteAdjustment', data })
}

// 获取历史告警
export function getHisAlarmInfos(data: any) {
  return defHttp.post({ url: '/ecu/getHisAlarmInfos', data })
}
// 量告警确认
export function ackQuantityAlarms(data: any) {
  return defHttp.post({ url: '/ecu/ackQuantityAlarms', data })
}

// 获取当前告警量信息
export function getQuantityAlarmInfos(cuID, deviceID) {
  return defHttp.get({ url: `/ecu/getQuantityAlarmInfos?CUID=${cuID}&DeviceID=${deviceID}` })
}
// 获取当前通信状态
export function getCommunicationStateInfos(CUID, deviceID) {
  return defHttp.get({ url: `/ecu/getCommunicationStateInfos?CUID=${CUID}&DeviceID=${deviceID}` })
}
// 通信状态确认
export function ackCommunicationState(data: any) {
  return defHttp.post({ url: '/ecu/ackCommunicationState', data })
}
// 获取历史CU通信状态
export function getHisCUStateInfos(data: any) {
  return defHttp.post({ url: '/ecu/getHisCUStateInfos', data })
}
// 获取历史设备通信状态
export function getHisDeviceStateInfos(data: any) {
  return defHttp.post({ url: '/ecu/getHisDeviceStateInfos', data })
}
// 设置设备信息
export function setDeviceInfos(data: any) {
  return defHttp.post({ url: '/ecu/setDeviceInfos', data })
}
// 设置量信息
export function setQuantityInfos(data: any) {
  return defHttp.post({ url: '/ecu/setQuantityInfos', data })
}
// 获取采集单元信息报告
export function getReportCollectUnits(data: any) {
  return defHttp.post({ url: '/ecu/getReportCollectUnits', data })
}
// 获取采集单元信息报告异步
export function getReportCollectUnitsAsync(data: any) {
  return defHttp.post({ url: '/ecu/getReportCollectUnits?Async=true', data })
}
// 获取设备信息报告
export function getReportDeviceInfos(CUID, data) {
  return defHttp.post({ url: `/ecu/getReportDeviceInfos?CUID=${CUID}`, data, responseType: 'blob' })
}
// 获取设备信息报告异步
export function getReportDeviceInfosAsync(CUID, data) {
  return defHttp.post({ url: `/ecu/getReportDeviceInfos?Async=true&CUID=${CUID}`, data })
}
// 获取量信息报告
export function getReportQuantityInfos(CUID, data) {
  return defHttp.post({ url: `/ecu/getReportQuantityInfos?CUID=${CUID}`, data, responseType: 'blob' })
}
// 获取量信息报告异步
export function getReportQuantityInfosAsync(CUID, DeviceID, data) {
  return defHttp.post({ url: `/ecu/getReportQuantityInfos?Async=true&CUID=${CUID}&DeviceID=${DeviceID}`, data })
}
// 获取历史量告警信息报告
export function getReportHisAlarmInfos(data: any) {
  return defHttp.post({ url: '/ecu/getReportHisAlarmInfos', data, responseType: 'blob' })
}
// 获取历史量告警信息报告异步
export function getReportHisAlarmInfosAsync(data: any) {
  return defHttp.post({ url: '/ecu/getReportHisAlarmInfos?Async=true', data })
}
// 获取历史量数据信息报告
export function getReportHisDataInfos(data: any) {
  return defHttp.post({ url: '/ecu/getReportHisDataInfos', data, responseType: 'blob' })
}
// 获取历史量数据信息报告异步
export function getReportHisDataInfosAsync(data: any) {
  return defHttp.post({ url: '/ecu/getReportHisDataInfos?Async=true', data })
}
// 获取异步报告结果
export function getReportAsyncResult(ReportUUID) {
  return defHttp.get({ url: `/ecu/getReportAsyncResult?ReportUUID=${ReportUUID}`, responseType: 'blob' })
}
// 获取历史量屏蔽
export function getHisQuantityShieldInfos(data: any) {
  return defHttp.post({ url: '/ecu/getHisQuantityShieldInfos', data })
}
// 获取计算量方法CUID=ECU_00037&DeviceID=ECU_00037@90@0000&QuantityID=ECU_00037@90@00@00@0003
export function getQuantityComputeMethodInfo(CUID: string, DeviceID: string, QuantityID: string) {
  return defHttp.get({ url: `/ecu/getQuantityComputeMethodInfo?CUID=${CUID}&DeviceID=${DeviceID}&QuantityID=${QuantityID}` })
}
// 设置计算量方法
export function setQuantityComputeMethodInfo(data: any) {
  return defHttp.post({ url: '/ecu/setQuantityComputeMethodInfo', data })
}
// 批量设置计算量方法
export function setQuantityComputeMethodInfos(data: any) {
  return defHttp.post({ url: '/ecu/setQuantityComputeMethodInfos', data })
}
// 设置量屏蔽
export function setQuantityShieldInfos(data: any) {
  return defHttp.post({ url: '/ecu/setQuantityShieldInfos', data })
}
// 运行多个采集单元
export function runCollectUnits(data: any) {
  return defHttp.post({ url: '/ecu/runCollectUnits', data })
}
// 停止多个采集单元
export function stopCollectUnits(data: any) {
  return defHttp.post({ url: '/ecu/stopCollectUnits', data })
}

// 蓄电池核容开始生成报告
export function batteryStartReport(data: { id: string }) {
  return defHttp.get({ url: `/ecu/Battery/BatteryStartReport?id=${data.id}` })
}

// 蓄电池核容获取报告列表
export function getBatteryCapacityReport(data: { id: string }) {
  return defHttp.get({ url: `/ecu/Battery/GetBatteryCapacityReport?id=${data.id}` })
}

// 蓄电池核容获取Excel报告
export function getBatteryCapacityExcelReport(data: { id: string, filename: string, list: any[] }) {
  return defHttp.post<never, Blob>({ url: `/ecu/Battery/GetBatteryCapacityExcelReport?id=${data.id}&filename=${data.filename}`, data: data.list, responseType: 'blob' })
}

// 获取USB KEY是否存在
export function getUsbKeyState() {
  return defHttp.get({ url: `/ecu/Battery/GetUsbKeyState` })
}

// 蓄电池核容获工作状态
export function getBatteryCapacityWorkStates() {
  return defHttp.post({ url: `/ecu/Battery/GetBatteryCapacityWorkStates` })
}
