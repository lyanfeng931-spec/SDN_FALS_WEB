<template>
  <div class="p-4 h-[100%] Rpa">
      <Rpa class="p-4 h-[100%]" :loading="loading" />

  </div>
</template>
<script lang="ts" setup>
  import { ref } from 'vue';
  import Rpa from './components/rpa.vue'
  const loading = ref(true);

  setTimeout(() => {
    loading.value = false;
  }, 1500);
</script>
<style scoped>
/* 主题样式 */
/* [data-theme="dark"] .Rpa{
  background-color:black;
  color: white;
} */
</style>
