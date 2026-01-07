import type { AllPowerComColor } from '@/api/sys/model/powercomAlarmColor'
import { message } from 'ant-design-vue'
import { defineStore } from 'pinia'
import {
  getAllPowerComColorStateApi,
  postAllPowerComColorStateApi,
} from '@/api/sys/powercomcolor'
// import type { ErrorMessageMode } from '/#/axios';
interface ColorList {}
interface PowerComAlarmColor {
  colorlist: AllPowerComColor[]
}

export const PowerComColor = defineStore('powercomcolor', {
  state: (): PowerComAlarmColor => ({
    colorlist: [],
  }),
  getters: {
    getAllPowerComColorInfos(): ColorList[] {
      return this.colorlist
    },
  },
  actions: {
    async createcolorTest() {
      let color: AllPowerComColor = []
      try {
        color = (await getAllPowerComColorStateApi()) as AllPowerComColor
        this.setPowerComColor(color)
      }
      catch (error) {
        // console.error(error);
        console.log('getPowerComColorParams', error)
        message.error({ content: '接口请求超时,请检查数据服务是否断开,或者网络是否连接', key: '1' })
      }
    },
    setPowerComColor(colorlist) {
      this.colorlist = colorlist
    },
    postcolorTest(colorl) {
      const colorresult = postAllPowerComColorStateApi(colorl)

      return colorresult
    },
  },
})
