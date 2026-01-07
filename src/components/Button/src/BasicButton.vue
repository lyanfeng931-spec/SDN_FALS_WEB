<script lang="ts">
import { Button } from 'ant-design-vue'

import { computed, defineComponent, unref } from 'vue'
import { buttonProps } from './props'
import Icon from '@/components/Icon/src/Icon.vue'
import { useAttrs } from '@/hooks/core/useAttrs'

export default defineComponent({
  name: 'AButton',
  inheritAttrs: false,
})
</script>

<script lang="ts" setup>
const props = defineProps(buttonProps)

// get component class
const attrs = useAttrs({ excludeDefaultKeys: false })
const getButtonClass = computed(() => {
  const { color, disabled } = props
  return [
    {
      [`ant-btn-${color}`]: !!color,
      [`is-disabled`]: disabled,
    },
  ]
})

// get inherit binding value
const getBindValue = computed(() => ({ ...unref(attrs), ...props }))
</script>

<template>
  <Button v-bind="getBindValue" :class="getButtonClass" @click="onClick">
    <template #default="data">
      <Icon v-if="preIcon" :icon="preIcon" :size="iconSize" />
      <slot v-bind="data || {}" />
      <Icon v-if="postIcon" :icon="postIcon" :size="iconSize" />
    </template>
  </Button>
</template>
