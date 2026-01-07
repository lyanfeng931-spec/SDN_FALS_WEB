import type { AppRouteModule } from '@/router/types'
import { LAYOUT } from '@/router/constant'

const dashboard: AppRouteModule = {
  path: '/usercfg',
  name: 'UserCfg',
  component: LAYOUT,
  meta: {
    orderNo: 5,
    icon: 'Users|svg',
    title: '权限管理',
  },
  children: [
    {
      path: 'user',
      name: 'User',
      component: () => import('@/views/powercomweb/userCfg/user/index.vue'),
      meta: {
        icon: 'user|svg',
        title: '用户组',
      },
    },
    {
      path: 'role',
      name: 'Role',
      component: () => import('@/views/powercomweb/userCfg/role/index.vue'),
      meta: {
        icon: 'role|svg',
        title: '用户',
      },
    },
    {
      path: 'dataset',
      name: 'Dataset',
      component: () => import('@/views/powercomweb/userCfg/dataset/index.vue'),
      meta: {
        icon: 'dataset|svg',
        title: '数据集',
      },
    },
    {
      path: 'viewgroup',
      name: 'Viewgroup',
      component: () => import('@/views/powercomweb/userCfg/viewgroup/index.vue'),
      meta: {
        icon: 'viewgroup|svg',
        title: '操作日志',
      },
    },
  ],
}

export default dashboard
