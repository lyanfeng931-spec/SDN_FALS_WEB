<script setup lang="ts">
import type { GridLayoutProps, Layout } from 'grid-layout-plus'
import { useVModel } from '@vueuse/core'
import { GridItem, GridLayout } from 'grid-layout-plus'
import { ref } from 'vue'
import { useDashboardLayout } from './useDashboardLayout'

interface DashboardLayoutProps extends GridLayoutProps {
  componentsMap: Record<string, any>
}

const props = withDefaults(defineProps<DashboardLayoutProps>(), {
  colNum: 12,
  maxRows: 24,
  margin: () => [2, 2],
})

const emit = defineEmits<{
  'update:layout': [layout: Layout]
}>()

const innerLayout = useVModel(props, 'layout', emit)
const wrapperRef = ref<Nullable<HTMLElement>>(null)
const { rowHeight } = useDashboardLayout(wrapperRef as any, props)
</script>

<template>
  <div ref="wrapperRef" class="w-full h-full">
    <GridLayout
      v-model:layout="innerLayout"
      :col-num="props.colNum"
      :row-height="rowHeight"
      :margin="margin"
    >
      <GridItem v-for="item in innerLayout" :key="item.i" v-bind="item">
        <component
          v-bind="$attrs"
          :is="props.componentsMap[item.i]"
        />
      </GridItem>
    </GridLayout>
  </div>
</template>
