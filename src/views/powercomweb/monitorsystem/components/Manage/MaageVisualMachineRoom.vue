<script lang="ts" setup>
import { nextTick, onMounted, ref } from 'vue'
import RoomGrid from '@/views/powercomweb/monitorsystem/MonitoringComponents/RoomGrid.vue'

const props = defineProps(['stationInfo', 'staionDataInfo'])
const activeKey = ref(localStorage.getItem('__ViewType__') === 'list' ? '2' : '1')

onMounted(() => {
  nextTick(() => {
    IsshowTab()
  })
})
function handleTabClick(value: string) {
  activeKey.value = value

  localStorage.setItem('__ViewType__', value === '1' ? 'map' : 'list')
}
function IsshowTab() {
  // No video tab needed
}
</script>

<template>
  <div id="machine-room-page" class="manageMap relative">
    <div class="BatteryTab">
      <a-tabs v-model:active-key="activeKey" class="Alarmtab" @tab-click="handleTabClick">
        <a-tab-pane key="1" tab="设备类型图">
          <RoomGrid :node-info="stationInfo" :Qinfo="staionDataInfo" />
        </a-tab-pane>
        <a-tab-pane key="2" tab="设备列表">
        </a-tab-pane>
        <a-tab-pane key="3" tab="量列表">
        </a-tab-pane>
      </a-tabs>
    </div>
  </div>
</template>

<style scoped>
.Alarmtab {
  height: calc(100vh - 48px - 32px);
}

:deep(.Alarmtab .ant-tabs-content) {
  height: 100%;
}
</style>
