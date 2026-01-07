<template>
  <div class="AMindex">
    <amconfig class="h-[100%]" :loading="loading" />
  </div>
</template>
<script lang="ts">
  import { ref, defineComponent } from 'vue';
  import amconfig from './components/AMconfig.vue';
  const loading = ref(true);

  setTimeout(() => {
    loading.value = false;
  }, 1500);
  export default defineComponent({
    components: {
      amconfig,
    },
    // name: 'AMconfig',
  });
</script>
<style scoped>
  .AMindex {
    width: 100%;
    height: 100%;
  }
</style>
