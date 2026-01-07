<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="详细信息"
    @visible-change="handleShow"
    :minHeight="minHeight"
    :canFullscreen="false"
    :showCancelBtn="false"
    :showOkBtn="false"
    wrapClassName="DefaultModal" 
    :centered="true"
  > 
      <div style="padding: 16px;" v-if="Qtype == '遥测' ||  Qtype == '遥调'">
        <div v-for="(name, i) in thresholdname" :key="i" >
          <a-input v-if="i != 16 && i != 17 && i != 18 && i != 15" class="lhx_ThresholdModaltitle" :value="name" onfocus="this.blur()" style="border:none"/>
          <a-input
            :bordered="false"
            class="lhx_ThresholdModalcontent"
            v-model:value="thresholdvalue[i]"
            v-if="i != 16 && i != 17 && i != 18  && i != 15"
          />
        
        </div>
      </div>
      <div style="padding: 16px;" v-if="Qtype == '遥信' ||  Qtype == '遥控'">
        <div v-for="(name, i) in thresholdnameYTYX" :key="i" >
          <a-input  v-if="i <= 2 || i >=15" class="lhx_ThresholdModaltitle" :value="name" onfocus="this.blur()" style="border:none"/>
          <a-input
            :bordered="false"
            class="lhx_ThresholdModalcontent"
            v-model:value="thresholdvalue[i]"
            v-if="i <= 2 || i >= 15"
          />
        </div>
      </div>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref} from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  export default defineComponent({
    components: { BasicModal },
    props:['Record_data'],
    setup(props,context) {
      const QuantityStateMap = {
        CRITICAL: '紧急告警',
        MAJOR: '主要告警',
        MINOR: '次要告警',
        HINT: '提示告警',
        CLEAR: '正常',
      };
      const minHeight = ref(600) as any;
      //遥测 遥调
      const thresholdname = ref([
        //'量ID',
        // '采集单元名称','设备类型','设备名称','设备模型','站点机房名称',
        '量名称','量类型','量值',
        '上上限阈值','上上限恢复值','越上上限告警等级',
        '上限阈值','上限恢复值','越上限告警等级',
        '下限阈值','下限恢复值','越下限告警等级',
        '下下限阈值','下下限恢复值','越下下限告警等级',
        '告警等级',
        '量告警触发','量告警显示0','量告警显示1',
        '量状态','告警时间','量告警原因',
        '量告警是否确认','量告警确认时间','量告警确认信息',
      ]);
      const thresholdnameYTYX = ref([
       // '量ID',
        // '采集单元名称','设备类型','设备名称','设备模型','站点机房名称',
        '量名称','量类型','量值',
        '上上限阈值','上上限恢复值','越上上限告警等级',
        '上限阈值','上限恢复值','越上限告警等级',
        '下限阈值','下限恢复值','越下限告警等级',
        '下下限阈值','下下限恢复值','越下下限告警等级',
        '告警等级',
        '量告警触发','量告警显示0','量告警显示1',
        '量状态','告警时间','量告警原因',
        '量告警是否确认','量告警确认时间','量告警确认信息',
      ])
      const thresholdvalue = ref([]) as any;
      const Qtype = ref('') as any;
      const [register, { setModalProps, closeModal }] = useModalInner();
      function handleShow(visible: boolean) {
        if (visible) {
          if(props.Record_data.QuantityTypeString == "遥测"){
            Qtype.value = '遥测'
            minHeight.value = 600
          }else if(props.Record_data.QuantityTypeString == "遥信"){
            Qtype.value = '遥信'
            minHeight.value = 350
          }else if(props.Record_data.QuantityTypeString == "遥控"){
            Qtype.value = "遥控"
            minHeight.value = 350
          }else if(props.Record_data.QuantityTypeString == "遥调"){
            Qtype.value = "遥调"
            minHeight.value = 600
          }
          thresholdvalue.value = []
          if(props.Record_data){
            thresholdvalue.value.push(
              props.Record_data.QuantityName,
              props.Record_data.QuantityTypeString,
              props.Record_data.QuantityValueString,

              props.Record_data.Up2Value,
              props.Record_data.Up2ReconverValue,
              QuantityStateMap[props.Record_data.Up2AlarmLevel],

              props.Record_data.UpValue,
              props.Record_data.UpReconverValue,
              QuantityStateMap[props.Record_data.UpAlarmLevel],

              props.Record_data.LowValue,
              props.Record_data.LowReconverValue,
              QuantityStateMap[props.Record_data.LowAlarmLevel],

              props.Record_data.Low2Value,
              props.Record_data.Low2ReconverValue,
              QuantityStateMap[props.Record_data.Low2AlarmLevel],

              props.Record_data.AlertLevel,
              props.Record_data.AlertTrigger,
              props.Record_data.Alert0Show,
              props.Record_data.Alert1Show,


              props.Record_data.QuantityStateString,
              props.Record_data.QuantityAlarmTime,
              props.Record_data.QuantityAlarmReason,
              props.Record_data.QuantityAlarmAckFlag,
              props.Record_data.QuantityAlarmAckTime,
              props.Record_data.QuantityAlarmAckInfo,
            )
          }

        }
      }
      return {
        register,
        handleShow,
        closeModal,
        thresholdname,
        thresholdvalue,
        minHeight,
        Qtype,
        thresholdnameYTYX
      };
    },
  });
</script>
<style scoped>
  
</style>
