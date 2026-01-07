<template>
  <div class="siteCount" :style="Style">
    <img src="../images/airCondition.svg" style="width:95%;height:90%;position: absolute;top:5%" />
  </div>
</template>
<script lang="ts">
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
export default defineComponent({
  props:["width","height","nodeInfo","QuanitiyInfo"],
  setup(props) {
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    onMounted(()=>{
      Style.value = `width:${Width.value};height:${Height.value}`
    })
    onBeforeUnmount(() => {
    });
  
    watch(()=>[props.width, props.height], ([newWidth, newHeight]) => {
      if(newWidth != undefined && newHeight != undefined){
        Width.value = newWidth.indexOf('%')!==-1?newWidth:`${newWidth}px`
        Height.value = newHeight.indexOf('%')!==-1?newHeight:`${newHeight}px`
        Style.value = `width:${Width.value};height:${Height.value}`
      }
      
    }, { immediate: true });

    return{
     Style,
    }
    
  },
})
</script>
<style scoped>
.siteCount{
  display: flex;
  border-radius: 5px;
  background-color: rgba(255, 255, 255, 0.05);
}
</style>
