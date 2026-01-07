<script lang="ts" setup>
import BatteryCheckTime from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/SingleBatteryCompoent/BatteryCheckTime.vue'
import SingleBatteryState from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/SingleBatteryCompoent/SignleBatteryState.vue'
import SingleBatteryVTZ from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/SingleBatteryCompoent/SignleBatteryVTZ.vue'
import SingleBatteryA from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/SingleBatteryCompoent/SingleBatteryA.vue'
import SingleBatteryHealth from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/SingleBatteryCompoent/SingleBatteryHealth.vue'
import SingleBatteryHealthState from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/SingleBatteryCompoent/SingleBatteryHealthState.vue'
import SingleBatteryV from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/SingleBatteryCompoent/SingleBatteryV.vue'
import { GridLayout, GridItem } from 'grid-layout-plus'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue'

const props = defineProps(['group', 'nodeInfo', 'Qinfo'])
let resizeObserver = null as any
const rowheight = ref(30)

const QINFO = ref([]) as any
const gridLayoutRef = ref(null) as any
const ComponentArry = [
  BatteryCheckTime, // 0
  SingleBatteryHealth, // 1
  SingleBatteryVTZ, // 2
  SingleBatteryA, // 3
  SingleBatteryHealthState, // 4
  SingleBatteryVTZ, // 5
  SingleBatteryV, // 6
  SingleBatteryState, // 7
  SingleBatteryVTZ, // 8
]
const verticalMargin = 2 // 单位为像素

// watch(
//   () => props.Qinfo,
//   (data) => {
//     if (data.length !== 0) {
//       QINFO.value = data
//     }
//   },
//   { deep: true },
// )

const layoutData = computed(() => {
  const keywords = ['SOH', '核容系统工作状态']
  const show = props.Qinfo?.some((item) => {
    return keywords.some(keyword => item.NodesName.includes(keyword)) && item.NodeType === '遥测'
  })
  return {
    showMiddle: show,
    middleWidth: show ? 5 : 0,
    middleHeight: show ? 9 : 0,
    endWidth: show ? 14 : 14 + 5,
    endX: show ? 10 : 5,
  }
})

const layout = ref()

watchEffect(() => {
  layout.value = [
    { x: 0, y: 0, w: 5, h: 9, i: '0', CahrtType: '', show: true },
    { x: 5, y: 0, w: layoutData.value?.middleWidth, h: layoutData.value?.middleHeight, i: '1', CahrtType: '', show: layoutData.value?.showMiddle },
    { x: layoutData.value?.endX, y: 0, w: layoutData.value?.endWidth, h: 9, i: '2', CahrtType: '电压', show: true },

    { x: 0, y: 1, w: 5, h: 9, i: '3', CahrtType: '', show: true },
    { x: 5, y: 1, w: layoutData.value?.middleWidth, h: layoutData.value?.middleHeight, i: '4', CahrtType: '', show: layoutData.value?.showMiddle },
    { x: layoutData.value?.endX, y: 1, w: layoutData.value?.endWidth, h: 9, i: '5', CahrtType: '内阻', show: true },

    { x: 0, y: 2, w: 5, h: 9, i: 6, CahrtType: '', show: true },
    { x: 5, y: 2, w: layoutData.value?.middleWidth, h: layoutData.value?.middleHeight, i: 7, CahrtType: '', show: layoutData.value?.showMiddle },
    { x: layoutData.value?.endX, y: 2, w: layoutData.value?.endWidth, h: 9, i: 8, CahrtType: '温度', show: true },
  ]
})

onMounted(() => {
  nextTick(() => {
    // if (props.Qinfo) {
    //   QINFO.value = props.Qinfo
    // }
    resizeObserver = new ResizeObserver((entries) => {
      const { height } = entries[0].contentRect
      const maxRows = layout.value.reduce((max, item) => Math.max(max, item.y + item.h), 0)
      const totalMargin = verticalMargin * (maxRows + 1)
      const availableHeight = height - totalMargin
      rowheight.value = availableHeight / maxRows
    })
    resizeObserver.observe(gridLayoutRef.value)
  })
})
onBeforeUnmount(() => {
  resizeObserver.disconnect()
})
</script>

<template>
  <div ref="gridLayoutRef" class="BatteryContent1">
    <GridLayout
      v-model:layout="layout"
      :col-num="24"
      :row-height="rowheight"
      :is-draggable="true"
      :is-resizable="true"
      :is-mirrored="false"
      :vertical-compact="true"
      :margin="[2, 2]"
      :use-css-transforms="true"
    >
      <GridItem
        v-for="item in layout"
        :key="item.i"
        class="grid-item"
        :x="item.x"
        :y="item.y"
        :w="item.w"
        :h="item.h"
        :i="item.i"
      >
        <component
          :is="ComponentArry[item.i]"
          v-show="item.show"
          :QINFO="Qinfo"
          :CahrtType="item.CahrtType"
          :node-info="nodeInfo"
        />
      </GridItem>
    </GridLayout>
  </div>
</template>
