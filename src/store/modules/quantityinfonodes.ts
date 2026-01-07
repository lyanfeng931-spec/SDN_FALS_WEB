import { defineStore } from 'pinia'
// import { AllPowerComColor } from '@/api/sys/model/powercomAlarmColor';
import { postAllChannelInfoStateApi, postAllQuantityInfoStateApi } from '@/api/sys/quantityinfo'
// import type { ErrorMessageMode } from '/#/axios';
// interface ColorList {}
// interface PowerComAlarmColor {
//   colorlist: AllPowerComColor[];
// }

export const QuantityInfo = defineStore('QuantityInfo', {
  // state: (): PowerComAlarmColor => ({
  //   colorlist: [],
  // }),
  // getters: {
  //   getAllPowerComColorInfos(): ColorList[] {
  //     return this.colorlist;
  //   },
  // },
  actions: {
    // async createcolorTest() {
    //   let color: AllPowerComColor = [];
    //   try {
    //     color = (await getAllPowerComColorStateApi()) as AllPowerComColor;
    //     this.setPowerComColor(color);
    //   } catch (error) {
    //     console.error(error);
    //   }
    // },
    // setPowerComColor(colorlist) {
    //   this.colorlist = colorlist;
    // },
    postquantityTest(quantityl) {
      let quantityresult
      try {
        quantityresult = postAllQuantityInfoStateApi(quantityl)
        return quantityresult
      }
      catch (error) {
        console.error(error)
        return 'error'
      }
    },
    postchannelTest(channell) {
      let channelresult
      try {
        channelresult = postAllChannelInfoStateApi(channell)
        return channelresult
      }
      catch (error) {
        console.error(error)
        return 'error'
      }
    },
  },
})
