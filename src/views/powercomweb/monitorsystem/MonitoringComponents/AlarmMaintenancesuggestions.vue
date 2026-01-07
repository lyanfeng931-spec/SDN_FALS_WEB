<script lang="ts" setup>
import type { TableColumnsType } from 'ant-design-vue'
import type { ColumnProps } from 'ant-design-vue/lib/table'
import { useResizeObserver } from '@vueuse/core'
import { nextTick, onMounted, ref } from 'vue'
import { DelMilliseconds } from '@/common/common'
import { GetAlarmInfos } from '@/store/modules/handlemanagecfgdata'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'

const props = defineProps(['nodeInfo'])
let CurrentNodeInfo = '' as any
const TreeMenuRouteStore = getTreeMenuRouteStore()
TreeMenuRouteStore.$onAction(({ name, args }) => {
  if (name === 'setCoordinateNode' && args.length === 1) {
    setTimeout(() => {
      CurrentNodeInfo = TreeMenuRouteStore.getCoordinateNode
      generateMockData()
    }, 10)
  } else if (name === 'setWqralarmList') {
    setTimeout(() => {
      generateMockData()
    }, 10)
  }
})
const columns = ref<TableColumnsType>([
  { title: '序号', dataIndex: 'index', key: 'index', ellipsis: true, resizable: true },
  { title: '告警名称', dataIndex: 'name', key: 'name', ellipsis: true, resizable: true },
  { title: '详细信息', dataIndex: 'details', key: 'details', ellipsis: true, resizable: true },
  { title: '告警值', dataIndex: 'alarmValue', key: 'alarmValue', ellipsis: true, resizable: true },
  { title: '告警时间', dataIndex: 'time', key: 'time', ellipsis: true, resizable: true },
  { title: '诊断建议', dataIndex: 'diagnosisSuggestion', key: 'diagnosisSuggestion', ellipsis: true, resizable: true },
])
const paginatedData = ref([]) as any
let allData = [] as any // 存储所有数据的数组
let currentPage = 1 // 当前页码
let pageSize = 4// 每页显示的条目数

const containerRef = ref<HTMLElement | null>(null)

useResizeObserver(containerRef, () => {
  currentPage = 1
  pageSize = calculatePageSize()
  updatePaginatedData()
})

// 根据高度计算页面大小
function calculatePageSize(): number {
  const height = containerRef.value?.clientHeight || 200
  // 假设每行高度约为40px，减去标题行高度21px和一些边距
  const availableHeight = height - 21 - 10 // 减去标题和边距
  const rowHeight = 40 // 每行大约高度
  const calculatedPageSize = Math.floor(availableHeight / rowHeight)

  // 确保页面大小在合理范围内
  return Math.max(1, Math.min(calculatedPageSize, 20))
}

