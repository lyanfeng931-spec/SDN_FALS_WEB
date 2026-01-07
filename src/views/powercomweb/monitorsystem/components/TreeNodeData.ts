import { defineStore } from 'pinia'

import { defDSHttp } from '@/utils/http/axios'

export interface Result {
  code: number
  message: string
  type: string
}

enum Api {
  GetBackupTND = '/EAGLE_DS/backupTreeNodeExtraData?TreeNodeID=',
  PostRecoveryTND = '/EAGLE_DS/recoveryTreeNodeExtraData?TreeNodeID=',
}

export function getBackupTNDStateApi(TreeNodeID) {
  return defDSHttp.get<Result>({ url: Api.GetBackupTND + TreeNodeID })
}

export function postRecoveryTNDStateApi(TreeNodeID, params) {
  return defDSHttp.post<Result>({
    url: Api.PostRecoveryTND + TreeNodeID,
    params,
  })
}
export const TNDstore = defineStore('tndstore', {
  actions: {
    // 备份树节点扩展数据
    getBackupTND(TreeNodeID) {
      let backuptnd
      try {
        backuptnd = getBackupTNDStateApi(TreeNodeID)
        return backuptnd
      }
      catch (error) {
        console.error(error)
        return 'error'
      }
    },
    // 恢复树节点扩展数据
    postRecoveryTND(TreeNodeID, params) {
      let recovery
      try {
        recovery = postRecoveryTNDStateApi(TreeNodeID, params)
        return recovery
      }
      catch (error) {
        console.error(error)
        return 'error'
      }
    },
  },
})
