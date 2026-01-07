import type { SystemConfig } from './system.model'
import { defHttp } from '@/utils/http/axios'

export function getSystemConfig() {
  return defHttp.get<SystemConfig>({ url: '/econf/getSystemConfig' })
}

export function setSystemConfig(data: SystemConfig) {
  return defHttp.post({ url: '/econf/setSystemConfig', data })
}
