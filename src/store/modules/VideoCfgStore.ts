import { message } from 'ant-design-vue'
import { defineStore } from 'pinia'
import {
  AddDeviceInfo,
  AddRelateQuantity,
  ClePTZPreset,
  DelDeviceInfo,
  DelRelateQuantity,
  EditDeviceChannelInfo,
  EditDeviceInfo,
  EditRelateQuantity,
  GetAlarmRecordList,
  GetDeviceInfos,
  GetLiveVideoUrl,
  GetPresetName,
  GetRelateQuantity,
  GotoPTZPreset,
  RunDevice,
  SetPTZPreset,
  StopDevice,
} from '@/api/sys/VideoApi/Video'
import { ErrorHandle } from '@/common/common'

export const useEcameraStore = defineStore('ecamera', {
  state: () => ({
    CameraDeviceInfos: [] as any,
    CameraDeviceID: '',
    YZDRelateQuantitys: [] as any, // 预置点量关联列表
    VideoRtmpUrl: [] as any, // 视频流信息
    PTZPresetName: [] as any,
  }),
  getters: {
    GetCameraDeviceInfos(): [] {
      return this.CameraDeviceInfos
    },
    GetCameraDeviceID(): any {
      return this.CameraDeviceID
    },
    GetYZDRelateQuantitys(): any {
      return this.YZDRelateQuantitys
    },
    GetVideoRtmpUrl(): any {
      return this.VideoRtmpUrl
    },
    GetPresetName(): any {
      return this.PTZPresetName
    },
  },
  actions: {
    async loadConfig() {
      try {
        const res = await fetch('/config.json')
        return await res.json()
      } catch (err) {
        ErrorHandle(err)
      }
    },
    setCameraDeviceInfos(info) {
      this.CameraDeviceInfos = info
    },
    setYZDRelateQuantitys(info) {
      this.YZDRelateQuantitys = info
    },
    setVideoRtmpUrl(info) {
      this.VideoRtmpUrl = info
    },
    // 获取所有摄像设备
    async getCameraDeviceInfos() {
      const { IsUseVideo } = await this.loadConfig()
      if (!IsUseVideo)
        return

      try {
        const result = GetDeviceInfos()
        return result
      }
      catch (error) {
        message.error({ content: '摄像设备获取失败！！！', key: '1' })
      }
    },
    /** 添加删除编辑完之后要修改 之前获取的本地 摄像设备信息 */
    // 添加摄像设备
    async addCameraDevice(parpm) {
      try {
        const result = AddDeviceInfo(parpm)
        return result
      }
      catch (error) {
        console.log(error) // 处理错误
      }
    },
    // 删除摄像设备 更新本地摄像设备信息
    async delCameraDevice(parpm) {
      try {
        const result = DelDeviceInfo(parpm)
        return result
      }
      catch (error) {
        console.log(error) // 处理错误
      }
    },
    // 编辑当前摄像设备 更新本地摄像设备信息
    async editCameraDevice(parpm) {
      try {
        const result = EditDeviceInfo(parpm)
        return result
      }
      catch (error) {
        console.log(error) // 处理错误
      }
    },
    // 更新本地视频设备信息
    UpdateLocalCameraDeviceInfos(parpm, type) {
      if (type == 'Edit') {
        const { DeviceID, DeviceEnable, DeviceType, DeviceName, DeviceIPAddress, DevicePort, DeviceUsername, DevicePassword, DeviceDescribe } = parpm
        for (let i = 0; i < this.CameraDeviceInfos.length; i++) {
          if (this.CameraDeviceInfos[i].DeviceID == DeviceID) {
            this.CameraDeviceInfos[i].DeviceEnable = DeviceEnable
            this.CameraDeviceInfos[i].DeviceType = DeviceType
            this.CameraDeviceInfos[i].DeviceName = DeviceName
            this.CameraDeviceInfos[i].DeviceIPAddress = DeviceIPAddress
            this.CameraDeviceInfos[i].DevicePort = DevicePort
            this.CameraDeviceInfos[i].DeviceUsername = DeviceUsername
            this.CameraDeviceInfos[i].DevicePassword = DevicePassword
            this.CameraDeviceInfos[i].DeviceDescribe = DeviceDescribe
            this.setCameraDeviceInfos(this.CameraDeviceInfos)
            break
          }
        }
      }
      else if (type == 'Del') {
        const { DeviceID } = parpm
        for (let i = 0; i < this.CameraDeviceInfos.length; i++) {
          if (this.CameraDeviceInfos[i].DeviceID == DeviceID) {
            this.CameraDeviceInfos.splice(i, 1)
            this.setCameraDeviceInfos(this.CameraDeviceInfos)
            break
          }
        }
      }
    },
    // 存储当前点击的摄像设备ID
    SetCameraDeviceID(ID) {
      this.CameraDeviceID = ID
    },
    // 编辑通道信息
    async editChannel(parpm) {
      try {
        const result = EditDeviceChannelInfo(parpm)
        return result
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    // 运行摄像设备
    async runDevice(parpm) {
      try {
        const result = RunDevice(parpm)
        return result
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    // 停止摄像设备
    async stopDevice(parpm) {
      try {
        const result = StopDevice(parpm)
        return result
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    // 跳转预置位
    async goPTZPrest(parpm) {
      const { IsUseVideo } = await this.loadConfig()
      if (!IsUseVideo)
        return
      try {
        const result = GotoPTZPreset(parpm)
        return result
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    // 设置预置位
    async setPTZPreset(parpm) {
      try {
        const result = SetPTZPreset(parpm)
        return result
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    // 删除预置位
    async clePTZPreset(parpm) {
      try {
        const result = ClePTZPreset(parpm)
        return result
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    // 获取预置点关联量
    async getRelateQuantitys() {
      const { IsUseVideo } = await this.loadConfig()
      if (!IsUseVideo)
        return

      try {
        const result = GetRelateQuantity()
        return result
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    // 增加预置点关联量
    async addRelateQuantity(parpm) {
      try {
        const result = AddRelateQuantity(parpm)
        return result
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    // 修改预置点关联量
    async editRelateQuantity(parpm) {
      try {
        const result = EditRelateQuantity(parpm)
        return result
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    // 删除预置点关联量
    async delRelateQuantity(parpm) {
      try {
        const result = DelRelateQuantity(parpm)
        return result
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    // 获取视频播放地址
    async getLiveVideoUrl(parpm) {
      const { IsUseVideo } = await this.loadConfig()
      if (!IsUseVideo)
        return
      try {
        const result = GetLiveVideoUrl(parpm)
        return result
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    // 获取告警视频信息
    async getAlarmRecordList(parpm) {
      const { IsUseVideo } = await this.loadConfig()
      if (!IsUseVideo)
        return
      try {
        const result = GetAlarmRecordList(parpm)
        return result
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    // 获取预置点名称
    async GetPTZPresetName(parpm) {
      const { IsUseVideo } = await this.loadConfig()
      if (!IsUseVideo)
        return
      try {
        const res = await GetPresetName(parpm)
        this.SetPTZPresetName(res.result)
        return res
      }
      catch (error) {
        ErrorHandle(error)
      }
    },
    SetPTZPresetName(info) {
      this.PTZPresetName = info
    },
  },
})
