<template>
  <div  class="w-full h-full py-10px px-15px flex items-center gap-20px bg-[rgba(255,255,255,0.05)] rounded-5px">
    <img src="../images/batAC.svg" class="w-54px"/>
    <div class="h-full flex-grow flex flex-col justify-between">
      <div class="flex items-center gap-10px">
        <span class="label">A相电压:</span>
        <div>
          <div :style="Alabel" v-if="APvoltage !== '无效'">{{APvoltage}}V</div>
          <div :style="Alabel" v-else>{{APvoltage}}</div>
        </div>
      </div>

      <div class="flex items-center gap-10px">
        <span class="label">B相电压:</span>
        <div>
          <div :style="Blabel" v-if="BPvoltage !== '无效'">{{BPvoltage}}V</div>
          <div :style="Blabel" v-else>{{BPvoltage}}</div>
        </div>
      </div>

      <div class="flex items-center gap-10px">
        <span class="label">C相电压:</span>
        <div>
          <div :style="Clabel" v-if="CPvoltage !== '无效'">{{CPvoltage}}V</div>
          <div :style="Clabel" v-else>{{CPvoltage}}</div>
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
import {Fillcolor} from '@/common/common'
export default defineComponent({
  props:["nodeInfo",'Qinfo'],
  setup(props) {
    const Alabel = ref(
      {
        color: 'lightgreen',
        fontSize: '16px',
      }
    )
    const Blabel = ref(
    {
      color: 'lightgreen',
      fontSize: '16px',
    }
  )
    const Clabel = ref(
      {
        color: 'lightgreen',
        fontSize: '16px',
      }
    )
    const APvoltage = ref()
    const BPvoltage = ref()
    const CPvoltage = ref()
    watch(
      ()=>props.Qinfo,
      async (data)=>{
        APvoltage.value = '无效'
        Alabel.value.color = await Fillcolor('未知/无效','未知/无效')
        BPvoltage.value = '无效'
        Blabel.value.color = await Fillcolor('未知/无效','未知/无效')
        CPvoltage.value = '无效'
        Clabel.value.color = await Fillcolor('未知/无效','未知/无效')
        if(data.length > 0){
          let A = 0;let B = 0;let C= 0;
          for(let item of data){
            if(item.NodesName.replace(/\s/g, '').indexOf('路A相电压') !== -1 && item.NodeType === '遥测'){
              A = A + 1
              if(A == 1){
                if(item.QuantityValid){
                  if(item.QuantityAlarmEnable == '是'){
                    APvoltage.value = item.Block + item.NodesValue
                    Alabel.value.color = await Fillcolor('屏蔽',item.NodeState)
                  }else{
                    APvoltage.value = item.NodesValue
                    Alabel.value.color = await Fillcolor('有效',item.NodeState)
                  }
                 
                }else{
                  APvoltage.value = '无效'
                  Alabel.value.color = await Fillcolor('未知/无效',item.NodeState)
                }
              }
            }
            if(item.NodesName.replace(/\s/g, '').indexOf('路B相电压') !== -1 && item.NodeType === '遥测'){
              B = B + 1
              if(B == 1){
                if(item.QuantityValid){
                  if(item.QuantityAlarmEnable == '是'){
                    BPvoltage.value = item.Block + item.NodesValue
                    Blabel.value.color = await Fillcolor('屏蔽',item.NodeState)
                  }else{
                    BPvoltage.value = item.NodesValue
                    Blabel.value.color = await Fillcolor('有效',item.NodeState)
                  }
                }else{
                  BPvoltage.value = '无效'
                  Blabel.value.color = await Fillcolor('未知/无效',item.NodeState)
                }
              }
            }
            if(item.NodesName.replace(/\s/g, '').indexOf('路C相电压') !== -1 && item.NodeType === '遥测'){
              C = C + 1
              if(C == 1){
                if(item.QuantityValid){
                  if(item.QuantityAlarmEnable == '是'){
                    CPvoltage.value = item.Block + item.NodesValue
                    Clabel.value.color = await Fillcolor('屏蔽',item.NodeState)
                  }else{
                    CPvoltage.value = item.NodesValue
                    Clabel.value.color = await Fillcolor('有效',item.NodeState)
                  }
                }else{
                  CPvoltage.value = '无效'
                  Clabel.value.color = await Fillcolor('未知/无效',item.NodeState)
                }
              }
            }
            if(A == 1 && B == 1 && C == 1){
              return;
            }
            
          }
        }
      },
      {deep:true}
    )
    return{
      APvoltage,
      BPvoltage,
      CPvoltage,
      Alabel,
      Blabel,
      Clabel,
    }

    
  },
})
</script>
<style scoped>
.label{
  font-size: 16px;
}
.Label1{
  color: lightgreen;
  font-size: 16px;
  margin-left: 30%;
}
</style>
