<template>
  <div class="p-4 h-[100%]">
      <Equipmentledger class="p-4 h-[100%]" :loading="loading" />

  </div>
</template>
<script lang="ts" setup>
  import { ref } from 'vue';
  import Equipmentledger from './components/equipmentledger.vue'
  const loading = ref(true);

  setTimeout(() => {
    loading.value = false;
  }, 1500);
</script>
