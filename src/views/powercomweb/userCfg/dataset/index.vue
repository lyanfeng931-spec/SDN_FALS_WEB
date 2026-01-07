<script setup lang="tsx">
import type { VxePagerEvents } from 'vxe-pc-ui'
import type { VxeTableEvents, VxeTablePropTypes } from 'vxe-table'
import type { Dataset, Props } from './type'
import { message, Modal } from 'ant-design-vue'
import { onMounted, reactive, ref } from 'vue'
import { addDataSet, deleteDataSet, editDataSet, fetchDataSets } from '@/api/sys/user'
import editIcon from '@/assets/icons/修改节点.svg?raw'
import deleteIcon from '@/assets/icons/删除节点.svg?raw'
import addIcon from '@/assets/icons/添加节点.svg?raw'
import { ErrorHandle } from '@/common/common'
import { useModal } from '@/components/Modal'
import { getPrefixConfig } from '@/utils/vxeMenu'
import OperationModal from './OperationModal.vue'
import TreeClonePanel from './TreeClonePanel.vue'

const [register, { openModal, closeModal }] = useModal()
const menuConfig = reactive<VxeTablePropTypes.MenuConfig>({
  transfer: true,
  body: {
    options: [
      [
        { code: 'ADD', name: '添加数据集', prefixConfig: getPrefixConfig(addIcon) },
        { code: 'EDIT', name: '修改数据集', prefixConfig: getPrefixConfig(editIcon) },
        { code: 'DELETE', name: '删除数据集', prefixConfig: getPrefixConfig(deleteIcon) },
      ],
    ],
  },
})

const allList = ref<Dataset[]>([])
const menuClickEvent: VxeTableEvents.MenuClick<Dataset> = ({ row, menu }) => {
  if (menu.code !== 'DELETE') {
    openModal(true, { dataset: row, mode: menu.code, allList: allList.value })
  } else {
    Modal.confirm({
      title: '删除数据集',
      content: '确定删除吗？',
      class: 'tips-modal',
      onOk() {
        deleteDataset(row.DataSetID)
      },
    })
  }
}

async function deleteDataset(id: string) {
  try {
    await deleteDataSet({ DataSetID: id })
    getDataset()
  } catch (err) {
    ErrorHandle(err)
  }
}

const tableData = ref<Dataset[]>([])
const tableLoading = ref(false)
async function getDataset() {
  tableLoading.value = true
  try {
    const { result } = await fetchDataSets()
    allList.value = result
  } catch (error) {
    ErrorHandle(error)
  } finally {
    tableLoading.value = false
    handlePageData()
  }
}

onMounted(() => {
  getDataset()
})

async function onSave(data: Props) {
  try {
    if (data.mode === 'ADD') {
      await addDataSet(data.dataset)
    } else {
      await editDataSet(data.dataset)
    }
    await getDataset()
    closeModal()
  } catch (err) {
    ErrorHandle(err)
  }
}

const selectedData = ref<Dataset>()
const currentRowChangeEvent: VxeTableEvents.CurrentRowChange<Dataset> = ({ row }) => {
  if (row.DataSetID === '0000') {
    return message.info('该数据集禁止修改')
  }
  selectedData.value = row
}

const dynamicPageSize = ref(0)
const pageVO = reactive({
  total: 0,
  currentPage: 1,
  pageSize: 10,
})

function handlePageData() {
  const { pageSize, currentPage } = pageVO
  pageVO.total = allList.value.length
  tableData.value = allList.value.slice((currentPage - 1) * pageSize, currentPage * pageSize)
}

const pageChange: VxePagerEvents.PageChange = ({ type, pageSize, currentPage }) => {
  pageVO.pageSize = pageSize
  if (type === 'size') {
    pageVO.currentPage = 1
  } else {
    pageVO.currentPage = currentPage
  }
  handlePageData()
}
function updatePageSize(size: number) {
  pageVO.pageSize = size
  dynamicPageSize.value = size
  handlePageData()
}
</script>

<template>
  <div class="flex h-full">
    <div class="flex-grow">
      <div v-auto-page-size="{ callback: updatePageSize }" class="overflow-auto" style="height: calc(100vh - 80px - 48px);">
        <vxe-table
          stripe
          border="none"
          :menu-config="menuConfig"
          :loading="tableLoading"
          :tooltip-config="{ showAll: true }"
          :data="tableData"
          :cell-config="{ height: 38 }"
          :row-config="{ isCurrent: true }"
          @menu-click="menuClickEvent"
          @current-row-change="currentRowChangeEvent"
        >
          <vxe-column title="数据集ID" field="DataSetID" />
          <vxe-column title="数据集名称" field="DataSetName" />
          <vxe-column title="描述" field="DataSetDescribe" show-overflow="ellipsis" />
        </vxe-table>
      </div>
      <vxe-pager
        v-model:current-page="pageVO.currentPage"
        v-model:page-size="pageVO.pageSize"
        :total="pageVO.total"
        :page-sizes="[...new Set([10, 15, 20, 50, 100, dynamicPageSize].sort((a, b) => a - b))]"
        @page-change="pageChange"
      />
    </div>

    <TreeClonePanel class="w-[50%]" :selected-data="selectedData" />
    <OperationModal :on-save="onSave" @register="register" />
  </div>
</template>
