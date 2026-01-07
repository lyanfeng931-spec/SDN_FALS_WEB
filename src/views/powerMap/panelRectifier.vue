<!--
 * @Author: Sakya Hon hasyou@outlook.com
 * @Date: 2025-08-27 10:05:47
 * @LastEditors: Sakya Hon hasyou@outlook.com
 * @LastEditTime: 2025-09-05 15:38:05
 * @FilePath: /powerVerification/src/components/RectifierPanel.vue
 * @Description: 整流屏资源
-->
<script setup>
import { MinusOutlined, PlusOutlined } from '@ant-design/icons-vue'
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
const dataSource = computed(() => props.initialData.filter(d => d.type === 'DeviceRectifier'))

const createColumns = (data, excludedKeys = []) => {
  const allKeys = new Set()
  data.forEach(item => Object.keys(item).forEach(key => allKeys.add(key)))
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
      } else if (key === 'dc_out_capacity') {
        column.customRender = ({ text }) => {
          const content = Array.isArray(text) ? `${text.slice(0, 4).join(', ')}...` : text
          return h('span', { title: Array.isArray(text) ? text.join(', ') : text }, content)
        }
      } else {
        column.customRender = ({ text }) => {
          const content = Array.isArray(text) ? text.join(' | ') : text
          return h('span', { title: content }, content)
        }
      }
      return column
    })
}

const parentColumns = computed(() => {
  if (dataSource.value.length === 0) return []
  return createColumns(dataSource.value, [
    'type',
    'key',
    'children',
    'battery',
    'dc',
    'equipment',
  ])
})

const getBatteryColumns = data => createColumns(data, ['key', 'parentId', 'type'])
const getDcColumns = data => createColumns(data, ['key', 'parentId', 'type'])

// onMounted 中不再需要 setTimeout 来改变 isLoading
onMounted(() => {
  const observer = new ResizeObserver((entries) => {
    const entry = entries[0]
    if (entry) {
      const containerHeight = entry.contentRect.height
      const fixedHeight = 40 + 64 + 48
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
      :columns="parentColumns"
      :data-source="dataSource"
      :scroll="{ y: tableScrollHeight, x: 1500 }"
      :pagination="{
        pageSize: dynamicPageSize,
        showSizeChanger: false,
        position: ['bottomRight'],
      }"
      :default-expand-all-rows="false"
      size="small"
      row-key="id"
    >
      <template #expandIcon="{ expanded, onExpand, record }">
        <span
          v-if="(record.battery && record.battery.length) || (record.dc && record.dc.length)"
          class="custom-expand-icon-wrapper"
          @click="(e) => onExpand(record, e)"
        >
          <MinusOutlined v-if="expanded" class="custom-expand-icon" />
          <PlusOutlined v-else class="custom-expand-icon" />
        </span>
      </template>

      <template #expandedRowRender="{ record }">
        <div class="expanded-row-layout">
          <div class="guide-line-area">
            <div class="guide-line-vertical" />
            <div class="guide-line-dot guide-dot-top" />
            <div class="guide-line-dot guide-dot-bottom" />
          </div>

          <div class="expanded-content-area">
            <div v-if="record.battery && record.battery.length" class="child-table-wrapper">
              <div class="guide-line-horizontal" />
              <div class="guide-line-dot guide-dot-junction" />
              <h4 class="child-table-title">蓄电池</h4>
              <a-table
                :columns="getBatteryColumns(record.battery)"
                :data-source="record.battery"
                :pagination="false"
                row-key="id"
                size="small"
                bordered
              />
            </div>

            <div v-if="record.dc && record.dc.length" class="child-table-wrapper">
              <div class="guide-line-horizontal" />
              <div class="guide-line-dot guide-dot-junction" />
              <h4 class="child-table-title">直流分配屏</h4>
              <a-table
                :columns="getDcColumns(record.dc)"
                :data-source="record.dc"
                :pagination="false"
                row-key="id"
                size="small"
                bordered
              />
            </div>
          </div>
        </div>
      </template>
    </a-table>
  </div>
</template>

<style scoped>
  .table-panel-container {
    padding: 24px;
    /* background-color: #fff; */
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
  /* 自定义展开/收起图标样式 */
  .custom-expand-icon-wrapper {
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 4px;
    position: relative;
    z-index: 2;
  }
  .custom-expand-icon {
    /* color: #0a264c; */
    font-size: 14px;
    transition: transform 0.2s ease-in-out;
  }
  .custom-expand-icon-wrapper:hover .custom-expand-icon {
    transform: scale(1.3);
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

  /* 【核心修改区域】子表格及引导线 V9 (最终修正版) */
  :deep(.ant-table-expanded-row > .ant-table-cell) {
    padding: 0;
    /* background: #f7f9fc; */
  }
  .expanded-row-layout {
    display: flex;
    position: relative;
    min-height: 100px;
  }
  .guide-line-area {
    position: relative;
    flex-shrink: 0;
    width: 35px;
  }
  .expanded-content-area {
    flex-grow: 1;
    padding: 16px 16px 16px 0;
  }
  .child-table-wrapper {
    position: relative;
    padding-left: 15px;
    margin-bottom: 20px;
  }
  .child-table-wrapper:last-child {
    margin-bottom: 0;
  }
  .child-table-title {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 12px;
    /* color: #0a264c; */
  }

  /* 引导线绘制 */
  .guide-line-vertical {
    position: absolute;
    left: 19px;
    top: -16px;
    bottom: 16px;
    width: 1px;
    /* background: #0a264c; */
  }
  .guide-line-horizontal {
    position: absolute;
    top: 10px;
    left: -15px;
    width: 15px;
    height: 1px;
    /* background: #0a264c; */
  }
  .guide-line-dot {
    position: absolute;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    /* background: #0a264c; */
    z-index: 2;
  }
  .guide-dot-top {
    left: 17px;
    top: -8px;
  }
  .guide-dot-bottom {
    left: 17px;
    bottom: 14px;
  }
  /* 【修改】将 junction dot 的 left 值移动到线条末端 */
  .guide-dot-junction {
    left: 0px; /* 从0移动到15px，即水平线末端 */
    top: 8px;
  }
</style>