// 接收容器宽高
onMounted(() => {
  nextTick(async () => {
    // 这里需要调用一下获取告警然后保存到store(setAlarmlist)后面再获取就可以了
    await GetAlarmInfos(props.nodeInfo.DataSetID, props.nodeInfo.TreeNodeID)
    paginatedData.value = []
    CurrentNodeInfo = props.nodeInfo

    if (TreeMenuRouteStore.getWqralarmList.length > 0) {
      generateMockData()
    }
  })
})
function generateMockData() {
  allData = []
  paginatedData.value = []
  let Datalength = 100
  let alarmlist = [] as any
  let WqralarmList = [] as any
  if (CurrentNodeInfo.TreeNodeType == 'ntRoot') { // 根节点
    alarmlist = JSON.parse(JSON.stringify(TreeMenuRouteStore.getWqralarmList))
  } else {
    JSON.parse(JSON.stringify(TreeMenuRouteStore.getWqralarmList)).forEach((item) => {
      if (CurrentNodeInfo.TreeNodeID.length < item.TreeNodeID.length) {
        if (CurrentNodeInfo.TreeNodeID === item.TreeNodeID.substring(0, CurrentNodeInfo.TreeNodeID.length)) {
          alarmlist.push(item)
        }
      } else {
        if (item.TreeNodeID === CurrentNodeInfo.TreeNodeID
          || item.areaId === CurrentNodeInfo.TreeNodeID
          || item.deviceId === CurrentNodeInfo.TreeNodeID
          || item.roomId === CurrentNodeInfo.TreeNodeID
          || item.siteId === CurrentNodeInfo.TreeNodeID) {
          alarmlist.push(item)
        }
      }
    })
  }
  if (alarmlist.length > 0) {
    WqralarmList = alarmlist.sort((a, b) => {
      return b.QuantityAlarmTime.localeCompare(a.QuantityAlarmTime)
    })
  } else {
    return
  }
  if (WqralarmList.length > 100) {
    Datalength = 100
  } else {
    Datalength = WqralarmList.length
  }
  // 生成50条模拟数据
  for (let i = 0; i < Datalength; i++) {
    const { areaname, sitename, QuantityUnit, QuantityName, roomname, devicename } = WqralarmList[i]
    allData.push({
      index: i + 1,
      time: DelMilliseconds(WqralarmList[i].QuantityAlarmTime), // 使用当前时间作为示例，实际中应该是具体的时间戳
      name: QuantityName,
      details: formatDetails(areaname, sitename, roomname, devicename), // `[${areaname}][${sitename}][${roomname}][${devicename}][${QuantityName}]`,
      alarmValue: WqralarmList[i].QuantityAlarmValueString + QuantityUnit, // 随机生成告警值
      diagnosisSuggestion: '',
    })
  }
  updatePaginatedData() // 初始化分页数据
}
function formatDetails(areaname, sitename, roomname, devicename) {
  let name = ''
  if (areaname) {
    name += `[${areaname}]`
  }
  if (sitename) {
    name += `[${sitename}]`
  }
  if (roomname) {
    name += `[${roomname}]`
  }
  if (devicename) {
    name += `[${devicename}]`
  }
  return name
}
function updatePaginatedData() {
  const start = (currentPage - 1) * pageSize
  const end = currentPage * pageSize
  paginatedData.value = allData.slice(start, end)
}
function handleWheel(event) {
  event.preventDefault() // 阻止默认的滚动行为
  const { deltaY } = event // 获取滚动的距离
  if (deltaY < 0) {
    // 向上滚动，翻到上一页
    if (currentPage > 1) {
      currentPage--
    }
  } else {
    // 向下滚动，翻到下一页
    const totalPages = Math.ceil(allData.length / pageSize) // 总页码
    if (currentPage < totalPages) {
      currentPage++
    }
  }
  updatePaginatedData() // 更新分页数据
}

function handleResizeColumn(w: number, col: ColumnProps) {
  col.width = w
}
</script>

<template>
  <div ref="containerRef" class="w-full h-full siteCount">
    <div class="Echartitle">
      <span />
      <span>告警和检修建议</span>
      <span />
    </div>
    <div class="CustomTable no-drag" @wheel="handleWheel">
      <a-table
        class="DefaultTable"
        :data-source="paginatedData"
        :columns="columns"
        :pagination="false"
        row-key="id"
        size="middle"
        @resize-column="handleResizeColumn"
      />
    </div>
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

  background: linear-gradient(to bottom, #0a264d, #409eff);
  transition: background-color 0.5s ease;
  /* 背景色过渡效果 */
}

.Echartitle:hover {
  background: linear-gradient(to top, #0a264d, #40aeff);
}

.CustomTable {
  width: 100%;
  height: calc(100% - 21px);
  border-radius: 5px;
  overflow: auto;
  /* 允许内容滚动 */
  position: relative;
  background-color: rgba(255, 255, 255, 0.05);
  /* 用于定位滚动事件的容器 */
}

:deep(.DefaultTable .ant-table-tbody > tr > td) {
  padding: 9px 8px !important;
}
</style>
