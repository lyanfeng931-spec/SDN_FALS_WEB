<template>
  <div class="load-indicator-panel">
    <div class="info-item">
      <span class="label">总负载率</span>
      <div
        ref="chartContainer"
        class="chart-container"
      ></div>
    </div>

    <div class="info-item">
      <span class="label">备电时间</span>
      <div class="backup-time-content">
        <ClockCircleFilled
          class="time-icon"
          :class="getTimeIconClass(data.backupTime)"
        />
        <span class="value">{{ data.backupTime }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts';
// 導入需要的圖標
import { ClockCircleFilled } from '@ant-design/icons-vue';

export default {
  name: 'PowerMapPartLoadVerificationIndicator',
  components: {
    ClockCircleFilled,
  },
  props: {
    data: {
      type: Object,
      required: true,
      default: () => ({
        loadRate: 65.5,
        backupTime: '134:25', // ✅ 1. 確保 props 中有 backupTime
      }),
    },
  },
  data() {
    return {
      chartInstance: null,
    };
  },
  watch: {
    data: {
      handler() {
        this.updateChart();
      },
      deep: true,
    },
  },
  mounted() {
    // 保留您原有的延遲初始化邏輯
    setTimeout(() => {
      this.initChart();
    }, 200);
    window.addEventListener('resize', this.resizeChart);
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.resizeChart);
    if (this.chartInstance) {
      this.chartInstance.dispose();
    }
  },
  methods: {
    // ✅ 3. 新增此方法，用於解析時間並返回對應的 class
    getTimeIconClass(timeString) {
      if (typeof timeString !== 'string' || !timeString.includes(':')) {
        return ''; // 返回空，使用默認顏色
      }
      const parts = timeString.split(':');
      const hours = parseInt(parts[0], 10);
      if (isNaN(hours)) {
        return '';
      }
      return hours >= 24 ? 'time-normal' : 'time-alarm';
    },
    getLoadRateColor(rate) {
      if (rate > 85) {
        return '#f5222d';
      }
      if (rate >= 70) {
        return '#faad14';
      }
      return '#52c41a';
    },
    initChart() {
      // 保留您原有的、可以正常工作的初始化邏輯
      const container = this.$refs.chartContainer;
      if (container && container.clientWidth > 0) {
        if (!this.chartInstance) {
          this.chartInstance = echarts.init(container);
          this.updateChart();
        }
      } else if (container) {
        setTimeout(() => this.initChart(), 50);
      }
    },
    updateChart() {
      if (!this.chartInstance) {
        return;
      }
      const rate = this.data.loadRate;
      const color = this.getLoadRateColor(rate);
      const remaining = 100 - rate;
      const option = {
        title: {
          text: `${rate.toFixed(1)}%`,
          left: 'center',
          top: 'center',
          textStyle: { color: '#000', fontSize: 24, fontWeight: 'bold' },
        },
        series: [{
          type: 'pie',
          radius: '100%',
          avoidLabelOverlap: false,
          emphasis: { scale: false },
          silent: true,
          label: { show: false },
          data: [
            { value: rate, itemStyle: { color: color } },
            { value: remaining, itemStyle: { color: '#e9ecef' } },
          ],
        }],
      };
      this.chartInstance.setOption(option, true);
    },
    resizeChart() {
      if (this.chartInstance) {
        this.chartInstance.resize();
      }
    },
  },
};
</script>

<style scoped>
.load-indicator-panel {
  background: transparent;
  padding: 20px;
  border-radius: 10px;
  width: 400px;
  backdrop-filter: blur(5px);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  display: flex;
  justify-content: space-between;
}
.info-item {
  width: 49%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: transparent;
  padding: 10px;
}
.info-item .label {
  font-size: 30px;
  font-weight: 600;
  color: #000;
  margin-bottom: 10px;
  background-color: rgba(248, 249, 250, 0.8);
  padding: 2px 2px;
  border-radius: 16px;
}
.chart-container {
  width: 100px;
  height: 100px;
}
.backup-time-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.time-icon {
  font-size: 58px;
  color: #000; /* 默認顏色 */
  transition: color 0.3s ease;
}

/* ✅ 4. 新增用於控制圖標顏色的 class */
.time-normal {
  color: #52c41a; /* 正常綠色 */
}
.time-alarm {
  color: #f5222d; /* 告警紅色 */
}

.backup-time-content .value {
  font-size: 30px;
  font-weight: 600;
  color: #1f1f1f;
  letter-spacing: 1px;
  background-color: rgba(248, 249, 250, 0.8);
  padding: 2px 2px;
  border-radius: 16px;
}
</style>
