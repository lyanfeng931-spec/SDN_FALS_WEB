<template>
  <div class="Hrecord">
    <div class="Hrecordiv1">
      <HRtablelist @RecordHRbginfo="RecordHRbginfo" :nodeInfo="nodeInfo"></HRtablelist>
    </div>
    <div class="Hrecordiv2">
      <div class="BatteryTab">
        <a-tabs v-model:activeKey="activeKey" class="Alarmtab" @tabClick="handleTabClick">
          <a-tab-pane key="1" tab="基础信息"></a-tab-pane>
          <a-tab-pane key="3" tab="容量分析"></a-tab-pane>
          <a-tab-pane key="2" tab="起止电压与温度分析" ></a-tab-pane>
          <a-tab-pane key="4" tab="电压特性分析"></a-tab-pane>
          <a-tab-pane key="8" tab="温度特性分析"></a-tab-pane>
          <a-tab-pane key="5" tab="总电压电流分析"></a-tab-pane>
          <a-tab-pane key="6" tab="数据预览"></a-tab-pane>
          <a-tab-pane key="7" tab="测试结论"></a-tab-pane>
        </a-tabs>
      </div>
      <div style="height: calc(100% - 28px);">
          <HRbaseinfo v-show="activeKey == '1'" :HRBGinfo='HRBGinfo' :TZinfo='TZinfo'></HRbaseinfo>
          <HRDYWDfx   v-show="activeKey == '2'" :HRBGinfo='HRBGinfo'></HRDYWDfx>
          <HRRLFX     v-show="activeKey == '3'" :HRBGinfo='HRBGinfo' :TZinfo='TZinfo'></HRRLFX>
          <HRVoltTX   v-show="activeKey == '4'" :HRBGinfo='HRBGinfo' :xnInfo='xnInfo'></HRVoltTX>
          <HRDYDL     v-show="activeKey == '5'" :HRBGinfo='HRBGinfo'></HRDYDL>
          <VoltData   v-show="activeKey == '6'" :HRBGinfo='HRBGinfo'></VoltData>
          <CEJIEGUO   v-show="activeKey == '7'" :HRBGinfo='HRBGinfo' :TZinfo='TZinfo' @XNINFO='XNINFO'></CEJIEGUO>
          <HRWDdTX    v-show="activeKey == '8'" :HRBGinfo='HRBGinfo'></HRWDdTX>
      </div >

    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent,onMounted,nextTick,ref,watch } from 'vue'
import HRtablelist from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/HRecord/HRtablelist.vue'
import HRbaseinfo from './HRBasicinfo.vue'
import HRDYWDfx from './HRDYWDfx.vue'
import HRRLFX from './HRRLFX.vue'
import HRVoltTX from './HRVoltTX.vue'
import HRDYDL from './HRDYDL.vue'
import VoltData from './VoltData.vue'
import CEJIEGUO from './CEJIEGUO.vue'
import HRWDdTX from './HRWDdTX.vue'
export default defineComponent({
  components:{
    HRbaseinfo,
    HRDYWDfx,
    HRRLFX,
    HRVoltTX,
    HRDYDL,
    VoltData,
    CEJIEGUO,
    HRWDdTX,
    HRtablelist
  },
  props:['nodeInfo'],
  setup(props) {
    const TZinfo = ref() as any;//台账信息
    const HRBGinfo = ref([]) as any;
    const activeKey = ref('1')
    onMounted(()=>{
      nextTick(()=>{
      })
    })
    watch(
      ()=>props.nodeInfo,
      (newdata,oldata)=>{
        TZinfo.value = props.nodeInfo;
      },
      {deep:true}
    )
    function RecordHRbginfo(data){//报告信息
      HRBGinfo.value = data
      TZinfo.value = props.nodeInfo
    }
    function handleTabClick(e){
      activeKey.value = e
    }
     //筛选出来的性能条件
    const xnInfo = ref([]) as any;
    function XNINFO(data){
      xnInfo.value = data;
    }
    return{
      handleTabClick,
      RecordHRbginfo,
      activeKey,
      HRBGinfo,
      XNINFO,
      TZinfo,
      xnInfo
    }
  },
})
</script>
<style scoped>
.Hrecord{
  width:100%;
  height:100%;
  display: flex;
}
.Hrecordiv1{
  width:25%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: 5px;
}
.Hrecordiv2{
  width: 75%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: 5px;
  display: flex;
  flex-direction: column;
}
</style>
