import { getCurrentInstance, onUnmounted, watch, Ref } from 'vue'
import { useModalStack } from './useModalStack'

export function useEnterConfirmListener(visible: Ref<boolean>, emit: Function) {
  const instance = getCurrentInstance()

  const modalId = 'modal-' + Math.random().toString(36).slice(2)
  const { open, close, isTopModal } = useModalStack(modalId)

  // 判断父组件是否监听了 enter-confirm 事件
  const isEnterConfirmListened = !!instance?.vnode.props?.['onEnterConfirm']

  const handleEnter = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && isTopModal()) {
      const target = e.target as HTMLElement
      if (target.tagName === 'TEXTAREA') {
        e.preventDefault()
        e.stopPropagation()
      }

      // 触发 enter-confirm 事件
      emit('enter-confirm')
    }
  }

  // 监听 visible，当 modal 显示时绑定事件，隐藏时解绑事件
  watch(visible, (val) => {
    if (isEnterConfirmListened) {
      if (val) {
        open()
        window.addEventListener('keydown', handleEnter)
      } else {
        close()
        window.removeEventListener('keydown', handleEnter)
      }
    }
  })

  // 组件卸载时移除事件
  onUnmounted(() => {
    if (isEnterConfirmListened) {
      close()
      window.removeEventListener('keydown', handleEnter)
    }
  })
}
