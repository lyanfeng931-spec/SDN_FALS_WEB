<script lang="ts" setup>
import type { VxeTableInstance } from 'vxe-table'
import type { TreeNode } from '@/views/powercomweb/datacfg/managecfg/components/types'
import { cloneDeep } from 'es-toolkit'
import { computed, nextTick, ref, watch } from 'vue'
import { flattenTree } from '@/store/modules/handlemanagecfgdata'
import { useRoomMap } from '@/views/powercomweb/monitorsystem/components/RoomMapContainer/useRoomMap'
import { clickData, TEMPLATE_NAME, useRoomSvg } from '@/views/powercomweb/monitorsystem/components/RoomMapContainer/useRoomSvg'

const props = defineProps<{
  nodeInfo: any
}>()

const tableRef = ref<VxeTableInstance | null>(null)

const { svgContent, loadSvgContent } = useRoomSvg()
const { cabinetList } = useRoomMap(props.nodeInfo.TreeNodeID)
const tableData = ref<Array<{ eaglename: string, deviceNames: string, eaglesign: string }>>([])
watch(
  () => props.nodeInfo?.TreeNodePictureFile,
  async (newVal) => {
    await loadSvgContent(newVal || TEMPLATE_NAME)
  },
  { immediate: true },
)
// 子节点扁平化
const childNodes = computed<TreeNode[]>(() => flattenTree(cloneDeep(props.nodeInfo?.ChildTreeNodeExInfos ?? [])))
watch(
  // () => svgContent.value,
  // 等待svgContent和cabinetList都准备好
  [() => svgContent.value, () => cabinetList.value],
  async (newVal, _, onCleanup) => {
    if (!svgContent.value) return
    if (!cabinetList.value) return
    tableData.value = []
    const div = document.createElement('div')
    div.innerHTML = svgContent.value
    div.style.display = 'none'
    div.id = 'svg-parser-temp-div'
    document.body.appendChild(div)
    const svgEl = div.querySelector('svg')
    if (!svgEl) return
    const caibentList = Array.from(svgEl.querySelectorAll('[data-eagletype="cabinet"]'))
      .map(el => ({
        eaglesign: el.getAttribute('data-eaglesign'),
        eaglename: el.getAttribute('data-eaglename'),
      }))
      .filter((item): item is { eaglesign: string, eaglename: string | null } => !!item.eaglesign)
      .map((item) => {
        const cabinet = cabinetList.value.find(cab => cab.id === item.eaglesign)
        const equipmentNames = cabinet?.equipment
          ?.map(eq => eq.name)
          .filter((name): name is string => !!name) || []
        return {
          eaglename: item.eaglename || item.eaglesign, // 柜体名称
          deviceNames: equipmentNames.join('、') || '未找到对应机柜', // 设备名称字符串（用顿号分隔）
          // equipmentCount: equipmentNames.length, // 设备数量
          eaglesign: item.eaglesign, // 柜体ID（可选）
          // equipmentList: equipmentNames, // 设备名称数组（可选）
        }
      })
    const deviceList = Array.from(svgEl.querySelectorAll('[data-eagletype="device"]'))
      .map(el => ({
        eaglesign: el.getAttribute('data-eaglesign'),
        eaglename: el.getAttribute('data-eaglename'),
      }))
      .filter((item): item is { eaglesign: string, eaglename: string | null } => !!item.eaglesign)
      .map((item) => {
        const deviceNode = childNodes.value.find(node =>
          node.TreeNodeRefObjectID === item.eaglesign,
        )
        return {
          eaglename: item.eaglename || item.eaglesign,
          deviceNames: deviceNode?.TreeNodeName || '未找到对应设备',
          eaglesign: item.eaglesign,
        }
      })
    tableData.value = [...caibentList, ...deviceList]
    onCleanup(() => {
      const domDiv = document.getElementById('svg-parser-temp-div')
      if (domDiv) {
        document.body.removeChild(domDiv)
      }
    })
  },
  { immediate: false },
)

watch(
  () => clickData.value,
  async (newVal) => {
    if (!newVal?.eaglesign) return

    await nextTick()

    const table = tableRef.value
    if (!table) return

    // 1️⃣ 找到对应行
    const row = tableData.value.find(
      item => item.eaglesign === newVal.eaglesign,
    )

    if (!row) {
      console.warn('未在表格中找到对应机柜:', newVal.eaglesign)
      return
    }

    // 2️⃣ 清除之前的选中
    table.clearCurrentRow()

    // 3️⃣ 设置当前行（高亮）
    table.setCurrentRow(row)

    // 4️⃣ 滚动到该行（居中）
    table.scrollToRow(row)
  },
  { immediate: false },
)
</script>

<template>
  <div class="siteCount">
    <div class="tableTitle">
      <span />
      <span>机柜标识</span>
      <span />
    </div>
    <vxe-table
      ref="tableRef"
      :data="tableData"
      height="96%"
      row-key
      highlight-current-row
    >
      <vxe-column type="seq" width="50" />
      <vxe-column field="eaglename" title="机柜" width="50" />
      <vxe-column field="deviceNames" title="设备" />
    </vxe-table>
  </div>
</template>

<style scoped>
.siteCount {
  /* display: flex;
  flex-direction: column; */
  height: 100%;
  padding-right: 10px;
  /* overflow: hidden; */
}
.tableTitle {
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
</style>
