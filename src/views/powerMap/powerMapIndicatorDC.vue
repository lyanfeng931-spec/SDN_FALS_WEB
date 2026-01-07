<template>
  <div class="dc-indicator-wrapper">
    <div class="dc-indicator-panel">
      <div class="col-headers">
        <span v-for="i in 10" :key="`col-${i}`">{{ i }}</span>
      </div>

      <div class="row-headers">
        <span v-for="i in rowCount" :key="`row-${i}`">{{ (i - 1) * 10 + 1 }}</span>
      </div>

      <div class="dc-heatmap-grid">
        <div
          v-for="(rate, index) in data.loadRates ?? []"
          :key="`dc-rate-${index}`"
          class="status-dot"
          :class="getLoadRateColorClass(rate)"
          :title="getTooltipText(index, rate)"
        ></div>
      </div>
    </div>
  </div>
</template>

<script>
  // Script 部分无需任何改动
  import { computed } from 'vue';

  export default {
    name: 'PowerMapPartDCIndicator',
    props: {
      data: {
        type: Object,
        required: true,
        default: () => ({
          loadRates: Array(60)
            .fill(0)
            .map((_, i) => (i < 5 ? 90 + i : i < 15 ? 70 + i : i === 20 ? -1 : 10 + i * 1.2)),
        }),
      },
    },
    setup(props) {
      const rowCount = computed(() => Math.ceil((props.data.loadRates?.length || 0) / 10));

      const getLoadRateColorClass = (rate) => {
        if (rate === -1) return 'status-invalid';
        if (rate > 85) return 'status-alarm';
        if (rate >= 70) return 'status-warning';
        return 'status-normal';
      };

      const getTooltipText = (index, rate) => {
        const rateText = rate === -1 ? '无效' : `${rate.toFixed(1)}%`;
        return `支路 ${index + 1}: ${rateText}`;
      };

      return {
        rowCount,
        getLoadRateColorClass,
        getTooltipText,
      };
    },
  };
</script>

<style scoped>
  /* 【修改】最外层包裹容器，仿照您的 Bat 和 MainsAC 指示器 */
  .dc-indicator-wrapper {
    width: 240px;
    background: transparent; /* 关键：根元素必须是透明的 */
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial,
      sans-serif;
  }

  /* 【修改】内部面板，负责所有视觉样式和Grid布局 */
  .dc-indicator-panel {
    display: grid;
    grid-template-columns: auto 1fr;
    grid-template-rows: auto 1fr;
    gap: 4px;
    background-color: rgba(248, 249, 250, 0.8); /* 背景色、内边距等样式都在这里 */
    padding: 10px;
    border-radius: 6px;
    backdrop-filter: blur(5px);
  }

  /* 标题样式 (保持不变) */
  .col-headers {
    grid-column: 2 / 3;
    display: grid;
    grid-template-columns: repeat(10, 1fr);
    gap: 4px;
  }
  .row-headers {
    grid-row: 2 / 3;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    align-items: center;
  }
  .col-headers span,
  .row-headers span {
    font-size: 16px;
    font-weight: 500;
    color: #000;
    text-align: center;
  }

  /* 热力图网格 (保持不变) */
  .dc-heatmap-grid {
    grid-column: 2 / 3;
    grid-row: 2 / 3;
    display: grid;
    grid-template-columns: repeat(10, 1fr);
    gap: 4px;
  }
  .status-dot {
    aspect-ratio: 1 / 1;
    width: 100%;
    border-radius: 3px;
    transition: transform 0.2s ease;
    cursor: help;
  }
  .status-dot:hover {
    transform: scale(1.4);
    z-index: 1;
  }

  /* 状态颜色 (保持不变) */
  .status-normal {
    background-color: #52c41a;
  }
  .status-alarm {
    background-color: #f5222d;
  }
  .status-warning {
    background-color: #faad14;
  }
  .status-invalid {
    background-color: #bfbfbf;
  }
</style>
