import type { AppRouteModule } from '@/router/types'
import { LAYOUT } from '@/router/constant'

const dashboard: AppRouteModule = {
  path: '/workOrder',
  name: 'WorkOrder',
  component: LAYOUT,
  redirect: '/workOrder/index',
  meta: {
    hideChildrenInMenu: true,
    icon: 'workOrder|svg',
    title: '运维工单',
    orderNo: 3,
  },
  children: [
    {
      path: 'index',
      name: 'WorkOrderPage',
      component: () => import('@/views/workOrder/index.vue'),
      meta: {
        title: '运维工单',
        icon: 'workOrder|svg',
        hideMenu: true,
      },
    },
  ],
}

export default dashboard
