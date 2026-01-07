<script lang="ts" setup>
import type { GridItemProps } from 'grid-layout-plus'
import type { ProvideDashboardLayoutContext } from '@/components/DashboardLayout/index'
import { nextTick, onMounted, provide, ref, watch } from 'vue'
import { DashboardLayout } from '@/components/DashboardLayout/index'
import { ROOM_LAYOUT_KEY, useDashboardLayoutContext } from '@/components/DashboardLayout/src/useDashboardLayoutContext'
import RoomMapContainer from '@/views/powercomweb/monitorsystem/components/RoomMapContainer/RoomMapContainer.vue'
// import AlarmLevelCount from '@/views/powercomweb/monitorsystem/MonitoringComponents/AlarmLevelCount.vue'
import AlarmMaintenancesuggestions from '@/views/powercomweb/monitorsystem/MonitoringComponents/AlarmMaintenancesuggestions.vue'
// import EnvAlarmCount from '@/views/powercomweb/monitorsystem/MonitoringComponents/EnvAlarmCount.vue'
import EquipmentCategory from '@/views/powercomweb/monitorsystem/MonitoringComponents/EquipmentCategory.vue'
// import PowerAlarmCount from '@/views/powercomweb/monitorsystem/MonitoringComponents/PowerAlarmCount.vue'
import PowerLoadRate from '@/views/powercomweb/monitorsystem/MonitoringComponents/PowerLoadRate.vue'
import SiteWTH from '@/views/powercomweb/monitorsystem/MonitoringComponents/SiteWTH.vue'
import StationBatteryBackupTime from '@/views/powercomweb/monitorsystem/MonitoringComponents/StationBatteryBackupTime.vue'
import VoltageCurrent from '@/views/powercomweb/monitorsystem/MonitoringComponents/VoltageCurrent.vue'

const props = defineProps<{
  nodeInfo: any
  Qinfo: any
}>()

const components = [
  { key: 'vc', title: '电压电流极值', component: VoltageCurrent },
  { key: 'main', title: '主界面', component: RoomMapContainer },
  { key: 'ec', title: '机柜标识', component: EquipmentCategory },
  // { key: 'alc', title: '告警级别统计', component: AlarmLevelCount },
  { key: 'plr', title: '电源负载率', component: PowerLoadRate },
  // { key: 'pac', title: '电源告警统计', component: PowerAlarmCount },
  { key: 'sbbt', title: '蓄电池备电时间', component: StationBatteryBackupTime },
  // { key: 'eac', title: '环境告警统计', component: EnvAlarmCount },
  { key: 'swth', title: '站室温湿度', component: SiteWTH },
  { key: 'ams', title: '告警和检修建议', component: AlarmMaintenancesuggestions },
]

const normalPresetLayout: GridItemProps[] = [
  { i: 'vc', x: 0, y: 0, w: 5, h: 6 },
  { i: 'main', x: 5, y: 0, w: 20, h: 18, dragIgnoreFrom: '.no-drag' },
  { i: 'ec', x: 25, y: 0, w: 5, h: 18 },
  // { i: 'alc', x: 25, y: 0, w: 5, h: 6 },

  { i: 'plr', x: 0, y: 6, w: 5, h: 6 },
  // { i: 'pac', x: 25, y: 6, w: 5, h: 6 },

  { i: 'sbbt', x: 0, y: 12, w: 5, h: 6 },
  // { i: 'eac', x: 25, y: 12, w: 5, h: 6 },

  { i: 'swth', x: 0, y: 18, w: 15, h: 6 },
  { i: 'ams', x: 15, y: 18, w: 15, h: 6 },

]
const focusPresetLayout: GridItemProps[] = [
  { x: 0, y: 0, w: 30, h: 24, i: 'main', static: true },
]

const IShowVideoTab = ref(false)

onMounted(() => {
  nextTick(() => {
    IsshowTab()
  })
})

function IsshowTab() {
  IShowVideoTab.value = false
  if (props.nodeInfo && props.nodeInfo.ChildTreeNodeExInfos) {
    props.nodeInfo.ChildTreeNodeExInfos.forEach((item) => {
      if (item.TreeNodeResData && item.TreeNodeResData.TreeOlineVideoData) {
        if (item.TreeNodeResData.TreeOlineVideoData.V_ViedeoID && item.TreeNodeResData.TreeOlineVideoData.V_ViedeoID !== '') {
          IShowVideoTab.value = true
        }
      }
    })
  }
}

const EXPANDED_STORAGE_KEY = '__MapExpanded__'
const isExpanded = ref(localStorage.getItem(EXPANDED_STORAGE_KEY) === 'true')
watch(isExpanded, (val) => {
  localStorage.setItem(EXPANDED_STORAGE_KEY, String(val))
})

const {
  layoutMode,
  displayLayout,
  fixedKeys,
  visibleKeys,
  componentsMap,
  toggleFocusMode,
  setVisibleKeys,
} = useDashboardLayoutContext({ components, layoutKey: 'ROOM_LAYOUT', normalPresetLayout, focusPresetLayout })

provide<ProvideDashboardLayoutContext>(ROOM_LAYOUT_KEY, {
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
    :col-num="30"
    :components-map="componentsMap"
    :node-info="nodeInfo"
    :Qinfo="Qinfo"
  />
</template>
