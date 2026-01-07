import { defineStore } from 'pinia'

import { defDSHttp } from '@/utils/http/axios'

interface varResult {
  deviceId: string
  deviceNo: string
  verifyState: number
  errorMsg: string
  signInfo: string
}

enum Api {
  IdAuth = '/batcap/IdAuth',
}

export function PostIdAuth(params) {
  return defDSHttp.post<varResult>({
    url: Api.IdAuth,
    params,
  })
}
export const IdAuthInfoStore = defineStore('IdAuth', {
  state: () => ({
    IdAuthInfo: [] as varResult[],
  }),
  getters: {
    getIdAuth(): varResult[] {
      return this.IdAuthInfo
    },
  },
  actions: {
    setIdAuth(idauthresult) {
      this.IdAuthInfo = idauthresult
    },
    async postIdAuth(idauth) {
      let idauthresult
      try {
        idauthresult = await PostIdAuth(idauth)
        // console.log(idauthresult);
        this.setIdAuth(idauthresult)
        return idauthresult
      }
      catch (error) {
        console.log(error)
        return 'error'
      }
    },
  },
})
