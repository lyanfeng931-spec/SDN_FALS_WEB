import Antd from 'ant-design-vue'
import { createApp } from 'vue'
import VxeUIAll from 'vxe-pc-ui'
import VxeUITable, { VxeUI } from 'vxe-table'
// import { registerGlobComp } from '@/components/registerGlobComp'
import { setupGlobDirectives } from '@/directives'
import { setupI18n } from '@/locales/setupI18n'
import { setupErrorHandle } from '@/logics/error-handle'
import { initAppConfigStore } from '@/logics/initAppConfig'
import { router, setupRouter } from '@/router'
import { setupRouterGuard } from '@/router/guard'
import { initStores, setupStore } from '@/store'
import App from './App.vue'

// import 'virtual:windi-base.css'
// import 'virtual:windi-components.css'

import { installWebSocketInstance } from './hooks/webscoket'
import 'virtual:windi.css'
// import 'virtual:windi-utilities.css'
// Register icon sprite
import 'virtual:svg-icons-register'
import 'vxe-pc-ui/lib/style.css'
import 'ant-design-vue/dist/antd.less'
import 'vxe-table/lib/style.css'
import '@/design/index.less'
// Importing on demand in local development will increase the number of browser requests by around 20%.
// This may slow down the browser refresh speed.
// Therefore, only enable on-demand importing in production environments .
// if (import.meta.env.DEV) {
// import('ant-design-vue/dist/antd.less');
// }

async function bootstrap() {
  const app = createApp(App)

  // Configure store
  setupStore(app)

  // Initialize internal system configuration
  initAppConfigStore()

  // Register global components
  // registerGlobComp(app)  // 取消全局注册的vben的button,使用antd的button

  // Multilingual configuration
  // Asynchronous case: language files may be obtained from the server side
  await Promise.all([initStores(), setupI18n(app)])

  // Configure routing
  setupRouter(app)

  // router-guard
  setupRouterGuard(router)

  // Register global directive
  setupGlobDirectives(app)

  // Configure global error handling
  setupErrorHandle(app)

  // https://next.router.vuejs.org/api/#isready
  // await router.isReady();

  installWebSocketInstance(app)

  app.use(Antd).use(VxeUIAll).use(VxeUITable).mount('#app')
}

VxeUI.setTheme('dark')

bootstrap()
