import type { UseWebSocketReturn } from '@vueuse/core'
import type { App } from 'vue'
import { inject } from 'vue'
import { devHost, isDevMode } from '@/utils/env'
import { useConfWebSocket } from './useConfWebSocket'
import { useCollectionWebSocket } from './useCollectionWebSocket'

export type WebSocketInstance = UseWebSocketReturn<any> | undefined

export const WS_KEYS = {
  conf: 'confInstance',
  collection: 'collectionInstance',
} as const

export function completeWebSocketUrl(url?: string): string {
  if (!url) return ''

  const isValidUrl = url.startsWith('ws://')

  return isValidUrl ? url : `ws://${isDevMode() ? devHost() : location.host}${url}`
}

export function installWebSocketInstance(app: App<Element>) {
  app.provide(WS_KEYS.conf, useConfWebSocket())
  app.provide(WS_KEYS.collection, useCollectionWebSocket())
}

export function useWS() {
  const confWS = inject<UseWebSocketReturn<any>>(WS_KEYS.conf)!
  const collectionWS = inject<UseWebSocketReturn<any>>(WS_KEYS.collection)!

  return { confWS, collectionWS }
}
