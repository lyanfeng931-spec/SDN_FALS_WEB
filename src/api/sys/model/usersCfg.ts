export interface functioninfos{//功能点数据类型
  FunctionID:string,
  ServantName:string,
  FunctionName:string,
  FunctionDescription:string,
  DefaultADMFlag:string,
  Description:string,
}
export interface groupRelationInfos{
  RelationID:string;
  RelationType:string,
  RelationName:string,
}
//用户数据类型
interface roleinfo{
  RoleID:string,
  RoleName:string,
  Description:string,
  FunctionInfos:functioninfos[],
}
export interface AllUser{
  // UserName:string,
  // RealName:string,
  // Password:string,
  // Description:string,
  // RoleInfo:roleinfo[],
  // GroupID:string,
  // GroupName:string,
   GroupID: String,
	 UserName: String,
	 UserPass: String,
	 UserDescribe: String,
}

//角色数据类型
export interface AllRoles{
  RoleID:string,
  RoleName:string,
  Description:string,
  FunctionInfos:functioninfos[],
}
//视图数据类型
export interface AllviewGroups{
  GroupID:string;
  GroupName:string;
  Description:string;
  GroupRelationInfos:groupRelationInfos[],
}
//照片列表
export interface Photolist{
  image_id_list:[],
  total_elements:number,
}
