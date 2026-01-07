<template>
  <span :class="[prefixCls, theme]" @click="toggleCollapsed">
    <MenuUnfoldOutlined v-if="getCollapsed" /> <MenuFoldOutlined v-else />
  </span>
</template>
<script lang="ts">
  import { defineComponent, watch } from 'vue';
  import { MenuUnfoldOutlined, MenuFoldOutlined } from '@ant-design/icons-vue';
  import { useMenuSetting } from '@/hooks/setting/useMenuSetting';
  import { useDesign } from '@/hooks/web/useDesign';
  import { propTypes } from '@/utils/propTypes';
  import { WidthKey } from './HeaderTrigger';

  export default defineComponent({
    name: 'HeaderTrigger',
    components: { MenuUnfoldOutlined, MenuFoldOutlined },
    props: {
      theme: propTypes.oneOf(['light', 'dark']),
    },
    setup() {
      const { getCollapsed, toggleCollapsed } = useMenuSetting();

      const widthKey = WidthKey();
      setTimeout(() => {
        widthKey.createWidthKeyTest(getCollapsed);
      }, 10);

      watch(
        () => getCollapsed.value,
        (getCollapsed) => {
          widthKey.createWidthKeyTest(getCollapsed);
        },
      );

      // const widkey = widthKey.$onAction(({ name, args }) => {
      //   if (name == 'setWidthKey' && args.length == 1) {
      //     setTimeout(() => {
      //       const a = widthKey.getWidthKeyInfos;
      //       console.log(a);
      //     }, 30);
      //   }
      // });

      const { prefixCls } = useDesign('layout-header-trigger');
      return { getCollapsed, toggleCollapsed, prefixCls };
    },
  });
</script>
