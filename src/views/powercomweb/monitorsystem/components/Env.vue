<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import Enviacquisition from '@/views/powercomweb/monitorsystem/components/Enviacquisition.vue'
import ListtypeModal from '@/views/powercomweb/monitorsystem/components/ListtypeModal.vue'

const props = defineProps(['Envalue', 'QINFO'])
const activeKey = ref('1')
onMounted(() => {
  activeKey.value = '1'
})
function handleTabClick(e) {
  activeKey.value = e
}
</script>

<template>
  <div class="ATS">
    <div class="BatteryTab">
      <a-tabs v-model:active-key="activeKey" class="Alarmtab" @tab-click="handleTabClick">
        <a-tab-pane key="1" tab="设备类型图" />
        <a-tab-pane key="2" tab="量列表" />
      </a-tabs>
    </div>
    <div v-show="activeKey == '1'" style="height: calc(100% - 28px);">
      <Enviacquisition :Envalue="QINFO" />
    </div>
    <div v-show="activeKey == '2'" style="height: calc(100% - 28px);">
      <ListtypeModal :ListInfo="Envalue" />
    </div>
  </div>
</template>
