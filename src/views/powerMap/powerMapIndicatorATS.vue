<script>
import { FlagFilled } from '@ant-design/icons-vue'
import * as echarts from 'echarts'

export default {
  name: 'PowerMapPartATSIndicator',
  components: {
    FlagFilled,

  },
  props: {
    data: {
      type: Object,
      required: true,
      default: () => ({
        loadRate: 0,
        channel: 0,
        inputValue: [],
        outputValue: [],
      }),
    },
  },
  data() {
    return {
      chartInstance: null,
    }
  },
  watch: {
    data: {
      handler() {
        this.updateChart()
      },
      deep: true,
    },
  },
  mounted() {
    setTimeout(() => {
      this.initChart()
    }, 200)
    window.addEventListener('resize', this.resizeChart)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.resizeChart)
    if (this.chartInstance) {
      this.chartInstance.dispose()
    }
  },
  methods: {
    getDotStatusClass(status) {
      switch (status) {
        case 0:
          return 'status-normal'
        case 1:
          return 'status-alarm'
        default:
          return 'status-invalid'
      }
    },
    getIconStatusClass(status) {
      switch (status) {
        case 0:
          return 'icon-normal'
        case 1:
          return 'icon-alarm'
        default:
          return 'icon-invalid'
      }
    },
    getLoadRateColor(rate) {
      if (rate === -1) return '#bfbfbf'
      if (rate > 85) return '#f5222d'
      if (rate >= 70) return '#faad14'
      return '#52c41a'
    },
    initChart() {
      const container = this.$refs.chartContainer
      if (container && container.clientWidth > 0) {
        if (!this.chartInstance) {
          this.chartInstance = echarts.init(container, null, { renderer: 'svg' })
          this.updateChart()
        }
      } else if (container) {
        setTimeout(() => this.initChart(), 50)
      }
    },
    updateChart() {
      if (!this.chartInstance) return
      const rate = this.data.loadRate === -1 ? 0 : this.data.loadRate || 0
      const displayRate
        = this.data.loadRate === -1 ? '无效' : `${this.data.loadRate.toFixed(0)}%`
      const color = this.getLoadRateColor(this.data.loadRate)
      const remaining = 100 - rate
      const option = {
        title: {
          text: displayRate,
          left: 'center',
          top: 'center',
          textStyle: {
            color: this.data.loadRate === -1 ? '#888' : '#000',
            fontSize: 14, // 协调字体大小
            fontWeight: 'bold',
          },
        },
        series: [
          {
            type: 'pie',
            radius: ['80%', '100%'],
            avoidLabelOverlap: false,
            emphasis: { scale: false },
            silent: true,
            label: { show: false },
            data: [
              { value: rate, itemStyle: { color } },
              { value: remaining, itemStyle: { color: '#e9ecef' } },
            ],
          },
        ],
      }
      this.chartInstance.setOption(option, true)
    },
    resizeChart() {
      if (this.chartInstance) {
        this.chartInstance.resize()
      }
    },
    getPhaseTooltip(label, value) {
      if (value === undefined || value === null) return label
      if (value === -1) return `${label}：无效`
      return `${label}：${value}V`
    },
  },
}
</script>

