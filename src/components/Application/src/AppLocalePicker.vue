<script lang="ts" setup>
import { Button, notification } from 'ant-design-vue'
import { h, onMounted, reactive, ref, watch } from 'vue'
import { ErrorHandle } from '@/common/common'
import { SjKey } from '@/components/Application/src/AlarmDistribution'
import { Icon } from '@/components/Icon'
import { useWS } from '@/hooks/webscoket'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import { useSystemStore } from '@/store/modules/system'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { useUserStore } from '@/store/modules/user'
import { useEcameraStore } from '@/store/modules/VideoCfgStore'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'

// -----------------------
// 状态管理
// -----------------------
const visible = ref(false)
const getIcon = ref('Websocket1|svg')
const socketurl = ref('')
const AMsocketurl = ref('')
const dataStore = reactive({ JK_AlarmInfo: [], JK_TDAlarmInfo: [], JK_InstShieldInfo: [] })
const AMdataStore = reactive({ AM_AMdataInfo: [] })
const ISHUIFU = ref(0)
const AlarmTimer = ref<number | null>(null)

// -----------------------
// 方法
// -----------------------
function handleRedo() {
  visible.value = true
}

function handleOk() {
  visible.value = false
  getSystemCfg()
}

function handleCancel() {
  visible.value = false
  getIcon.value = 'Websocket1|svg'
}

// 获取系统配置
async function getSystemCfg() {
  const datacfgInstance = datacfgStore()
  await datacfgInstance.createSystemConfigInfos()
}
const SjKeysl = SjKey()
// 处理告警数据
function CountJK_AlarmInfo(data: any, type: string) {
  if (type === 'ALARM') {
    let alarmNum = 0
    const QID: any[] = []
    for (const info of data.FunctionDataInfos) {
      const groupIDs = info.TreeNodeIDs.map((i: any) => i.GroupID)
      if (groupIDs.includes(localStorage.getItem('GroupID'))) {
        if (info.QuantityState !== 5) ISHUIFU.value = 0
        else alarmNum++
        dataStore.JK_AlarmInfo.push(info)
        QID.push(info.QuantityID)
      }
    }
    if (alarmNum === data.FunctionDataInfos.length) ISHUIFU.value = 1
    SjKeysl.setWebScoketAlarmQID(QID)
  } else if (type === 'ACK_INFO') {
    const QID: any[] = []
    for (const info of data.FunctionDataInfos) {
      const groupIDs = info.TreeNodeIDs.map((i: any) => i.GroupID)
      if (groupIDs.includes(localStorage.getItem('GroupID'))) {
        dataStore.JK_AlarmInfo.push(info)
        QID.push(info.QuantityID)
      }
    }
    ISHUIFU.value = 1
    SjKeysl.setWebScoketAlarmQID(QID)
  }
}

// -----------------------
// Watcher
// -----------------------
const amcfgStore = AmcfgStore()
const { collectionWS, confWS } = useWS()
watch(collectionWS!.data, (newVal: string) => {
  if (!newVal) return
  const obj = JSON.parse(newVal)
  switch (obj.FunctionName) {
    case 'SEND_COLLECTION_UNIT_STATE':
      amcfgStore.SetCOLLECTIONUNITSTATE(obj.FunctionDataInfos)
      break
    case 'SEND_DATA_CHANGE':
      amcfgStore.SetCOLLCUID([obj.FunctionDataInfos, 'add'])
      break
  }
})

const openNotification = () => {
  const key = 'GET_CONFIG'
  notification.open({
    message: '更新提示',
    duration: null,
    description: '监控树节点有更新，是否刷新',
    key,
    btn: () =>
      h(
        Button,
        {
          type: 'primary',
          size: 'small',
          onClick: () => {
            location.reload()
            notification.close(key)
          },
        },
        { default: () => '刷新' },
      ),
  })
}

watch(confWS!.data, (newVal: string) => {
  if (!newVal) return
  const obj = JSON.parse(newVal)
  switch (obj.FunctionName) {
    case 'ECONF_SEND_QUANTITY_ALARM':
      CountJK_AlarmInfo(obj, 'ALARM')
      break
    case 'ECONF_SEND_QUANTITY_ALARM_ACK':
      CountJK_AlarmInfo(obj, 'ACK_INFO')
      break
    case 'ECONF_TREE_NODE_STATE_CHANGE':
      localStorage.setItem('alarmType', '告警恢复')
      if (AlarmTimer.value) clearTimeout(AlarmTimer.value)
      AlarmTimer.value = window.setTimeout(() => {
        // getQinfoAlarm()
      }, 3000)
      SjKeysl.setTreeNodeStateChangeInfos(obj.FunctionDataInfos.TreeNodeStateChangeInfos)
      break
    case 'ECONF_TREE_NODE_CLONE':
      if (obj.FunctionDataInfos.TargetDataSetID !== localStorage.getItem('DataSetID')) return
      openNotification()
      break
  }
})

// -----------------------
// 生命周期
// -----------------------
onMounted(() => {
  const systemStore = useSystemStore()
  localStorage.setItem('InterfaceTimeout', systemStore.serviceConfig.InterfaceTimeout.toString())
  localStorage.setItem('JKDataRefreshTime', systemStore.serviceConfig.JKDataRefreshTime.toString())

  const userStore = useUserStore()
  userStore.$onAction(({ name }) => {
    if (name === 'logout') {
      visible.value = false
    }
  })

  if (localStorage.getItem('LoginUserInfo')) {
    getSystemCfg()
    const { IsUseVideo } = systemStore.serviceConfig
    setTimeout(() => {
      if (IsUseVideo) {
        const cameraStore = useEcameraStore()
        cameraStore.getRelateQuantitys().catch(ErrorHandle)
      }
    }, 500)
  }
})
</script>

<template>
  <span class="cursor-pointer flex items-center" style="width: 0px; height: 0px">
    <a-tooltip title="告警服务">
      <Icon :icon="getIcon" @click="handleRedo" />
    </a-tooltip>
  </span>
  <a-modal v-model:visible="visible" title="连接提示(ws://ip:端口号)" :footer="false">
    <a-tag color="blue">Url:</a-tag>
    <a-input v-model:value="socketurl" placeholder="ws://ip:端口号" style="width: 50%" />
    <a-button type="error" @click="handleCancel">断开</a-button>
    <a-button type="primary" @click="handleOk">连接</a-button>

    <a-tag color="blue">采集Url:</a-tag>
    <a-input v-model:value="AMsocketurl" placeholder="ws://ip:端口号" style="width: 50%" />
    <a-button type="error" @click="handleCancel">断开</a-button>
    <a-button type="primary" @click="handleOk">连接</a-button>
  </a-modal>
</template>

<style scoped></style>
