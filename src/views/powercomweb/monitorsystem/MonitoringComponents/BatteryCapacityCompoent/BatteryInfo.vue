<template>
   <div class="Title" :style="Style">
    <div class="TitleDiv">
      <span>组电压</span>
      <img src="../images/voltage.svg" style="width:30%" />
      <span :style="Vlabel" v-if="V == '无效'">{{V}}</span>
      <span :style="Vlabel" v-else>{{V}}V</span>
    </div>
    <div class="TitleDiv">
      <span>组电流</span>
      <img src="../images/current.svg" style="width:30%" />
      <span :style="Alabel" v-if="A !== '无效'">{{A}}A</span>
      <span :style="Alabel" v-else>{{A}}</span>
    </div>
    <div class="TitleDiv">
      <span>电池温度</span>
      <img src="../images/temperature.svg" style="width:30%" />
      <span :style="Tlabel" v-if="T !== '无效'">{{T}}℃</span>
      <span :style="Tlabel" v-else>{{T}}</span>
    </div>
    <div class="TitleDiv">
      <span>实时告警</span>
      <img src="../images/alarm.svg" style="width:30%" />
      <span :style="AlarmNumlabel">{{AlarmNum}}</span>
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
import {Fillcolor} from '@/common/common'
export default defineComponent({
  props:["width","height","nodeInfo","group",'Qinfo'],
  setup(props) {
    let CurrentNodeInfo = '' as any
    const V = ref() as any
    const Vlabel = ref(
      {
        color: 'lightgreen',
        fontSize: '16px',
      }
    )
    const A = ref() as any
    const Alabel = ref(
      {
        color: 'lightgreen',
        fontSize: '16px',
      }
    )
    const T = ref() as any
    const Tlabel = ref(
      {
        color: 'lightgreen',
        fontSize: '16px',
      }
    )
    const AlarmNum = ref(0) as any
    const AlarmNumlabel = ref(
      {
        color: 'red',
        fontSize: '16px',
      }
    )
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    
    onMounted(()=>{
      Style.value = `width:${Width.value};height:${Height.value}`
      nextTick(()=>{
        CurrentNodeInfo = props.nodeInfo
        AlarmCount()
      })
      
    })
    onBeforeUnmount(() => {
     
    });
     watch(
      ()=>props.Qinfo,
      async (data)=>{
        V.value  = '无效'
        Vlabel.value.color = await Fillcolor('未知/无效','未知/无效')

        A.value  = '无效'
        Alabel.value.color = await Fillcolor('未知/无效','未知/无效')

        T.value  = '无效'
        Tlabel.value.color = await Fillcolor('未知/无效','未知/无效')

        AlarmNum.value = 0
        AlarmNumlabel.value.color = await Fillcolor('未知/无效','无效')
        if(data.length > 0){
          if(props.group === 1){
            InitStaionEchartGroup1(data)
            }else if(props.group === 2){
            InitStaionEchartGroup2(data)
          }
        }
      },
      {deep:true}
    )
    watch(
      ()=>[props.width, props.height],
      ([newWidth, newHeight]) => {
       
      if(newWidth != undefined && newHeight != undefined){
        Width.value = newWidth.indexOf('%')!==-1?newWidth:`${newWidth}px`
        Height.value = newHeight.indexOf('%')!==-1?newHeight:`${newHeight}px`
        Style.value = `width:${Width.value};height:${Height.value}`
      }
    }, { immediate: true });
  
    //蓄电池组一
    async function InitStaionEchartGroup1(data){
      T.value = '无效';let Tarry = [] as any;let TarryIndex = [] as any
      AlarmNum.value = '无效' ;let Alarm = [] as any
      let itemV = data.filter((item)=>item.NodesName.indexOf('第1组电池组电压') !== -1 && item.NodeType === '遥测')[0]
      if(itemV && itemV.QuantityValid){
        if(itemV.QuantityAlarmEnable == '是'){
          V.value  = itemV.Block + itemV.NodesValue
          Vlabel.value.color = await Fillcolor('屏蔽',itemV.NodeState)
        }else{
          V.value  = itemV.NodesValue
          Vlabel.value.color = await Fillcolor('有效',itemV.NodeState)
        }
       
      }else{
        V.value  = '无效'
        Vlabel.value.color = await Fillcolor('未知/无效',itemV?.NodeState)
      }
      let itemA = data.filter((item)=>item.NodesName.indexOf('第1组电池组电流') !== -1 && item.NodeType === '遥测')[0]
      if(itemA && itemA.QuantityValid){
        if(itemA.QuantityAlarmEnable == '是'){
          A.value  = itemA.Block + itemA.NodesValue
          Alabel.value.color = await Fillcolor('有效',itemA.NodeState)
        }else{
          A.value  = itemA.NodesValue
          Alabel.value.color = await Fillcolor('有效',itemA.NodeState)
        }
      }else{
        A.value  = '无效'
        Alabel.value.color = await Fillcolor('未知/无效',itemA?.NodeState)
      }
      data.forEach(async (item,index)=>{  
        if(item.NodesName.indexOf('第1组') !== -1 && item.NodesName.indexOf('节电池负极极柱温度') !== -1 && item.NodeType === '遥测') {
          if(item.QuantityValid){
            Tarry.push(item.NodesValue)
            TarryIndex.push(index)
          }
        }  
        if(item.NodesName.indexOf('第1组') !== -1) {
          if(item.QuantityValid){
            if(item.NodeState !== '正常' && item.NodeState !== '屏蔽'){
              Alarm.push(index)
              //AlarmNum.value = AlarmNum.value + 1
            } 
          }
        }
        if(index === data.length - 1){
            if(Tarry.length == 0){
              T.value = '无效'
              Tlabel.value.color = await Fillcolor('未知/无效','无效')
            }else{
              let item = data[TarryIndex[Tarry.indexOf(Math.max(...Tarry))]]
              if(item.QuantityAlarmEnable == '是'){
                T.value = item.Block + Math.max(...Tarry)
                Tlabel.value.color = await Fillcolor('屏蔽',data[TarryIndex[Tarry.indexOf(Math.max(...Tarry))]].NodeState)
              }else{
                T.value = Math.max(...Tarry)
                Tlabel.value.color = await Fillcolor('有效',data[TarryIndex[Tarry.indexOf(Math.max(...Tarry))]].NodeState)
              }
              
            }
            if(Alarm.length == 0){
              AlarmNum.value = 0
              AlarmNumlabel.value.color = await Fillcolor('未知/无效','无效')
            }else{
              AlarmNum.value = Alarm.length
              AlarmNumlabel.value.color = 'red'
            }
        }
      })
    }
    //蓄电池组二
    async function InitStaionEchartGroup2(data){
      T.value = 0;let Tarry = [] as any;let TarryIndex = [] as any
      AlarmNum.value = '无效' ;let Alarm = [] as any
      let itemV = data.filter((item)=>item.NodesName.indexOf('第2组电池组电压') !== -1 && item.NodeType === '遥测')[0]
      if(itemV && itemV.QuantityValid){
        if(itemV.QuantityAlarmEnable == '是'){
          V.value  = itemV.Block + itemV.NodesValue
          Vlabel.value.color = await Fillcolor('有效',itemV.NodeState)
        }else{
          V.value  = itemV.NodesValue
          Vlabel.value.color = await Fillcolor('有效',itemV.NodeState)
        }
        
      }else{
        V.value  = '无效'
        Vlabel.value.color = await Fillcolor('未知/无效',itemV?.NodeState)
      }
      let itemA = data.filter((item)=>item.NodesName.indexOf('第2组电池组电流') !== -1 && item.NodeType === '遥测')[0]
      if(itemA && itemA.QuantityValid){
        if(itemA.QuantityAlarmEnable == '是'){
          A.value  = itemA.Block + itemA.NodesValue
          Alabel.value.color = await Fillcolor('有效',itemA.NodeState)
        }else{
          A.value  = itemA.NodesValue
          Alabel.value.color = await Fillcolor('有效',itemA.NodeState)
        }
      }else{
        A.value  = '无效'
        Alabel.value.color = await Fillcolor('未知/无效',itemA?.NodeState)
      }
      data.forEach(async (item,index) =>{
        if(item.NodesName.indexOf('第2组') !== -1 && item.NodesName.indexOf('节电池负极极柱温度') !== -1 && item.NodeType === '遥测') {
          if(item.QuantityValid){
            Tarry.push(item.NodesValue)
            TarryIndex.push(index)
          }
        }  
        if(item.NodesName.indexOf('第2组') !== -1) {
          if(item.QuantityValid){
            if(item.NodeState !== '正常' && item.NodeState !== '屏蔽'){
              Alarm.push(index)
            } 
          }
        }
        if(index === data.length - 1){
            if(Tarry.length == 0){
              T.value = '无效'
              Tlabel.value.color = await Fillcolor('未知/无效','无效')
            }else{
              let item = data[TarryIndex[Tarry.indexOf(Math.max(...Tarry))]]
              if(item.QuantityAlarmEnable == '是'){
                T.value = item.Block + Math.max(...Tarry)
                Tlabel.value.color = await Fillcolor('屏蔽',data[TarryIndex[Tarry.indexOf(Math.max(...Tarry))]].NodeState)
              }else{
                T.value = Math.max(...Tarry)
                Tlabel.value.color = await Fillcolor('有效',data[TarryIndex[Tarry.indexOf(Math.max(...Tarry))]].NodeState)
              } 
            }
            if(Alarm.length == 0){
              AlarmNum.value = 0
              AlarmNumlabel.value.color = await Fillcolor('未知/无效','无效')
            }else{
              AlarmNum.value = Alarm.length
              AlarmNumlabel.value.color = 'red'
            }
        }
      })
    }
    //告警统计
    function AlarmCount(){
      AlarmNum.value = 0
     
    }


   


    return{
      Style,
      V,
      A,
      T,
      AlarmNum,
      Vlabel,
      Alabel,
      Tlabel,
      AlarmNumlabel,


    }
    
  },
})
</script>
<style scoped>
.Title{
  display: flex;
  /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
  border-radius: 5px;
  background-color: rgba(255, 255, 255, 0.05);
}
.TitleDiv{
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  width: 33%;
  height: 80%;
  color: #fff;
  font-size: 18px;
}

</style>
