<template>
   <div>
    <a-tooltip title="操作日志">
      <Icon icon="viewgroup|svg" @click="handleRedo" style="width:35px;height:30px"/>
    </a-tooltip>
  </div>
</template>
<script lang="ts">
import { Icon } from '@/components/Icon';
import { defineComponent } from 'vue';
import { router } from '@/router';
import { PageEnum } from '@/enums/pageEnum';

export default defineComponent({
  components: { Icon },
  setup() {
    function handleRedo(){
      router.push(PageEnum.CZRECORD_PATH);
    }
    return{
      handleRedo,
    }
  },
})
</script>
