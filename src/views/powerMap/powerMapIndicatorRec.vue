<script>
import { Switch } from 'ant-design-vue'
import * as echarts from 'echarts'

export default {
  name: 'RectifierStatusIndicator',
  components: {
    ASwitch: Switch,
  },
  props: {
    data: {
      type: Object,
      required: true,
      default: () => ({
        rectifiers: [],
        inputLoadRate: -1,
        outputValue: {
          totalCurrentValue: 0,
          busCurrentStatus: -1,
          busCurrentValue: 0,
          busVoltageValue: 0,
        },
        dcOutLoadRates: [],
        batteryFuseStatuses: [],
        loadRate: -1,
        standbyTime: -1,
      }),
    },
  },
  data() {
    return {
      inputLoadRateChartInstance: null,
      totalLoadRateChartInstance: null, // 【新增】为新图表增加实例存储
    }
  },
  computed: {
    // --- 【修改】清理不再需要的计算属性，只保留备电时间相关的 ---
    standbyTimeStatus() {
      const time = this.data.standbyTime
      // 增加类型检查，确保只有有效数字且不是-1时才进行判断
      if (typeof time !== 'number' || time === -1) return -1
      if (time < 24 && time >= 0) return 1 // 告警
      return 0 // 正常
    },
    standbyTimeStatusClass() {
      return this.getStatusClass(this.standbyTimeStatus) // 复用已有的 getStatusClass 方法
    },
    formattedStandbyTime() {
      const time = this.data.standbyTime
      if (typeof time !== 'number' || time === -1) return '无效'
      return `${time.toFixed(1)} h`
    },
  },
  watch: {
    data: {
      handler() {
        // 【修改】现在 watcher 会初始化两个图表
        this.initBarChart(
          this.$refs.inputLoadRateChart,
          this.data.inputLoadRate,
          'inputLoadRateChartInstance',
        )
        this.initBarChart(
          this.$refs.totalLoadRateChart,
          this.data.loadRate,
          'totalLoadRateChartInstance',
        )
      },
      deep: true,
      immediate: true,
    },
  },
  beforeUnmount() {
    if (this.inputLoadRateChartInstance) {
      this.inputLoadRateChartInstance.dispose()
    }
    // 【新增】在组件销毁时也清理新的图表实例
    if (this.totalLoadRateChartInstance) {
      this.totalLoadRateChartInstance.dispose()
    }
  },
  methods: {
    // ... (getFuseStatusText, getDotStyle, getLoadRateColor, getLoadRateColorClass, getStatusClass, formatLoadRate 等方法保持不变) ...
    getFuseStatusText(status) {
      switch (status) {
        case 0:
          return '闭合'
        case 1:
          return '断开'
        default:
          return '无效'
      }
    },
    getDotStyle(rate) {
      if (rate === -1) {
        return { background: '#bfbfbf' }
      }
      const color = this.getLoadRateColor(rate)
      const trackColor = '#e0e0e0'
      return {
        background: `conic-gradient(${color} ${rate}%, ${trackColor} ${rate}%)`,
      }
    },
    getLoadRateColor(rate) {
      if (rate === -1) return '#bfbfbf'
      if (rate > 85) return '#f5222d'
      if (rate >= 70) return '#faad14'
      return '#52c41a'
    },
    getLoadRateColorClass(rate) {
      if (rate === -1) return 'ring-invalid'
      if (rate > 85) return 'ring-alarm'
      if (rate >= 70) return 'ring-warning'
      return 'ring-normal'
    },
    getStatusClass(status) {
      switch (status) {
        case 0:
          return 'status-normal'
        case 1:
          return 'status-alarm'
        default:
          return 'status-invalid'
      }
    },
    formatLoadRate(rate) {
      if (rate === -1) return '无效'
      return `${rate.toFixed(1)}%`
    },

    formatValueWithUnit(value, unit) {
      if (value === -1 || value === null || value === undefined) return '无效'
      return `${value}${unit}`
    },
    // 【修改】initBarChart 方法，使其可以复用
    initBarChart(container, rate, instanceKey) {
      if (!container) return
      this.$nextTick(() => {
        if (!this[instanceKey]) {
          this[instanceKey] = echarts.init(container)
        }
        const color = this.getLoadRateColor(rate)
        const displayRate = rate === -1 ? 0 : rate
        const remaining = 100 - displayRate
        const option = {
          grid: { left: 0, right: 0, top: 0, bottom: 0 },
          xAxis: { type: 'value', min: 0, max: 100, show: false },
          yAxis: { type: 'category', show: false },
          series: [
            {
              type: 'bar',
              stack: 'total',
              barWidth: '100%',
              silent: true,
              itemStyle: { color, borderRadius: [5, 0, 0, 5] },
              data: [displayRate],
            },
            {
              type: 'bar',
              stack: 'total',
              barWidth: '100%',
              silent: true,
              itemStyle: { color: '#e9ecef', borderRadius: [0, 5, 5, 0] },
              data: [remaining < 0 ? 0 : remaining],
            },
          ],
        }
        this[instanceKey].setOption(option, true)
      })
    },
  },
}
</script>