<template>
  <div class="ats-indicator-panel">
    <div class="info-block input-row">
      <span class="label">输入</span>
      <div class="output-channel-item-container">
        <div
          v-for="(input, index) in data.inputValue"
          :key="`input-${index}`"
          class="output-channel-item"
        >
          <span class="channel-index">{{ index + 1 }}</span>
          <div class="status-dots-group">
            <span class="phase-label">A</span>
            <div class="status-dot" :class="getDotStatusClass(input.aStatus)" :title="getPhaseTooltip('A相', input.aVoltage)" />
            <span class="phase-label">B</span>
            <div class="status-dot" :class="getDotStatusClass(input.bStatus)" :title="getPhaseTooltip('B相', input.bVoltage)" />
            <span class="phase-label">C</span>
            <div class="status-dot" :class="getDotStatusClass(input.cStatus)" :title="getPhaseTooltip('C相', input.cVoltage)" />
          </div>
        </div>
      </div>
    </div>
    <div class="info-block output-row">
      <span class="label">输出</span>
      <div class="output-channel-item-container">
        <div
          v-for="(output, index) in data.outputValue"
          :key="`output-${index}`"
          class="output-channel-item"
        >
          <span class="channel-index">{{ index + 1 }}</span>
          <div class="status-dots-group">
            <span class="phase-label">A</span>
            <div class="status-dot" :class="getDotStatusClass(output.aStatus)" :title="getPhaseTooltip('A相', output.aVoltage)" />
            <span class="phase-label">B</span>
            <div class="status-dot" :class="getDotStatusClass(output.bStatus)" :title="getPhaseTooltip('B相', output.bVoltage)" />
            <span class="phase-label">C</span>
            <div class="status-dot" :class="getDotStatusClass(output.cStatus)" :title="getPhaseTooltip('C相', output.cVoltage)" />
          </div>
        </div>
      </div>
    </div>

    <div class="info-block stats-row">
      <div class="stat-item">
        <span class="label">负载率</span>
        <div ref="chartContainer" class="chart-container" />
      </div>
      <div class="stat-item">
        <span class="label">通道</span>
        <div class="icon-value-wrapper">
          <FlagFilled class="icon" :class="getIconStatusClass(data.channel > 0 ? 0 : -1)" />
          <span class="value">{{ data.channel }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  /* --- 整体面板 --- */
.ats-indicator-panel {
  background: transparent;
  padding: 10px;
  border-radius: 10px;
  width: 240px; /* 宽度微调以适应AC指示器 */
  backdrop-filter: blur(5px);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* 通用“白框”样式 */
.info-block {
  background-color: rgba(248, 249, 250, 0.8);
  padding: 8px 12px;
  border-radius: 6px;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  align-items: center;
}

/* --- 【核心修改】第一行：恢复为AC指示器尺寸和布局 --- */
.input-row,
.output-row {
  gap: 12px;
}
.input-row .label,
.output-row .label {
  font-size: 16px;
  font-weight: 600;
  color: #000;
  white-space: nowrap;
  flex-shrink: 0;
}
.output-channel-item-container {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-grow: 1;
}
.output-channel-item {
  display: flex;
  align-items: center;
  gap: 8px;
}
.channel-index {
  font-size: 15px;
  font-weight: 500;
  color: #000;
  min-width: 20px;
  text-align: right;
  padding-right: 8px;
  border-right: 1px solid #ddd;
}
.status-dots-group {
  display: flex;
  align-items: center;
  gap: 4px;
  justify-content: space-around;
  flex-grow: 1;
}
.phase-label {
  font-size: 12px;
  font-weight: bold;
  color: #595959;
}
.status-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
}

/* --- 【核心修改】第二行：与第一行协调 --- */
.stats-row {
  justify-content: space-around;
  padding: 6px 12px; /* 调整内边距使其更紧凑 */
}
.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  flex: 1;
}
.stat-item .label {
  font-size: 14px;
  font-weight: 600;
  color: #000;
}
.chart-container {
  width: 55px; /* 协调尺寸 */
  height: 55px;
}
.icon-value-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.icon {
  font-size: 28px; /* 协调尺寸 */
  transition: color 0.3s ease;
}
.value {
  font-size: 18px; /* 协调尺寸 */
  font-weight: bold;
  color: #1f1f1f;
}

/* --- 状态颜色 (保持不变) --- */
.status-normal,
.icon-normal {
  color: #52c41a;
}
.status-alarm,
.icon-alarm {
  color: #f5222d;
}
.status-invalid,
.icon-invalid {
  color: #bfbfbf;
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
</style>
