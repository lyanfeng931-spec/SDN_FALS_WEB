import type { YTstates } from './YTcfg'
/** 用户管理 */
import { defineStore } from 'pinia'
import { GetTYstates, SendTKstates, SendTYstates } from './getTYstate'

interface YTstateInfoState {
  YTInfo: YTstates[]
}
// 获取所有用户
export const YTInfoStore = defineStore('YTInfo', {
  state: () => ({
    YTInfo: [] as YTstates[],
  }),
  getters: {
    getYT(): YTstates[] {
      return this.YTInfo
    },
  },
  actions: {
    setYTByid(yt) {
      this.YTInfo = yt
    },
    async getYTByid(id) {
      try {
        const res = await GetTYstates(id)
        // console.log(res);
        this.setYTByid(res)
        return res
      }
      catch (error) {
        console.error(error)
        return 'error'
      }
    },
    postYTTest(yt) {
      const ytresult = SendTYstates(yt)
      // console.log(ytresult);
      return ytresult
    },
    postYKTest(yk) {
      const ykresult = SendTKstates(yk)
      return ykresult
    },
  },
})
