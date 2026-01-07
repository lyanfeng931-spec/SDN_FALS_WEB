import { defDSHttp } from '@/utils/http/axios';
import {CurrentAlarmInfo} from './model/getAlarmInfo'
enum Api{
  getSystemCurrentAlarmInfo = '/EAGLE_DASHBOARD/getSystemCurrentAlarmInfo',
}
export const getCurrentAlarmInfoApi = () => {
  return defDSHttp.get<CurrentAlarmInfo>({ url: Api.getSystemCurrentAlarmInfo});
};
