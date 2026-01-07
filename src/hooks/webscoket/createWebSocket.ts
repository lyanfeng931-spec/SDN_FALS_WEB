import type { UseWebSocketReturn } from '@vueuse/core'
import { useWebSocket } from '@vueuse/core'
import { message } from 'ant-design-vue'
import { ref } from 'vue'

export function createWebSocket(url: string, onConnected?: () => void, onDisconnected?: () => void) {
  const closedRef = ref('CLOSED')
  if (!url) {
    return {
      status: closedRef,
      open: () => console.warn(`${url}: URL not configured.`),
      close: () => {},
      ws: ref(undefined),
      data: ref(undefined),
    } as UseWebSocketReturn<undefined>
  }
  return useWebSocket(url, {
    autoReconnect: true,
    onConnected: () => {
      onConnected?.()
    },
    onDisconnected: () => {
      message.error(`${url} 连接断开`)
      onDisconnected?.()
    },
  })
}
