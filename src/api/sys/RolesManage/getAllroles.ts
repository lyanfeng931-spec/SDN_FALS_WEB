import { defDSHttp } from '@/utils/http/axios';
import {AllRoles,functioninfos} from '../model/usersCfg'
interface Result {
  code: number;
  message: string;
  status: string;
  // bSuccess: boolean;
  // strErrorReason: string;
}
enum Api{
  GetAllfunctions = '/euser/functions',//获取所有功能点
  GetRolesInfo = '/euser/roles',//获取所有角色
  CreatnewRole = '/euser/roles',//添加新角色
  DelRole = '/euser/roles/',//删除角色
  PutRole = '/euser/roles/',//更新角色
  Getfunction = '/euser/roles/'//通过角色ID获取对应角色功能点
}
//获取所有功能点
export const getAllfunctions = () =>{
  return defDSHttp.get<functioninfos>({
    url:Api.GetAllfunctions,
  })
}
//获取所有用户信息
export const getAllRolesApi = () =>{
  return defDSHttp.get<AllRoles>({
    url:Api.GetRolesInfo,
  })
}
// 创建新角色
export const CreatNewRole = (params) =>{
  return defDSHttp.post<AllRoles>({
    url: Api.CreatnewRole,
    params,
  });
}
//删除角色
export const DelRole =(RoleID) =>{
  return defDSHttp.delete<Result>({
    url:Api.DelRole + RoleID,
  })
}
//更新角色
export const PutRole = (RoleID,params) =>{
  return defDSHttp.put<AllRoles>({
    url:Api.PutRole + RoleID,
    params,
  })
}
//根据角色Id获取功能点
export const GetfunctionByid = (RoleID) =>{
  return defDSHttp.get<AllRoles>({
    url:Api.Getfunction + RoleID,
  })
}
