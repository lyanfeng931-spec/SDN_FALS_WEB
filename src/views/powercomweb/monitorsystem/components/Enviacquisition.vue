<script lang="ts">
import { GridItem, GridLayout } from 'grid-layout-plus'
import { defineComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import EnvHistroyCurvue from '@/views/powercomweb/monitorsystem/MonitoringComponents/Envcomponent/EnvHistroyCurvue.vue'
import EnvSmoke from '@/views/powercomweb/monitorsystem/MonitoringComponents/Envcomponent/EnvSmoke.vue'
import EnvTH from '@/views/powercomweb/monitorsystem/MonitoringComponents/Envcomponent/EnvTH.vue'
import EnvWaterflooding from '@/views/powercomweb/monitorsystem/MonitoringComponents/Envcomponent/EnvWaterflooding.vue'

export default defineComponent({
  components: { GridLayout, GridItem },
  props: ['Envalue'], //  Envalue 环境量信息
  setup(props) {
    const WSDinfo = ref('') as any
    let resizeObserver = null as any
    const rowheight = ref(30)
    const ComponentArry = ref([
      EnvTH,
      EnvHistroyCurvue,
      EnvSmoke,
      EnvWaterflooding,
    ])
    const layout = ref(UpdateLayout())
    const QuanitiyInfo = ref()
    const gridLayout = ref(null) as any
    const verticalMargin = 2 // 单位为像素
    onMounted(() => {
      nextTick(() => {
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
      () => props.Envalue,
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
    function getWSDID(qinfo) {
      WSDinfo.value = qinfo
    }

    return {
      ComponentArry,
      layout,
      rowheight,
      gridLayout,
      layoutUpdated,
      QuanitiyInfo,
      getWSDID,
      WSDinfo,

    }
  },

})
</script>

<template>
  <div ref="gridLayout" class="EnvirContainer">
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
        <component :is="ComponentArry[item.i]" v-if="item.i === 0" :QuanitiyInfo="QuanitiyInfo" @get-w-s-d-info="getWSDID" />
        <component :is="ComponentArry[item.i]" v-else-if="item.i === 1" :QuanitiyInfo="QuanitiyInfo" :WSDinfo="WSDinfo" />
        <component :is="ComponentArry[item.i]" v-else :QuanitiyInfo="QuanitiyInfo" />
      </GridItem>
    </GridLayout>
  </div>
</template>

<style scoped>
 /* .grid-item {
  border-radius: 5px;
  background-color: yellow;
} */
</style>
