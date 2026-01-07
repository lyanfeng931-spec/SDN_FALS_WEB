<script lang="ts" setup>
import { nextTick, onMounted, ref } from 'vue'
import RoomGrid from '@/views/powercomweb/monitorsystem/MonitoringComponents/RoomGrid.vue'
import RoomDevice from '@/views/powercomweb/monitorsystem/MonitoringComponents/RoomVideoComponent/RoomDevice.vue'
import RoomQinfo from '@/views/powercomweb/monitorsystem/MonitoringComponents/RoomVideoComponent/RoomQinfo.vue'
import RoomVideo from '@/views/powercomweb/monitorsystem/MonitoringComponents/RoomVideoComponent/RoomVideo.vue'

const props = defineProps(['stationInfo', 'staionDataInfo'])
const activeKey = ref(localStorage.getItem('__ViewType__') === 'list' ? '2' : '1')
const IShowVideoTab = ref(false)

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
  IShowVideoTab.value = false
  if (props.stationInfo && props.stationInfo.ChildTreeNodeExInfos) {
    props.stationInfo.ChildTreeNodeExInfos.forEach((item) => {
      if (item.TreeNodeResData && item.TreeNodeResData.TreeOlineVideoData) {
        if (item.TreeNodeResData.TreeOlineVideoData.V_ViedeoID && item.TreeNodeResData.TreeOlineVideoData.V_ViedeoID !== '') {
          IShowVideoTab.value = true
        }
      }
    })
  }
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
          <RoomDevice :ListInfo="stationInfo" />
        </a-tab-pane>
        <a-tab-pane v-if="IShowVideoTab" key="3" tab="实时监控">
          <RoomVideo :ListInfo="stationInfo" />
        </a-tab-pane>
        <a-tab-pane key="4" tab="量列表">
          <RoomQinfo :ListInfo="stationInfo" />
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
