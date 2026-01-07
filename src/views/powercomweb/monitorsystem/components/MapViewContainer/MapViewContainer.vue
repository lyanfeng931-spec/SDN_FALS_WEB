<script setup lang="ts">
import type { Component } from 'vue'
import type { ProvideDashboardLayoutContext } from '@/components/DashboardLayout'
import { CompressOutlined, ExpandOutlined, SettingOutlined } from '@ant-design/icons-vue'
import { computed, defineAsyncComponent, inject, ref, unref, watch } from 'vue'
import DashboardLayoutController from '@/components/DashboardLayout/src/DashboardLayoutController.vue'
import { AREA_LAYOUT_KEY } from '@/components/DashboardLayout/src/useDashboardLayoutContext'
import { BasicModal, useModal } from '@/components/Modal'

defineProps<{
  nodeInfo: any
}>()

defineEmits<{
  HandleHR: any
}>()

type ViewMode = '3dMap' | 'list' | '2dMap'
const STORAGE_KEY = '__ViewType__'

const Map = defineAsyncComponent(() => import('./Map.vue'))

const Map2D = defineAsyncComponent(() => import('./2DMap.vue'))

const List = defineAsyncComponent(() => import('./ListtypeModalV1.vue'))

const viewComponentMap: Record<ViewMode, Component> = {
  'list': List,
  '2dMap': Map2D,
  '3dMap': Map,
}

const isViewMode = (val: string | null): val is ViewMode => typeof val === 'string' && val in viewComponentMap

const getInitialViewMode = (): ViewMode => {
  const raw = localStorage.getItem(STORAGE_KEY)
  return isViewMode(raw) ? raw : '3dMap'
}

const viewType = ref<ViewMode>(getInitialViewMode())

watch(viewType, (newVal) => {
  localStorage.setItem(STORAGE_KEY, newVal)
})

const viewComponent = computed(() => viewComponentMap[viewType.value])

function changeViewMode(mode: ViewMode) {
  if (!isViewMode(mode)) return
  viewType.value = mode
}

const areaAreaLayoutContext = inject<ProvideDashboardLayoutContext>(AREA_LAYOUT_KEY)

const { layoutMode, toggleFocusMode } = areaAreaLayoutContext!
const isFocusMode = computed(() => unref(layoutMode) === 'focus')

const [registerModal, { openModal, closeModal }] = useModal()
</script>

<template>
  <div class="w-full h-full relative">
    <component
      :is="viewComponent"
      :node-info="nodeInfo"
      @change-view-mode="changeViewMode"
      @handle-h-r="$emit('HandleHR', $event)"
    />
    <div class="toolbar-container no-drag">
      <div v-show="!isFocusMode" class="toolbar" @click.stop="openModal()">
        <SettingOutlined class="text-20px" />
      </div>
      <div

        class="toolbar"
        @click.stop="toggleFocusMode!()"
      >
        <component :is="isFocusMode ? CompressOutlined : ExpandOutlined" class="text-20px" />
      </div>
    </div>

    <BasicModal
      title="布局控制"
      :can-fullscreen="false"
      wrap-class-name="DefaultModal"
      :show-cancel-btn="false"
      ok-text="确定"
      @ok="closeModal"
      @register="registerModal"
    >
      <DashboardLayoutController :context="areaAreaLayoutContext" />
    </BasicModal>
  </div>
</template>

<style lang="less" scoped>
:deep(.control-bar) {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  border-radius: 5px;
  border-color: #fff;
  background-color: rgba(255, 255, 255, 0.1);
  z-index: 100;
  padding: 12.5px 15px;
  display: flex;
  justify-content: space-around;
  align-items: center;
  gap: 20px;

  img {
    width: 25px;
    height: 25px;
  }
}

.toolbar-container {
  position: absolute;
  top: 0;
  right: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 2px;

  .toolbar {
    background-color: rgba(0, 0, 0, 0.4);
    padding: 5px;
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, 0.4);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.4);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    cursor: pointer;
    padding: 6px;
  }
}
</style>
