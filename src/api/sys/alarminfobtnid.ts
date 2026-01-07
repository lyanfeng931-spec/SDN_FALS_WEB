import type { AllAlarmBTNIDResult } from './model/allAlarmInfoBTNID'
import axios from 'axios'
import { defDSHttp, defHttp } from '@/utils/http/axios'
import { dispositionid } from '@/views/powercomweb/monitorsystem/components/Infoshow'

enum Api {
  GetAllPowerComColorState = '/EAGLE_DS/getAlarmInfoByTreeNodeID?TreeNodeID=',
}

export function getAllAlarmInfoBTNIDStateApi() {
  if (dispositionid == undefined) {
    return defDSHttp.get<AllAlarmBTNIDResult>({ url: `${Api.GetAllPowerComColorState}000` })
  }
  else {
    return defDSHttp.get<AllAlarmBTNIDResult>({
      url: Api.GetAllPowerComColorState + dispositionid,
    })
  }
}
export function getCurrentNodeAlarmInfo(id) {
  return defHttp.get({ url: Api.GetAllPowerComColorState + id })
}
