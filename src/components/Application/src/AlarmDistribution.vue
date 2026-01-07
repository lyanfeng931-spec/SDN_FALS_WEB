<script lang="ts" setup>
import { computed, onMounted, ref, watch } from 'vue'
import { getQuantityAlarmCount } from '@/api/econf/econf'
import { useDrawer } from '@/components/Drawer'
import { Icon } from '@/components/Icon'
import { useWS } from '@/hooks/webscoket'
import AlarmStatisticsDrawer from './AlarmStatisticsDrawer/AlarmStatisticsDrawer.vue'

const [register, { openDrawer }] = useDrawer()
const count = ref()
const { confWS } = useWS()

async function getCount() {
  const { result } = await getQuantityAlarmCount({ DataSetID: localStorage.getItem('DataSetID') })
  count.value = result
}

watch(confWS.data, async (newValue: string) => {
  const wsData = JSON.parse(newValue)
  const name = wsData.FunctionName
  if (name === 'ECONF_SEND_QUANTITY_ALARM') {
    getCount()
  }
})

const alarmCount = computed(() => {
  if (count.value) {
    return count.value.CriticalAckCount + count.value.CriticalCount
      + count.value.MajorAckCount + count.value.MajorCount
      + count.value.MinorAckCount + count.value.MinorCount
      + count.value.HintAckCount + count.value.HintCount
  } else {
    return 0
  }
})

function oDrawer() {
  openDrawer(true)
  getCount()
}

onMounted(() => {
  getCount()
})
</script>

<template>
  <div @click="oDrawer">
    <a-tooltip title="告警统计">
      <a-badge :count="alarmCount" :overflow-count="999" show-zero>
        <Icon icon="AlarmDistribution|svg" style="width:35px;height:30px" />
      </a-badge>
    </a-tooltip>
    <AlarmStatisticsDrawer @register="register" />
  </div>
</template>
