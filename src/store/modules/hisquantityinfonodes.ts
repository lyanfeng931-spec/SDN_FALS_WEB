import { defineStore } from 'pinia'
// import { AllPowerComColor } from '@/api/sys/model/powercomAlarmColor';
import { postHisquantityinfoApi } from '@/api/sys/hisquantityinfo'
// import type { ErrorMessageMode } from '/#/axios';
// interface ColorList {}
// interface PowerComAlarmColor {
//   colorlist: AllPowerComColor[];
// }

export const HisquantityAlarm = defineStore('hisquantityalarm', {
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
    posthisquantityTest(hisquantityalarm) {
      let hisquantityresult
      try {
        hisquantityresult = postHisquantityinfoApi(hisquantityalarm)
        return hisquantityresult
      }
      catch (error) {
        console.error(error)
        return 'error'
      }
    },
  },
})
