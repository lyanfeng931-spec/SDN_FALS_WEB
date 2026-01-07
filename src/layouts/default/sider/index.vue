<script lang="ts">
import { useMenuSetting } from '@/hooks/setting/useMenuSetting'

import { useAppInject } from '@/hooks/web/useAppInject'
import { useDesign } from '@/hooks/web/useDesign'
import { Drawer } from 'ant-design-vue'

import { defineComponent } from 'vue'
import Sider from './LayoutSider.vue'
import MixSider from './MixSider.vue'

export default defineComponent({
  name: 'SiderWrapper',
  components: { Sider, Drawer, MixSider },
  setup() {
    const { prefixCls } = useDesign('layout-sider-wrapper')
    const { getIsMobile } = useAppInject()
    const { setMenuSetting, getCollapsed, getMenuWidth, getIsMixSidebar } = useMenuSetting()

    function handleClose() {
      setMenuSetting({
        collapsed: true,
      })
    }

    return { prefixCls, getIsMobile, getCollapsed, handleClose, getMenuWidth, getIsMixSidebar }
  },
})
</script>

<template>
  <Drawer
    v-if="getIsMobile"
    placement="left"
    :class="prefixCls"
    :width="getMenuWidth"
    :get-container="null"
    :visible="!getCollapsed"
    @close="handleClose"
  >
    <Sider />
  </Drawer>
  <MixSider v-else-if="getIsMixSidebar" />
  <Sider v-else />
</template>

<style lang="less">
  @prefix-cls: ~'@{namespace}-layout-sider-wrapper';

  .@{prefix-cls} {
    .ant-drawer-body {
      height: 100vh;
      padding: 0;
    }

    .ant-drawer-header-no-title {
      display: none;
    }
  }
</style>
