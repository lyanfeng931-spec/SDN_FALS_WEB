<script setup lang="ts">
import type { Cabinet } from './useRoomMap'
import { computed, ref } from 'vue'
import ThreeRack from './ThreeRack.vue'
import ThreeRoom from './ThreeRoom.vue'
import { useRoomMap } from './useRoomMap'

type ShowMode = 'Map' | 'Rack'

const props = defineProps<{
  nodeInfo: any
}>()
defineEmits<{
  toggleShowMode: []
}>()
const showMode = ref<ShowMode>('Map')
const selectedCabinet = ref<Cabinet | null>(null)
const selectedFloorConfig = ref<any>()

const { cabinetList } = useRoomMap(props.nodeInfo.TreeNodeID)
const cabinetMap = computed<Map<string, Cabinet>>(() => {
  const map = new Map()
  cabinetList.value.forEach(item => map.set(item.id, item))
  return map
})
function showRack(cabinetId: string, floorConfig: any) {
  showMode.value = 'Rack'
  selectedCabinet.value = cabinetMap.value.get(cabinetId) ?? null
  selectedFloorConfig.value = floorConfig
}
function showMap() {
  showMode.value = 'Map'
  selectedCabinet.value = null
  selectedFloorConfig.value = null
}
</script>

<template>
  <div class="h-full w-full no-drag">
    <ThreeRoom v-if="showMode === 'Map'" :cabinet-map="cabinetMap" :node-info="nodeInfo" @toggle-show-mode="$emit('toggleShowMode')" @show-rack="showRack" />
    <ThreeRack v-if="showMode === 'Rack'" :cabinet="selectedCabinet" :floor-config="selectedFloorConfig" @go-back="showMap" />
  </div>
</template>
