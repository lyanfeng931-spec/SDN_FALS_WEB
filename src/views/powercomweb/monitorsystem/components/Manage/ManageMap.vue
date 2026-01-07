<script lang="ts" setup>
import type { GridItemProps } from 'grid-layout-plus'
import type { ProvideDashboardLayoutContext } from '@/components/DashboardLayout/index'

import { provide } from 'vue'
import { DashboardLayout } from '@/components/DashboardLayout/index'
import { AREA_LAYOUT_KEY, useDashboardLayoutContext } from '@/components/DashboardLayout/src/useDashboardLayoutContext'
import MapViewContainer from '@/views/powercomweb/monitorsystem/components/MapViewContainer/MapViewContainer.vue'
import AlarmLevelCount from '@/views/powercomweb/monitorsystem/MonitoringComponents/AlarmLevelCount.vue'
import AlarmMaintenancesuggestions from '@/views/powercomweb/monitorsystem/MonitoringComponents/AlarmMaintenancesuggestions.vue'
import BatteryBackupTime from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryBackupTime.vue'
import BatteryCount from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCount.vue'
import EnvAlarmCount from '@/views/powercomweb/monitorsystem/MonitoringComponents/EnvAlarmCount.vue'
import LoadRate from '@/views/powercomweb/monitorsystem/MonitoringComponents/LoadRate.vue'
import PowerAlarmCount from '@/views/powercomweb/monitorsystem/MonitoringComponents/PowerAlarmCount.vue'
import PowerCount from '@/views/powercomweb/monitorsystem/MonitoringComponents/PowerCount.vue'
import SiteCount from '@/views/powercomweb/monitorsystem/MonitoringComponents/SiteCount.vue'

defineProps<{
  mapCurrentInfo: any
  Qinfo: any
}>()
const emit = defineEmits<{
  (e: 'HandleHR', node: any): void
}>()
const components = [
  { key: 'site', title: '站点统计', component: SiteCount },
  { key: 'main', title: '主窗口', component: MapViewContainer },
  { key: 'alarmLevel', title: '告警级别统计', component: AlarmLevelCount },

  { key: 'power', title: '电源统计', component: PowerCount },
  { key: 'powerAlarm', title: '电源告警统计', component: PowerAlarmCount },

  { key: 'battery', title: '蓄电池统计', component: BatteryCount },
  { key: 'envAlarm', title: '环境告警统计', component: EnvAlarmCount },

  { key: 'backupTime', title: '蓄电池备电时间', component: BatteryBackupTime },
  { key: 'loadRate', title: '负载率', component: LoadRate },
  { key: 'maintenance', title: '告警和检修建议', component: AlarmMaintenancesuggestions },
]

const normalPresetLayout: GridItemProps[] = [
  { x: 0, y: 0, w: 2, h: 6, i: 'site', dragIgnoreFrom: '.no-drag' },
  { x: 2, y: 0, w: 8, h: 18, i: 'main', dragIgnoreFrom: '.no-drag' },
  { x: 10, y: 0, w: 2, h: 6, i: 'alarmLevel', dragIgnoreFrom: '.no-drag' },

  { x: 0, y: 6, w: 2, h: 6, i: 'power', dragIgnoreFrom: '.no-drag' },
  { x: 10, y: 6, w: 2, h: 6, i: 'powerAlarm', dragIgnoreFrom: '.no-drag' },

  { x: 0, y: 12, w: 2, h: 6, i: 'battery', dragIgnoreFrom: '.no-drag' },
  { x: 10, y: 12, w: 2, h: 6, i: 'envAlarm', dragIgnoreFrom: '.no-drag' },

  { x: 0, y: 18, w: 4, h: 6, i: 'backupTime', dragIgnoreFrom: '.no-drag' },
  { x: 4, y: 18, w: 4, h: 6, i: 'loadRate', dragIgnoreFrom: '.no-drag' },
  { x: 8, y: 18, w: 4, h: 6, i: 'maintenance', dragIgnoreFrom: '.no-drag' },
]
const focusPresetLayout: GridItemProps[] = [
  { x: 0, y: 0, w: 12, h: 24, i: 'main', static: true },
]

const {
  displayLayout,
  componentsMap,
  fixedKeys,
  layoutMode,
  visibleKeys,
  toggleFocusMode,
  setVisibleKeys,
} = useDashboardLayoutContext({
  components,
  layoutKey: 'AREA_LAYOUT',
  normalPresetLayout,
  focusPresetLayout,
})

function handleHR(node: any) {
  emit('HandleHR', node)
}

provide<ProvideDashboardLayoutContext>(AREA_LAYOUT_KEY, {
  components,
  layoutMode,
  fixedKeys,
  visibleKeys,
  toggleFocusMode,
  setVisibleKeys,
})
</script>

<template>
  <DashboardLayout
    v-model:layout="displayLayout"
    :components-map="componentsMap"
    :node-info="mapCurrentInfo"
    @handle-h-r="handleHR"
  />
</template>
