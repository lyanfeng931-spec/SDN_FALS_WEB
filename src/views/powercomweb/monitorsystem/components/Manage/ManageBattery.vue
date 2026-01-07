<script lang="ts" setup>
import { inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { SjKey } from '@/components/Application/src/AlarmDistribution'
import ListtypeModal from '@/views/powercomweb/monitorsystem/components/ListtypeModal.vue'
import BatteryCapacity from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/BatteryCapacity.vue'
import HRecord from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/HRecord/HRecord.vue'
import SingleBattery from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/SingleBatteryCompoent/SingleBattery.vue'
import RoomQinfo from '@/views/powercomweb/monitorsystem/MonitoringComponents/RoomVideoComponent/RoomQinfo.vue'
import CapacityControl from '../../MonitoringComponents/BatteryCapacityCompoent/capacityControl.vue'

const props = defineProps(['BatteryInfo', 'nodetype', 'voltage']) // batteryV 页面量关联量信息 nodetype节点类型(Batterynuclearcapacity 蓄电池核容 Battery蓄电池采集) 用于区分蓄电池还是蓄电池核容 BatteryInfo当前节点信息  type="editable-card" class="Alarmtab"
const SjKeysl = SjKey()
const activeKey = ref('')
const QuanitiyInfo = ref()
const nodetype = ref([])
onMounted(() => {
  nextTick(() => {
    nodetype.value = props.nodetype
    if (nodetype.value[0] === 'Batterynuclearcapacity') {
      activeKey.value = '1'
    }
    else {
      activeKey.value = '2'
    }
  })
})
watch(
  () => props.voltage,
  (data) => {
    QuanitiyInfo.value = data
  },
  { deep: true },
)
watch(
  () => props.nodetype,
  (data) => {
    nodetype.value = data
    if (data[0] === 'Batterynuclearcapacity') {
      activeKey.value = '1'
    }
    else {
      activeKey.value = '2'
    }
  },
  { deep: true },

)
const batteryCapacityRef = ref<InstanceType<typeof BatteryCapacity> | null>(null)
onBeforeUnmount(() => {
})
function handleTabClick(e) {
  activeKey.value = e
  if (SjKeysl.getlistdata.length !== 0) {
    if (e == '1' && nodetype.value[0] == 'Batterynuclearcapacity') {
      batteryCapacityRef.value?.startTimer()
      QuanitiyInfo.value = SjKeysl.getlistdata
    }
    else {
      batteryCapacityRef.value?.stopTimer()
      QuanitiyInfo.value = SjKeysl.getlistdata
    }
  }
}

watch(() => SjKeysl.getlistdata.length, (newVal) => {
  if (newVal) {
    handleTabClick(activeKey.value)
  }
})
</script>

<template>
  <div class="Battery">
    <div class="BatteryTab">
      <a-tabs v-model:active-key="activeKey" class="Alarmtab" @tab-click="handleTabClick">
        <a-tab-pane v-if="nodetype.length > 0 && nodetype[0] == 'Batterynuclearcapacity'" key="1" tab="设备类型图" />
        <a-tab-pane v-if="nodetype.length > 0 && nodetype[0] == 'Battery'" key="2" tab="设备类型图" />
        <a-tab-pane v-if="nodetype.length > 0 && nodetype[0] == 'Batterynuclearcapacity'" key="6" tab="远程遥控遥调" />
        <a-tab-pane v-if="nodetype.length > 0 && nodetype[0] == 'Batterynuclearcapacity'" key="7" tab="核容记录" />
        <a-tab-pane v-if="BatteryInfo.children && BatteryInfo.children.length > 0" key="4" tab="设备列表" />
        <a-tab-pane key="5" tab="量列表" />
      </a-tabs>
    </div>
    <BatteryCapacity v-show="activeKey == '1'" ref="batteryCapacityRef" :BatteryInfo="BatteryInfo" :nodetype="nodetype" :voltage="QuanitiyInfo" />
    <SingleBattery v-if="activeKey == '2'" :node-info="BatteryInfo" :group="1" :Qinfo="QuanitiyInfo" />
    <div v-if="activeKey == '4' && BatteryInfo.children.length > 0" style="height: calc(100% - 28px);">
      <ListtypeModal :ListInfo="BatteryInfo" />
    </div>
    <div v-show="activeKey == '5'" style="">
      <RoomQinfo :ListInfo="BatteryInfo" :node-info="BatteryInfo" />
    </div>
    <div v-show="activeKey == '6'" style="height: calc(100% - 28px);">
      <CapacityControl :Qinfo="QuanitiyInfo" :node-info="BatteryInfo" />
    </div>
    <div v-if="activeKey == '7'" style="height: calc(100% - 28px);">
      <HRecord :node-info="BatteryInfo" />
    </div>
  </div>
</template>
