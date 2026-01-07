<template>
  <div class="accumulatorindex">
      <Accumulator class="h-[100%]" :loading="loading" />

  </div>
</template>
<script lang="ts">
  import { ref, defineComponent } from 'vue';
  import Accumulator from './components/accumulator.vue';
  const loading = ref(true);

  setTimeout(() => {
    loading.value = false;
  }, 1500);
  export default defineComponent({
    components: {
      Accumulator,
    },
    // name: 'Accumulator',
  });
</script>
<style scoped>
  .accumulatorindex {
    width: 100%;
    height: 100%;
  }
</style>