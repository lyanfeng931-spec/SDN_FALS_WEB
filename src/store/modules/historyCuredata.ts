import { defineStore } from 'pinia'
import {
  postHisQuantityDataInfo,
} from '@/api/sys/getHisQuantityDataInfo'

export const HisQuantityDataInfo = defineStore('HisQuantityDataInfo', {
  actions: {
    postHisQuantity(quantityl) {
      const result = postHisQuantityDataInfo(quantityl)
      return result
    },
  },
})
