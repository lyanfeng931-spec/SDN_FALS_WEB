<template>
  <div class="nuclearvolumeindex">
    <Nuclearvolume class="h-[100%]" :loading="loading" />
  </div>
</template>
<script lang="ts">
  import { ref, defineComponent } from 'vue';
  import Nuclearvolume from './components/nuclearvolume.vue';
  const loading = ref(true);

  setTimeout(() => {
    loading.value = false;
  }, 1500);
  export default defineComponent({
    components: {
      Nuclearvolume,
    },
    // name: 'Powersupply',
  });
</script>
<style scoped>
  .nuclearvolumeindex {
    width: 100%;
    height: 100%;
  }
</style>
