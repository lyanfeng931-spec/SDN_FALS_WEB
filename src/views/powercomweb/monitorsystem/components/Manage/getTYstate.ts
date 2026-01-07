import { defDSHttp } from '@/utils/http/axios';
import {YTstates} from './YTcfg'
enum Api{
  GetRemoteAdjustment = '/EAGLE_DS/getRemoteAdjustment',//获取遥调状态
  SendRemoteAdjustment = 'EAGLE_DS/sendRemoteAdjustment',//发送遥调状态
  SendRemoteControl = '/EAGLE_DS/sendRemoteControl',//发送遥控
}
import axios from 'axios';

export const GetTYstates = (params) =>{
  return defDSHttp.post<YTstates>({
    url:Api.GetRemoteAdjustment,
    params,
  })
}
export const SendTYstates = (params) =>{
  return axios.post(
    Api.SendRemoteAdjustment,
    params,
  )
}
export const SendTKstates = (param) => {
  return axios.post(
    Api.SendRemoteControl,
    param,
  );
};
