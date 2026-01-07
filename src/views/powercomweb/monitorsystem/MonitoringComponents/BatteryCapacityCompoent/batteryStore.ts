// import { useModal } from '@/components/Modal'
import { ref } from 'vue'

export const batteryUKeyStateMap = {
  '-1': '未知',
  '0': '未发现',
  '1': '匹配',
  '2': '不匹配',
}

const uKeyState = ref(false)
const batteryUKeyState = ref(0)

// const [registerVerifyModal, {openModal: openVerifyModal}] = useModal()

export function useBatteryStore() {
  function setUKeyState(value: boolean) {
    uKeyState.value = value
  }

  function setBatteryUKeyState(value: number) {
    batteryUKeyState.value = value
  }

  return {
    uKeyState,
    setUKeyState,
    batteryUKeyState,
    setBatteryUKeyState,
  }
}
