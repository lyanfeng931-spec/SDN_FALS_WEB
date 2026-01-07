<script setup lang="ts">
import type { RPAInfo } from '@/api/sys/RPAcfg/type'
import dayjs from 'dayjs'
import { cloneDeep } from 'es-toolkit'
import { ref, watch } from 'vue'
import RelationQuantity from './RelationQuantity.vue'
import RPAFunction from './RPAFunction.vue'

interface RPAHandler {
  toggleEnable: (payload: RPAInfo) => Promise<void>
  edit: (payload: RPAInfo) => Promise<void>
}

const props = defineProps<{
  selectedNode: RPAInfo
  handler: RPAHandler
}>()

const rpa = ref<RPAInfo>() // 保持单向数据流
const time = ref('')
const cycleTimeWeek = ref(1)
const cycleTimeMonth = ref(1)

// 切换巡检信息
watch(() => props.selectedNode, (newVal) => {
  rpa.value = cloneDeep(newVal)
  time.value = ''
  cycleTimeWeek.value = 1
  cycleTimeMonth.value = 1

  // 设置巡检周期
  switch (newVal.PatrolInspectionCycleInfo.CycleType) {
    case 'Week':{
      time.value = newVal.PatrolInspectionCycleInfo.CycleTimeWeekInfos[0].CycleTime
      cycleTimeWeek.value = newVal.PatrolInspectionCycleInfo.CycleTimeWeekInfos[0].CycleTimeWeek
      break
    }
    case 'Month':{
      time.value = newVal.PatrolInspectionCycleInfo.CycleTimeMonthInfos[0].CycleTime
      cycleTimeMonth.value = newVal.PatrolInspectionCycleInfo.CycleTimeMonthInfos[0].CycleTimeDay
      break
    }
    default:{
      time.value = newVal.PatrolInspectionCycleInfo.CycleTimeDayInfos[0].CycleTime
      break
    }
  }
}, { immediate: true })

const relationRef = ref<InstanceType<typeof RelationQuantity>>()
const funRef = ref<InstanceType<typeof RPAFunction>>()
function getPayload() {
  const payload: any = {
    DataSetID: rpa.value!.DataSetID,
    PatrolInspectionID: rpa.value!.PatrolInspectionID,
    PatrolInspectionEnable: rpa.value!.PatrolInspectionEnable,
    PatrolInspectionName: rpa.value!.PatrolInspectionName,
    Description: rpa.value!.Description,
    PatrolInspectionCycleInfo: {
      CycleType: rpa.value!.PatrolInspectionCycleInfo.CycleType,
    },
    PIRelationIDInfos: relationRef.value?.getData() ?? [],
    PIFunRelationInfos: funRef.value?.getData() ?? [],
  }
  const type = payload.PatrolInspectionCycleInfo.CycleType
  switch (type) {
    case 'Day': {
      payload.PatrolInspectionCycleInfo.CycleTimeDayInfos = [{ CycleTime: time.value }]
      break
    }
    case 'Week': {
      payload.PatrolInspectionCycleInfo.CycleTimeWeekInfos = [{ CycleTime: time.value, CycleTimeWeek: cycleTimeWeek.value }]
      break
    }
    case 'Month': {
      payload.PatrolInspectionCycleInfo.CycleTimeMonthInfos = [{ CycleTime: time.value, CycleTimeDay: cycleTimeMonth.value }]
      break
    }
  }
  return JSON.parse(JSON.stringify(payload))
}
const saveLoading = ref(false)
async function save() {
  saveLoading.value = true
  try {
    await props.handler.edit(getPayload())
  } finally {
    saveLoading.value = false
  }
}

function toggleEnable() {
  rpa.value!.PatrolInspectionEnable = !rpa.value!.PatrolInspectionEnable
  props.handler.toggleEnable(rpa.value!)
}
</script>

<template>
  <div v-if="rpa" class="flex-grow">
    <ul class="h-40px px-2 flex gap-2 m-0 items-center border-b border-color-[#333]">
      <li>
        <span>巡检ID：</span>
        <a-input :value="rpa.PatrolInspectionID" disabled style="width: 80px;" />
      </li>
      <li>
        <span>巡检名称：</span>
        <a-input v-model:value="rpa.PatrolInspectionName" />
      </li>
      <li class="flex-grow">
        <span>巡检说明：</span>
        <a-input v-model:value="rpa.Description" />
      </li>
      <li>
        <span>巡检时间：</span>
        <a-time-picker v-model:value="time" value-format="HH:mm" format="HH:mm" />
      </li>
      <li>
        <span>巡检周期：</span>
        <a-select v-if="rpa.PatrolInspectionCycleInfo.CycleType === 'Week'" v-model:value="cycleTimeWeek" style="width: 80px">
          <a-select-option :value="1">周一</a-select-option>
          <a-select-option :value="2">周二</a-select-option>
          <a-select-option :value="3">周三</a-select-option>
          <a-select-option :value="4">周四</a-select-option>
          <a-select-option :value="5">周五</a-select-option>
          <a-select-option :value="6">周六</a-select-option>
          <a-select-option :value="0">周日</a-select-option>
        </a-select>
        <a-select v-else-if="rpa.PatrolInspectionCycleInfo.CycleType === 'Month'" v-model:value="cycleTimeMonth" style="width: 80px">
          <a-select-option v-for="i in dayjs().daysInMonth()" :key="i" :value="i">{{ i }}</a-select-option>
        </a-select>
        <a-input v-else value="每天" disabled style="width: 80px" />
        <a-radio-group v-model:value="rpa.PatrolInspectionCycleInfo.CycleType" button-style="solid">
          <a-radio-button value="Day">天</a-radio-button>
          <a-radio-button value="Week">周</a-radio-button>
          <a-radio-button value="Month">月</a-radio-button>
        </a-radio-group>
      </li>
      <li>
        <a-button :type="rpa.PatrolInspectionEnable ? 'primary' : 'deafult'" @click="toggleEnable">{{ rpa.PatrolInspectionEnable ? '已启用' : '已禁用' }}</a-button>
      </li>
      <li>
        <a-button type="primary" :loading="saveLoading" @click="save">保存</a-button>
      </li>
    </ul>

    <div class="flex" style="height: calc(100% - 40px)">
      <RelationQuantity ref="relationRef" :relation-infos="rpa.PIRelationIDInfos" class="flex-shrink-0" />

      <RPAFunction ref="funRef" :fun-relation-infos="rpa.PIFunRelationInfos" class="flex-grow" />
    </div>
  </div>
</template>

<style scoped>
li {
  display: flex;
  flex-flow: nowrap;
  align-items: center;
}

li span{
  flex: none;
}

:deep(.vxe-select--panel.ani--enter) {
  background: #0a264c;
}
</style>

<style>
.vben-basic-tree .ant-tree-node-content-wrapper .ant-tree-title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
