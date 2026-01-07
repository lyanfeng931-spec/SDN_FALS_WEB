<template>
  <div class="siteCount" :style="Style">
    <img :src="Roomsvg" style=" width:100%;height:100% " />
  </div>
</template>
<script lang="ts">
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
import Roomsvg from '@/assets/icons/机房平面图1.svg'
import "echarts-liquidfill";
export default defineComponent({
  props:["width","height","nodeInfo"],
  setup(props){
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    onMounted(()=>{
      Style.value = `width:${Width.value};height:${Height.value}`
    })
    watch(()=>[props.width, props.height], ([newWidth, newHeight]) => {
      if(newWidth != undefined && newHeight != undefined){
        Width.value = newWidth.indexOf('%')!==-1?newWidth:`${newWidth}px`
        Height.value = newHeight.indexOf('%')!==-1?newHeight:`${newHeight}px`
        Style.value = `width:${Width.value};height:${Height.value}`
      }
    }, { immediate: true });
    return{
      Style,
      Roomsvg
    }
  }
  
})
</script>
<style scoped>
 .siteCount{
   display: flex;
   flex-direction: column;
 }
 
</style>
