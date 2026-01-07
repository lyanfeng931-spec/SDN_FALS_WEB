import type { Layout } from 'grid-layout-plus'
import type { Ref } from 'vue'
import { onBeforeUnmount, onMounted, ref, unref } from 'vue'

export function useDashboardLayout(
  wrapperRef: Ref<Nullable<HTMLElement>>,
  props: { layout: Layout, rows?: number, margin?: number[] },
) {
  const rowHeight = ref(40)
  const resizeObserver = ref<Nullable<ResizeObserver>>(null)
  const { margin = [2, 2], rows = 24 } = props
  onMounted(() => {
    resizeObserver.value = new ResizeObserver((entries: ResizeObserverEntry[]) => {
      const { height } = entries[0].contentRect
      const totalMargin = margin[0] * (rows + 1)
      rowHeight.value = (height - totalMargin) / rows
    })
    if (unref(wrapperRef)) {
      resizeObserver.value.observe(unref(wrapperRef)!)
    }
  })

  onBeforeUnmount(() => {
    resizeObserver.value?.disconnect()
  })

  return { rowHeight }
}
