<script setup lang="ts">
import { computed, unref } from 'vue'

const props = defineProps<{
  context: any
}>()

const { components, fixedKeys, visibleKeys, setVisibleKeys } = props.context

const options = computed(() => {
  const itemsValue = unref(components)
  if (!itemsValue || itemsValue.length === 0) {
    return []
  }
  return itemsValue.map(item => ({
    label: item.title,
    value: item.key,
    disabled: fixedKeys.includes(item.key),
  }))
})

const checkedKeys = computed({
  get: () => visibleKeys.value,
  set: val => setVisibleKeys(val),
})
</script>

<template>
  <div>
    <a-checkbox-group
      v-model:value="checkedKeys"
      :options="options"
    />
  </div>
</template>
