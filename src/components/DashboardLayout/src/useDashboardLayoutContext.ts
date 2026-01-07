import type { GridItemProps } from 'grid-layout-plus'
import type { Component } from 'vue'

import type { DashboardLayoutContext, LayoutMode, UseDashboardLayoutOptions } from './typing'
import { useDebounceFn } from '@vueuse/core'
import { difference } from 'es-toolkit'
import { computed, markRaw, ref, watch } from 'vue'

export const AREA_LAYOUT_KEY = Symbol('AREA_LAYOUT')
export const ROOM_LAYOUT_KEY = Symbol('ROOM_LAYOUT')

export function useDashboardLayoutContext(options: UseDashboardLayoutOptions): DashboardLayoutContext {
  const {
    components,
    layoutKey,
    layoutModeKey = 'LAYOUT_MODE',
    normalPresetLayout,
    focusPresetLayout,
    fixedKeys = ['main'],
  } = options

  const componentsMap = computed<Record<string, Component>>(() => {
    const map: Record<string, Component> = {}
    components.forEach((item) => {
      map[item.key] = markRaw(item.component)
    })
    return map
  })

  const layoutMode = ref<LayoutMode>((localStorage.getItem(layoutModeKey) as LayoutMode) || 'focus')

  const cacheLayout = ref<GridItemProps[]>(normalPresetLayout)
  const displayLayout = ref<GridItemProps[]>([])
  const visibleKeys = ref<string[]>([])

  watch(
    layoutMode,
    (mode) => {
      localStorage.setItem(layoutModeKey, mode)
      if (mode === 'focus') {
        visibleKeys.value = ['main']
      } else {
        const cache = localStorage.getItem(layoutKey)
        cacheLayout.value = cache ? JSON.parse(cache) : normalPresetLayout
        visibleKeys.value = cacheLayout.value.map(i => i.i as string)
      }
    },
    { immediate: true },
  )

  function toggleFocusMode() {
    layoutMode.value = layoutMode.value === 'focus' ? 'normal' : 'focus'
  }

  function setVisibleKeys(keys: string[]) {
    visibleKeys.value = [...new Set(keys)]
  }

  watch(
    [visibleKeys, cacheLayout],
    ([keys, layout]) => {
      displayLayout.value
        = layoutMode.value === 'focus'
          ? focusPresetLayout
          : layout.filter(item => keys.includes(item.i as string))
    },
    { immediate: true },
  )

  watch(visibleKeys, (newKeys, oldKeys) => {
    if (newKeys.length > oldKeys.length) {
      const addedKeys = difference(newKeys, oldKeys)
      if (!cacheLayout.value.some(i => i.i === addedKeys[0])) {
        cacheLayout.value = cacheLayout.value.concat(normalPresetLayout.filter(i => addedKeys.includes(i.i as string)))
      }
    }
  })

  const debounceSave = useDebounceFn((val: GridItemProps[]) => {
    localStorage.setItem(layoutKey, JSON.stringify(val))
  }, 300)

  watch(
    displayLayout,
    (val) => {
      if (layoutMode.value === 'normal') {
        debounceSave(val)
      }
    },
    { deep: true },
  )

  return {
    layoutMode,
    componentsMap,
    displayLayout,
    visibleKeys,
    fixedKeys,
    toggleFocusMode,
    setVisibleKeys,
  }
}
