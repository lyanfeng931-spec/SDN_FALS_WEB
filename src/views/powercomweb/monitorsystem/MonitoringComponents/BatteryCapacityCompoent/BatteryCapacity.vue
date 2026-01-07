<script lang="ts" setup>
import { computed, defineAsyncComponent,  inject, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, watch } from 'vue'
import BatteryHealth from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/BatteryHealth.vue'
import BatterygjInfo from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/BatteryInfo.vue'
import BatteryRL from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/BatteryRL.vue'
import BatteryState from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/BatteryState.vue'
import BatteryTop1 from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/BatteryTop1.vue'
import BatteryTop2 from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/BatteryTop2.vue'
import BatteryTop3 from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/BatteryTop3.vue'
import HRKZ from '@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/HRKZ.vue'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import dayjs from 'dayjs'
import { DelMilliseconds } from '@/common/common' 
import { GridItem, GridLayout } from 'grid-layout-plus'

const props = defineProps(['BatteryInfo', 'nodetype', 'voltage']) // batteryV 页面量关联量信息 nodetype节点类型 用于区分蓄电池还是蓄电池核容 BatteryInfo当前节点信息  type="editable-card" class="Alarmtab"
let resizeObserver = null as any
const rowheight = ref(30)
const ComponentArry = ref([
  defineAsyncComponent(() => import('@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/BatteryAhV.vue')), // BatteryAhV,//0
  BatteryTop1, // 1
  BatteryTop2, // 2
  BatteryTop3, // 3
  defineAsyncComponent(() => import('@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/BatteryAhV.vue')), // BatteryAhV,//4
  BatteryState, // 5
  HRKZ, // 6
  defineAsyncComponent(() => import('@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/BatteryDL.vue')), // BatteryDL,
  BatteryState, // 8
  HRKZ, // 9
  BatteryHealth, // 10
  BatteryRL, // 11
  BatteryHealth, // 12
  BatteryRL, // 13
  BatterygjInfo, // 14
  defineAsyncComponent(() => import('@/views/powercomweb/monitorsystem/MonitoringComponents/BatteryCapacityCompoent/BatteryDZ.vue')), // BatteryDZ,//15
  BatterygjInfo, // 16
])
const layout = ref([
  { x: 0, y: 0, w: 6, h: 7, i: 0, group: 1, title: '蓄电池组一' },
  { x: 6, y: 0, w: 4, h: 3, i: 1, group: 1 },
  { x: 10, y: 0, w: 4, h: 3, i: 2, group: 1 },
  { x: 14, y: 0, w: 4, h: 3, i: 3, group: 1 },
  { x: 18, y: 0, w: 6, h: 7, i: 4, group: 2, title: '蓄电池组二' },

  { x: 0, y: 1, w: 3, h: 7, i: 5, group: 1 },
  { x: 3, y: 1, w: 3, h: 7, i: 6, group: 1 },
  { x: 6, y: 1, w: 12, h: 16, i: 7, group: 1 },
  { x: 18, y: 1, w: 3, h: 7, i: 8, group: 2 },
  { x: 21, y: 1, w: 3, h: 7, i: 9, group: 2 },

  { x: 0, y: 2, w: 3, h: 7, i: 10, group: 1 },
  { x: 3, y: 2, w: 3, h: 7, i: 11, group: 1 },

  { x: 18, y: 2, w: 3, h: 7, i: 12, group: 2 },
  { x: 21, y: 2, w: 3, h: 7, i: 13, group: 2 },

  { x: 0, y: 3, w: 6, h: 5, i: 14, group: 1 },
  { x: 6, y: 3, w: 12, h: 7, i: 15, group: 1 },
  { x: 18, y: 3, w: 6, h: 5, i: 16, group: 2 },
])
const QuanitiyInfo = ref<any[]>([])
const gridLayoutRef = ref(null) as any
const verticalMargin = 2 // 单位为像素
const stopParentTimer = inject<() => void>('stopTimer')
const startParentTimer = inject<() => void>('startTimer')
onMounted(() => {
  stopParentTimer!()
  resizeObserver = new ResizeObserver((entries) => {
    const { width, height } = entries[0].contentRect
    const maxRows = layout.value.reduce((max, item) => Math.max(max, item.y + item.h), 0)
    const totalMargin = verticalMargin * (maxRows + 1)
    let availableHeight = height - totalMargin
    rowheight.value = availableHeight / maxRows
  })
  resizeObserver.observe(gridLayoutRef.value)
  nextTick(() => {
    if (props.nodetype[0] == 'Batterynuclearcapacity') {
      QuanitiyInfo.value = props.voltage
    }
  })
})
const c = [
  ['第1组电池组SOC', '遥测'],
  ['第1组电池组额定容量', '遥测'],
  ['第1组电池组电压', '遥测'],
  ['第2组电池组SOC', '遥测'],
  ['第2组电池组额定容量', '遥测'],
  ['第2组电池组电压', '遥测'],
  ['路A相电压', '遥测'],
  ['路B相电压', '遥测'],
  ['路C相电压', '遥测'],
  ['组在线端电压', '遥测'],
  ['负载电流', '遥测'],
  ['核容设备UKey状态', '遥测'],
  ['第1组通信蓄电池远程核容系统工作状态', '遥测'],
  ['第2组通信蓄电池远程核容系统工作状态', '遥测'],
  ['通信蓄电池远程核容装置 K1/D1测试', '遥控'],
  ['组启动/停止内阻测试', '遥控'],
  ['组开始放电/停止放电', '遥控'],
  ['第1组电池组SOH', '遥测'],
  ['第2组电池组SOH', '遥测'],
  ['第1组电池组电流', '遥测'],
  ['第2组电池组电流', '遥测'],
  ['节电池负极极柱温度', '遥测'],
  ['第1组常闭接触器K1触点电阻值', '遥测'],
  ['第2组常闭接触器K1触点电阻值', '遥测'],
  ['第1组二极管D1导通压降', '遥测'],
  ['第2组二极管D1导通压降', '遥测'],
  ['第1组最后一次核容开始时间', '遥测'],
  ['第2组最后一次核容开始时间', '遥测'],
  ['第1组核容测试终止时的已放电容量', '遥测'],
  ['第2组核容测试终止时的已放电容量', '遥测'],
  ['第1组核容测试终止时的已放电时间', '遥测'],
  ['第2组核容测试终止时的已放电时间', '遥测'],
  ['第1组核容测试终止原因', '遥测'],
  ['第2组核容测试终止原因', '遥测'],
  ['通信蓄电池远程核容系统内部温度', '遥测'],
]
const amcfgStore = AmcfgStore()
const ids = computed(() => {
  if (props.nodetype[0] == 'Batterynuclearcapacity') {
    return c.map(item => {
      return props.voltage?.filter(it => it.NodesName.includes(item[0]) && it.NodeType === item[1]).map(it => it.QuantityID)
    }).flat()
  } else {
    return []
  }
})
let timer: any = null
async function getQuantityInfo() {
  if (ids.value.every(item => !item)) return
  const { result: r1 } = await amcfgStore.GetRealDataInfo({ QuantityIDs: ids.value })
  const { result: r2 } = await amcfgStore.GetQuantityInfosFormIDs({ QuantityIDs: ids.value })
  HandlAmfData(r1, r2)
}
watch(ids, async (newVal) => {
  clearInterval(timer)
  if (newVal.length) {
    await getQuantityInfo()
    timer = setInterval(getQuantityInfo, 5000)
  }
}, { immediate: true })
let TableKey = 0
const QuantityAlarmEnableMap = {
  true: '否',
  false: '是',
}
function getTerminationReason(text: string, input: unknown) {
  // 使用正则匹配编号对应的描述
  const regex = new RegExp(`\\b${input}[：:]([^\\s]+)`, 'u')
  const match = text.match(regex)

  return match ? match[1] : input
}
function HandlAmfData(RealDataInfo, QuantityInfosFormIDs) {
  QuanitiyInfo.value = []
  //采集管理量处理
  TableKey = 0
  //for(let i = 0; i < RealDataInfo.length; i++) {
  for (let j = 0; j < QuantityInfosFormIDs.length; j++) {
    for (let i = 0; i < RealDataInfo.length; i++) {
      if (
        RealDataInfo[i].QuantityID == QuantityInfosFormIDs[j].QuantityID &&
        QuantityInfosFormIDs[j].QuantityID.indexOf('EPOLICY') === -1
      ) {
        //160
        let Qvalue = ''
        if (
          QuantityInfosFormIDs[j].QuantityTypeString == '遥测' ||
          QuantityInfosFormIDs[j].QuantityTypeString == '遥调'
        ) {
          if (
            QuantityInfosFormIDs[j].QuantityName.indexOf('时间') !== -1 &&
            RealDataInfo[i].QuantityValue.toString().length == 10
          ) {
            Qvalue = dayjs.unix(RealDataInfo[i].QuantityValue - 28800).format('YYYY-MM-DD HH:mm:ss')
          } else {
            Qvalue = RealDataInfo[i].QuantityValue
          }
          //Qvalue = RealDataInfo[i].QuantityValue
        } else {
          Qvalue = RealDataInfo[i].QuantityValueString
        }
        let Block = ''
        if (QuantityAlarmEnableMap[QuantityInfosFormIDs[j].QuantityAlarmEnable] == '是') {
          Block = '♦'
        } else {
          Block = ''
        }
        TableKey = TableKey + 1
        let nodestate = '无效'
        let QuantityStateString = '无效'
        if (RealDataInfo[i].QuantityValid) {
          if (QuantityAlarmEnableMap[QuantityInfosFormIDs[j].QuantityAlarmEnable] == '是') {
            nodestate = '屏蔽'
            QuantityStateString =
              RealDataInfo[i].QuantityAlarmAckFlag == true
                ? RealDataInfo[i].QuantityStateString + '/已确认'
                : RealDataInfo[i].QuantityStateString
          } else {
            nodestate =
              RealDataInfo[i].QuantityAlarmAckFlag == true
                ? RealDataInfo[i].QuantityStateString + '/已确认'
                : RealDataInfo[i].QuantityStateString
            QuantityStateString =
              RealDataInfo[i].QuantityAlarmAckFlag == true
                ? RealDataInfo[i].QuantityStateString + '/已确认'
                : RealDataInfo[i].QuantityStateString
          }
        } else {
          nodestate = '无效'
          QuantityStateString = '无效'
        }
        const y =
          QuantityInfosFormIDs[j].QuantityTypeString == '遥测' && QuantityInfosFormIDs[j].QuantityDescription.trim()
        QuanitiyInfo.value.push({
          key: TableKey,
          NodeState: nodestate,
          QuantityStateString: QuantityStateString,
          NodesID: RealDataInfo[i].QuantityID,
          NodesName: QuantityInfosFormIDs[j].QuantityName, //(RealDataInfo[i].QuantityName == "")?QuantityInfosFormIDs[j].QuantityName:RealDataInfo[i].QuantityName,
          CLNodesName: Block + QuantityInfosFormIDs[j].QuantityName,
          Block: Block,
          NodesValue:
            RealDataInfo[i].QuantityValid == true
              ? y
                ? getTerminationReason(QuantityInfosFormIDs[j].QuantityDescription, Qvalue)
                : Qvalue
              : '无效',
          NodeType: QuantityInfosFormIDs[j].QuantityTypeString,
          CUID: QuantityInfosFormIDs[j].CUID,
          DeviceID: QuantityInfosFormIDs[j].DeviceID,
          QuantityName: QuantityInfosFormIDs[j].QuantityName, //(RealDataInfo[i].QuantityName == "")?QuantityInfosFormIDs[j].QuantityName:RealDataInfo[i].QuantityName,
          QuantityValue: RealDataInfo[i].QuantityValid == true ? Qvalue : '无效',
          QuantityUnit: QuantityInfosFormIDs[j].QuantityUnit, //RealDataInfo[i].QuantityUnit,
          QuantityID: RealDataInfo[i].QuantityID,
          QuantityValid: RealDataInfo[i].QuantityValid,
          QuantityTypeString: QuantityInfosFormIDs[j].QuantityTypeString,
          QuantityLocationDescription: QuantityInfosFormIDs[j].QuantityLocationDescription,
          UpValue: QuantityInfosFormIDs[j].UpValue,
          UpReconverValue: QuantityInfosFormIDs[j].UpReconverValue,
          UpAlarmLevel: QuantityInfosFormIDs[j].UpAlarmLevel,
          Up2Value: QuantityInfosFormIDs[j].Up2Value,
          Up2ReconverValue: QuantityInfosFormIDs[j].Up2ReconverValue,
          Up2AlarmLevel: QuantityInfosFormIDs[j].Up2AlarmLevel,
          LowValue: QuantityInfosFormIDs[j].LowValue,
          LowReconverValue: QuantityInfosFormIDs[j].LowReconverValue,
          LowAlarmLevel: QuantityInfosFormIDs[j].LowAlarmLevel,
          Low2Value: QuantityInfosFormIDs[j].Low2Value,
          Low2ReconverValue: QuantityInfosFormIDs[j].Low2ReconverValue,
          Low2AlarmLevel: QuantityInfosFormIDs[j].Low2AlarmLevel,
          QuantityValueUnit:
            RealDataInfo[i].QuantityValid == true ? Qvalue + QuantityInfosFormIDs[j].QuantityUnit : '无效',
          AlertTrigger: QuantityInfosFormIDs[j].AlertTrigger,
          AlertLevel: QuantityInfosFormIDs[j].AlertLevel,
          QuantityDescription: QuantityInfosFormIDs[j].QuantityDescription,
          QuantityAlarmEnable: QuantityAlarmEnableMap[QuantityInfosFormIDs[j].QuantityAlarmEnable],
          QuantityType: QuantityInfosFormIDs[j].QuantityType,
          Alert0Show: QuantityInfosFormIDs[j].Alert0Show || '正常',
          Alert1Show: QuantityInfosFormIDs[j].Alert1Show || '告警',
          QuantityValueTime: DelMilliseconds(RealDataInfo[i].QuantityValueTime),
          QuantityAlarmAckFlag: RealDataInfo[i].QuantityAlarmAckFlag == true ? '是' : '否',
          QuantityAlarmUUID: QuantityInfosFormIDs[j].QuantityAlarmUUID,
          QuantityAlarmTime: DelMilliseconds(QuantityInfosFormIDs[j].QuantityAlarmTime),
        })

        break
      }
    }
  }
  //}
}

