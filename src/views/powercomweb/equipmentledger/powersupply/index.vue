<template>
  <div class="powersupplyindex">
    <Powersupply class="h-[100%]" :loading="loading" />
  </div>
</template>
<script lang="ts">
  import { ref, defineComponent } from 'vue';
  import Powersupply from './components/powersupply.vue';
  const loading = ref(true);

  setTimeout(() => {
    loading.value = false;
  }, 1500);
  export default defineComponent({
    components: {
      Powersupply,
    },
    // name: 'Powersupply',
  });
</script>
<style scoped>
  .powersupplyindex {
    width: 100%;
    height: 100%;
  }
</style>
