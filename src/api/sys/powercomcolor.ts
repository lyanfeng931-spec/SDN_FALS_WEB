import { defDSHttp } from '@/utils/http/axios';
import { AllPowerComColor, ColorResult } from './model/powercomAlarmColor';

enum Api {
  GetAllPowerComColorState = '/EAGLE_DS/getPowerComColorParams',
  PostAllPowerComColorState = '/EAGLE_DS/setPowerComColorParams',
}

export const getAllPowerComColorStateApi = () => {
  return defDSHttp.get<AllPowerComColor>({ url: Api.GetAllPowerComColorState });
};

export function postAllPowerComColorStateApi(params) {
  return defDSHttp.post<ColorResult>({
    url: Api.PostAllPowerComColorState,
    params,
  });
}
