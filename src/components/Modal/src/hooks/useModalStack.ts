import { ref } from 'vue'

const modalStack = ref<Set<string>>(new Set())

export const useModalStack = (modalId: string) => {
  const open = () => modalStack.value.add(modalId)
  const close = () => modalStack.value.delete(modalId)

  const isTopModal = () => {
    const list = Array.from(modalStack.value)
    return list.at(-1) === modalId
  }

  return {
    open,
    close,
    isTopModal,
  }
}
