import { defineStore } from 'pinia'

interface widthKey {}
interface WidthAlarmKey {
  widthkey: ''
}

export const WidthKey = defineStore('WidthKey', {
  state: (): WidthAlarmKey => ({
    widthkey: '',
  }),
  getters: {
    getWidthKeyInfos(): widthKey {
      return this.widthkey
    },
  },
  actions: {
    async createWidthKeyTest(e) {
      let width = ''
      try {
        width = e
        this.setWidthKey(width)
      }
      catch (error) {
        // console.error(error);
      }
    },
    setWidthKey(width) {
      this.widthkey = width
      return true
    },
  },
})
