<script lang="ts" setup>
import type { TreeNodeDTO } from '@/api/econf/types/tree'
import * as echarts from 'echarts'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { optionsStationVoltageLevel, renderEchartsTooltip } from '@/common/common'
import { useTreeNode } from '@/composables/useTreeNode'
import { useEchartsAutoResize } from '@/hooks/echarts/useEchartsAutoResize'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'

const props = defineProps<{
  nodeInfo: TreeNodeDTO
}>()

const currentNode = ref<TreeNodeDTO | null>(null)
const TreeMenuRouteStore = getTreeMenuRouteStore()

watch(() => TreeMenuRouteStore.coordinateNode, (newVal) => {
  currentNode.value = newVal
})

watch(() => props.nodeInfo, (newVal) => {
  currentNode.value = newVal
}, { immediate: true })

const chartRef = ref<HTMLElement | null>(null)

const chartInstance = ref<echarts.ECharts | null>(null)

useEchartsAutoResize(chartRef, chartInstance as any)

const { getChildNodesByType } = useTreeNode()
const chartData = computed(() => {
  if (!currentNode.value) return []
  const countMap = new Map<string, number>()
  const stations = getChildNodesByType(currentNode.value.TreeNodeID, 'ntStation')

  stations.forEach((station) => {
    const voltageLevel = optionsStationVoltageLevel[station.TreeNodeResData?.EpolicyResourceinfo?.VoltageLevel as string]
    if (!voltageLevel) return

    countMap.set(voltageLevel, (countMap.get(voltageLevel) ?? 0) + 1)
  })

  return Array.from(countMap.entries()).map(([name, value]) => ({ name, value }))
})

watch(chartData, () => {
  chartInstance.value?.setOption(initOption())
})

watch(chartRef, async (newVal) => {
  if (!newVal) return
  if (!chartInstance.value) {
    chartInstance.value = echarts.init(newVal)
  }
  chartInstance.value?.setOption(initOption())
}, { immediate: true })

function initOption() {
  const options: echarts.EChartsCoreOption = {
    tooltip: renderEchartsTooltip(chartData.value, '个'),
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'center',
      show: false,
    },
    series: [
      {
        type: 'pie',
        radius: '70%',
        data: chartData.value,
        label: {
          show: true,
          textStyle: {
            color: '#fff',
            fontSize: 12,
          },
        },
      },
    ],
  }
  return options
}

onBeforeUnmount(() => {
  chartInstance.value?.dispose()
  chartInstance.value = null
})
</script>

<template>
  <div class="siteCount w-full h-full">
    <div class="Echartitle">
      <span />
      <span>站点统计</span>
      <span />
    </div>
    <div ref="chartRef" class="chart" />
  </div>
</template>

<style scoped>
.siteCount {
  display: flex;
  flex-direction: column;
}

.Echartitle {
  /* width: 15vw;
    height: 2vh; */
  width: 100%;
  height: 21px;
  display: flex;
  justify-content: space-between;
  /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
  border-radius: 3px;
  color: #fff;
  font-size: 16px;
  font-weight: bold;

  background: linear-gradient(to right, #409eff, #0a264d);
  transition: background-color 0.5s ease;
  /* 背景色过渡效果 */
}

.Echartitle:hover {
  background: linear-gradient(to left, #409eff, #0a264d);
}

.chart {
  width: 100%;
  height: calc(100% - 21px);
  align-items: center;
  border-radius: 5px;
  background-color: rgba(255, 255, 255, 0.05);
}

:deep(.dropdownButton .ant-btn) {
  border: none;
  background-color: transparent;
}

:deep(.custom-menu-item) {
  color: #fff !important;
  background-color: #0a264c !important;
}

:deep(.ant-checkbox-wrapper-disabled .ant-checkbox-inner) {
  background-color: #0960bd;
  border-color: #0960bd;
}

:deep(.ant-checkbox-wrapper-disabled .ant-checkbox-checked .ant-checkbox-inner::after) {
  border-color: white !important;
  /* 覆盖对钩的颜色 */
}
</style>
