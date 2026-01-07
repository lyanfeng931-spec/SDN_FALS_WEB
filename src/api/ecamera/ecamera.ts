import type { RelateQuantity } from './ecamera.model'
import { defHttp } from '@/utils/http/axios'

export function getRelateQuantity(DeviceID = '') {
  return defHttp.get<RelateQuantity[]>({ url: `/ecamera/getRelateQuantitys?DeviceID=${DeviceID}` })
}
