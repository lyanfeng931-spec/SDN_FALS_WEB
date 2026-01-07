<script lang="ts" setup>
import { ref } from 'vue'
import Globalcfg from './components/globalcfg.vue'

const loading = ref(true)

setTimeout(() => {
  loading.value = false
}, 1500)
</script>

<template>
  <div class="globalindex">
    <Globalcfg :loading="loading" />
  </div>
</template>

<style scoped>
.globalindex{
  width: 100%;
  height: 100%;
}
</style>
