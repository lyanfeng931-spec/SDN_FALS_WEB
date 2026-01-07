<template>
  <div class="ATS">
    <div class="BatteryTab">
       <a-tabs  v-model:activeKey="activeKey" @tabClick="handleTabClick"  class="Alarmtab">
        <a-tab-pane key="1"  tab="设备类型图"></a-tab-pane>
        <a-tab-pane key="2"  tab="量列表"></a-tab-pane>
      </a-tabs>
    </div>
    <div style="height: calc(100% - 28px);" v-if="activeKey == '1'">
     <AtsPDF :ATSInfo="ATSInfo" :QINFO="QINFO"></AtsPDF>
    </div>
    <div v-if="activeKey == '2'" style="height: calc(100% - 28px);">
      <ListtypeModal  :ListInfo="ATSInfo" ></ListtypeModal>
    </div>
    
  </div>
</template>
<script lang="ts">
  import { defineComponent,ref,onMounted } from 'vue';
  import AtsPDF from '@/views/powercomweb/monitorsystem/MonitoringComponents/ATS/AtsPDF.vue'
  import ListtypeModal from '@/views/powercomweb/monitorsystem/components/ListtypeModal.vue';
  export default defineComponent({
    props: ['ATSInfo', 'QINFO'],
    components: {
     AtsPDF,
     ListtypeModal
    },
    setup(props) {
     const activeKey = ref('1')
     onMounted(()=>{
      activeKey.value = '1'
     })
     function handleTabClick(e){
      activeKey.value = e
     }
      return {
        handleTabClick,
        activeKey,
      };
    },
  });
</script>
