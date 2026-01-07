<script lang="ts" setup>
import { message } from 'ant-design-vue'
import { onMounted, ref } from 'vue'
import { ErrorHandle } from '@/common/common'
import { useSystemStore } from '@/store/modules/system'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { datacfgStore } from '../../components/datacfg'

let colorpz = []
const TreeMenuRouteStore = getTreeMenuRouteStore()
const linesc = ref(14)
const linesv = ref(14)
const sjt = ref(14)
let StationStatee
let StationStatec
let StationStatev
let colorl
let colormr
const zxpd = ref(false)

const datacfgInstance = datacfgStore()
datacfgInstance.$onAction(({ name, args }) => {
  if (name == 'setSystemConfigInfos' && args.length == 1) {
    setTimeout(() => {
      SystemConfigfz()
    }, 10)
  }
  else if (name == 'setUpdateColorPage') {
    SystemConfigfz()
  }
})
const StatetoStringMaps = {
  nsUnknown: '未知/无效',
  nsNormal: '正常',
  nsHintAck: '提示告警/已确认',
  nsMinorAck: '次要告警/已确认',
  nsMajorAck: '主要告警/已确认',
  nsCriticalAck: '紧急告警/已确认',
  nsHint: '提示告警',
  nsMinor: '次要告警',
  nsMajor: '主要告警',
  nsCritical: '紧急告警',
  csConnected: '通信连接',
  csDisconnectAck: '通信断开/已确认',
  csDisconnect: '通信断开',
  nsShield: '告警屏蔽',
}
async function SystemConfigfz() {
  let ChannelState = await datacfgInstance.getSystemConfigInfos
  let StationState = await datacfgInstance.getSystemConfigInfos
  StationState = StationState?.result?.Colors
  // console.log(StationState);
  if (StationState) {
    StationStatee = []
    StationStatec = []
    StationStatev = []
    // sjt.value = StationState.length;
    for (let i = 0; i < StationState.length; i++) { // 颜色
      StationStatee.push(StationState[i].TreeNodeState)
      StationStatec.push(
        StatetoStringMaps[StationState[i].TreeNodeState] || StationState[i].TreeNodeState,
      )
      StationStatev.push(StationState[i].TreeNodeStateColor)
    }
    for (let i = 1; i < ChannelState?.result?.ChannelColors.length; i++) { // 采集管理通道颜色
      StationStatee.push(ChannelState?.result?.ChannelColors[i].ChannelState)
      StationStatec.push(
        StatetoStringMaps[ChannelState?.result?.ChannelColors[i].ChannelState] || ChannelState?.result?.ChannelColors[i].ChannelState,
      )
      StationStatev.push(ChannelState?.result?.ChannelColors[i].ChannelStateColor)
    }
    linesc.value = StationStatec
    linesv.value = StationStatev
    sjt.value = StationStatec.length
    zxpd.value = true
  }
}
onMounted(() => {
  SystemConfigfz()
})

const systemStore = useSystemStore()
async function qdclick() {
  colorl = []
  colorpz = []
  let ChannelColor = [] as any
  for (let i = 0; i < sjt.value; i++) {
    if (i < 11) {
      colorl[i] = {
        TreeNodeState: StationStatee[i],
        TreeNodeStateColor: linesv.value[i],
      }
      colorpz[i] = linesv.value[i]
    }
    else {
      ChannelColor.push(
        {
          ChannelState: StationStatee[i],
          ChannelStateColor: linesv.value[i],
        },
      )
    }
    if (i == sjt.value - 1) {
      ChannelColor.unshift({
        ChannelState: 'csUnknown',
        ChannelStateColor: linesv.value[0],
      })
    }
  }
  await systemStore.setSystemColorConfig({ Colors: colorl, ChannelColors: ChannelColor }) // 这里是用的新版颜色配置，下边是旧的，如果删除改动太大了，先留着
  // datacfgInstance.SetSystemConfig({ Colors: colorl, ChannelColors: ChannelColor }).then(async (res) => {
    await datacfgInstance.createSystemConfigInfos()
    message.success('保存成功')
    TreeMenuRouteStore.setReshQuantityInfosFormIDs()
    setTimeout(() => {
      message.destroy()
    }, 500)
  // }).catch((err) => {
  //   ErrorHandle(err)
  // })
}
function hfclick() {
  sjt.value = 14
  colormr = [
    { title: 'nsUnknown', value: '#c8c8c8' },
    { title: 'nsNormal', value: '#00ff00' },
    { title: 'nsShield', value: '#00ff00' },
    { title: 'nsHintAck', value: '#99cc99' },
    { title: 'nsMinorAck', value: '#99cc99' },
    { title: 'nsMajorAck', value: '#99cc99' },
    { title: 'nsCriticalAck', value: '#99cc99' },
    { title: 'nsHint', value: '#00FFFF' },
    { title: 'nsMinor', value: '#FFFF00' },
    { title: 'nsMajor', value: '#ff8000' },
    { title: 'nsCritical', value: '#ff0000' },
    { title: 'csConnected', value: '#00FF00' },
    { title: 'csDisconnectAck', value: '#00F5FF' },
    { title: 'csDisconnect', value: '#0000FF' },
  ]
  StationStatev = []
  for (let i = 0; i < sjt.value; i++) {
    StationStatev.push(colormr[i].value)
  }
  linesv.value = StationStatev
  console.log('🚀 ~ hfclick ~ linesv.value:', linesv.value)
  setTimeout(() => {
    qdclick()
  }, 10)
}
</script>

<template>
  <div class="lhx_colorcfgsjpzcolor">
    <div v-if="zxpd" class="lhx_colorcfgcolorbk">
      <div v-for="index in sjt" :key="index" class="lhx_colorItem">
        <div style="width:105px">
          {{ linesc[index - 1] }}
        </div>
        <input v-model="linesv[index - 1]" class="lhx_colorcfgsjpzcolorn" type="color">
      </div>
    </div>
    <div style="margin-left:70%">
      <a-button type="primary" class="lhx_colorcfgqdbtn" @click="qdclick()">
        修改
      </a-button>
      <a-button type="primary" class="lhx_colorcfgqdbtn" style="margin-left:1%" @click="hfclick()">
        恢复
      </a-button>
    </div>
  </div>
</template>

<style scoped></style>
