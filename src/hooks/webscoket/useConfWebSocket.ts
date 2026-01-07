import { SjKey } from '@/components/Application/src/AlarmDistribution'
import { useSystemStore } from '@/store/modules/system'
import { completeWebSocketUrl } from '.'
import { createWebSocket } from './createWebSocket'

let wsInstance: ReturnType<typeof createWebSocket> | null = null

export function useConfWebSocket() {
  if (!wsInstance) {
    const systemStore = useSystemStore()
    const url = completeWebSocketUrl(systemStore.serviceConfig.ECONF_socketUrl)
    const SjKeysl = SjKey()
    wsInstance = createWebSocket(url, () => SjKeysl.setECONFCONSTATE('连接成功'), () => SjKeysl.setECONFCONSTATE('连接断开'))
  }
  return wsInstance
}
