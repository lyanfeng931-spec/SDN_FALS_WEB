import type { getMenuListResultModel } from './model/menuModel'
import { defHttp } from '@/utils/http/axios'

enum Api {
  GetMenuList = '/basic-api/getMenuList',
}

/**
 * @description: Get user menu based on id
 */

export function getMenuList() {
  return defHttp.get<getMenuListResultModel>({ url: Api.GetMenuList })
}
