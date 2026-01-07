<script setup lang="ts">
import {
  BarChartOutlined,
  CheckOutlined,
  CloseOutlined,
  LineChartOutlined,
} from '@ant-design/icons-vue'
import dayjs, { Dayjs } from 'dayjs'
import * as echarts from 'echarts'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import InspectionDetailPage from './RPADetail.vue'
import 'dayjs/locale/zh-cn'

// --- 1. 接收来自父组件的 Props ---
const props = defineProps({
  systems: {
    type: Array,
    default: () => [],
  },
  inspectionData: {
    type: Object,
    default: () => ({}),
  },
  barChartData: {
    type: Object,
    default: () => ({ labels: [], values: [] }),
  },
  lineChartDataSets: {
    type: Object,
    default: () => ({}),
  },
})

const emit = defineEmits<{
  timeChange: [year: number, month: number]
}>()

function handleTimeChange(time: Dayjs) {
  const year = time.year()
  const month = time.month() + 1
  emit('timeChange', year, month)
}

dayjs.locale('zh-cn')

// --- 2. 页面视图切换逻辑 ---
const currentView = ref('main')
const detailRecord = ref(null)

const handleDateSelect = async (date, system) => {
  const record = getRecord(system.id, date)
  if (record) {
    detailRecord.value = {
      ...record,
      systemId: system.id,
      CycleType: 'Day',
      systemName: system.PatrolInspectionName,
      date: date.format('YYYY-MM-DD'),
      reportUrl: record.ReportFileNames,
      riskCount: record.riskCount,
    }

    currentView.value = 'detail'
  }
}

const showMainView = () => {
  currentView.value = 'main'
  detailRecord.value = null
}

// --- 3. 日历相关功能逻辑 ---
const selectedMonth = ref(dayjs())
const activeFilters = ref(new Set(['normal', 'abnormal']))

const toggleFilter = (status) => {
  const newFilters = new Set(activeFilters.value)
  if (newFilters.has(status)) {
    newFilters.delete(status)
  } else {
    newFilters.add(status)
  }
  activeFilters.value = newFilters
}

const getRecord = (systemId, date) => {
  const dateStr = date.format('YYYY-MM-DD')
  const systemStatus = props.inspectionData[systemId]
  return systemStatus ? systemStatus[dateStr] : null
}

const isFiltered = (systemId, date) => {
  const record = getRecord(systemId, date)
  return !record || !activeFilters.value.has(record.status)
}

const getStatusClass = (systemId, date) => {
  const record = getRecord(systemId, date)
  return record ? `status-${record.status}` : ''
}

const disabledDate = (current) => {
  // 隐藏非当前选中月份的日期（包括不同年份的情况）
  return (
    current
    && (current.year() !== selectedMonth.value.year()
      || current.month() !== selectedMonth.value.month())
  )
}

const calendarCurrentPage = ref(1)
const calendarPageSize = 8
const paginatedSystems = computed(() => {
  const startIndex = (calendarCurrentPage.value - 1) * calendarPageSize
  const endIndex = startIndex + calendarPageSize
  return props.systems.slice(startIndex, endIndex)
})

// --- 4. 图表功能逻辑 (深色模式和数据联动修复) ---
const barChartRef = ref(null)
const lineChartRef = ref(null)
let barChartInstance = null
let lineChartInstance = null

const fullBarData = computed(() => props.barChartData)
const currentPage = ref(1)
const pageSize = ref(10)
const paginatedBarData = computed(() => {
  const startIndex = (currentPage.value - 1) * pageSize.value
  const endIndex = startIndex + pageSize.value
  return {
    labels: fullBarData.value.labels.slice(startIndex, endIndex),
    values: fullBarData.value.values.slice(startIndex, endIndex),
  }
})

