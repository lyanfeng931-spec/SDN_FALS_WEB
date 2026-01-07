<script lang="ts">
import { GridItem, GridLayout } from 'grid-layout-plus'
import { defineComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ListtypeModal from '@/views/powercomweb/monitorsystem/components/ListtypeModal.vue'
import AirConditioningControl from '@/views/powercomweb/monitorsystem/MonitoringComponents/AirConditionCompoent/AirConditioningControl.vue'
import AirData from '@/views/powercomweb/monitorsystem/MonitoringComponents/AirConditionCompoent/AirData.vue'
import Airimg from '@/views/powercomweb/monitorsystem/MonitoringComponents/AirConditionCompoent/Airimg.vue'
import AirPower from '@/views/powercomweb/monitorsystem/MonitoringComponents/AirConditionCompoent/AirPower.vue'

export default defineComponent({
  components: { ListtypeModal, GridItem, GridLayout },
  props: ['airInfo', 'tvalue'], // airInfo 节点信息  tvalue 空调量信息
  setup(props) {
    const activeKey = ref('1')
    let resizeObserver = null as any
    const rowheight = ref(30)
    const ComponentArry = ref([
      AirConditioningControl,
      AirData,
      AirPower,
      Airimg,
    ])
    const layout = ref(UpdateLayout())
    const NodeInfo = ref()
    const QuanitiyInfo = ref()
    const gridLayout = ref(null) as any
    const verticalMargin = 2 // 单位为像素
    onMounted(() => {
      nextTick(() => {
        NodeInfo.value = props.airInfo
        resizeObserver = new ResizeObserver((entries) => {
          const { width, height } = entries[0].contentRect
          rowheight.value = Number.parseInt(height / 31) // 调整rowHeight
          // if(height >= 971){
          //   rowheight.value = 34
          // }else{
          //   rowheight.value = 30
          // }
          const maxRows = layout.value.reduce((max, item) => Math.max(max, item.y + item.h), 0)
          const totalMargin = verticalMargin * (maxRows + 1)
          let availableHeight = height - totalMargin
          rowheight.value = availableHeight / maxRows
        })
        resizeObserver.observe(gridLayout.value)
      })
    })
    watch(
      () => props.airInfo,
      (data) => {
        NodeInfo.value = data
      },
      { deep: true },

    )
    watch(
      () => props.tvalue,
      (data) => {
        QuanitiyInfo.value = data
      },
      { deep: true },

    )
    onBeforeUnmount(() => {
      resizeObserver.disconnect()
    })
    watch(
      () => rowheight.value,
      () => {
        // layout.value = UpdateLayout()
      },
      { deep: true },
    )
    function UpdateLayout() {
      return [
        { x: 0, y: 0, w: 9, h: 9, i: 0 },
        { x: 9, y: 0, w: 15, h: 27, i: 1 },
        { x: 0, y: 1, w: 9, h: 9, i: 2 },
        { x: 0, y: 2, w: 9, h: 9, i: 3 },
      ]
    }
    function layoutUpdated(newLayout) {
      // console.log(newLayout)
      // newLayout.sort(a, b) => (a.y + '' + a.x) - (b.y + '' + b.x)
    }
    function handleTabClick(e) {
      activeKey.value = e
    }

    return {
      NodeInfo,
      ComponentArry,
      layout,
      rowheight,
      gridLayout,
      layoutUpdated,
      QuanitiyInfo,
      handleTabClick,
      activeKey,

    }
  },

})
</script>

<template>
  <div class="AirContent">
    <div class="BatteryTab">
      <a-tabs v-model:active-key="activeKey" class="Alarmtab" @tab-click="handleTabClick">
        <a-tab-pane key="1" tab="设备类型图" />
        <a-tab-pane key="2" tab="量列表" />
      </a-tabs>
    </div>
    <div v-show="activeKey == '1'" ref="gridLayout" style="height: calc(100% - 28px);">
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
        @layout-updated="layoutUpdated"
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
          <component :is="ComponentArry[item.i]" :node-info="NodeInfo" :QuanitiyInfo="QuanitiyInfo" />
        </GridItem>
      </GridLayout>
    </div>
    <div v-if="activeKey == '2'" style="height: calc(100% - 28px);">
      <ListtypeModal :ListInfo="NodeInfo" />
    </div>
  </div>
</template>

<style scoped>
 /* .grid-item {
  border-radius: 5px;
  background-color: yellow;
} */
</style>
