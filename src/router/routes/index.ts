import type { AppRouteModule, AppRouteRecordRaw } from '@/router/types'
import { PageEnum } from '@/enums/pageEnum'
import { PAGE_NOT_FOUND_ROUTE, REDIRECT_ROUTE } from '@/router/routes/basic'
import { mainOutRoutes } from './mainOut'

const modules: any = import.meta.glob('./modules/**/*.ts', { eager: true })

const routeModuleList: AppRouteModule[] = []

Object.keys(modules).forEach((key) => {
  const mod = modules[key].default || {}
  const modList = Array.isArray(mod) ? [...mod] : [mod]
  routeModuleList.push(...modList)
})

export const asyncRoutes = [...routeModuleList, PAGE_NOT_FOUND_ROUTE]

export const RootRoute: AppRouteRecordRaw = {
  path: '/',
  name: 'Root',
  redirect: PageEnum.BASE_HOME,
  meta: {
    title: 'Root',
  },
}

export const LoginRoute: AppRouteRecordRaw = {
  path: '/login',
  name: 'Login',
  component: () => import('@/views/sys/login/Login.vue'),
  meta: {
    title: '登录',
  },
}

export const ThreeEditorRoute: AppRouteRecordRaw = {
  path: '/3d-room-editor',
  name: '3DRoomEditor',
  component: () => import('@/components/ThreeRoomEditor/index.vue'),
  meta: {
    title: '3D机房编辑器',
  },
}

// Basic routing without permission
export const basicRoutes = [LoginRoute, RootRoute, ThreeEditorRoute, ...mainOutRoutes, REDIRECT_ROUTE, PAGE_NOT_FOUND_ROUTE]