const updateBarChart = (data) => {
  if (!barChartInstance) return
  const barOption = {
    grid: { top: '10%', left: '5%', right: '5%', bottom: '15%' },
    tooltip: { textStyle: { color: '#000' } },
    xAxis: {
      type: 'category',
      axisTick: { show: false },
      axisLine: { show: false },
      axisLabel: {
        show: true,
        margin: 10,
        align: 'center',
        fontSize: 14,
        color: '#E0E0E0',
        width: 80,
        overflow: 'truncate',
        interval: 0,
      },
      data: data.labels,
    },
    yAxis: { show: false },
    series: [
      {
        name: '告警总数',
        type: 'bar',
        barWidth: 25,
        itemStyle: { color: '#DC143C' },
        label: { show: true, position: 'top', fontSize: 14, color: '#E0E0E0' },
        data: data.values,
      },
    ],
  }
  barChartInstance.setOption(barOption, true)
}

const selectedSystemIdForLineChart = ref(null)

watch(
  () => props.systems,
  (newSystems) => {
    if (
      newSystems
      && newSystems.length > 0
      && !selectedSystemIdForLineChart.value
    ) {
      selectedSystemIdForLineChart.value = newSystems[0].id
    }
  },
  { immediate: true },
)

const currentLineChartData = computed(() => {
  if (!selectedSystemIdForLineChart.value || !props.lineChartDataSets) {
    return { labels: [], values: [] }
  }
  return (
    props.lineChartDataSets[selectedSystemIdForLineChart.value] || {
      labels: [],
      values: [],
    }
  )
})

const updateLineChart = (data) => {
  if (!lineChartInstance) return
  const lineOption = {
    tooltip: { trigger: 'axis', textStyle: { color: '#000' } },
    grid: { top: '15%', left: '5%', right: '5%', bottom: '15%' },
    xAxis: {
      type: 'category',
      data: data.labels,
      axisLine: { lineStyle: { color: '#E0E0E0' } },
      axisLabel: { color: '#E0E0E0' },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#3A5A85' } },
      axisLabel: { color: '#E0E0E0' },
    },
    series: [
      {
        name: '风险数量',
        data: data.values,
        type: 'line',
        lineStyle: { color: '#E0E0E0', width: 2 },
        itemStyle: { color: '#DC143C' },
        symbol: 'circle',
        symbolSize: 8,
        label: {
          show: true,
          position: 'top',
          color: '#E0E0E0',
          fontSize: 12,
          distance: 8,
        },
        markPoint: {
          symbolSize: 40,
          label: { color: '#fff', fontSize: 10 },
          data: [
            { type: 'max', name: '最大值', itemStyle: { color: '#DC143C' } },
            { type: 'min', name: '最小值', itemStyle: { color: '#0A264C' } },
          ],
        },
      },
    ],
  }
  lineChartInstance.setOption(lineOption, true)
}

// --- 5. ECharts 实例生命周期管理 ---
onMounted(() => {
  if (barChartRef.value) {
    barChartInstance = echarts.init(barChartRef.value, null, {
      backgroundColor: '#1B3C68',
    })
    watch(
      paginatedBarData,
      (newData) => {
        updateBarChart(newData)
      },
      { immediate: true },
    )
  }
  if (lineChartRef.value) {
    lineChartInstance = echarts.init(lineChartRef.value, null, {
      backgroundColor: '#1B3C68',
    })
    watch(
      currentLineChartData,
      (newData) => {
        updateLineChart(newData)
      },
      { immediate: true },
    )
  }
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  if (barChartInstance) barChartInstance.dispose()
  if (lineChartInstance) lineChartInstance.dispose()
  window.removeEventListener('resize', handleResize)
})

const handleResize = () => {
  if (barChartInstance) barChartInstance.resize()
  if (lineChartInstance) lineChartInstance.resize()
}
</script>

