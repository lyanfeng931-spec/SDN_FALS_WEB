<!--
 * @Author: Sakya Hon hasyou@outlook.com
 * @Date: 2025-08-27 09:58:50
 * @LastEditors: Sakya Hon hasyou@outlook.com
 * @LastEditTime: 2025-09-05 15:38:30
 * @FilePath: /powerVerification/src/components/AcDistributionPanel.vue
 * @Description: 市电输入
-->
<script setup>
import { computed, h, onBeforeUnmount, onMounted, ref } from 'vue'
import fieldMappings from './fieldMappings.ts'

// 1. 定义从父组件接收的 props
const props = defineProps({
  initialData: {
    type: Array,
    required: true,
  },
})

const tableContainerRef = ref(null)
const tableScrollHeight = ref(0)
const dynamicPageSize = ref(10)

// 2. isLoading 状态现在根据 props 是否有数据来判断
const isLoading = computed(() => !props.initialData || props.initialData.length === 0)

// 3. dataSource 的数据源从旧的 rawData.value 变为 props.initialData
const dataSource = computed(() => props.initialData.filter(d => d.type === 'DeviceMainsInput'))

const columns = computed(() => {
  if (dataSource.value.length === 0) return []
  const allKeys = new Set()
  dataSource.value.forEach((item) => {
    Object.keys(item).forEach(key => allKeys.add(key))
  })

  const excludedKeys = ['type', 'key', 'children']

  return Array.from(allKeys)
    .filter(key => !excludedKeys.includes(key))
    .map((key) => {
      const mapping = fieldMappings[key] || { label: key }
      const column = {
        title: () =>
          h('span', [
            mapping.icon ? h(mapping.icon, { style: { marginRight: '8px' } }) : null,
            mapping.label,
          ]),
        dataIndex: key,
        key,
      }

      if (key === 'ps') {
        column.customRender = ({ text }) => {
          if (!Array.isArray(text) || text.length === 0) return ''
          const content = text.map(ps => `${ps.source_eq} (P${ps.source_branch})`).join(' | ')
          return h('span', { title: content }, content)
        }
      } else {
        column.customRender = ({ text }) => {
          const content = Array.isArray(text) ? text.join(' | ') : text
          return h('span', { title: content }, content)
        }
      }
      return column
    })
})

// onMounted 中不再需要 setTimeout 来改变 isLoading
onMounted(() => {
  const observer = new ResizeObserver((entries) => {
    const entry = entries[0]
    if (entry) {
      const containerHeight = entry.contentRect.height
      const fixedHeight = 40 + 64 + 48 // header, pagination, etc.
      const scrollHeight = containerHeight - fixedHeight

      if (scrollHeight > 100) {
        tableScrollHeight.value = scrollHeight
        const rowHeight = 40
        dynamicPageSize.value = Math.max(1, Math.floor(scrollHeight / rowHeight))
      }
    }
  })

  if (tableContainerRef.value) {
    observer.observe(tableContainerRef.value)
  }

  onBeforeUnmount(() => {
    observer.disconnect()
  })
})
</script>

<template>
  <div ref="tableContainerRef" class="table-panel-container DefaultTable">
    <a-skeleton v-if="isLoading" active :paragraph="{ rows: 10 }" />
    <a-table
      v-else
      :columns="columns"
      :data-source="dataSource"
      :scroll="{ y: tableScrollHeight, x: 1200 }"
      :pagination="{
        pageSize: dynamicPageSize,
        showSizeChanger: false,
        position: ['bottomRight'],
      }"
      size="small"
      bordered
      row-key="id"
    />
  </div>
</template>

<style scoped>
  .table-panel-container {
    padding: 24px;
    height: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  :deep(.ant-table-wrapper) {
    flex-grow: 1;
  }
  /* 表头样式 */
  :deep(.ant-table-thead > tr > th) {
    /* background-color: #1d3d66 !important;
    color: #fff !important; */
  }
  :deep(.ant-table-cell) {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  /* 优化交互与视觉反馈的样式 */
  :deep(.ant-pagination-item-active) {
    /* background-color: #0a264c !important;
    border-color: #0a264c !important; */
  }
  :deep(.ant-pagination-item-active a) {
    /* color: #fff !important; */
  }
  :deep(.ant-table-tbody > tr.ant-table-row:hover > td) {
    /* background: #e6f7ff !important; */
    transition: background-color 0.2s;
  }
  :deep(.ant-table-row td:first-child) {
    font-weight: 500;
    /* color: #333; */
  }
</style>
