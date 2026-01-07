import { defHttp } from '@/utils/http/axios'

export function getEcuApplicationInfo() {
  return defHttp.get({ url: '/ecu/getApplicationInfo' })
}
export function getEconfApplicationInfo() {
  return defHttp.get({ url: '/econf/getApplicationInfo' })
}
export function getEuserApplicationInfo() {
  return defHttp.get({ url: '/euser/getApplicationInfo' })
}
export function getEcamerafApplicationInfo() {
  return defHttp.get({ url: '/ecamera/getApplicationInfo' })
}
export function getEpolicyfApplicationInfo() {
  return defHttp.get({ url: '/epolicy/getApplicationInfo' })
}
export function getApplicationInfo() {
  return defHttp.get({ url: '/eautopi/getApplicationInfo' })
}
