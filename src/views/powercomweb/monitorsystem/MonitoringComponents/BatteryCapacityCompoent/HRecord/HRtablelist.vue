<script lang="ts" setup>
import { message } from 'ant-design-vue'
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { batteryStartReport, getBatteryCapacityExcelReport, getBatteryCapacityReport } from '@/api/sys/AmConfig/Amcfg'
import { getRelateQuantity } from '@/api/sys/graphtree'
import { ErrorHandle } from '@/common/common'

const props = defineProps(['nodeInfo'])
const emit = defineEmits(['RecordHRbginfo'])
const ISget = ref(false)
const scrollY = ref(500)
let resizeObserver = null as any
const RefTable = ref(null) as any
const HRBGinfo = ref([]) as any
const pagination = ref({
  current: 1,
  pageSize: 20,
  defaultPageSize: 20,
  pageSizeOptions: ['20', '50', '75', '100'],
  showSizeChanger: true,
})
function handleChange(p) { // 当前节点量告警table分页
  // pagination.value.current = p.current;//当前也页码
  // pagination.value.pageSize = p.pageSize;//当前一页显示的数量
  if (p.pageSize !== pagination.value.pageSize) {
    pagination.value.current = 1
  } else {
    pagination.value.current = p.current
  }
  pagination.value.pageSize = p.pageSize
}
const BGTableColumn = ref([
  // {
  //   title: '前台站号',
  //   dataIndex: 'FsNumber',
  //   width: 40,
  //   ellipsis: true,
  //   align: 'center',
  // },
  {
    title: '日期',
    dataIndex: 'HRBGTime',
    width: 50,
    ellipsis: true,
    align: 'center',
    defaultSortOrder: 'descend',
    sorter: {
      compare: (a, b) => a.HRBGTime.localeCompare(b.HRBGTime),
      multiple: 3,
    },
  },
  {
    title: '报告名称1',
    dataIndex: 'HRBGName',
    width: 0,
    ellipsis: true,
    align: 'center',
  },
  {
    title: '电池组组号',
    dataIndex: 'DCZName',
    width: 50,
    ellipsis: true,
    align: 'center',
  },
  {
    title: '下载',
    dataIndex: 'HRBGAction',
    width: 20,
    ellipsis: true,
    align: 'center',
  },
])
const BGTableData = ref([]) as any
let HRBGRecord = [] as any
let FsNumber = ''
let RecordBGName = ''
onMounted(() => {
  nextTick(() => {
    FsNumber = props.nodeInfo.TreeNodeResData.EpolicyResourceinfo.HRStationID
    RecordBGName = `${props.nodeInfo.TreeNodeName}_` || ''
    getStartHRRecoed()
  })
  resizeObserver = new ResizeObserver((entries) => {
    const { width, height } = entries[0].contentRect
    scrollY.value = height
  })
  resizeObserver.observe(RefTable.value)
})
onBeforeUnmount(() => {
  resizeObserver.disconnect()
})

async function getTreeNodeRelateQuantity() {
  const { result } = await getRelateQuantity(props.nodeInfo.DataSetID, props.nodeInfo.TreeNodeID)
  return result.CUQuantityIDs as Array<{ CUID: string }>
}

async function getCUID() {
  const data = await getTreeNodeRelateQuantity()
  const countMap = new Map<string, number>()
  for (const item of data) {
    countMap.set(item.CUID, (countMap.get(item.CUID) || 0) + 1)
  }

  let maxId = ''
  let maxCount = 0

  for (const [id, count] of countMap.entries()) {
    if (count > maxCount) {
      maxCount = count
      maxId = id
    }
  }

  return maxId
}

