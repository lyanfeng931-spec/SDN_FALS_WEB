import { defDSHttp } from '@/utils/http/axios';
import { Result } from '@/api/sys/model/quantityAlarmInfo'

enum Api {
  PostAllQuantityInfoState = '/EAGLE_DS/ackQuantityAlarmInfo',
  PostAllChannelInfoState = '/EAGLE_DS/ackChannelAlarmInfo',
}

export function postAllQuantityInfoStateApi(params) {
  return defDSHttp.post<Result>({
    url: Api.PostAllQuantityInfoState,
    params,
  });
}

export function postAllChannelInfoStateApi(params) {
  return defDSHttp.post<Result>({
    url: Api.PostAllChannelInfoState,
    params,
  });
}
