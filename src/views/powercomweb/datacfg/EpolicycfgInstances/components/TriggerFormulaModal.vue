<template>
  <BasicModal 
    v-bind="$attrs" 
    @register="register" 
    title="触发规则" 
    @visible-change="handleShow" 
    width="35%"
    :minHeight='400' 
    wrapClassName="DefaultModal" 
    :centered="true"
    :canFullscreen="false"
  >
  <div style="width:100%;height:400px;max-height: 380px;overflow-y: auto;">
    <div style="display:flex;flex-direction: column;align-items:center;color:white;width: 100%;">
      <div style="display:flex;margin-top:1%;height:25px;width:100%" v-for="(item,index) in DefaultTriggerFormula" :key="index">
          <div style="width:70%;margin-left:2%">量:{{SearchQName(item.ID)}}</div>
          <div  style="width:10%;margin-left:2%" v-if="index !== DefaultTriggerFormula.length - 1">
            与(&&)
            <a-checkbox v-model:checked="item.C1" @click="handleRadioChange(item,index,'C1')"></a-checkbox>
          </div>
          <div  style="width:10%;margin-left:2%" v-if="index !== DefaultTriggerFormula.length - 1">
            或(||)
            <a-checkbox v-model:checked="item.C2" @click="handleRadioChange(item,index,'C2')"></a-checkbox>
          </div>
      </div>
    </div>
  </div>
  <template v-slot:footer>
    <a-button type="primary" @click="qdclick()">确定</a-button>
    <a-button @click="closeModal()">取消</a-button>
  </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { message,Modal } from 'ant-design-vue';
  export default defineComponent({
    components: { BasicModal },
    props:['SelectTriggeroptions','DefaultTriggerFormula'],
    setup(props,context) {
      const [register, { setModalProps, closeModal }] = useModalInner();
      function handleShow(visible: boolean) {
        if (visible) {
        }
      }
      function handleRadioChange(item,index,type){
        if(type == 'C1'){
          props.DefaultTriggerFormula[index][type] = !props.DefaultTriggerFormula[index][type]
          props.DefaultTriggerFormula[index]['C2'] = false
          if(props.DefaultTriggerFormula[index][type]){
            props.DefaultTriggerFormula[index]['C3'] = '&&'
          }
          if(!props.DefaultTriggerFormula[index][type] && !props.DefaultTriggerFormula[index]['C2']){
            props.DefaultTriggerFormula[index]['C3'] = ''
          }
        }else{
          props.DefaultTriggerFormula[index][type] = !props.DefaultTriggerFormula[index][type]
          props.DefaultTriggerFormula[index]['C1'] = false
          if(props.DefaultTriggerFormula[index][type]){
            props.DefaultTriggerFormula[index]['C3'] = '||'
          }
          if(!props.DefaultTriggerFormula[index][type] && !props.DefaultTriggerFormula[index]['C1']){
            props.DefaultTriggerFormula[index]['C3'] = ''
          }
        }
      }
      function qdclick() {
        let flag = true
        if(props.DefaultTriggerFormula.length > 1){
          props.DefaultTriggerFormula.forEach((item,index)=>{
            if(index !== props.DefaultTriggerFormula.length - 1){
              if(item.C3 == ''){
                message.error({content:'请先选择触发规则',key:"1"})
                flag = false
                return
              }
            }
          })
          if(flag){
            context.emit('TriggerFormulaSuccess',props.DefaultTriggerFormula)
            closeModal()
          }
         
        }else{
          context.emit('TriggerFormulaSuccess',props.DefaultTriggerFormula)
          closeModal()
        }
       
      }
      function SearchQName(ID){
        for(let i=0;i<props.SelectTriggeroptions.length;i++){
          if(props.SelectTriggeroptions[i].value == ID){
            return props.SelectTriggeroptions[i].label
          }
        }
      }
   

      return {
        register,
        handleShow,
        closeModal,
        qdclick,
        handleRadioChange,
        SearchQName
   
      };
    },
  });
</script>
<style scoped></style>