// 根据前台站号 获取报告列表
async function GetCapacityReport() {
  pagination.value.current = 1
  pagination.value.pageSize = 20
  getBatteryCapacityReport({ id: await getCUID() }).then((res) => {
    BGTableData.value = []
    const FinallResult = res.result
    if (FinallResult.length == 0) {
      message.info('当前设备没有核容报告')
    } else { // 填充核容报告列表
      FinallResult.sort((a, b) => {
        const dateA = new Date(a.Header.StartTime)
        const dateB = new Date(b.Header.StartTime)
        return dateB - dateA
      })
      HRBGRecord = FinallResult
      for (let i = 0; i < FinallResult.length; i++) {
        BGTableData.value.push(
          {
            key: i + 1,
            HRBGTime: ChangeDate(FinallResult[i].FileName.replace('HRRecord_', '')),
            HRBGName: FinallResult[i].FileName,
            DCZName: FinallResult[i].Header.DevInfo.Group,
            FsNumber,
          },
        )
        if (i == FinallResult.length - 1) {
          HRBGinfo.value = HRBGRecord[0]
          state.selectedRowKeys = []
          if (BGTableData.value.length > 0) {
            emit('RecordHRbginfo', HRBGinfo.value)
            state.selectedRowKeys.push(BGTableData.value[0].key)
          }
        }
      }
    }
  }).catch((err) => {
    ErrorHandle(err)
  })
}
// 转换日期
function ChangeDate(str) {
  const dateRegex = /(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/
  const matches = str.match(dateRegex)
  // 创建日期对象
  const year = Number.parseInt(matches[1])
  const month = Number.parseInt(matches[2])
  const day = Number.parseInt(matches[3])
  const hour = Number.parseInt(matches[4])
  const minute = Number.parseInt(matches[5])
  const second = Number.parseInt(matches[6])
  const date = new Date(year, month - 1, day, hour, minute, second)

  // 格式化日期为年月日时分秒的格式
  const formattedDate = `${date.getFullYear()}-${
    (`0${date.getMonth() + 1}`).slice(-2)}-${
    (`0${date.getDate()}`).slice(-2)} ${
    (`0${date.getHours()}`).slice(-2)}:${
    (`0${date.getMinutes()}`).slice(-2)}:${
    (`0${date.getSeconds()}`).slice(-2)}`

  return formattedDate
}

// 根据报告名称 获取具体报告内容数据
function GetExcelReport(record) {
  for (let i = 0; i < HRBGRecord.length; i++) {
    if (record.HRBGName == HRBGRecord[i].FileName) {
      HRBGinfo.value = HRBGRecord[i]
      emit('RecordHRbginfo', HRBGinfo.value)
      break
    }
  }
}
function rowClick(record) {
  return {
    onClick: (event) => {
      // 根据record的里面的文件名和前台站号
      selectRow(record)
      GetExcelReport(record)
      // DownLoad.value = `/Battery/GetBatteryCapacityExcelReport?id=${FsNumber}&filename=${record.HRBGName}`
    },
  }
}
// 下载报告
let ISLoadCurrentBG = true as any// 判断当前报告是否下载完成
async function DownCKHRBGAO(record) { // 调用下载接口
  if (ISLoadCurrentBG == false) {
    message.warning(
      {
        content: '请先等待当前报告下载完成后在下载其他报告！！!',
        key: '1',
        style: {
          marginTop: '20vh',
        },
      },
    )
    return
  }
  ISLoadCurrentBG = false
  // console.log(FsNumber,record.HRBGName)
  let list = [] as any
  list = JSON.parse(localStorage.getItem('ExcelInfo'))
  message.loading(
    {
      content: '正在下载请稍等。。。',
      key: '1',
    },
  )
  const id = await getCUID()
  getBatteryCapacityExcelReport({ id, filename: record.HRBGName, list })
    .then((res) => {
      const blob = new Blob([res], { type: res.type })
      // 创建下载链接
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      if (RecordBGName === '') {
        link.download = `${record.HRBGName}.xlsx`
      } else {
        link.download = `${RecordBGName + record.HRBGName.replace('_HRRecord', '')}.xlsx`
      }

      // 触发点击链接的操作
      link.click()
      // 清除临时资源
      // URL.revokeObjectURL(link.href);
      // document.body.removeChild(link);
      // 在下载完成后执行移除操作
      setTimeout(() => {
      // 清除临时资源
        URL.revokeObjectURL(link.href)
        // 移除链接元素
        link.remove()
        ISLoadCurrentBG = true
      }, 1500) // 延迟1秒执行移除操作
    })
    .catch((err) => {
      ISLoadCurrentBG = true
      ErrorHandle(err)
    })
  // }
}
const state = reactive({
  selectedRowKeys: [],
}) as any
const rowSelection = computed(() => {
  return {
    // getCheckboxProps: () => ({
    //   style: { display: 'none',width:'10px' },
    // }),
    hideSelectAll: true,
    columnWidth: 10,
    selectedRowKeys: state.selectedRowKeys,
    onChange: (selectedRowKeys, record) => {
      state.selectedRowKeys = []
      state.selectedRowKeys = [selectedRowKeys[selectedRowKeys.length - 1]]
      GetExcelReport(record[record.length - 1])
    },
  }
})
function selectRow(record: any) {
  state.selectedRowKeys = []
  state.selectedRowKeys.push(record.key)
}
async function getStartHRRecoed() {
  // if (FsNumber == '') {
  //   message.error({ content: '核容报告获取失败,未在配置管理中配置前台站号', key: '1' })
  //   return
  // }
  ISget.value = true
  message.loading({ content: '报告获取中。。。。。。。', key: '1' })
  batteryStartReport({ id: await getCUID() }).then(() => {
    GetCapacityReport()
    message.success({ content: '报告获取成功', key: '1' })
    RestButton()
  }).catch((err) => {
    message.destroy()
    ErrorHandle(err)
    RestButton()
  })
}
function RestButton() {
  setTimeout(() => {
    ISget.value = false
    message.destroy()
  }, 1300)
}
function getHRRecoedlist() {
  // GetCapacityReport()
}
</script>

<template>
  <!-- <div style="width:20%;height:3%;">
    <a-button :disabled="ISget" type="primary" @click="getStartHRRecoed()">
      获取报告
    </a-button>
  </div> -->
  <div class="DefaultTable" style=" display: flex;flex-direction: column;height:100%">
    <div ref="RefTable" style="width:100%;height:95%">
      <a-dropdown :trigger="['contextmenu']">
        <div>
          <a-table
            :columns="BGTableColumn"
            :data-source="BGTableData"
            :pagination="pagination"
            :scroll="{ y: scrollY - 200 }"
            :custom-row="rowClick"
            :row-selection="rowSelection"
            size="small"
            :style="{ height: `${scrollY - 10}px` }"
            @change="handleChange"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.dataIndex === 'HRBGAction'">
                <a @click="DownCKHRBGAO(record)">下载</a>
              </template>
            <!-- <template v-if="column.dataIndex=== 'HRBGAction'"><a :href="DownLoad">下载</a></template> -->
            </template>
          </a-table>
        </div>
        <template #overlay>
          <a-menu>
            <a-menu-item key="1" @click="getStartHRRecoed()">重新获取报告列表</a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </div>
  </div>
</template>

<style scoped>
:deep(.ant-table-pagination.ant-pagination) {
  flex-flow: nowrap;
}

:deep(.ant-pagination.mini .ant-pagination-item) {
  min-width: 20px;
  width: 20px;
  height: 20px;
  line-height: 20px;
}

:deep(.ant-pagination.mini .ant-pagination-prev) {
  min-width: 20px;
  width: 20px;
  height: 20px;
  line-height: 20px;
}
:deep(.ant-pagination.mini .ant-pagination-next) {
  min-width: 20px;
  width: 20px;
  height: 20px;
  line-height: 20px;
}
:deep(.ant-pagination-item a) {
  padding: 0;
}
:deep(.ant-pagination-options) {
  height: 20px;
  line-height: 20px;
}
:deep(.ant-select-single.ant-select-sm:not(.ant-select-customize-input) .ant-select-selector) {
  height: 20px;
}
</style>
