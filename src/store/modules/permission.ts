import type { AppRouteRecordRaw, Menu } from '@/router/types'

import { defineStore } from 'pinia'
import { toRaw } from 'vue'
import { GetConfig } from '@/common/common'
import { PermissionModeEnum } from '@/enums/appEnum'
import { PageEnum } from '@/enums/pageEnum'
import { useI18n } from '@/hooks/web/useI18n'
import { useMessage } from '@/hooks/web/useMessage'
import { transformRouteToMenu } from '@/router/helper/menuHelper'

import { flatMultiLevelRoutes, transformObjToRoute } from '@/router/helper/routeHelper'

import { asyncRoutes } from '@/router/routes'

import { ERROR_LOG_ROUTE, PAGE_NOT_FOUND_ROUTE } from '@/router/routes/basic'
import projectSetting from '@/settings/projectSetting'

import { store } from '@/store'

// import { getMenuList } from '@/api/sys/menu';
// import { getPermCode } from '@/api/sys/user';

import { AmcfgStore } from '@/store/modules/amconfigStore'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { filter } from '@/utils/helper/treeHelper'
import { useAppStoreWithOut } from './app'
import { useUserStore } from './user'

interface PermissionState {
  // Permission code list
  permCodeList: string[] | number[]
  // Whether the route has been dynamically added
  isDynamicAddedRoute: boolean
  // To trigger a menu update
  lastBuildMenuTime: number
  // Backstage menu list
  backMenuList: Menu[]
  frontMenuList: Menu[]
}
export const usePermissionStore = defineStore('permission', {
  state: (): PermissionState => ({
    permCodeList: [],
    // Whether the route has been dynamically added
    isDynamicAddedRoute: false,
    // To trigger a menu update
    lastBuildMenuTime: 0,
    // Backstage menu list
    backMenuList: [],
    // menu List
    frontMenuList: [],
  }),
  getters: {
    getPermCodeList(): string[] | number[] {
      return this.permCodeList
    },
    getBackMenuList(): Menu[] {
      return this.backMenuList
    },
    getFrontMenuList(): Menu[] {
      return this.frontMenuList
    },
    getLastBuildMenuTime(): number {
      return this.lastBuildMenuTime
    },
    getIsDynamicAddedRoute(): boolean {
      return this.isDynamicAddedRoute
    },
  },
  actions: {
    setPermCodeList(codeList: string[]) {
      this.permCodeList = codeList
    },

    setBackMenuList(list: Menu[]) {
      this.backMenuList = list
      list?.length > 0 && this.setLastBuildMenuTime()
    },

    setFrontMenuList(list: Menu[]) {
      this.frontMenuList = list
    },

    setLastBuildMenuTime() {
      this.lastBuildMenuTime = new Date().getTime()
    },

    setDynamicAddedRoute(added: boolean) {
      this.isDynamicAddedRoute = added
    },
    resetState(): void {
      this.isDynamicAddedRoute = false
      this.permCodeList = []
      this.backMenuList = []
      this.lastBuildMenuTime = 0
    },
    async changePermissionCode() {
      // const codeList = await getPermCode();
      const codeList = ['1000', '3000', '5000']
      this.setPermCodeList(codeList)
    },
    async buildRoutesAction(): Promise<AppRouteRecordRaw[]> {
      localStorage.setItem('Rendern', '0')
      const { t } = useI18n()
      const userStore = useUserStore()
      const appStore = useAppStoreWithOut()

      let routes: AppRouteRecordRaw[] = []
      const roleList = toRaw(userStore.getRoleList) || []
      const { permissionMode = projectSetting.permissionMode } = appStore.getProjectConfig

      const routeFilter = (route: AppRouteRecordRaw) => {
        const { meta } = route
        const { roles } = meta || {}
        if (!roles)
          return true
        return roleList.some(role => roles.includes(role))
      }

      const routeRemoveIgnoreFilter = (route: AppRouteRecordRaw) => {
        const { meta } = route
        const { ignoreRoute } = meta || {}
        return !ignoreRoute
      }

      /**
       * @description 根据设置的首页path，修正routes中的affix标记（固定首页）
       */
      const patchHomeAffix = (routes: AppRouteRecordRaw[]) => {
        if (!routes || routes.length === 0)
          return
        let homePath: string = userStore.getUserInfo.homePath || PageEnum.BASE_HOME
        function patcher(routes: AppRouteRecordRaw[], parentPath = '') {
          if (parentPath)
            parentPath = `${parentPath}/`
          routes.forEach((route: AppRouteRecordRaw) => {
            const { path, children, redirect } = route
            const currentPath = path.startsWith('/') ? path : parentPath + path
            if (currentPath === homePath) {
              if (redirect) {
                homePath = route.redirect! as string
              }
              else {
                route.meta = Object.assign({}, route.meta, { affix: true })
                throw new Error('end')
              }
            }
            children && children.length > 0 && patcher(children, currentPath)
          })
        }
        try {
          patcher(routes)
        }
        catch {
          // 已处理完毕跳出循环
        }
      }

      switch (permissionMode) {
        case PermissionModeEnum.ROLE:
          routes = filter(asyncRoutes, routeFilter)
          routes = routes.filter(routeFilter)
          // Convert multi-level routing to level 2 routing
          routes = flatMultiLevelRoutes(routes)
          break

        case PermissionModeEnum.ROUTE_MAPPING:
        {
          routes = filter(asyncRoutes, routeFilter)
          routes = routes.filter(routeFilter)
          const menuList = transformRouteToMenu(routes, true)
          routes = filter(routes, routeRemoveIgnoreFilter)
          routes = routes.filter(routeRemoveIgnoreFilter)
          menuList.sort((a, b) => {
            return (a.meta?.orderNo || 0) - (b.meta?.orderNo || 0)
          })

          this.setFrontMenuList(menuList)
          // Convert multi-level routing to level 2 routing
          routes = flatMultiLevelRoutes(routes)
          break
        }

        //  If you are sure that you do not need to do background dynamic permissions, please comment the entire judgment below
        case PermissionModeEnum.BACK:
        {
          let IsUseRPA = false as any
          GetConfig('IsUseRPA').then((configValue) => {
            IsUseRPA = configValue
          }).catch((error) => {
            console.error('Error fetching config:', error)
          })
          let IsUseEpolicy = false as any
          GetConfig('IsUseEpolicy').then((configValue) => {
            IsUseEpolicy = configValue
          }).catch((error) => {
            console.error('Error fetching config:', error)
          })
          let IsUseVideo = false as any
          GetConfig('IsUseVideo').then((configValue) => {
            IsUseVideo = configValue
          }).catch((error) => {
            console.error('Error fetching config:', error)
          })
          routes = filter(asyncRoutes, routeFilter)
          routes = routes.filter(routeFilter)

          const TreeMenuRouteStore = getTreeMenuRouteStore()
          const AmcfgMenuRouteStore = AmcfgStore()
          // TreeListStore.getTreeMenuList();
          const { createMessage } = useMessage()

          createMessage.loading({
            content: t('sys.app.menuLoading'),
            duration: 1,
          })

          // !Simulate to obtain permission codes from the background,
          // this function may only need to be executed once, and the actual project can be put at the right time by itself
          let routeList: AppRouteRecordRaw[] = []
          let routeAmcList = [] as any
          try {
            this.changePermissionCode()
            routeList = await TreeMenuRouteStore.getTreeMenuList() as AppRouteRecordRaw[]
            routeAmcList = await AmcfgMenuRouteStore.getAmcTreeMenuList()
          }
          catch (error) {
            console.error(error)
          }
          // Dynamically introduce components
          routeList = transformObjToRoute(routeList)
          routeAmcList = transformObjToRoute(routeAmcList)
          for (let i = 0; i < routes.length; i++) { // 把静态路由加上
            if (routes[i].name === 'Datacfg' && routeAmcList.length > 0) {
              // routes[i].children?.push(routeAmcList[0].children[0])
              routes[i].children?.unshift(routeAmcList[0].children[0]) // 子路由不能用orderNo指定顺序，因此手动插入到第1个位置
            }
            if (!IsUseRPA) { // 是否显示Rpa路由以及页面
              if (routes[i].name === 'Rpacfg') {
                routes[i].meta.hideMenu = true
              }
            }
            // 是否显示1策略、2视频页面
            if (!IsUseEpolicy) {
              if (routes[i].name === 'Datacfg') {
                const node = (routes[i] as any).children
                for (let k = 0; k < node?.length; k++) {
                  if (node[k].name === 'epolicycfg') {
                    node[k].meta.hideMenu = true
                    break
                  }
                }
              }
            }
            if (!IsUseVideo) {
              if (routes[i].name === 'Datacfg') {
                const node = (routes[i] as any).children
                for (let k = 0; k < node?.length; k++) {
                  if (node[k].name === 'videocfg') {
                    node[k].meta.hideMenu = true
                    break
                  }
                }
              }
            }

            routeList.push(routes[i])
          }
          //  Background routing to menu structure
          const backMenuList = transformRouteToMenu(routeList)

          // remove meta.ignoreRoute item
          routeList = filter(routeList, routeRemoveIgnoreFilter)
          routeList = routeList.filter(routeRemoveIgnoreFilter)
          backMenuList.sort((a, b) => {
            return (a.meta?.orderNo || 0) - (b.meta?.orderNo || 0)
          })
          this.setBackMenuList(backMenuList)
          routeList = flatMultiLevelRoutes(routeList)
          routes = [...routeList]
          break
        }
      }

      routes.push(ERROR_LOG_ROUTE)
      patchHomeAffix(routes)
      return routes
    },
  },
})

// Need to be used outside the setup
export function usePermissionStoreWithOut() {
  return usePermissionStore(store)
}
