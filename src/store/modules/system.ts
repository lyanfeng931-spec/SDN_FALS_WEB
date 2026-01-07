import type { ChannelColorConfig, ColorConfig, SystemConfig } from '@/api/sys/system.model'
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getSystemConfig, setSystemConfig } from '@/api/sys/system'
import { ErrorHandle } from '@/common/common'
import { getToken } from '@/utils/auth'

const defaultConfig = {
  modelurlDes: '3d机房路径',
  modelurl: 'http://10.10.25.251:9100/project/eagle3d/',
  AMsocketUrlDes: '采集管理ws',
  AMsocketUrl: '/ecu/ws',
  ECONF_socketUrlDes: '配置管理ws',
  ECONF_socketUrl: '/econf/ws',
  EcameraWebSocketDes: '视频管理ws',
  EcameraWebSocket: '/ecamera/ws',
  IsUseRPADes: '是否使用自动巡检功能true为使用,false为不使用',
  IsUseRPA: true,
  IsUseEpolicyDes: '是否使用策略管理功能true为使用,false为不使用',
  IsUseEpolicy: true,
  IsUseVideoDes: '是否使用视频管理功能true为使用,false为不使用',
  IsUseVideo: true,
  JKDataRefreshTimeDes: '监控数据量列表刷新时间 单位秒(s)',
  JKDataRefreshTime: 60,
  LoginTokenTimeDes: '用户登录系统在线时长 单位秒(s) 超时后接口不可再调用需要退出重新登陆系统',
  LoginTokenTime: 3600000,
  InterfaceTimeoutDes: '接口超时时间 单位毫秒(ms) 默认20秒',
  InterfaceTimeout: 20000,
  SystemNameDes: '系统名称',
  SystemName: '国网冀北电力信息通信分公司',
  Is3DRoomShow: true,
  isUse2DMap: true,
  DrawioOrigin: 'http://10.10.25.30:8080',
}

type Config = typeof defaultConfig

export const useSystemStore = defineStore('system', () => {
  const colors = ref<ColorConfig[]>([])
  const channelColors = ref<ChannelColorConfig[]> ([])
  const serviceConfig = ref<Config>(defaultConfig)

  async function loadServiceConfig() {
    const res = await fetch('/config.json')
    const data = await res.json()
    serviceConfig.value = data
  }

  async function getSystemColorConfig() {
    try {
      const { result } = await getSystemConfig()
      colors.value = result.Colors
      channelColors.value = result.ChannelColors
    } catch (err) {
      ErrorHandle(err)
    }
  }

  async function setSystemColorConfig(data: SystemConfig) {
    try {
      await setSystemConfig(data)
      await getSystemColorConfig()
    }
    catch (err) {
      ErrorHandle(err)
    }
  }

  /**
   * @param state 状态
   * @returns 颜色，默认为黑色
   */
  function getColorByState(state: string): string {
    return colors.value.find(item => item.TreeNodeState === state)?.TreeNodeStateColor || '#000'
  }

  async function init() {
    await loadServiceConfig()
    if (getToken()) {
      await getSystemColorConfig()
    }
  }

  return {
    colors,
    channelColors,
    serviceConfig,
    getSystemColorConfig,
    setSystemColorConfig,
    getColorByState,
    init,
  }
})
