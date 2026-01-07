<template>
  <div class="siteindex">
    <Site class="h-[100%]" :loading="loading" />
  </div>
</template>
<script lang="ts">
  import { ref, defineComponent } from 'vue';
  import Site from './components/site.vue';
  const loading = ref(true);

  setTimeout(() => {
    loading.value = false;
  }, 1500);
  export default defineComponent({
    components: {
      Site,
    },
    // name: 'Equipment',
  });
</script>
<style scoped>
  .siteindex {
    width: 100%;
    height: 100%;
  }
</style>
