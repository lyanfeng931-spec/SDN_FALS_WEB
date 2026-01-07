import type { AppRouteModule } from '@/router/types'
import { LAYOUT } from '@/router/constant'

const dashboard: AppRouteModule = {
  path: '/Rpacfg',
  name: 'Rpacfg',
  component: LAYOUT,
  redirect: '/Rpacfg/Rpa',
  meta: {
    orderNo: 2,
    icon: '自动巡检|svg',
    title: '自动巡检',
    hideChildrenInMenu: true,
    hideMenu: false,
  },
  children: [
    {
      path: 'Rpa',
      name: 'Rpa',
      component: () => import('@/views/automaticInspection/index.vue'),
      meta: {
        icon: '自动巡检|svg',
        title: '自动巡检',
      },
    },
  ],
}

export default dashboard
