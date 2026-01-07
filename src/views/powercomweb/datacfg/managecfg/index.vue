<template>
  <div class="manageindex">
      <manageconfig class="h-[100%]" :loading="loading" />

  </div>
</template>
<script lang="ts">
  import { ref,defineComponent } from 'vue';
  import manageconfig from './components/manageconfig.vue'
  const loading = ref(true);

  setTimeout(() => {
    loading.value = false;
  }, 1500);
  export default defineComponent({
    components:{
      manageconfig,
    },
    name:"managecfg",
  })
</script>
<style scoped>
  .manageindex{
    width: 100%;
    height: 100%;
    position: absolute;
    overflow: hidden;
    
  }
</style>