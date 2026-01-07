import { defDSHttp } from '@/utils/http/axios';
interface Result {
  code: number;
  message: string;
  type: string;
  result:{
    QuantityID:string;
    PreQuantityNum:string;
    BeginTime:string;
    EndTime:string;
    PreHDSeq:[
      {
        PreQuantityNum:string,
        PreQuantityValue:number,
        FirstTime:string,
        RepeatCount:number,
        TimeInterval:number,
        LastTime:string,
      }
    ]
  }
}
enum Api {
  HisQuantityDataInfo = '/EAGLE_DS/getHisQuantityDataInfo',
}
export function postHisQuantityDataInfo(params){
  return defDSHttp.post<Result>({
    url: Api.HisQuantityDataInfo,
    params,
  });
}
