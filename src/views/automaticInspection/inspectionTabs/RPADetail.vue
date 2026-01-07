<script setup lang="ts">
import {
  ArrowLeftOutlined,
  CheckOutlined,
  CloseOutlined,
  DeleteOutlined,
  DownloadOutlined,
  SafetyCertificateFilled,
  WarningFilled,
} from '@ant-design/icons-vue'
import VueOfficeDocx from '@vue-office/docx'
import VueOfficeExcel from '@vue-office/excel'
import { message, Modal } from 'ant-design-vue'
import { cloneDeep } from 'es-toolkit'
import { computed, inject, ref, watch } from 'vue'
import { getHisPatrolInspectionJsonExcel } from '@/api/sys/RPAcfg/Rpacfg'
import { ErrorHandle } from '@/common/common'
import '@vue-office/docx/lib/index.css'
import '@vue-office/excel/lib/index.css'

const props = withDefaults(defineProps<{
  record?: Recordable
  audited?: number
  riskCount?: number
}>(), {
  record: () => ({}),
  audited: () => 0,
  riskCount: () => 0,
})
const emit = defineEmits(['back'])

const fileList = ref<string[]>(cloneDeep(props.record?.fileList || []))

const goBack = () => {
  emit('back')
}

const activeKey = ref('report')
const displayFilename = ref('')
const file = ref<Nullable<ArrayBuffer>>(null)

async function fetchFile(filename: string) {
  try {
    const res = await getHisPatrolInspectionJsonExcel(props.record.did, props.record.pid, filename)
    const buffer = await res.arrayBuffer()
    file.value = buffer
  } catch (error) {
    ErrorHandle(error)
  }
}

watch(() => props.record, (newVal) => {
  fileList.value = cloneDeep(newVal?.fileList || [])
  displayFilename.value = fileList.value[0]
  if (displayFilename.value) {
    fetchFile(displayFilename.value)
  } else {
    file.value = null
  }
}, { immediate: true })

function handleFileChange(value: string) {
  fetchFile(value)
}

type Rows = Record<number, { cells: Record<number, { text: number | string }> }>

const excelOptions = ref({
  showsheetbar: true,
  transformData: (workbookData: { rows: Rows }[]) => {
    workbookData.forEach((data) => {
      const rows: Rows = data?.rows ?? {}
      Object.values(rows).forEach((row) => {
        const cells = row.cells || {}
        Object.values(cells).forEach((cell) => {
          if (typeof cell.text === 'number') {
            const num = Math.floor(cell.text * 100) / 100
            if (!Number.isNaN(num)) {
              cell.text = num
            }
          }
        })
      })
    })
    return workbookData
  },
})
const fileType = computed(() => {
  if (!displayFilename.value) return ''
  const extension = displayFilename.value.split('.').pop()?.toLowerCase() ?? ''
  if (['docx', 'doc'].includes(extension)) return 'docx'
  if (['xlsx', 'xls', 'xisx'].includes(extension)) return 'xlsx'
  return 'unsupported'
})

