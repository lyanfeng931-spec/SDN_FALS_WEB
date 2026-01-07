<template>
  <div class="roleindex">
      <Role  class="p-4 h-[100%]" :loading="loading" />

  </div>
</template>
<script lang="ts" setup>
  import { ref } from 'vue';
  import Role from './components/role.vue'
  const loading = ref(true);

  setTimeout(() => {
    loading.value = false;
  }, 1500);
</script>
<style scoped>
.roleindex{
    width: 100%;
    height: 100%;
  }
</style>