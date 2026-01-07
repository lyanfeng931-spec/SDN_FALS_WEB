import type { GridItemProps, Layout } from 'grid-layout-plus'
import type { Component, ComputedRef, MaybeRef, Ref } from 'vue'

export type DashboardLayoutMode = 'normal' | 'focus'

export interface UseDashboardLayoutOptions {
  components: LayoutComponent[]
  layoutModeKey?: string
  layoutKey: string
  normalPresetLayout: GridItemProps[]
  focusPresetLayout: GridItemProps[]
  fixedKeys?: string[]
}

export interface LayoutComponent {
  key: string
  title: string
  component: Component
}

export type LayoutMode = 'normal' | 'focus'

export interface DashboardLayoutContext {
  componentsMap: ComputedRef<Record<string, Component>>
  displayLayout: Ref<Layout>
  layoutMode: MaybeRef<LayoutMode>
  visibleKeys: MaybeRef<string[]>
  fixedKeys: string[]
  toggleFocusMode: () => void
  setVisibleKeys: (keys: string[]) => void
}

export type ProvideDashboardLayoutContext = Partial<DashboardLayoutContext & {
  components: LayoutComponent[]
}>
