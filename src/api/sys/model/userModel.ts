/**
 * @description: Login interface parameters
 */
export interface LoginParams {
  UserName:string;
  UserPass:string;
  TokenTimeout:Number;
  //username: string;
  //password: string;
}

export interface RoleInfo {
  roleName: string;
  value: string;
}

/**
 * @description: Login interface return value
 */
// export interface LoginResultModel {
//   userId: string | number;
//   token: string;
//   role: RoleInfo;
// }

export interface LoginResultModel {
  //userId: string | number;
  UpdateToken: string;
  //role: RoleInfo;
}

/**
 * @description: Get user information return value
 */
export interface GetUserInfoModel {
  roles: RoleInfo[];
  // 用户id
  userId: string | number;
  // 用户名
  username: string;
  // 真实名字
  realName: string;
  // 头像
  avatar: string;
  // 介绍
  desc?: string;
}

//人脸识别
export interface UserImage{
  AuthToken:string,
  box:{
    probability?:number,
    x_max?:number,
    y_max?:number,
    x_min?:number,
    y_min?:number,
  },
  subject:{
    subject:string,
    similarity:number,
  }
}