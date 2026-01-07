<script lang="ts" setup>
import { useHeaderSetting } from '@/hooks/setting/useHeaderSetting'
import { useMenuSetting } from '@/hooks/setting/useMenuSetting'
import { useAppInject } from '@/hooks/web/useAppInject'

import { useDesign } from '@/hooks/web/useDesign'
import { useLockPage } from '@/hooks/web/useLockPage'
import { createAsyncComponent } from '@/utils/factory/createAsyncComponent'
import { Layout } from 'ant-design-vue'

import { computed, unref, watch } from 'vue'
import { useRouter } from 'vue-router'
import LayoutContent from './content/index.vue'
import LayoutHeader from './header/index.vue'

import LayoutMultipleHeader from './header/MultipleHeader.vue'
import LayoutSideBar from './sider/index.vue'

defineOptions({
  name: 'DefaultLayout',
})

const LayoutFeatures = createAsyncComponent(() => import('@/layouts/default/feature/index.vue'))
const LayoutFooter = createAsyncComponent(() => import('@/layouts/default/footer/index.vue'))

const { prefixCls } = useDesign('default-layout')
const { getIsMobile } = useAppInject()
const { getShowFullHeaderRef } = useHeaderSetting()
const { getShowSidebar, getIsMixSidebar, getShowMenu } = useMenuSetting()

// Create a lock screen monitor
const lockEvents = useLockPage()

const layoutClass = computed(() => {
  const cls: string[] = ['ant-layout']
  if (unref(getIsMixSidebar) || unref(getShowMenu)) {
    cls.push('ant-layout-has-sider')
  }
  return cls
})

const router = useRouter()
const { prefixCls: menuPrefixCls } = useDesign('menu')
watch(() => router.currentRoute.value.path, (newData, oldData) => {
  const newParentEl = document.getElementById(newData)
  const newTargetEl = newParentEl?.querySelector(`.${menuPrefixCls}-submenu-title`) as HTMLElement
  const oldParentEl = document.getElementById(oldData!)
  const oldTargetEl = oldParentEl?.querySelector(`.${menuPrefixCls}-submenu-title`) as HTMLElement
  if (newTargetEl) {
    newTargetEl.style.color = '#000'
    newTargetEl.style.backgroundColor = '#40aeff'
  }
  if (oldTargetEl) {
    oldTargetEl!.style.color = '#fff'
    oldTargetEl!.style.backgroundColor = 'transparent'
  }
}, { immediate: true })
</script>

<template>
  <Layout :class="prefixCls" v-bind="lockEvents">
    <LayoutFeatures />
    <LayoutHeader v-if="getShowFullHeaderRef" fixed />
    <Layout :class="[layoutClass]">
      <LayoutSideBar v-if="getShowSidebar || getIsMobile" />
      <Layout :class="`${prefixCls}-main`">
        <LayoutMultipleHeader />
        <LayoutContent />
        <LayoutFooter />
      </Layout>
    </Layout>
  </Layout>
</template>

<style lang="less">
@prefix-cls: ~'@{namespace}-default-layout';

.@{prefix-cls} {
  display: flex;
  width: 100%;
  min-height: 100%;
  height: 100%;
  background-color: @content-bg;
  flex-direction: column;

  > .ant-layout {
    min-height: 100%;
  }

  &-main {
    width: 100%;
    margin-left: 1px;
  }
}
</style>
