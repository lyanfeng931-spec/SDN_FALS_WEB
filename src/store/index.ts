import type { App } from 'vue'
import { createPinia } from 'pinia'
import { ErrorHandle } from '@/common/common'
import { useSystemStore } from './modules/system'

const store = createPinia()

export function setupStore(app: App<Element>) {
  app.use(store)
}

export async function initStores() {
  const systemStore = useSystemStore()

  try {
    await Promise.all([
      systemStore.init(),
    ])
  } catch (err) {
    ErrorHandle(err)
  }
}

export { store }
