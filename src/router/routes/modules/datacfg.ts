import type { AppRouteModule } from '@/router/types'
import { LAYOUT } from '@/router/constant'

const dashboard: AppRouteModule = {
  path: '/datacfg',
  name: 'Datacfg',
  component: LAYOUT,
  redirect: '/datacfg/managecfg',
  meta: {
    orderNo: 4,
    icon: 'Disposition|svg',
    title: '数据配置',
  },
  children: [
    {
      path: 'managecfg',
      name: 'managecfg',
      component: () => import('@/views/powercomweb/datacfg/managecfg/index.vue'),
      meta: {
        icon: 'managecfg|svg',
        title: '配置管理',
      },
    },
    {
      path: 'videocfg',
      name: 'videocfg',
      component: () => import('@/views/powercomweb/datacfg/VideoCfg/index.vue'),
      meta: {
        icon: 'Video|svg',
        title: '视频管理',
      },
    },
    {
      path: 'epolicycfg',
      name: 'epolicycfg',
      component: () => import('@/views/powercomweb/datacfg/EpolicycfgInstances/index.vue'),
      meta: {
        icon: 'epolicycfg|svg',
        title: '策略管理',
      },
    },
    {
      path: 'inspectManage',
      name: 'InspectManage',
      component: () => import('@/views/powercomweb/datacfg/RPA/index.vue'),
      meta: {
        icon: 'inspectManage|svg',
        title: '巡检管理',
      },
    },
  ],
}

export default dashboard
