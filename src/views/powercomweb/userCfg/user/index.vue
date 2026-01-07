<template>
  <div class="userindex">
      <User  class="p-4 h-[100%]" :loading="loading" />

  </div>
</template>
<script lang="ts" setup>
  import { ref } from 'vue';
  import User from './components/user.vue'
  const loading = ref(true);

  setTimeout(() => {
    loading.value = false;
  }, 1500);
</script>
<style scoped>
.userindex{
    width: 100%;
    height: 100%;
  }
</style>