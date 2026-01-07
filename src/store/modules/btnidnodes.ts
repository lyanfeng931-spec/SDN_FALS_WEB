import type { AllChannelAlarm, AllQuantityAlarm } from '@/api/sys/model/alarminfoBTNID'
import type { AllAlarmBTNIDResult } from '@/api/sys/model/allAlarmInfoBTNID'
import { defineStore } from 'pinia'
import { getAllAlarmInfoBTNIDStateApi, getCurrentNodeAlarmInfo } from '@/api/sys/alarminfobtnid'

interface QuantityList {}
interface ChannelList {}

interface AlarmInfoBTNIDsz {
  quantitylist: AllQuantityAlarm[]
  channellist: AllChannelAlarm[]
}

export const AlarmInfoBTNID = defineStore('alarminfobtnid', {
  state: (): AlarmInfoBTNIDsz => ({
    quantitylist: [],
    channellist: [],
  }),
  getters: {
    getAllQuantityAlarmInfos(): QuantityList[] {
      return this.quantitylist
    },
    getAllChannelAlarmInfos(): ChannelList[] {
      return this.channellist
    },
  },
  actions: {
    async createbtnidTest() {
      let quantity: AllQuantityAlarm = []
      let channel: AllChannelAlarm = []
      try {
        const btnid = (await getAllAlarmInfoBTNIDStateApi()) as AllAlarmBTNIDResult
        // console.log(btnid);
        quantity = (btnid as any).QuantityAlarmInfos
        channel = (btnid as any).ChannelAlarmInfos
        this.setQuantityAlarm(quantity)
        this.setChannelAlarm(channel)
      }
      catch (error) {}
    },
    async GetCurrentNodeAlarm(id) {
      try {
        let result = (await getCurrentNodeAlarmInfo(id)) as AllAlarmBTNIDResult

        return result
      }
      catch (error) {}
    },
    setQuantityAlarm(quantitylist) {
      this.quantitylist = quantitylist
    },
    setChannelAlarm(channellist) {
      this.channellist = channellist
    },
  },
})
