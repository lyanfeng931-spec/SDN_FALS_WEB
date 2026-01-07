<script setup lang="ts">
import type { VxeGridInstance, VxeGridListeners, VxeGridProps, VxeTableEvents } from 'vxe-table'
import type { ValueSourceItem } from './type'
import { message } from 'ant-design-vue'
import { inject, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { editTreeNode } from '@/api/sys/graphtree'
import { ErrorHandle } from '@/common/common'
import { BasicTree } from '@/components/Tree/index.js'
import { transformResourceToTree } from './dataTransformer'

const props = defineProps<{
  quantityList: ValueSourceItem[]
  nodeInfo: Record<string, any>
  expandedKeys?: string[]
  selectedKeys?: string[]
}>()

const emit = defineEmits<{
  (e: 'update:expandedKeys', keys: string[]): void
  (e: 'update:selectedKeys', keys: string[]): void
}>()
const quantityMap = ref(new Map<string, string>())

const dynamicPageSize = ref(0)
const pagerVO = reactive({
  total: 0,
  currentPage: 1,
  pageSize: 1,
  pageSizes: [10],
})
const tableRef = ref<VxeGridInstance>()
const gridOptions = reactive<VxeGridProps>({
  border: true,
  height: '100%',
  pagerConfig: pagerVO,
  loading: false,
  rowConfig: {
    isCurrent: true,
    isHover: true,
    keyField: 'QuantityID',
  },
  radioConfig: {
    strict: false,
  },
  tooltipConfig: {
    showAll: true,
  },
  cellConfig: {
    height: 38,
  },
  headerCellConfig: {
    height: 38,
  },
  checkboxConfig: {
    reserve: true,
    showReserveStatus: true,
  },
  columns: [
    { type: 'radio', width: 60 },
    { field: 'QuantityID', title: '量ID', showOverflow: 'ellipsis' },
    { field: 'QuantityName', title: '量名称', showOverflow: 'ellipsis' },
    { field: 'QuantityTypeString', title: '量类型', width: 60 },
    { field: 'QuantityValue', title: '量值', width: 100 },
  ],
  data: [],
})

async function selectRowByQuantityId(quantityId: string) {
  const list = props.quantityList
  const index = list.findIndex(item => item.QuantityID === quantityId)
  if (index === -1) return

  const pageSize = pagerVO.pageSize
  const targetPage = Math.floor(index / pageSize) + 1

  // 1. 翻页
  pagerVO.currentPage = targetPage
  handlePageData() // 刷新当前页数据

  await nextTick() // 等待 DOM 渲染

  // 2. 再选中 radio
  const row = gridOptions.data!.find(r => r.QuantityID === quantityId)
  if (row) {
    tableRef.value?.setRadioRow(row)
  }
}

function handlePageData() {
  const { pageSize, currentPage } = pagerVO
  pagerVO.total = props.quantityList.length
  gridOptions.data = props.quantityList.slice((currentPage - 1) * pageSize, currentPage * pageSize)
}

function updatePageSize(size: number) {
  pagerVO.pageSize = size
  dynamicPageSize.value = size
  pagerVO.pageSizes = [...new Set([10, 15, 20, 50, 100, dynamicPageSize.value].sort((a, b) => a - b))]
  handlePageData()
}

const gridEvents: VxeGridListeners = {
  pageChange({ pageSize, currentPage }) {
    pagerVO.currentPage = currentPage
    pagerVO.pageSize = pageSize
    handlePageData()
  },
}
const selectedKeys = ref<string[]>(props.selectedKeys || [])

const setSelectRow = (key: string) => {
  selectRowByQuantityId(key)
}

const clearRadioRowEvent = () => {
  const $grid = tableRef.value
  if ($grid) {
    $grid.clearRadioRow()
  }
}
function handleSelectNode(_: string[], { node }: { node: any }) {
  if (node.isLeaf) {
    const quantityId = quantityMap.value.get(node.key)
    if (quantityId) {
      setSelectRow(quantityId)
      return
    }
    quantityMap.value.set(node.key, '')
    pagerVO.currentPage = 1
    handlePageData()
    clearRadioRowEvent()
  }
}

const radioChangeEvent: VxeTableEvents.RadioChange<ValueSourceItem> = ({ newValue }) => {
  const key = selectedKeys.value[0]
  if (!key) {
    clearRadioRowEvent()
    return message.error('请选择要关联到的节点！')
  }
  if (!newValue && quantityMap.value.has(key)) {
    quantityMap.value.delete(key)
    return
  }
  quantityMap.value.set(key, newValue.QuantityID)
}

const refreshTreeNode = inject<() => Promise<void>>('refreshTreeNode')

async function save() {
  try {
    const param = {
      ...props.nodeInfo,
      TreeNodeResData: {
        ...props.nodeInfo.TreeNodeResData,
        QuantityMap: Object.fromEntries(quantityMap.value),
      },
    }
    await editTreeNode(param)
    refreshTreeNode!()
    message.success('保存成功')
  } catch (err) {
    ErrorHandle(err)
  }
}

watch(() => props.nodeInfo, (newVal) => {
  quantityMap.value = new Map<string, string>(
    Object.entries(newVal.TreeNodeResData?.QuantityMap || {}),
  )
}, { immediate: true })

// 监听选中节点变化，同步到父组件
watch(selectedKeys, (newVal) => {
  emit('update:selectedKeys', newVal)
})

// 监听父组件传入的选中节点变化
watch(() => props.selectedKeys, (newVal) => {
  if (newVal && JSON.stringify(newVal) !== JSON.stringify(selectedKeys.value)) {
    selectedKeys.value = newVal
  }
})

// 组件挂载时，恢复表格的选中状态并滚动到选中的树节点
onMounted(async () => {
  // 如果有选中的节点，自动恢复表格的选中状态
  if (selectedKeys.value.length > 0) {
    const key = selectedKeys.value[0]
    const quantityId = quantityMap.value.get(key)
    if (quantityId) {
      await nextTick() // 等待表格渲染完成
      setSelectRow(quantityId)
    }
    // 滚动到选中的树节点
    await nextTick()
    const selectedNode = document.querySelector('.ant-tree-node-selected')
    if (selectedNode) {
      selectedNode.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }
})
</script>

<template>
  <div class="h-full">
    <div class="h-40px flex justify-end">
      <a-button type="primary" @click="save">保存</a-button>
    </div>

    <div class="h-[calc(100%-40px)] flex flex-row">
      <BasicTree
        v-model:selected-keys="selectedKeys"
        class="flex-shrink-0 w-[30%]"
        :tree-data="transformResourceToTree(nodeInfo.TreeNodeResData.ResourceData)"
        :expanded-keys="props.expandedKeys"
        @select="handleSelectNode"
        @update:expanded-keys="(keys) => emit('update:expandedKeys', keys)"
      />

      <div v-auto-page-size="{ callback: updatePageSize }" class="w-[70%] min-w-500px">
        <vxe-grid ref="tableRef" v-bind="gridOptions" v-on="gridEvents" @radio-change="radioChangeEvent" />
      </div>
    </div>
  </div>
</template>

<style scoped>
[data-theme='dark'] .vben-basic-tree {
  background-color: transparent;
}

:deep(.scrollbar__wrap--hidden-default) {
  scrollbar-width: thin;
}
</style>
