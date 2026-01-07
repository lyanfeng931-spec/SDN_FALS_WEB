<script lang="ts" setup>
import { onMounted, ref, watch } from 'vue'
import { getUsbKeyState } from '@/api/sys/AmConfig/Amcfg'
import { Fillcolor } from '@/common/common'
import { batteryUKeyStateMap, useBatteryStore } from './batteryStore'

const props = defineProps(['nodeInfo', 'Qinfo'])

const { uKeyState, batteryUKeyState, setBatteryUKeyState, setUKeyState } = useBatteryStore()

const uKeyStateColor = ref('lightgreen')
async function getMainUKeyState() {
  const { result } = await getUsbKeyState()
  setUKeyState(result.UKeyInserted)
  uKeyStateColor.value = await Fillcolor(uKeyState.value ? '有效' : '未知/无效', uKeyState.value ? '正常' : '')
}

const batteryUKeyStateColor = ref('lightgreen')
watch(() => props.Qinfo, async (data: any[]) => {
  const state = data.find(item => item.QuantityName === '核容设备UKey状态')
  if (state?.QuantityValid) {
    setBatteryUKeyState(state.QuantityValue)
    batteryUKeyStateColor.value = await Fillcolor('有效', '正常')
  } else {
    setBatteryUKeyState(-1)
    batteryUKeyStateColor.value = await Fillcolor('未知/无效')
  }
})

onMounted(() => {
  getMainUKeyState()
})
</script>

<template>
  <div class="w-full h-full py-10px px-15px flex items-center gap-20px bg-[rgba(255,255,255,0.05)] rounded-5px">
    <img src="../images/batUKey.svg" class="w-54px">
    <div class="h-full flex-grow flex flex-col justify-between">
      <div class="flex items-center gap-10px text-base">
        <span>主站加密介质:</span>
        <span :style="{ color: uKeyStateColor }">{{ uKeyState ? '匹配' : '未匹配' }}</span>
      </div>

      <div class="flex items-center gap-10px text-base">
        <span>装置加密介质:</span>
        <span :style="{ color: batteryUKeyStateColor }">{{ batteryUKeyStateMap[batteryUKeyState] }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.label{
  font-size: 16px;
}
</style>
