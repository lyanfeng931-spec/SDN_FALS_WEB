import { defHttp } from '@/utils/http/axios'

// 获取摄像设备
export function GetDeviceInfos() {
  return defHttp.get({ url: '/ecamera/getDeviceInfos?HaveChannelInfo=true' })
}
// 增加摄像设备
export function AddDeviceInfo(data: any) {
  return defHttp.post({ url: '/ecamera/addDeviceInfo', data })
}
// 编辑摄像设备
export function EditDeviceInfo(data: any) {
  return defHttp.post({ url: '/ecamera/editDeviceInfo', data })
}
// 删除摄像设备
export function DelDeviceInfo(data: any) {
  return defHttp.post({ url: '/ecamera/delDeviceInfo', data })
}
// 编辑通道信息
export function EditDeviceChannelInfo(data: any) {
  return defHttp.post({ url: '/ecamera/editDeviceChannelInfo', data })
}
// 运行摄像设备
export function RunDevice(data: any) {
  return defHttp.post({ url: '/ecamera/runDevice', data })
}
// 停止摄像设备
export function StopDevice(data: any) {
  return defHttp.post({ url: '/ecamera/stopDevice', data })
}
// 跳转预置位
export function GotoPTZPreset(data: any) {
  return defHttp.post({ url: '/ecamera/gotoPTZPreset', data })
}

// 设置预置位
export function SetPTZPreset(data: any) {
  return defHttp.post({ url: '/ecamera/setPTZPreset', data })
}
// 删除预置位
export function ClePTZPreset(data: any) {
  return defHttp.post({ url: '/ecamera/clePTZPreset', data })
}
// 获取预置点关联数量
export function GetRelateQuantity() {
  return defHttp.get({ url: '/ecamera/getRelateQuantitys' })
}
// 增加预置点关联
export function AddRelateQuantity(data: any) {
  return defHttp.post({ url: '/ecamera/addRelateQuantitys', data })
}
// 修改预置点关联
export function EditRelateQuantity(data: any) {
  return defHttp.post({ url: '/ecamera/editRelateQuantitys', data })
}
// 删除预置点关联
export function DelRelateQuantity(data: any) {
  return defHttp.post({ url: '/ecamera/delRelateQuantitys', data })
}
// 获取视频播放地址
export function GetLiveVideoUrl(data: any) {
  return defHttp.post({ url: '/ecamera/getLiveVideoRtmpUrl', data })
}
// 获取报警录像列表
export function GetAlarmRecordList(data: any) {
  return defHttp.post({ url: '/ecamera/getAlarmRecordVideos', data })
}
// 获取预置点名称

export function GetPresetName(data: any) {
  return defHttp.post({ url: '/ecamera/getPTZPresetName', data })
}
