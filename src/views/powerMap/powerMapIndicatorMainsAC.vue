<script>
export default {
  name: 'PowerMapPartACInputIndicator',
  props: {
    data: {
      type: Object,
      required: true,
      default: () => ({
        outputValue: [],
        outputLoadRates: [],
      }),
    },
  },
  methods: {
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
    formatVoltage(phase) {
      if (phase.status === -1) {
        return `${phase.label}: 无效`
      }
      return `${phase.label}: ${phase.value.toFixed(1)}V`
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
    formatLoadRate(rate) {
      if (rate === -1) return '无效'
      return `${rate.toFixed(1)}%`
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
  <div class="ac-input-indicator-panel">
    <div class="info-block">
      <span class="label">输出</span>
      <div class="output-channels-container">
        <div
          v-for="(output, index) in data.outputValue"
          :key="`output-${index}`"
          class="output-channel-item"
        >
          <span class="channel-index">{{ index + 1 }}</span>
          <div class="status-dots-group">
            <span class="phase-label">A:</span>
            <div class="status-dot" :class="getStatusClass(output.aStatus)" :title="getPhaseTooltip('A相', output.aVoltage)" />
            <span class="phase-label">B:</span>
            <div class="status-dot" :class="getStatusClass(output.bStatus)" :title="getPhaseTooltip('B相', output.bVoltage)" />
            <span class="phase-label">C:</span>
            <div class="status-dot" :class="getStatusClass(output.cStatus)" :title="getPhaseTooltip('C相', output.cVoltage)" />
          </div>
        </div>
      </div>
    </div>
    <div v-if="data.outputLoadRates && data.outputLoadRates.length > 0" class="info-block">
      <span class="label">负载率</span>
      <div class="rectifier-grid">
        <div
          v-for="(rate, index) in data.outputLoadRates"
          :key="`loadRate-${index}`"
          class="rectifier-dot"
          :class="getLoadRateColorClass(rate)"
          :style="getDotStyle(rate)"
          :title="formatLoadRate(rate)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
  /* --- 基础面板样式 --- */
.ac-input-indicator-panel {
  background-color: transparent;
  padding: 10px;
  width: 220px;
  color: #333;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* --- "白色框" 的通用样式 --- */
.info-block {
  background-color: rgba(248, 249, 250, 0.8);
  padding: 8px 12px;
  border-radius: 6px;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
}

/* --- 标题样式 --- */
.info-block .label {
  font-size: 16px;
  font-weight: 600;
  color: #000;
  white-space: nowrap;
  flex-shrink: 0;
}

/* --- 多路输出的样式 --- */
.output-channels-container {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px; /* 每路之间的垂直间距 */
  width: 100%;
  flex-grow: 1;
}

.output-channel-item {
  display: flex;
  align-items: center;
  gap: 8px; /* 路数和圆点组之间的间距 */
  width: 100%;
}

.channel-index {
  font-size: 15px;
  font-weight: 500;
  color: #000;
  min-width: 20px; /* 给路数一个固定宽度以对齐 */
  text-align: right;
  padding-right: 8px;
  border-right: 1px solid #ddd;
}

.status-dots-group {
  display: flex;
  align-items: center;
  gap: 4px; /* A, B, C标签和圆点之间的间距 */
}

/* 【新增】A, B, C 标签的样式 */
.phase-label {
  font-size: 12px;
  font-weight: bold;
  color: #595959;
  min-width: 10px; /* 确保A,B,C有足够的显示空间 */
  text-align: center;
}

/* --- 下方框：负载率网格 (保持不变) --- */
.rectifier-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(20px, 1fr));
  gap: 8px;
  flex-grow: 1;
  align-content: start;
}

/* --- 通用圆点和饼图样式 (保持不变) --- */
.status-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  flex-shrink: 0;
}

.rectifier-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  transition: transform 0.2s ease;
  justify-self: center;
  box-sizing: border-box;
  cursor: pointer;
}

.rectifier-dot:hover {
  transform: scale(1.2);
}

/* --- 状态颜色 (保持不变) --- */
.status-normal {
  background-color: #52c41a;
}
.status-alarm {
  background-color: #f5222d;
}
.status-invalid {
  background-color: #bfbfbf;
}

/* 负载率圆环边框颜色 (保持不变) */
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
</style>
