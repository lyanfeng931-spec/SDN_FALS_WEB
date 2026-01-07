<script lang="ts" setup>
import { ref, watch } from 'vue'
import { Fillcolor } from '@/common/common'

const props = defineProps(['nodeInfo', 'Qinfo'])
const busVoltage = ref()
const label1 = ref(
  {
    color: 'lightgreen',
    fontSize: '16px',
  },
)
watch(
  () => props.Qinfo,
  async (data) => {
    busVoltage.value = '无效'
    label1.value.color = await Fillcolor('未知/无效', '未知/无效')
    if (data.length > 0) {
      let P = 0
      for (const item of data) {
        if (item.NodesName.includes('组在线端电压') && item.NodeType === '遥测') {
          P = P + 1
          if (P === 1) {
            if (item.QuantityValid) {
              if (item.QuantityAlarmEnable === '是') {
                busVoltage.value = item.Block + item.NodesValue
                label1.value.color = await Fillcolor('屏蔽', item.NodeState)
              } else {
                busVoltage.value = item.NodesValue
                label1.value.color = await Fillcolor('有效', item.NodeState)
              }
            } else {
              busVoltage.value = '无效'
              label1.value.color = await Fillcolor('未知/无效', item.NodeState)
            }
            return
          }
        }
      }
    }
  },
  { deep: true },
)

const loadCurrent = ref() as any;
const label2 = ref(
  {
    color: 'lightgreen',
    fontSize: '16px',
  }
)
watch(
  ()=>props.Qinfo,
  async (data)=>{
    loadCurrent.value = '无效'
    label2.value.color = await Fillcolor('未知/无效','未知/无效')
    if(data.length > 0) {
      let p = 0
      for(let item of data){
        if(item.NodesName.indexOf('负载电流') !== -1 && item.NodeType === '遥测'){
          p = p + 1
          if(p == 1){
            if(item.QuantityValid){
              if(item.QuantityAlarmEnable == '是'){
                loadCurrent.value = item.Block + item.NodesValue
                label2.value.color = await Fillcolor('屏蔽',item.NodeState)
              }else{
                loadCurrent.value = item.NodesValue
                label2.value.color = await Fillcolor('有效',item.NodeState)
              }
              
            }else{
              loadCurrent.value = '无效'
              label2.value.color = await Fillcolor('未知/无效',item.NodeState)
            }
            return
          }
        }
        
      }
    }
  },
  {deep:true}
)
</script>

<template>
  <div class="w-full h-full py-10px px-15px flex items-center gap-20px bg-[rgba(255,255,255,0.05)] rounded-5px">
    <img src="../images/batDC.svg" class="w-54px">
    <div class="h-full flex-grow flex flex-col justify-between">
      <div class="flex items-center gap-10px">
        <span class="label">母线电压:</span>
        <div>
          <div v-if="busVoltage !== '无效'" :style="label1">
            {{ busVoltage }}V
          </div>
          <div v-else :style="label1">
            {{ busVoltage }}
          </div>
        </div>
      </div>

      <div class="flex items-center gap-10px">
        <span class="label">负载电流:</span>
        <div>
          <div v-if="loadCurrent !== '无效'" :style="label2">
            {{ loadCurrent }}A
          </div>
          <div v-else :style="label2">
            {{ loadCurrent }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.label{
  font-size: 16px;
}
</style>
