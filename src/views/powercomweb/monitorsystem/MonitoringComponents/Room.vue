<script setup lang="ts">
import { ref } from 'vue'
import ListtypeModalV1 from '@/views/powercomweb/monitorsystem/components/MapViewContainer/ListtypeModalV1.vue'
import RoomQinfo from '@/views/powercomweb/monitorsystem/MonitoringComponents/RoomVideoComponent/RoomQinfo.vue'
import PowerProofread from '@/views/powerMap/powerProofread.vue'
import RoomAbbreviate from './RoomAbbreviate.vue'

defineProps(['nodeInfo', 'QINFO'])

const activeKey = ref(localStorage.getItem('__ViewType__') === 'list' ? '2' : '1')

function handleTabsChange(value: string) {
  localStorage.setItem('__ViewType__', value === '1' ? 'map' : 'list')
}
</script>

<template>
  <div class="Battery">
    <div class="BatteryTab">
      <a-tabs v-model:active-key="activeKey" class="Alarmtab" @change="handleTabsChange">
        <a-tab-pane key="1" tab="机房图">
          <RoomAbbreviate :node-info="nodeInfo" :QINFO="QINFO" />
        </a-tab-pane>
        <a-tab-pane key="2" tab="机房列表">
          <ListtypeModalV1 :node-info="nodeInfo" :show-switch-btn="false" />
        </a-tab-pane>
        <a-tab-pane key="3" tab="量列表">
          <RoomQinfo :ListInfo="nodeInfo" :show-switch-btn="false" />
        </a-tab-pane>
        <a-tab-pane key="4" tab="电源一张图">
          <PowerProofread v-if="activeKey === '4'" :node-info="nodeInfo" :quantity-list="QINFO" />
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
