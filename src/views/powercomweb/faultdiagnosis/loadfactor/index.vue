<template>
  <div class="p-4 h-[100%] Loadfactor" >
      <Loadfactor class="p-4 h-[100%]" :loading="loading" />

  </div>
</template>
<script lang="ts" setup>
  import { ref } from 'vue';
  import Loadfactor from './components/loadfactor.vue'
  const loading = ref(true);

  setTimeout(() => {
    loading.value = false;
  }, 1500);
</script>
<style scoped>
/* 主题样式 */
/* [data-theme="dark"] .Loadfactor{
  background-color:black;
  color: white;
} */
</style>