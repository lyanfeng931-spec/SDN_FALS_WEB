<template>
   <BasicModal
    v-bind="$attrs"
    @register="register"
    title="预置点名称"
    :closable="false"
    :minHeight=50
    @visible-change="handleShow"
    wrapClassName="DefaultModal" 
    :centered="true"
  >
    <div style="height:50px;display:flex;margin-top:5%"> 
        <div style="margin-left:10%"><span>预置点名称</span></div>
        <div style="margin-left:10%"><a-input class="lhx_AddTreeNodeModalnr" v-model:value="PresetName"/></div>
      </div>
    <template v-slot:footer>
      <a-button type="primary" @click="OK()">确定</a-button>
      <a-button @click="closeModal()">关闭</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref, watch } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { message } from 'ant-design-vue';
  import {useEcameraStore } from '@/store/modules/VideoCfgStore'
  import{ ErrorHandle} from '@/common/common'
  export default defineComponent({
    props:['Record_Preset'],
    components: { BasicModal },
    setup(props,context) { 
      const cameraStore = useEcameraStore()
      const PresetName = ref('') as any;
      const [register, { setModalProps, closeModal }] = useModalInner();
      function handleShow(visible: boolean) {
        if (visible) {
          
          
        }
      }
     
      watch(
        ()=>props.Record_Preset,
        (data)=>{
          if(data){
            PresetName.value = data[0].PresetName
            GetPresetName(data)
          }else{
            PresetName.value = ""
          }
         
        },
        {deep:true}
      )
      let PName = [] as any;
      function GetPresetName(data){
        PName = []
        let result = cameraStore.GetPresetName
        if(result.length > 0){
          for(let j=0;j<result.length;j++){ 
            if(result[j].PresetName !== PresetName.value){
              PName.push(result[j].PresetName)
            }
          }
        }
      }
      function OK(){
        if(PresetName.value == ''){
          message.error('预置点设置失败，预置点名称不能为空')
          return
        }
        if(PName.includes(PresetName.value)){
          message.error('预置点设置失败，预置点名称不能重复')
          return
        }
        let parpm = {
          DeviceID:props.Record_Preset[1].DeviceID,
          DeviceChannel:props.Record_Preset[1].DeviceChannel,
          PresetIndex:props.Record_Preset[0].key,
          PresetName:PresetName.value
        }
        cameraStore.setPTZPreset(parpm).then((res)=>{
          let num = 0
          if(cameraStore.PTZPresetName.length > 0){
            for(let i=0;i<cameraStore.PTZPresetName.length;i++){
              if(cameraStore.PTZPresetName[i].PresetIndex == parpm.PresetIndex){
                cameraStore.PTZPresetName[i].PresetName = parpm.PresetName
              }else{
                num++
              }
              if(num == cameraStore.PTZPresetName.length && i == cameraStore.PTZPresetName.length - 1){
              cameraStore.PTZPresetName.push(
                  {
                    PresetName:parpm.PresetName,
                    PresetIndex:parpm.PresetIndex,
                  }
                )
              }
            }
          }else{
            cameraStore.PTZPresetName.push(
              {
                PresetName:parpm.PresetName,
                PresetIndex:parpm.PresetIndex,
              }
            )
          }
          cameraStore.SetPTZPresetName(cameraStore.GetPresetName)
          message.success({content:props.Record_Preset[0].Yuzhiwei+'设置成功',key:'1'})
          closeModal()
          context.emit('UpdateTable',{key:props.Record_Preset[0].key,name:`预置点${props.Record_Preset[0].key}(${PresetName.value})`,PresetName:PresetName.value})
          
         
        }).catch((err)=>{
          ErrorHandle(err)
        })
      }
      return {
        PresetName,
        register,
        handleShow,
        closeModal,
        OK,
      };
    },
  });
</script>
<style scoped></style>
