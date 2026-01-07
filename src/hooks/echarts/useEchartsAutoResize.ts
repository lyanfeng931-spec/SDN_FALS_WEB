import type { ECharts } from 'echarts'
import type { MaybeRef } from 'vue'
import { useDebounceFn, useResizeObserver } from '@vueuse/core'
import { unref, watch } from 'vue'

interface Options {
  debounce?: number
  immediate?: boolean
  observeImmediate?: boolean
}

export function useEchartsAutoResize(
  element: MaybeRef<HTMLElement | null>,
  chartInstance: MaybeRef<ECharts | null>,
  options: Options = {},
) {
  const {
    debounce = 16,
    immediate = true,
    observeImmediate = true,
  } = options

  const resize = useDebounceFn(() => {
    unref(chartInstance)?.resize()
  }, debounce)

  watch(
    () => unref(element),
    (el, _, onCleanup) => {
      if (!el) return
      const observer = useResizeObserver(el, resize)
      onCleanup(observer.stop)
    },
    { immediate: observeImmediate },
  )

  watch(
    () => unref(chartInstance),
    (ins) => {
      if (ins && immediate) resize()
    },
    { immediate },
  )

  return { resize }
}
