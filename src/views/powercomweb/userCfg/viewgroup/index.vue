<!--
 * @Author: hzxOnlineOk
 * @Date: 2024-11-08 10:33:15
 * @LastEditors: Please set LastEditors
 * @LastEditTime: 2025-01-15 10:49:24
 * @Description: 请填写简介
 * @FilePath: \冀北版本\src\views\powercomweb\userCfg\viewgroup\index.vue
-->
<template>
  <div class="viewindex">
    <!-- <ViewGroup  class="p-4 h-[100%]" :loading="loading" /> -->
    <ViewGroup/>
  </div>
</template>
<script lang="ts">
  import { ref,defineComponent } from 'vue';
  import ViewGroup from './components/viewgroup.vue'
  const loading = ref(true);
  
  setTimeout(() => {
    loading.value = false;
  }, 1500);
  export default defineComponent({
    components:{
      ViewGroup,
    },
    //name:"Viewgroup",
    setup(){ 
      
    }
  })
</script>
<style scoped>
.viewindex{
  width: 100%;
  height: 100%; 
  /* overflow-y: auto;
  overflow-x: auto; */
  overflow: auto;
  cursor: pointer;
  background-color: #0a264c;
  display: flex;
  min-width: 1400px;
  min-height:700px; 
  position: absolute;
  
}
</style>