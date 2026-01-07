<script setup lang="ts">
import type { VxeGridInstance, VxeGridListeners, VxeGridProps } from 'vxe-table'
import type { PIRelationIDInfo } from '@/api/sys/RPAcfg/type'
import type { TreeActionType } from '@/components/Tree'
import { cloneDeep } from 'es-toolkit'
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { getQuantityInfosFormIDs } from '@/api/sys/AmConfig/Amcfg'
import { getAllTreeNodes, getRelateQuantity } from '@/api/sys/graphtree'
import { ErrorHandle } from '@/common/common'
import { BasicTree } from '@/components/Tree'

interface CheckedVO {
  checked: string[]
  halfChecked: string[]
}

const props = withDefaults(defineProps<{
  relationInfos?: PIRelationIDInfo[]
}>(), {
  relationInfos: () => [],
})

const EXPAND_LEVEL = 2

const DataSetID = localStorage.getItem('DataSetID') ?? '0000'
const treeRef = ref<TreeActionType>()
const treeData = ref([])
// 获取树，只需要获取一次
async function getTree() {
  try {
    const { result } = await getAllTreeNodes(DataSetID)
    treeData.value = result

    nextTick(() => {
      treeRef.value?.filterByLevel(EXPAND_LEVEL)
    })
  } catch (err) {
    ErrorHandle(err)
  }
}

onMounted(() => {
  getTree()
})

const tableData = ref<any[]>([])
const tableRef = ref<VxeGridInstance>()
const treeSelectedKeys = ref<string[]>([])
const infos = ref<PIRelationIDInfo[]>(cloneDeep(props.relationInfos)) // 拷贝一份，保持单向数据流
const treeCheckState = ref<CheckedVO>({
  checked: [],
  halfChecked: [],
}) // checked为勾选的树节点ID,halfChecked用不到,只是定义一下

const dynamicPageSize = ref(0)
const pagerVO = reactive({
  total: 0,
  currentPage: 1,
  pageSize: 10,
  pageSizes: [10],
})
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
    { type: 'checkbox', width: 40 },
    { field: 'QuantityID', title: '量ID', showOverflow: 'ellipsis' },
    { field: 'QuantityName', title: '量名称', showOverflow: 'ellipsis' },
    { field: 'QuantityTypeString', title: '量类型', width: 60 },
  ],
  data: [],
})

watch(() => props.relationInfos, (newVal) => {
  reset()
  infos.value = cloneDeep(newVal)
  // 设置勾选的树节点
  treeCheckState.value.checked = newVal.filter(item => item.RelationIDType === 'TreeNodeID').map(item => item.RelationID)
  treeRef.value?.filterByLevel(EXPAND_LEVEL)
}, { immediate: true })

function handlePageData() {
  const { pageSize, currentPage } = pagerVO
  pagerVO.total = tableData.value.length
  gridOptions.data = tableData.value.slice((currentPage - 1) * pageSize, currentPage * pageSize)
}

function updatePageSize(size: number) {
  pagerVO.pageSize = size
  dynamicPageSize.value = size
  pagerVO.pageSizes = [...new Set([10, 15, 20, 50, 100, dynamicPageSize.value].sort((a, b) => a - b))]
  handlePageData()
}

async function getQuantityByTreeNodeID(id: string) {
  gridOptions.loading = true
  try {
    const { result } = await getRelateQuantity(DataSetID, id)
    if (!result.CUQuantityIDs.length) {
      tableData.value = []
      return
    }
    const QuantityIDs = result.CUQuantityIDs.map(item => item.QuantityID)
    const { result: list } = await getQuantityInfosFormIDs({ QuantityIDs })
    tableData.value = list
  } catch (err) {
    ErrorHandle(err)
  } finally {
    handlePageData()
    gridOptions.loading = false
  }
}

function addInfo(id: string) {
  infos.value.push({
    RelationIDType: 'TreeNodeID',
    DataSetID,
    RelationID: id,
    ISelect: false, // 这个表示是否手动选择量了
    QuantityIDs: [],
  })
}

function filterInfosById(id: string) {
  infos.value = infos.value.filter(item => item.RelationID !== id)
}

function handleCheck(_: CheckedVO, { node, checked }) {
  // 勾选节点时设置表格行选中状态
  if (node.TreeNodeID === treeSelectedKeys.value[0]) {
    tableRef.value?.setCheckboxRow(tableData.value, checked)
  }

  if (checked) {
    addInfo(node.TreeNodeID)
  } else {
    filterInfosById(node.TreeNodeID)
  }
}

async function handleSelect(_: string[], { node }) {
  pagerVO.currentPage = 1
  tableRef.value?.clearCheckboxReserve()
  treeSelectedKeys.value = [node.TreeNodeID]
  await getQuantityByTreeNodeID(node.TreeNodeID) // 选中的时候获取表格数据。注意：选中和勾选是两个不同的操作
  if (node.checked) {
    // 判断当前节点的ISelect
    // 如果当前节点勾选了，relationInfos 里 没有 或者 ISelect 为 false，表示表格数据需要全选
    const r = infos.value.find(item => item.RelationID === node.TreeNodeID)
    if (!r?.ISelect) {
      tableRef.value?.setCheckboxRow(tableData.value, true)
    } else if (r?.ISelect) {
      // true，表示表格数据需要根据 QuantityIDs 勾选
      const rowsToCheck = tableData.value.filter(row => r.QuantityIDs?.includes(row.QuantityID)) ?? []
      tableRef.value?.setCheckboxRow(rowsToCheck, true)
    }
  } else {
    // 选中的节点未勾选，直接把表格的勾选全部清空
    tableRef.value?.clearCheckboxRow()
  }
}

