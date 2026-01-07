
<template>
  <div class="colorindex">
      <camera :loading="loading" />
  </div>
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import camera from './components/camera.vue'
  export default defineComponent({
    //name:'videocfg', 
    components:{camera},
    setup(){

      const loading = ref(true);
      setTimeout(() => {
        loading.value = false;
      }, 1500);
      return{
        loading
      }
    }
  })
  
</script>
<style scoped>
  .colorindex{
    width: 100%;
    height: 100%;
  }
</style>