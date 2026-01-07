import { defDSHttp } from '@/utils/http/axios';
import {AllviewGroups} from '../model/usersCfg'

enum Api{
  GetGroupInfo = '/euser/groups',
  CreatNewGroup = '/euser/groups',
  DelGroupByid = '/euser/groups/',
  UpdGroupByid = '/euser/groups/',
}
interface Result {
  code: number;
  message: string;
  status: string;
}
//获取所有视图组信息
export const getAllgroupApi = () =>{
  return defDSHttp.get<AllviewGroups>({
    url:Api.GetGroupInfo,
  })
}
//创建新的视图组
export const CreatNewGroup = (params) =>{
  return defDSHttp.post<AllviewGroups>({
    url:Api.CreatNewGroup,
    params,
  })
}
//通过ID删除视图组
export const DelGroupByid = (groupid) =>{
  return defDSHttp.delete<Result>({
    url:Api.DelGroupByid + groupid,
  })
}
//根据id编辑视图组
export const UpdGroupByid = (groupid,params)=>{
  return defDSHttp.put<AllviewGroups>({
    url:Api.UpdGroupByid + groupid,
    params,
  })
}
