<script lang="ts" setup>
import { ref } from 'vue'
import ColorCfg from './components/colorcfg.vue'

const loading = ref(true)

setTimeout(() => {
  loading.value = false
}, 1500)
</script>

<template>
  <div class="colorindex">
    <ColorCfg :loading="loading" />
  </div>
</template>

<style scoped>
.colorindex{
  width: 100%;
  height: 100%;
}
</style>
