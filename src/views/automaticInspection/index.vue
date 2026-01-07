<script setup lang="ts">
import type { RPAInfo } from '@/api/sys/RPAcfg/type'
import {
  CalendarOutlined,
  // HistoryOutlined,
  ProfileOutlined,
  ScheduleOutlined,
} from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'
import { computed, onBeforeUnmount, onMounted, provide, ref } from 'vue'
import { delHisPatrolInspectionFiles, getPatrolInspectionInfos, setReviewState } from '@/api/sys/RPAcfg/Rpacfg'
import { ErrorHandle } from '@/common/common'
import DailyInspection from './inspectionTabs/InspectionDaily.vue'
import MonthlyInspection from './inspectionTabs/InspectionMonthly.vue'
// import PeriodicInspection from './inspectionTabs/InspectionPeriodic.vue'
import WeeklyInspection from './inspectionTabs/InspectionWeekly.vue'

type CycleType = 'Day' | 'Week' | 'Month'

const activeKey = ref<CycleType>('Day')

const tabComponents = {
  Day: DailyInspection,
  Week: WeeklyInspection,
  Month: MonthlyInspection,
  // quarterly: PeriodicInspection,
}

const activeTabComponent = computed(() => tabComponents[activeKey.value])

const apiData = ref<RPAInfo[]>([])
let intervalId: NodeJS.Timeout

const fetchInspectionData = async (year = dayjs().year(), month = dayjs().month() + 1) => {
  try {
    const { result } = await getPatrolInspectionInfos({ HaveHisFile: true, HisYear: year })
    apiData.value = result
  } catch (error) {
    console.error('获取巡检信息失败:', error)
  }
}

function handleTimeChange(year: number, month = -1) {
  fetchInspectionData(year, month)
}

const activeInspectionItems = computed(() => apiData.value.filter(item => item.PatrolInspectionCycleInfo?.CycleType === activeKey.value))

const systems = computed(() => activeInspectionItems.value.map(item => ({
  id: item.DataSetID + item.PatrolInspectionID,
  DataSetID: item.DataSetID,
  PatrolInspectionID: item.PatrolInspectionID,
  PatrolInspectionName: item.PatrolInspectionName,
  HisPIDataFileNames: item.HisPIDataFileNames,
})))

const inspectionData = computed(() => {
  const dataObject = {}
  systems.value.forEach((item) => {
    dataObject[item.id] = {}
    Object.entries(item.HisPIDataFileNames).forEach(([key, value]) => {
      dataObject[item.id][key] = {
        did: item.DataSetID,
        pid: item.PatrolInspectionID,
        status: value.RiskCount > 0 ? 'abnormal' : 'normal',
        audited: value.ReviewState,
        riskCount: value.RiskCount,
        fileList: value.ReportFileNames,
      }
    })
  })
  return dataObject
})

const barChartData = computed(() => {
  const labels: string[] = []
  const values: number[] = []
  systems.value.forEach((item) => {
    labels.push(item.PatrolInspectionName)
    const totalRiskCount = Object.values(item.HisPIDataFileNames).reduce((prev, curr) => prev + curr.RiskCount, 0)
    values.push(totalRiskCount)
  })
  return { labels, values }
})

const lineChartDataSets = computed(() => {
  const dataSets = {}
  systems.value.forEach((item) => {
    const labels: string[] = []
    const values: number[] = []

    Object.entries(item.HisPIDataFileNames).forEach(([date, record]) => {
      labels.push(date)
      values.push(record.RiskCount)
    })
    dataSets[item.id] = { labels, values }
  })
  return dataSets
})

// --- 生命周期钩子 ---
onMounted(() => {
  fetchInspectionData()
  // intervalId = setInterval(fetchInspectionData, 5000)
})

onBeforeUnmount(() => {
  // if (intervalId) {
  //   clearInterval(intervalId)
  // }
})

const handleDelete = async (data) => {
  try {
    await delHisPatrolInspectionFiles(data)
    fetchInspectionData()
  } catch (error) {
    ErrorHandle(error)
  }
}

provide('deleteInspectionRecordFile', handleDelete)

const onReviewStateChange = async (data) => {
  try {
    await setReviewState(data)
    fetchInspectionData()
  } catch (error) {
    ErrorHandle(error)
    throw new Error(error as any)
  }
}
provide('reviewStateChange', onReviewStateChange)
</script>

<template>
  <div class="page-wrapper">
    <a-tabs v-model:active-key="activeKey">
      <a-tab-pane key="Day">
        <template #tab>
          <span> <CalendarOutlined /> 日巡检项 </span>
        </template>
      </a-tab-pane>
      <a-tab-pane key="Week">
        <template #tab>
          <span> <ScheduleOutlined /> 周巡检项 </span>
        </template>
      </a-tab-pane>
      <a-tab-pane key="Month">
        <template #tab>
          <span> <ProfileOutlined /> 月巡检项 </span>
        </template>
      </a-tab-pane>
      <!-- <a-tab-pane key="quarterly">
        <template #tab>
          <span> <HistoryOutlined /> 定期巡检 </span>
        </template>
      </a-tab-pane> -->
    </a-tabs>

    <div class="tab-content">
      <component
        :is="activeTabComponent"
        :systems="systems"
        :inspection-data="inspectionData"
        :bar-chart-data="barChartData"
        :line-chart-data-sets="lineChartDataSets"
        @time-change="handleTimeChange"
      />
    </div>
  </div>
</template>

<style scoped>
/* 样式无需改动 */
.page-wrapper {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  position: absolute;
  color: #333;
}

:deep(.ant-tabs) {
  flex: none;
}
:deep(.ant-tabs-nav) {
  margin-bottom: 0;
}

.tab-content {
  flex-grow: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
</style>

<style>
[data-theme="dark"] .ant-picker-calendar .ant-picker-panel {
  background-color: #fff;
}
[data-theme="dark"] .ant-picker-content th {
  color: rgba(0, 0, 0, 0.85);
}
</style>
