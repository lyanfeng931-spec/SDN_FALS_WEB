<template>
  <div class="Epolicyindex">
   <EpolicycfgInstances  />

  </div>
</template>
<script lang="ts">
  import { ref,defineComponent } from 'vue';
  import EpolicycfgInstances from './components/EpolicycfgInstances.vue'
  export default defineComponent({
    components:{
      EpolicycfgInstances,
    },
    name:"epolicycfgInstance",
  })
</script>
<style scoped>
  .Epolicyindex{
    width: 100%;
    height: 100%;
    position: absolute;
  }
</style>