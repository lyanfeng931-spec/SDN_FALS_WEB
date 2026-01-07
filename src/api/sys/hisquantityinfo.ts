import { defDSHttp } from '@/utils/http/axios';
import { HisquantityResult } from './model/hisquantityAlarmInfo';

enum Api {
  // GetAllPowerComColorState = '/EAGLE_DS/getPowerComColorParams',
  PostHisquantityinfoState = '/EAGLE_DS/getHisQuantityAlarmInfo',
}

// export const getAllPowerComColorStateApi = () => {
//   return defDSHttp.get<AllPowerComColor>({ url: Api.GetAllPowerComColorState });
// };

export function postHisquantityinfoApi(params) {
  return defDSHttp.post<HisquantityResult>({
    url: Api.PostHisquantityinfoState,
    params,
    timeout:params.InterfaceTimeOut*1000,
  });
}