<template>
  <div v-show="currentView === 'main'" class="inspection-wrapper">
    <div class="inspection-dashboard">
      <div class="dashboard-content">
        <div class="content-header">
          <a-space class="legend-bar" :size="24" align="center">
            <div
              class="legend-item clickable"
              :class="[{ inactive: !activeFilters.has('normal') }]"
              @click="toggleFilter('normal')"
            >
              <span class="legend-color-box status-normal" /> 正常记录
            </div>
            <div
              class="legend-item clickable"
              :class="[{ inactive: !activeFilters.has('abnormal') }]"
              @click="toggleFilter('abnormal')"
            >
              <span class="legend-color-box status-abnormal" /> 异常记录
            </div>
            <a-divider type="vertical" style="height: 24px" />
            <div class="legend-item">
              <CheckOutlined class="legend-icon-check" /> &nbsp;已审核
            </div>
            <div class="legend-item">
              <CloseOutlined class="legend-icon-uncheck" /> &nbsp;未审核
            </div>

            <a-divider type="vertical" style="height: 24px" />
            <a-pagination
              v-model:current="calendarCurrentPage"
              :page-size="calendarPageSize"
              :total="systems.length"
              simple
            />
          </a-space>
          <a-month-picker
            v-model:value="selectedMonth"
            picker="month"
            dropdown-class-name="daily-inspection-dropdown"
            @change="handleTimeChange"
          />
        </div>
        <a-row :gutter="[24, 12]" class="calendar-row">
          <a-col
            v-for="system in paginatedSystems"
            :key="system.id"
            :xs="24"
            :sm="12"
            :md="12"
            :lg="8"
            :xl="6"
            class="calendar-col"
          >
            <a-card
              :title="system.PatrolInspectionName"
              size="small"
              class="calendar-card local-calendar-container"
            >
              <a-calendar
                :fullscreen="false"
                :value="selectedMonth"
                :header-render="() => null"
                :disabled-date="disabledDate"
                @select="(date) => handleDateSelect(date, system)"
              >
                <template #dateFullCellRender="{ current }">
                  <div class="cell-wrapper">
                    <div
                      v-if="getRecord(system.id, current)"
                      class="cell" :class="[
                        getStatusClass(system.id, current),
                        { filtered: isFiltered(system.id, current) },
                      ]"
                    >
                      {{ current.date() }}

                      <template v-if="!isFiltered(system.id, current)">
                        <CheckOutlined
                          v-if="getRecord(system.id, current).audited"
                          class="audit-icon-check"
                        />
                        <CloseOutlined v-else class="audit-icon-uncheck" />
                      </template>
                    </div>
                    <div v-else class="cell-empty">
                      {{ current.date() }}
                    </div>
                  </div>
                </template>
              </a-calendar>
            </a-card>
          </a-col>
        </a-row>
      </div>
    </div>
    <div class="charts-section">
      <div class="chart-container">
        <div class="chart-header">
          <h4 class="chart-title">
            <BarChartOutlined class="chart-title-icon" />日巡检全月告警统计
          </h4>
          <a-pagination
            v-model:current="currentPage"
            :page-size="pageSize"
            :total="fullBarData.labels.length"
            simple
          />
        </div>
        <div ref="barChartRef" class="chart-instance" />
      </div>
      <div class="chart-container">
        <div class="chart-header">
          <h4 class="chart-title">
            <LineChartOutlined class="chart-title-icon" />日巡检本月告警曲线
          </h4>
          <a-select
            v-if="systems.length > 0"
            v-model:value="selectedSystemIdForLineChart"
            size="small"
            style="width: 150px"
            dropdown-class-name="daily-inspection-dropdown"
          >
            <a-select-option
              v-for="system in systems"
              :key="system.id"
              :value="system.id"
            >
              {{ system.PatrolInspectionName }}
            </a-select-option>
          </a-select>
        </div>
        <div ref="lineChartRef" class="chart-instance" />
      </div>
    </div>
  </div>

  <InspectionDetailPage
    v-if="currentView === 'detail'"
    :record="detailRecord"
    :audited="detailRecord?.audited"
    :risk-count="detailRecord?.riskCount"
    @back="showMainView"
  />
</template>

<style scoped>
@import "./common.less";
</style>