function startTimer() {
  getQuantityInfo()
  stopParentTimer!()
}

function stopTimer() {
  clearInterval(timer)
  timer = null
  startParentTimer!()
}

onBeforeUnmount(() => {
  stopTimer()
  resizeObserver.disconnect()
})

defineExpose({
  startTimer,
  stopTimer,
})
</script>

<template>
  <div ref="gridLayoutRef" style="width:100%;height: calc(100% - 28px);">
    <GridLayout
      v-model:layout="layout"
      :col-num="24"
      :row-height="rowheight"
      :is-draggable="true"
      :is-resizable="true"
      :is-mirrored="false"
      :vertical-compact="true"
      :margin="[2, 2]"
      :use-css-transforms="true"
    >
      <GridItem
        v-for="item in layout"
        :key="item.i"
        class="grid-item"
        :x="item.x"
        :y="item.y"
        :w="item.w"
        :h="item.h"
        :i="item.i"
      >
        <component :is="ComponentArry[item.i]" :node-info="BatteryInfo" :Qinfo="QuanitiyInfo" :group="item.group" :nodetype="nodetype">
          {{ item.title }}
        </component>
      </GridItem>
    </GridLayout>
  </div>
</template>

<style scoped>
 .grid-item {
  /* border-radius: 5px;
  background-color: yellow;  */
}
</style>