<template>
  <div class="rec-indicator-panel">
    <div class="info-block load-rate-bar-container">
      <span class="label">总负载率</span>
      <div ref="totalLoadRateChart" class="chart-container-bar" />
      <span class="value-label">{{ formatLoadRate(data.loadRate) }}</span>
    </div>

    <div class="info-block core-metric-item">
      <div class="status-dot" :class="standbyTimeStatusClass" />
      <span class="label">备电时间</span>
      <span class="value" :class="{ 'status-alarm-text': standbyTimeStatus === 1 }">{{
        formattedStandbyTime
      }}</span>
    </div>

    <div class="info-block load-rate-bar-container">
      <span class="label">输入负载率</span>
      <div ref="inputLoadRateChart" class="chart-container-bar" />
      <span class="value-label">{{ formatLoadRate(data.inputLoadRate) }}</span>
    </div>

    <div class="module-status-container">
      <div class="title-block">
        <span>模块</span>
      </div>
      <div class="rectifier-grid">
        <div
          v-for="(status, index) in data.rectifiers"
          :key="`rectifier-${index}`"
          class="rectifier-dot"
          :class="getStatusClass(status)"
        />
      </div>
    </div>

    <div class="info-block core-metric-item">
      <div class="status-dot" :class="getStatusClass(data.outputValue.busCurrentStatus)" />
      <span class="label">总输出</span>
      <span class="value">{{ formatValueWithUnit(data.outputValue.busCurrentValue, 'A') }}&nbsp;&emsp;{{ formatValueWithUnit(data.outputValue.busVoltageValue, 'V') }}</span>
    </div>

    <div v-if="data.dcOutLoadRates?.length > 0" class="info-block">
      <span class="label">输出负载率</span>
      <div class="rectifier-grid">
        <div
          v-for="(rate, index) in data.dcOutLoadRates"
          :key="`dcOut-${index}`"
          class="rectifier-dot"
          :class="getLoadRateColorClass(rate)"
          :style="getDotStyle(rate)"
          :title="formatLoadRate(rate)"
        />
      </div>
    </div>

    <div v-if="data.batteryFuseStatuses?.length > 0" class="info-block">
      <span class="label">电池熔丝</span>
      <div class="rectifier-grid">
        <div
          v-for="(status, index) in data.batteryFuseStatuses"
          :key="`battery-${index}`"
          class="fuse-switch-wrapper"
        >
          <ASwitch
            size="small"
            :checked="status === 0"
            :disabled="status === -1"
            :class="{
              'fuse-switch-open': status === 1,
            }"
          />
          <span class="fuse-status-text">{{ getFuseStatusText(status) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .rec-indicator-panel {
  background-color: transparent;
  padding: 10px;
  width: 300px;
  color: #333;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.info-block {
  background-color: rgba(248, 249, 250, 0.8);
  padding: 8px 12px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.info-block .label,
.info-block .value {
  font-size: 16px;
  font-weight: 600;
  color: #000;
  white-space: nowrap;
}
.module-status-container {
  display: flex;
  gap: 8px;
  align-items: stretch;
}
.title-block {
  background-color: rgba(248, 249, 250, 0.8);
  padding: 8px 6px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
}
.rectifier-grid {
  flex-grow: 1;
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 5px;
  padding: 8px;
  border-radius: 6px;
  align-content: start;
}
.module-status-container .rectifier-grid {
  background-color: rgba(248, 249, 250, 0.8);
}

.rectifier-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  transition: transform 0.2s ease;
  justify-self: center;
  box-sizing: border-box;
}
.rectifier-dot:hover {
  transform: scale(1.2);
}

.load-rate-bar-container {
  height: 38px;
}
.chart-container-bar {
  flex-grow: 1;
  height: 16px;
}
.value-label {
  font-size: 16px;
  font-weight: 600;
  color: #000;
  width: 60px;
  text-align: right;
}
.core-metric-item {
  gap: 12px;
}
.core-metric-item .status-dot {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  flex-shrink: 0;
}
.status-normal {
  background-color: #52c41a;
}
.status-alarm {
  background-color: #f5222d;
}
.status-invalid {
  background-color: #bfbfbf;
}
.value.status-alarm-text {
  color: #f5222d;
}
.ring-normal,
.ring-warning,
.ring-alarm,
.ring-invalid {
  border-width: 2px;
  border-style: solid;
}
.ring-normal {
  border-color: #52c41a;
}
.ring-warning {
  border-color: #faad14;
}
.ring-alarm {
  border-color: #f5222d;
}
.ring-invalid {
  border-color: #bfbfbf;
}
.fuse-switch-wrapper {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 2px;
  justify-self: center;
}
.fuse-status-text {
  font-size: 10px;
  line-height: 1;
  color: #000;
}
:deep(.ant-switch-checked) {
  background-color: #52c41a;
}
:deep(.fuse-switch-open) {
  background-color: #f5222d;
}
</style>
