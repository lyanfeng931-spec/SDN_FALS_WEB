import { defHttp } from '@/utils/http/axios'

interface WorkOrderResult<T = any> {
  data: T
}

export interface LoginResult {
  user: WorkOrderUser
  token: string
}

export interface WorkOrderUser {
  updatedAt: string
  createdAt: string
  phone: string
  nickname: string
  id: number
  username: string
  email: string
  passwordChangeTz: any
  systemSettings: any
  appLang: any
  updatedById: number
  createdById: number
}

export interface UploadResult {
  id: number
  createdAt: string
  updatedAt: string
  title: string
  filename: string
  extname: string
  size: number
  mimetype: string
  path: string
  meta: any
  url: string
  createdById: number
  updatedById: number
  storageId: number
  preview: string
}

export function workOrderLogin(data: any) {
  return defHttp.post<never, WorkOrderResult<LoginResult>>({ url: '/nocobase/api/auth:signIn', data })
}

export function fetchUsers(token: string) {
  return defHttp.get<never, WorkOrderResult<WorkOrderUser[]>>({ url: '/nocobase/api/users', headers: { Authorization: token } }, { withToken: false })
}

export function send(id: string, token: string, data: any) {
  return defHttp.get({ url: `/nocobase/api/${id}:send`, data, headers: { Authorization: token } }, { withToken: false })
}

export function uploadAttachment(token: string, data: any) {
  return defHttp.uploadFile({
    url: '/nocobase/api/attachments:upload',
    requestOptions: { withToken: false },
    headers: { Authorization: token },
  } as any, data)
}

export function createWorkOrder(id: string, token: string, data: any) {
  return defHttp.post({ url: `/nocobase/api/${id}`, data, headers: { Authorization: token } }, { withToken: false })
}
