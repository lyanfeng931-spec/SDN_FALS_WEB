<script setup lang="ts">
import type { Dayjs } from 'dayjs'
import {
  BarChartOutlined,
  CheckOutlined,
  CloseOutlined,
  LineChartOutlined,
} from '@ant-design/icons-vue'
// 【第1步修正】从 ant-design-vue 导入 DatePicker
import { DatePicker as ADatePicker } from 'ant-design-vue'
import dayjs from 'dayjs'
import * as echarts from 'echarts'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import InspectionDetailPage from './RPADetail.vue'
import 'dayjs/locale/zh-cn'

// ... 脚本其余部分代码保持不变 ...
const props = defineProps({
  systems: { type: Array, default: () => [] },
  inspectionData: { type: Object, default: () => ({}) },
  barChartData: { type: Object, default: () => ({ labels: [], values: [] }) },
  lineChartDataSets: { type: Object, default: () => ({}) },
})

const emit = defineEmits<{
  timeChange: [year: number, month: number]
}>()

function handleTimeChange(time: Dayjs) {
  const year = time.year()
  emit('timeChange', year, -1)
}

dayjs.locale('zh-cn')

const currentView = ref('main')
const detailRecord = ref(null)
const selectedYear = ref(dayjs())
const activeFilters = ref(new Set(['normal', 'abnormal']))
const selectedSystemIdForLineChart = ref(null)

const handleDateSelect = async (date, system) => {
  const record = getRecordForMonth(system.id, date)
  if (record) {
    detailRecord.value = {
      ...record,
      systemId: system.id,
      CycleType: 'Month',
      systemName: system.PatrolInspectionName,
      date: date.format('YYYY-MM'),
      reportUrl: record.ReportFileNames,
      riskCount: Number.parseInt(record.riskCount, 10) || 0,
    }

    currentView.value = 'detail'
  }
}

const showMainView = () => {
  currentView.value = 'main'
  detailRecord.value = null
}

const monthlyDataMap = computed(() => {
  const map = {}
  for (const systemId in props.inspectionData) {
    map[systemId] = {}
    for (const dateStr in props.inspectionData[systemId]) {
      const monthStr = dateStr.substring(0, 7)
      if (!map[systemId][monthStr]) {
        map[systemId][monthStr] = props.inspectionData[systemId][dateStr]
      }
    }
  }
  return map
})

const getRecordForMonth = (systemId, date) => {
  if (!systemId) return null
  const monthStr = date.format('YYYY-MM')
  return monthlyDataMap.value[systemId]?.[monthStr] || null
}

const toggleFilter = (status) => {
  const newFilters = new Set(activeFilters.value)
  if (newFilters.has(status)) newFilters.delete(status)
  else newFilters.add(status)
  activeFilters.value = newFilters
}

const isFilteredForMonth = (systemId, date) => {
  const record = getRecordForMonth(systemId, date)
  return !record || !activeFilters.value.has(record.status)
}

const getStatusClassForMonth = (systemId, date) => {
  const record = getRecordForMonth(systemId, date)
  return record ? `status-${record.status}` : ''
}

const calendarCurrentPage = ref(1)
const calendarPageSize = 8
const paginatedSystems = computed(() => {
  const startIndex = (calendarCurrentPage.value - 1) * calendarPageSize
  const endIndex = startIndex + calendarPageSize
  return props.systems.slice(startIndex, endIndex)
})

const barChartRef = ref(null)
const lineChartRef = ref(null)
let barChartInstance = null
let lineChartInstance = null

const updateBarChart = (data) => {
  if (!barChartInstance) return
  const barOption = {
    grid: { top: '10%', left: '5%', right: '5%', bottom: '15%' },
    tooltip: { textStyle: { color: '#000' } },
    xAxis: {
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

const currentLineChartData = computed(() => {
  if (!selectedSystemIdForLineChart.value || !props.lineChartDataSets) {
    return { labels: [], values: [] }
  }
  const rawData = props.lineChartDataSets[selectedSystemIdForLineChart.value]
  if (!rawData || !rawData.labels || rawData.labels.length === 0) {
    return { labels: [], values: [] }
  }

  const monthlyData = rawData.labels.reduce((acc, label, index) => {
    const date = dayjs(label, 'YYYYMMDD')
    const monthNum = date.month()
    if (!acc[monthNum]) acc[monthNum] = 0
    acc[monthNum] += rawData.values[index]
    return acc
  }, {})

  const sortedMonthKeys = Object.keys(monthlyData).sort(
    (a, b) => Number(a) - Number(b),
  )

  const labels = sortedMonthKeys.map(key => `${Number(key) + 1}月`)
  const values = sortedMonthKeys.map(key => monthlyData[key])

  return { labels, values }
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

onMounted(() => {
  if (barChartRef.value) {
    barChartInstance = echarts.init(barChartRef.value)
    watch(
      () => props.barChartData,
      (newData) => {
        updateBarChart(newData)
      },
      { immediate: true },
    )
  }
  if (lineChartRef.value) {
    lineChartInstance = echarts.init(lineChartRef.value)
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
              class="legend-item clickable" :class="[
                { inactive: !activeFilters.has('normal') },
              ]"
              @click="toggleFilter('normal')"
            >
              <span class="legend-color-box status-normal" /> 正常记录
            </div>
            <div
              class="legend-item clickable" :class="[
                { inactive: !activeFilters.has('abnormal') },
              ]"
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

          <ADatePicker
            v-model:value="selectedYear"
            picker="year"
            dropdown-class-name="inspection-dropdown"
            @change="handleTimeChange"
          />
        </div>

        <a-row :gutter="[24, 24]" class="calendar-row">
          <a-col
            v-for="system in paginatedSystems"
            :key="system.id"
            :xs="24"
            :sm="12"
            :md="12"
            :lg="12"
            :xl="6"
            class="calendar-col"
          >
            <a-card :title="system.PatrolInspectionName" size="small" class="calendar-card local-calendar-container">
              <a-calendar
                :fullscreen="false"
                :value="selectedYear"
                mode="year"
                :header-render="() => null"
                @select="(date) => handleDateSelect(date, system)"
              >
                <template #monthFullCellRender="{ current }">
                  <div class="cell-wrapper">
                    <div
                      v-if="getRecordForMonth(system.id, current)"
                      class="cell" :class="[
                        getStatusClassForMonth(system.id, current),
                        { filtered: isFilteredForMonth(system.id, current) },
                      ]"
                    >
                      {{ current.format("M") }}月
                      <CheckOutlined
                        v-if="getRecordForMonth(system.id, current).audited"
                        class="audit-icon-check"
                      />
                      <CloseOutlined v-else class="audit-icon-uncheck" />
                    </div>
                    <div v-else class="cell-empty">
                      {{ current.format("M") }}月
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
            <BarChartOutlined class="chart-title-icon" />月巡检全年告警统计
          </h4>
        </div>
        <div ref="barChartRef" class="chart-instance" />
      </div>
      <div class="chart-container">
        <div class="chart-header">
          <h4 class="chart-title">
            <LineChartOutlined class="chart-title-icon" />月巡检本年告警曲线
          </h4>
          <a-select
            v-if="systems.length > 0"
            v-model:value="selectedSystemIdForLineChart"
            size="small"
            style="width: 150px"
            dropdown-class-name="inspection-dropdown"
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
