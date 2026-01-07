<script setup lang="ts">
import type { TreeNodeDTO } from '@/api/econf/types/tree'
import type { ProvideDashboardLayoutContext } from '@/components/DashboardLayout'
import { CompressOutlined, ExpandOutlined, SettingOutlined } from '@ant-design/icons-vue'
import { computed, inject, nextTick, ref, unref } from 'vue'
import { DashboardLayoutController } from '@/components/DashboardLayout'
import { ROOM_LAYOUT_KEY } from '@/components/DashboardLayout/src/useDashboardLayoutContext'
import { BasicModal, useModal } from '@/components/Modal'
import Room2DMap from './Room2DMap.vue'
import Room3DMap from './Room3DMap.vue'

type ShowMode = '2d' | '3d'

withDefaults(
  defineProps<{
    nodeInfo: TreeNodeDTO
    showLayoutSetting?: boolean
  }>(),
  { showLayoutSetting: true },
)
const showMode = ref<ShowMode>('2d')

const toggleShowMode = () => {
  showMode.value = showMode.value === '2d' ? '3d' : '2d'
}

const areaAreaLayoutContext = inject<ProvideDashboardLayoutContext>(ROOM_LAYOUT_KEY, {
  layoutMode: 'focus',
  toggleFocusMode: () => {},
})

const svgViewRef = ref<InstanceType<typeof Room2DMap> | null>(null)

const { layoutMode, toggleFocusMode } = areaAreaLayoutContext!
const isFocusMode = computed(() => unref(layoutMode) === 'focus')

async function toggleMode() {
  toggleFocusMode?.()
  await nextTick()
  svgViewRef.value?.resetSvgView()
}
const [registerModal, { openModal, closeModal }] = useModal()
</script>

<template>
  <div class="w-full h-full relative">
    <Room2DMap v-if="showMode === '2d'" ref="svgViewRef" :show-control-bar="true" :node-info="nodeInfo" @toggle-show-mode="toggleShowMode" />
    <Room3DMap v-if="showMode === '3d'" :node-info="nodeInfo" @toggle-show-mode="toggleShowMode" />

    <div v-if="showLayoutSetting" class="toolbar-container no-drag">
      <div v-show="!isFocusMode" class="toolbar" @click.stop="openModal()">
        <SettingOutlined class="text-20px" />
      </div>
      <div
        class="toolbar"
        @click.stop="toggleMode()"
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
