<script setup>
import { GatewayOutlined, TagOutlined } from '@ant-design/icons-vue'
import { Input as AInputSearch, Skeleton as ASkeleton, Table as ATable } from 'ant-design-vue'
import { computed, h, onBeforeUnmount, onMounted, ref } from 'vue'
import fieldMappings from './fieldMappings.ts'

// 1. 定义从父组件接收的 props
const props = defineProps({
  allCables: {
    type: Array,
    required: true,
  },
  deviceMap: {
    type: Map,
    required: true,
  },
  equipmentToCabinetMap: {
    type: Map,
    required: true,
  },
})

const tableContainerRef = ref(null)
const tableScrollHeight = ref(0)
const dynamicPageSize = ref(10)
const searchText = ref('')

// 2. isLoading 状态现在可以根据 props 是否有数据来判断
const isLoading = computed(() => !props.allCables || props.allCables.length === 0)

// 3. dataSource 的计算逻辑现在完全基于 props，大大简化
const dataSource = computed(() => {
  // 使用父组件传递过来的、已经处理好的数据
  let cablesWithNames = props.allCables.map((cable) => {
    const sourceName = props.deviceMap.get(cable.source_equipment) || cable.source_equipment
    const endEquipmentName = props.deviceMap.get(cable.end_equipment) || cable.end_equipment
    const cabinetName = props.equipmentToCabinetMap.get(cable.end_equipment)
    const finalEndName = cabinetName ? `(${cabinetName}) ${endEquipmentName}` : endEquipmentName

    return {
      ...cable,
      source_equipment_name: sourceName,
      end_equipment_name: finalEndName,
    }
  })

  // 搜索过滤逻辑保持不变
  const searchTerm = searchText.value.trim().toLowerCase()
  if (!searchTerm) {
    return cablesWithNames
  }

  return cablesWithNames.filter((cable) => {
    const sourceName = (cable.source_equipment_name || '').toLowerCase()
    const sourceId = (cable.source_equipment || '').toLowerCase()
    const endName = (cable.end_equipment_name || '').toLowerCase()
    const endId = (cable.end_equipment || '').toLowerCase()

    return (
      sourceName.includes(searchTerm)
      || sourceId.includes(searchTerm)
      || endName.includes(searchTerm)
      || endId.includes(searchTerm)
    )
  })
})

const columns = computed(() => {
  // 1. 定义表格列的顺序和它们对应的数据字段(dataIndex/key)
  const baseColumnDefs = [
    { key: 'id', dataIndex: 'id', title: '线缆ID' },
    { key: 'source_equipment_name', dataIndex: 'source_equipment_name', title: '起始设备名称' },
    { key: 'source_equipment', dataIndex: 'source_equipment', title: '起始设备ID' },
    { key: 'source_port', dataIndex: 'source_port', title: '起始分支' },
    { key: 'end_equipment_name', dataIndex: 'end_equipment_name', title: '终点设备名称' },
    { key: 'end_equipment', dataIndex: 'end_equipment', title: '终点设备ID' },
    { key: 'end_port', dataIndex: 'end_port', title: '终点分支' },
    { key: 'specifications', dataIndex: 'specifications', title: '规格' },
    { key: 'cable_type', dataIndex: 'cable_type', title: '线缆类型' },
  ]

  // 2. 遍历这个定义数组，为每一列从 fieldMappings.js 中查找对应的元数据（label 和 icon）
  return baseColumnDefs.map((colDef) => {
    // 从 fieldMappings 中查找，如果找不到，则使用一个空对象作为备用
    const mapping = fieldMappings[colDef.key] || {}

    return {
      // 使用 mapping.label 优先，如果 mapping 中没有定义，则使用我们上面定义的 title 作为备用
      title: () =>
        h('span', [
          // 【核心修正】如果 mapping 中有 icon，则渲染图标
          mapping.icon ? h(mapping.icon, { style: { marginRight: '8px' } }) : null,
          mapping.label || colDef.title,
        ]),
      dataIndex: colDef.dataIndex,
      key: colDef.key,
      customRender: ({ text }) => {
        const content = Array.isArray(text) ? text.join(' | ') : text
        return h('span', { title: content }, content)
      },
    }
  })
})

const onSearch = (value) => {}

onMounted(() => {
  // onMounted 中不再需要 setTimeout 来改变 isLoading
  const observer = new ResizeObserver((entries) => {
    const entry = entries[0]
    if (entry) {
      const containerHeight = entry.contentRect.height
      const fixedHeight = 56 + 40 + 64 + 48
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
    <div class="table-controls">
      <AInputSearch
        v-model:value="searchText"
        placeholder="输入起点/终点设备名称或ID进行检索"
        style="width: 400px"
        allow-clear
        @search="onSearch"
      />
    </div>
    <ASkeleton v-if="isLoading" active :paragraph="{ rows: 10 }" />
    <ATable
      v-else
      :columns="columns"
      :data-source="dataSource"
      :scroll="{ y: tableScrollHeight, x: 1400 }"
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
    /* background-color: #fff; */
    height: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .table-controls {
    margin-bottom: 16px;
    flex-shrink: 0;
  }
  :deep(.ant-table-wrapper) {
    flex-grow: 1;
    overflow: hidden;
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