// 表格勾选行的数量
const tableCheckedCount = computed(() => {
  if (tableRef.value) {
    return tableRef.value.getCheckboxRecords().length + tableRef.value.getCheckboxReserveRecords().length
  }
  return 0
})

// 监听表格勾选的数量
watch(tableCheckedCount, (newVal) => {
  const id = treeSelectedKeys.value[0]
  if (newVal > 0) {
    // 勾选选中的树节点
    treeCheckState.value.checked = [...new Set([...treeCheckState.value.checked, id])]
    if (!infos.value.map(item => item.RelationID).includes(id)) {
      addInfo(id)
    }
  } else {
    // 取消勾选选中的树节点
    treeCheckState.value.checked = treeCheckState.value.checked.filter(item => item !== id)
    filterInfosById(id)
  }
})

const gridEvents: VxeGridListeners = {
  pageChange({ pageSize, currentPage }) {
    pagerVO.currentPage = currentPage
    pagerVO.pageSize = pageSize
    handlePageData()
  },
  // 表格勾选全部
  checkboxAll({ checked }) {
    tableRef.value?.setCheckboxRow(tableData.value, checked)
    const id = treeSelectedKeys.value[0]
    if (checked) {
      setInfoById(id)
    }
  },
  checkboxChange() {
    const id = treeSelectedKeys.value[0]
    setTimeout(() => {
      setInfoById(id, true, [...tableRef.value!.getCheckboxRecords().map(item => item.QuantityID), ...tableRef.value!.getCheckboxReserveRecords().map(item => item.QuantityID)])
    }, 10)
  },
}

function reset() {
  treeCheckState.value = { checked: [], halfChecked: [] }
  treeSelectedKeys.value = []
  tableData.value = []
  gridOptions.data = []
  tableRef.value?.clearAll()
}

const beforeRightClick: any = node => [
  { label: '选中当前及以下', handler: () => checkAllDescendant(node) },
  { label: '取消当前及以下', handler: () => uncheckAllDescendant(node) },
]

const isChecked = (id: string) => treeCheckState.value.checked.includes(id)

function setInfoById(id: string, ISelect = false, ids: string[] = []) {
  infos.value.forEach((item) => {
    if (item.RelationID === id) {
      item.ISelect = ISelect
      item.QuantityIDs = ids
    }
  })
}

function checkAllDescendant(node, key = 'TreeNodeID', childrenKey = 'ChildTreeNodeExInfos') {
  // 查找node的所有子节点,设置为勾选状态,对应的需要修改infos
  // 如果节点已经处于被勾选状态,重置infos中对应的item,否则push进去
  function dfs(n) {
    if (isChecked(n[key])) {
      setInfoById(n[key])
    } else {
      treeCheckState.value.checked.push(n[key])
      addInfo(n[key])
    }

    if (n[childrenKey]?.length) {
      n[childrenKey].forEach(child => dfs(child))
    }
  }
  dfs(node)
}

function uncheckAllDescendant(node, key = 'TreeNodeID', childrenKey = 'ChildTreeNodeExInfos') {
  const ids: string[] = []
  function dfs(n) {
    ids.push(n[key])

    if (n[childrenKey]?.length) {
      n[childrenKey].forEach(child => dfs(child))
    }
  }
  dfs(node)

  // 统一过滤一次
  treeCheckState.value.checked = treeCheckState.value.checked.filter(id => !ids.includes(id))

  // 同时处理关联信息
  ids.forEach(id => filterInfosById(id))
}

function getData() {
  return infos.value
}

defineExpose({
  getData,
})
</script>

<template>
  <div class="flex box h-full">
    <div class="flex-shrink-0 h-full overflow-auto min-w-300px">
      <BasicTree
        ref="treeRef"
        v-model:checked-keys="treeCheckState"
        v-model:selected-keys="treeSelectedKeys"
        :replace-fields="{
          children: 'ChildTreeNodeExInfos',
          title: 'TreeNodeName',
          key: 'TreeNodeID',
        }"
        check-strictly
        :tree-data="treeData"
        selectable
        checkable
        :before-right-click="beforeRightClick"
        @check="handleCheck"
        @select="handleSelect"
      />
    </div>

    <div v-auto-page-size="{ callback: updatePageSize }" class="min-w-500px">
      <vxe-grid ref="tableRef" v-bind="gridOptions" v-on="gridEvents" />
    </div>
  </div>
</template>

<style scoped>
[data-theme="dark"] .vben-basic-tree {
  background-color: transparent;
}

:deep(.scrollbar__wrap--hidden-default) {
  scrollbar-width: thin;
}
</style>
