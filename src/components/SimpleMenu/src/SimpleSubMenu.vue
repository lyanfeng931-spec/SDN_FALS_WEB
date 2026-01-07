<script lang="ts">
import type { Menu } from '@/router/types'
import type { PropType } from 'vue'

import { useDefer } from '@/common/common'
import Icon from '@/components/Icon/index'
import { useDesign } from '@/hooks/web/useDesign'

import { useI18n } from '@/hooks/web/useI18n'
import { createAsyncComponent } from '@/utils/factory/createAsyncComponent'
import { propTypes } from '@/utils/propTypes'
import { computed, defineComponent, ref } from 'vue'
import MenuItem from './components/MenuItem.vue'
import SubMenu from './components/SubMenuItem.vue'

export default defineComponent({
  name: 'SimpleSubMenu',
  components: {
    SubMenu,
    MenuItem,
    SimpleMenuTag: createAsyncComponent(() => import('./SimpleMenuTag.vue')),
    Icon,
  },
  props: {
    item: {
      type: Object as PropType<Menu>,
      default: () => ({}),
    },
    parent: propTypes.bool,
    collapsedShowTitle: propTypes.bool,
    collapse: propTypes.bool,
    theme: propTypes.oneOf(['dark', 'light']),
  },
  setup(props) {
    const defer = useDefer(5000)
    const Rendern = ref() as any
    Rendern.value = Number.parseInt(localStorage.getItem('Rendern') as string)
    localStorage.setItem('Rendern', Rendern.value + 1)
    const { t } = useI18n()
    const { prefixCls } = useDesign('simple-menu')
    const getShowMenu = computed(() => !props.item?.meta?.hideMenu)
    const getIcon = computed(() => props.item?.icon)
    const getI18nName = computed(() => t(props.item?.name))
    const getShowSubTitle = computed(() => !props.collapse || !props.parent)
    const getIsCollapseParent = computed(() => !!props.collapse && !!props.parent)
    const getLevelClass = computed(() => {
      return [
        {
          [`${prefixCls}__parent`]: props.parent,
          [`${prefixCls}__children`]: !props.parent,
        },
      ]
    })

    function menuHasChildren(menuTreeItem: Menu): boolean {
      return (
        !menuTreeItem.meta?.hideChildrenInMenu
        && Reflect.has(menuTreeItem, 'children')
        && !!menuTreeItem.children
        && menuTreeItem.children.length > 0
      )
    }
    return {
      prefixCls,
      menuHasChildren,
      getShowMenu,
      getIcon,
      getI18nName,
      getShowSubTitle,
      getLevelClass,
      getIsCollapseParent,
      Rendern,
      defer,
    }
  },
})
</script>

<template>
  <MenuItem
    v-if="!menuHasChildren(item) && getShowMenu"
    :name="item.path"
    v-bind="$props"
    :class="getLevelClass"
  >
    <Icon v-if="getIcon" :icon="getIcon" :size="16" />
    <div v-if="collapsedShowTitle && getIsCollapseParent" class="mt-1 collapse-title">
      <a-tooltip placement="top" color="cyan">
        <template #title>
          {{ getI18nName }}
        </template>
        {{ getI18nName }}
      </a-tooltip>
    </div>
    <template #title>
      <span :class="[`${prefixCls}-sub-title`]">
        <a-tooltip placement="top" color="cyan">
          <template #title>{{ getI18nName }}</template>
          <span class="text-12px">{{ getI18nName }}</span>
        </a-tooltip>
      </span>
      <SimpleMenuTag :item="item" :collapse-parent="getIsCollapseParent" />
    </template>
  </MenuItem>
  <SubMenu
    v-if="menuHasChildren(item) && getShowMenu"
    :name="item.path"
    :class="[getLevelClass, theme]"
    :collapsed-show-title="collapsedShowTitle"
  >
    <template #title>
      <Icon v-if="getIcon" :icon="getIcon" :size="16" />

      <div v-if="collapsedShowTitle && getIsCollapseParent" class="mt-2 collapse-title">
        <a-tooltip placement="top" color="cyan">
          <template #title>
            {{ getI18nName }}
          </template>
          {{ getI18nName }}
        </a-tooltip>
      </div>
      <span v-show="getShowSubTitle" class="ml-2" :class="[`${prefixCls}-sub-title`]">
        <a-tooltip placement="top" color="cyan">
          <template #title>{{ getI18nName }}</template>
          <span class="text-12px">{{ getI18nName }}</span>
        </a-tooltip>
      </span>
      <SimpleMenuTag :item="item" :collapse-parent="!!collapse && !!parent" />
    </template>
    <template v-for="childrenItem in item.children || []" :key="childrenItem.path">
      <SimpleSubMenu v-bind="$props" :item="childrenItem" :parent="false" />
    </template>
  </SubMenu>
</template>

<style scoped>
[data-theme="dark"] .ant-tooltip-cyan .ant-tooltip-inner {
  width: fit-content;
  white-space: nowrap;
}
</style>
