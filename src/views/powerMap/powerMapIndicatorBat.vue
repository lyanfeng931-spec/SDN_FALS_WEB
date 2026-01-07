<script>
// 【修改】导入 StopOutlined 图标
import { CaretDownFilled, StopOutlined, ThunderboltFilled } from '@ant-design/icons-vue'
import * as echarts from 'echarts'

export default {
  name: 'PowerMapPartBatIndicator',
  components: {
    CaretDownFilled,
    ThunderboltFilled,
    StopOutlined, // 注册新图标
  },
  props: {
    data: {
      type: Object,
      required: true,
      default: () => ({
        capacity: 88.0,
        batteryCurrent: -1,
        chargeState: 0, // 0: 充电, 1: 放电, -1: 无效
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
  },
  beforeUnmount() {
    if (this.chartInstance) {
      this.chartInstance.dispose()
    }
  },
  methods: {
    // 【修改】更新此方法以包含 -1 状态
    getChargeStateClass(state) {
      switch (state) {
        case 0:
          return 'state-charging'
        case 1:
          return 'state-discharging'
        case -1:
          return 'state-invalid'
        default:
          return 'state-invalid'
      }
    },
    formatBatteryCurrent(current) {
      if (current === -1 || current === null || current === undefined) {
        return '无效'
      }
      return `${current}A`
    },
    formatCapacity(capacity) {
      if (capacity === -1 || capacity === null || capacity === undefined) {
        return '无效'
      }
      return `${capacity}%`
    },
    getCapacityColor(capacity) {
      if (capacity > 85) return '#52c41a'
      if (capacity >= 70) return '#faad14'
      return '#f5222d'
    },
    initChart() {
      const container = this.$refs.chartContainer
      if (container && container.clientWidth > 0) {
        if (!this.chartInstance) {
          this.chartInstance = echarts.init(container)
          this.updateChart()
        }
      } else if (container) {
        setTimeout(() => this.initChart(), 50)
      }
    },
    updateChart() {
      if (!this.chartInstance) return
      const capacity = Math.round(this.data.capacity)
      const barCount = 100
      const chartData = []
      const activeColor = this.getCapacityColor(capacity)
      for (let i = 0; i < barCount; i++) {
        const isActive = i < capacity
        chartData.push({
          value: 1,
          itemStyle: {
            color: isActive ? activeColor : 'rgba(0, 0, 0, 0.4)',
            borderColor: '#000',
            borderWidth: 0.1,
          },
        })
      }
      const option = {
        grid: { left: 0, right: 0, top: 0, bottom: 0 },
        xAxis: { type: 'category', data: chartData.map((_, i) => i), show: false },
        yAxis: { type: 'value', show: false },
        series: [
          {
            type: 'bar',
            barWidth: '100%',
            data: chartData,
            barGap: '0%',
            silent: true,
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
  },
}
</script>

<template>
  <div class="battery-indicator-panel">
    <span class="charge-state-icon" :class="getChargeStateClass(data.chargeState)">
      <CaretDownFilled v-if="data.chargeState === 0" />
      <ThunderboltFilled v-else-if="data.chargeState === 1" />
      <StopOutlined v-else />
    </span>
    <div ref="chartContainer" class="chart-container" />
    <div class="info-grid">
      <div class="info-item">
        <span class="label" />
        <span class="value remainingTime-value">{{ formatBatteryCurrent(data.batteryCurrent) }}</span>
      </div>
      <div class="info-item">
        <span class="label" />
        <span class="value capacity-value">{{ formatCapacity(data.capacity) }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .battery-indicator-panel {
  background: transparent;
  padding: 20px;
  border-radius: 10px;
  width: 400px;
  backdrop-filter: blur(5px);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.chart-container {
  width: 100%;
  height: 50px;
  background-color: transparent;
}

.charge-state-icon {
  position: absolute;
  bottom: 30%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 100px;
  z-index: 10;
  opacity: 0.9;
  text-shadow: 0 0 8px rgba(0, 0, 0, 0.7);
}

.state-charging {
  color: #52c41a; /* 充電綠色 */
}

.state-discharging {
  color: #f5222d; /* 放電紅色 */
}

/* 【新增】无效状态的灰色样式 */
.state-invalid {
  color: #bfbfbf; /* 无效灰色 */
}

.info-grid {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 10px;
}

.info-item {
  width: 49%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: rgba(248, 249, 250, 0.8);
  padding: 10px;
  border-radius: 6px;
  box-sizing: border-box;
}

.info-item .value {
  font-size: 35px;
  font-weight: 600;
  color: #1f1f1f;
  white-space: nowrap;
}
</style>
