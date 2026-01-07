import axios from 'axios'
import { defineStore } from 'pinia'

enum Api {
  GetBatteryVerifyCapacityOverCount = 'EAGLE_DS/getBatteryVerifyCapacityOverCount',
}
// 获取核容完成统计
function getBatteryVerifyCapacityOverCount() {
  return axios.get(Api.GetBatteryVerifyCapacityOverCount)
}
export const equipmentledgerStore = defineStore('equipmentledgerStore', {
  state: () => ({
    BatteryVerifyCapacityOverCount: [],
  }),
  getters: {
    getBatteryVerifyCapacityOverCountInfo(): any {
      return this.BatteryVerifyCapacityOverCount
    },
  },
  actions: {
    createBatteryVerifyCapacityOverCount() {
      try {
        const Count = getBatteryVerifyCapacityOverCount()
        this.setBatteryVerifyCapacityOverCount(Count)
        return Count
      }
      catch (error) {
        console.error(error)
      }
    },
    setBatteryVerifyCapacityOverCount(Count) {
      this.BatteryVerifyCapacityOverCount = Count
    },
  },
})