const handleDownload = async () => {
  if (!displayFilename.value) {
    message.error('未找到报告文件，无法下载。')
    return
  }

  try {
    // // const response = await fetch(displayFilename.value)
    // if (!response.ok) {
    //   throw new Error('文件下载失败')
    // }
    if (!file.value) {
      message.error('文件数据未加载，无法下载。')
      return
    }
    const blob = new Blob([file.value])
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${props.record?.systemName || 'report'}.${fileType.value}` // 使用系统名 + 扩展名作为文件名
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  } catch (error) {
    message.error(`下载失败：${error.message}`)
  }
}

const deleteInspectionRecordFile = inject<(data: any) => Promise<void>>('deleteInspectionRecordFile')

async function confirmDelete() {
  try {
    await deleteInspectionRecordFile!({
      DataSetID: props.record?.did,
      PatrolInspectionID: props.record?.pid,
      HisPIDataFileNames: [displayFilename.value],
    })
    message.success('删除成功')
    // 删除fileList中的对应项
    fileList.value = fileList.value.filter(item => item !== displayFilename.value)
    if (fileList.value.length > 0) {
      displayFilename.value = fileList.value[0]
      fetchFile(displayFilename.value)
    } else {
      goBack()
    }
  } catch (error) {
    // ErrorHandle(error)
  }
}

const handleDelete = async () => {
  Modal.confirm({
    title: '确认删除吗?',
    content: `确定要删除报告文件吗？`,
    class: 'tips-modal',
    onOk: async () => {
      confirmDelete()
    },
  })
}

const reviewStateChange = inject<(data: any) => Promise<void>>('reviewStateChange')

const isAudited = ref<number>(props.audited)
watch(() => props.audited, (v) => {
  isAudited.value = v
})

const handleAuditStatusToggle = async () => {
  try {
    await reviewStateChange!({
      DataSetID: props.record?.did,
      PatrolInspectionID: props.record?.pid,
      CycleType: props.record?.CycleType,
      ReviewState: isAudited.value ? 0 : 1,
      ReviewTime: props.record?.date,
    })
    isAudited.value = isAudited.value ? 0 : 1 // now updates the local ref
    // console.log('🚀 ~ handleAuditStatusToggle ~ isAudited.value:', isAudited.value)
    message.success('审核状态更新成功')
  } catch (error) {
    ErrorHandle(error)
  }
}

// 模拟表格数据和列定义 (请根据实际情况调整)
// const dataSource = ref([])

// const columns = ref([
//   {
//     title: '风险ID',
//     dataIndex: 'id',
//     key: 'id',
//     width: 80,
//     align: 'center',
//   },
//   {
//     title: '告警名称',
//     dataIndex: 'alarmName',
//     key: 'alarmName',
//     width: 200,
//   },
//   {
//     title: '发生时间',
//     dataIndex: 'time',
//     key: 'time',
//     width: 180,
//   },
//   {
//     title: '风险等级',
//     dataIndex: 'status',
//     key: 'status',
//     width: 120,
//     slots: { customRender: 'status' }, // 假设有一个 slots 来渲染状态
//   },
// ])
</script>

<template>
  <div class="detail-page-wrapper dark-theme-scope">
    <div class="page-header">
      <div class="back-button" @click="goBack">
        <ArrowLeftOutlined class="back-icon" />
        <span>返回</span>
      </div>

      <div
        class="title-text"
        :title="`${record?.systemName} - ${record?.date}`"
      >
        <span>{{ record?.systemName }} （ {{ record?.date }}）</span>
        <a-select v-model:value="displayFilename" class="w-500px" @change="handleFileChange">
          <a-select-option v-for="item in fileList" :key="item" :value="item">{{ item.split(/[\\/]/).at(-1) }}</a-select-option>
        </a-select>
      </div>

      <a-button
        type="danger"
        :disabled="!fileList.length"
        @click="handleDelete"
      >
        <template #icon><DeleteOutlined /></template>
        删除
      </a-button>

      <a-button
        type="primary"
        :disabled="!fileList.length"
        @click="handleDownload"
      >
        <template #icon><DownloadOutlined /></template>
        下载
      </a-button>

      <div class="risk-count" :class="[riskCount > 0 ? 'has-risk' : 'no-risk']">
        <WarningFilled v-if="riskCount > 0" class="risk-icon" />
        <SafetyCertificateFilled v-else class="risk-icon" />
        <span>{{ riskCount > 0 ? `风险数量：${riskCount}` : "无风险" }}</span>
      </div>

      <a-button
        class="audit-status-tag" :class="[isAudited ? 'audited' : 'unaudited']"
        @click="handleAuditStatusToggle"
      >
        <CheckOutlined v-if="isAudited" />
        <CloseOutlined v-else />
        <span>{{ isAudited ? "已审核" : "未审核" }}</span>
      </a-button>
    </div>

    <div class="page-content">
      <!-- <a-tabs v-model:active-key="activeKey" class="dark-rpa-tabs" centered>
        <a-tab-pane key="report" tab="巡检报告" />
        <a-tab-pane key="alarms" tab="风险列表" />
        <template #rightExtra>
          <a-space v-if="activeKey === 'report'">
            <a-button
              type="primary"
              :style="{ backgroundColor: '#0a264c', borderColor: '#0a264c' }"
              @click="handleDownload"
            >
              <template #icon><DownloadOutlined /></template>
              下载
            </a-button>
          </a-space>
        </template>
      </a-tabs> -->

      <div v-if="activeKey === 'report'" class="viewer-container">
        <VueOfficeDocx
          v-if="fileType === 'docx'"
          :src="file"
          :options="{
            ignoreWidth: true,
          }"
          class="office-component-instance"
        />
        <VueOfficeExcel
          v-else-if="fileType === 'xlsx'"
          :src="file"
          :options="excelOptions"
          class="office-component-instance"
        />
        <div v-else class="unsupported-file">
          <p v-if="file">不支持的文件格式或文件路径错误。</p>
          <p v-else>未找到关联的巡检报告文件。</p>
        </div>
      </div>

      <!-- <div v-if="activeKey === 'alarms'" class="table-container">
        <a-table
          class="dark-rpa-table"
          :data-source="dataSource"
          :columns="columns"
          bordered
          size="small"
        />
      </div> -->
    </div>
  </div>
</template>

<style scoped>
/* ===================================================================
 * **原有布局样式**
 * =================================================================== */
.detail-page-wrapper {
  padding: 0;
  display: flex;
  flex-direction: column;
  height: 100%;
}
.page-header {
  padding: 12px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
}
.back-button {
  cursor: pointer;
  display: flex;
  align-items: center;
  font-size: 14px;
  transition: color 0.3s;
}
.back-icon {
  margin-right: 4px;
}
.title-text {
  flex-grow: 1;
  font-size: 18px;
  font-weight: bold;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.risk-count {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: bold;
}
.risk-count.has-risk {
  background-color: rgba(255, 179, 71, 0.15);
}
.risk-count.no-risk {
  background-color: rgba(113, 194, 107, 0.15);
}
.risk-icon {
  font-size: 16px;
}
.audit-status-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: bold;
  cursor: pointer;
}
.audit-status-tag .anticon {
  margin-right: 4px;
}
.page-content {
  flex-grow: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  /* padding: 0 24px; */
}
/* === 针对非 AntD 元素的基础样式调整 === */
.unsupported-file {
  padding: 40px;
  text-align: center;
  color: #b0c4de;
}
.viewer-container,
.table-container {
  /* margin-top: 16px; */
  flex-grow: 1;
  min-height: 0;
}
.viewer-container {
  position: relative;
}
.table-container {
  overflow: auto;
}
.office-component-instance {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: auto;
}

/* ===================================================================
 * **本次修改：将 AntD 样式限定在 .dark-rpa-tabs 和 .dark-rpa-table 下**
 * =================================================================== */

/* 1. 整体页面背景和默认文字颜色 */
.detail-page-wrapper {
  background-color: #0a264c; /* 主背景色 */
  color: #ffffff; /* 默认文字颜色 */
}

/* 2. 页面头部 (Page Header) 样式调整 */
.page-header {
  background-color: #0a264c; /* 次要背景色 */
  color: #ffffff;
}
.back-button {
  color: #b0c4de; /* 次要文字色/边框色 */
}
.back-button:hover {
  color: #ffffff;
}

/* 3. 风险数量标签颜色调整 */
.risk-count.has-risk {
  color: #ffb347; /* 风险：橙色 (Warning) */
}
.risk-count.no-risk {
  color: #71c26b; /* 无风险：绿色 (Success) */
}

/* 4. 审核状态标签颜色调整 */
.audit-status-tag.audited {
  background-color: #71c26b; /* 已审核：绿色 (Success) */
  color: #0a264c;
}
.audit-status-tag.unaudited {
  background-color: #ff7875; /* 未审核：红色 (Error) */
  color: #0a264c;
}

/* 5. 内容区域和容器样式调整 */
.viewer-container,
.table-container {
  /* 内容区使用次要背景色，边框使用次深色 */
  background-color: #0a264c;
  border: 1px solid #1d3d66;
}

/* 6. Ant Design Tabs 样式调整 (限定在 .dark-rpa-tabs 内) */

.dark-rpa-tabs :deep(.ant-tabs-nav) {
  background-color: #0a264c !important; /* 设置整个 Tabs 导航栏的底色 */
  border-bottom: none !important;
  margin-bottom: 0 !important;
}
.dark-rpa-tabs :deep(.ant-tabs-nav::before) {
  border-bottom: none !important;
}

.dark-rpa-tabs :deep(.ant-tabs-tab .ant-tabs-tab-btn) {
  color: #b0c4de !important; /* 非选中 tab 文字颜色：次要浅色 */
}

.dark-rpa-tabs :deep(.ant-tabs-tab:hover .ant-tabs-tab-btn) {
  color: #ffffff !important; /* hover 时文字颜色：白色 */
}

.dark-rpa-tabs :deep(.ant-tabs-tab-active .ant-tabs-tab-btn) {
  color: #ffffff !important; /* 选中 tab 文字颜色：白色 */
}

.dark-rpa-tabs :deep(.ant-tabs-tab) {
  padding: 10px 16px;
  margin: 0 !important;
  background-color: #1d3d66; /* 非选中 Tab 背景: 次深色 */
  border-color: #1d3d66;
  color: #b0c4de !important; /* 非选中 Tab 文字: 次要浅色 */
  transition: all 0.3s;
}
.dark-rpa-tabs :deep(.ant-tabs-tab:hover) {
  color: #ffffff !important;
  background-color: #0a264c !important;
  border-bottom: none !important;
  margin-bottom: 0 !important;
}
.dark-rpa-tabs :deep(.ant-tabs-tab-active) {
  background-color: #1d3d66; /* 选中 Tab 背景: 主背景色 */
  color: #ffffff;
}

/* 7. Ant Design Table 样式调整 (限定在 .dark-rpa-table 内) */
.dark-rpa-table :deep(.ant-table-container) {
  border: none !important; /* 移除表格整体外层边框的白色线条 */
}

/* 7.1 表格内容颜色和边框 */
.dark-rpa-table :deep(.ant-table) {
  background-color: #0a264c; /* 表格主体背景: 次要背景色 */
  color: #ffffff;
}
.dark-rpa-table :deep(.ant-table-cell) {
  color: #ffffff;
  border-color: #1d3d66 !important; /* 调整表格边框颜色 */
  background-color: transparent !important;
}

/* 7.2 表头样式 */
.dark-rpa-table :deep(.ant-table-thead > tr > th) {
  background-color: #1d3d66 !important; /* 表头背景: 次深色 */
  color: #ffffff;
  border-color: #1d3d66 !important;
}

/* 7.3 斑马纹/行背景 */
.dark-rpa-table :deep(.ant-table-tbody > tr:nth-child(even)) {
  background-color: rgba(255, 255, 255, 0.05) !important;
}

/* 7.4 Hover 状态 */
.dark-rpa-table :deep(.ant-table-tbody > tr:hover > td) {
  background-color: #1d3d66 !important; /* Hover 颜色: 次深色 */
}
</style>
