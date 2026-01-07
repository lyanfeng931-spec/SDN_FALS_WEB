<script setup lang="ts">
import type { QuantityState } from '@/api/sys/AmConfig/Amcfg'
import type { TreeNodeStateEnum } from '@/api/sys/system.model'
import type { TreeNode } from '@/views/powercomweb/datacfg/managecfg/components/types'
import type { CabinetT } from '@/views/powercomweb/monitorsystem/components/RoomMapContainer/useRoomSvg'
import { message } from 'ant-design-vue'
import { cloneDeep } from 'es-toolkit'
import { storeToRefs } from 'pinia'
import svgPanZoom from 'svg-pan-zoom'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { saveSvgImage } from '@/api/econf/econf'
import { getRealData } from '@/api/sys/AmConfig/Amcfg'
import { editTreeNode, getTreeNodeStates } from '@/api/sys/graphtree'
import { ErrorHandle } from '@/common/common'
import Icon from '@/components/Icon'
import { useNodePath } from '@/composables/useNodePath'
import { useGo } from '@/hooks/web/usePage'
import { flattenTree } from '@/store/modules/handlemanagecfgdata'
import { useSystemStore } from '@/store/modules/system'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { transformIdToPath } from '@/utils/pathIdTransform'
import { useDrawio } from '@/views/powercomweb/monitorsystem/components/RoomMapContainer/useDrawio'
import { clickDataset, TEMPLATE_NAME, useRoomSvg } from '@/views/powercomweb/monitorsystem/components/RoomMapContainer/useRoomSvg'

interface HTMLDataset {
  eaglename: string
  eaglesign: string
}

const props = defineProps<{
  nodeInfo: any
}>()
const emit = defineEmits<{
  toggleShowMode: []
}>()

// 子节点扁平化
const childNodes = computed<TreeNode[]>(() => flattenTree(cloneDeep(props.nodeInfo?.ChildTreeNodeExInfos ?? [])))

// SVG 引用和内容
const svgRef = ref<HTMLElement | null>(null)
// const svgContent = ref('')

// 系统颜色配置
const systemStore = useSystemStore()
const { colors } = storeToRefs(systemStore)
const { loadSvgContent, svgContent } = useRoomSvg()
const svgFilename = ref('')

// 监听 nodeInfo 变化，刷新 SVG
watch(
  () => props.nodeInfo?.TreeNodePictureFile,
  (newVal) => {
    svgFilename.value = newVal || TEMPLATE_NAME
    loadSvg(svgFilename.value)
  },
  { immediate: true },
)
// 加载 SVG
async function loadSvg(name = svgFilename.value) {
  svgFilename.value = name
  try {
    await loadSvgContent(name)
  } catch (error: any) {
    svgFilename.value = TEMPLATE_NAME
    message.error(error.message)
  }
}

// 定时器与节点 ID
let timer: number | undefined
let deviceIds: string[] = []
let quantityIds: string[] = []
let svgEl: SVGSVGElement | undefined | null
// 量状态映射到节点状态 (元组映射，索引 0 = 未 ack, 1 = 已 ack)
const quantityToNodeStateMap: Record<QuantityState, [keyof typeof TreeNodeStateEnum, keyof typeof TreeNodeStateEnum]> = {
  CLEAR: ['nsNormal', 'nsNormal'],
  HINT: ['nsHint', 'nsHintAck'],
  MINOR: ['nsMinor', 'nsMinorAck'],
  MAJOR: ['nsMajor', 'nsMajorAck'],
  CRITICAL: ['nsCritical', 'nsCriticalAck'],
  UNKNOWN: ['nsUnknown', 'nsUnknown'],
}

// 工具函数：根据量状态和 ack 获取节点状态
const getStateKeyFromQuantity = (quantity: QuantityState, ack: boolean) => quantityToNodeStateMap[quantity]?.[ack ? 1 : 0] ?? 'nsUnknown'

// 获取颜色
const getColor = (state: keyof typeof TreeNodeStateEnum) =>
  colors.value.find(s => s.TreeNodeState === state)?.TreeNodeStateColor

// 更新单个 SVG 元素
function updateElement(sign: string, state: keyof typeof TreeNodeStateEnum) {
  const color = getColor(state)
  if (!color) return

  const gEl = svgEl?.querySelector(`[data-eaglesign="${sign}"]`)
  if (!gEl) return

  gEl.querySelectorAll<HTMLElement>('[fill]').forEach((shape) => {
    shape.setAttribute('fill', color)
    shape.setAttribute('stroke', color)
    shape.style.setProperty('fill', color, 'important')
    shape.style.setProperty('stroke', color, 'important')
  })

  // 添加或移除闪烁
  const shouldBlink = state !== 'nsUnknown' && state !== 'nsNormal' && !state.includes('Ack')
  gEl.classList.toggle('blinking', shouldBlink)
}

// 更新所有节点状态
async function updateStates() {
  if (!svgEl || (!deviceIds.length && !quantityIds.length)) return

  const [{ result: deviceStates }, { result: quantityStates }] = await Promise.all([
    getTreeNodeStates({ DataSetID: localStorage.getItem('DataSetID'), TreeNodeIDs: deviceIds }),
    getRealData({ QuantityIDs: quantityIds }),
  ])

  // 更新量状态节点
  quantityStates.forEach((q) => {
    const state = getStateKeyFromQuantity(q.QuantityState, q.QuantityAlarmAckFlag)
    updateElement(q.QuantityID, state)
  })

  // 更新设备节点
  deviceStates.forEach(node => updateElement(node.TreeNodeRefObjectID, node.TreeNodeState))
}

let panZoom: ReturnType<typeof svgPanZoom> | null = null

// 监听 SVG 内容变化，获取节点 ID 并启动定时更新
watch(svgContent, async () => {
  await nextTick()
  svgEl = svgRef.value?.querySelector('svg')
  if (!svgEl) return
  // roomSvgStore.setSvg(svgEl)
  panZoom?.destroy()

  panZoom = svgPanZoom(svgEl, {
    zoomEnabled: true,
    panEnabled: true,
    controlIconsEnabled: false,
    mouseWheelZoomEnabled: true,
    dblClickZoomEnabled: false,
  })

  deviceIds = Array.from(svgEl.querySelectorAll('[data-eagletype="device"]'))
    .map(el => el.getAttribute('data-eaglesign'))
    .filter((sign): sign is string => !!sign)
    .map(sign => childNodes.value.find(item => item.TreeNodeRefObjectID === sign)?.TreeNodeID)
    .filter((id): id is string => !!id)
  quantityIds = Array.from(svgEl.querySelectorAll('[data-eagletype="quantity"]'))
    .map(el => el.getAttribute('data-eaglesign'))
    .filter((id): id is string => !!id)
  if (!deviceIds.length && !quantityIds.length) return

  updateStates()
  clearInterval(timer)
  timer = window.setInterval(updateStates, 60 * 1000)
})

onBeforeUnmount(() => {
  panZoom?.destroy()
})

// 监听颜色变化，重新刷新状态
watch(colors, () => updateStates(), { deep: true })

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})

const tooltipRef = ref<HTMLElement | null>(null)
const showTooltip = ref(false)
let tooltipRAF: number | null = null

const childNodesMap = computed(() => {
  const map = new Map<string, TreeNode>()
  childNodes.value.forEach((node) => {
    if (node.TreeNodeRefObjectID) map.set(node.TreeNodeRefObjectID, node)
    if (node.TreeNodeID) map.set(node.TreeNodeID, node)
  })
  return map
})
const oldOffset = ref<{ x: number, y: number }>({ x: 0, y: 0 })
const differenceOffset = ref<{ x: number, y: number }>({ x: 0, y: 0 })
function onMousemove(e: MouseEvent) {
  if (tooltipRAF) cancelAnimationFrame(tooltipRAF)
  tooltipRAF = requestAnimationFrame(() => {
    const tooltip = tooltipRef.value
    if (!tooltip) return
    const target = (e.target as HTMLElement).closest('[data-eaglename]') as HTMLElement
    if (!target) {
      showTooltip.value = false
      return
    }
    const data = target.dataset as unknown as HTMLDataset
    const tooltipText = data.eaglename || childNodesMap.value.get(data.eaglesign || '')?.TreeNodeName || ''
    // 这是误差修正后的tooltip显示
    if (tooltipText) {
      if (oldOffset.value.x === 0 && oldOffset.value.y === 0) oldOffset.value = { x: e.offsetX, y: e.offsetY }
      showTooltip.value = true
      tooltip.textContent = tooltipText
      if (e.offsetX < 30 && e.offsetY < 30) {
        let zzz = { x: 0, y: 0 }
        if (differenceOffset.value.x === 0 && differenceOffset.value.y === 0) differenceOffset.value = { x: e.offsetX, y: e.offsetY }
        else zzz = { x: differenceOffset.value.x - e.offsetX, y: differenceOffset.value.y - e.offsetY }
        tooltip.style.top = `${oldOffset.value.y - zzz.y}px`
        tooltip.style.left = `${oldOffset.value.x + 10 - zzz.x}px`
      } else {
        differenceOffset.value = { x: 0, y: 0 }
        tooltip.style.top = `${e.offsetY}px`
        tooltip.style.left = `${e.offsetX + 10}px`
        oldOffset.value = { x: e.offsetX, y: e.offsetY }
      }
    } else {
      showTooltip.value = false
    }

    // 这是原来的tooltip显示
    // if (tooltipText) {
    //   showTooltip.value = true
    //   tooltip.textContent = tooltipText
    //   tooltip.style.top = `${e.offsetY}px`
    //   tooltip.style.left = `${e.offsetX + 10}px`
    // } else {
    //   showTooltip.value = false
    // }
  })
}

// 点击跳转
const go = useGo()
function onClick(e: MouseEvent) {
  const target = (e.target as HTMLElement).closest('[data-eaglesign]') as HTMLElement
  if (!target) return
  const cabinetData: CabinetT = {
    eaglename: target.dataset.eaglename || '',
    eaglesign: target.dataset.eaglesign || '',
    eagletype: target.dataset.eagletype || '',
  }
  clickDataset(cabinetData)
  const targetNode = childNodes.value.find(item => item.TreeNodeRefObjectID === target.dataset.eaglesign || item.TreeNodeID === target.dataset.eaglesign)
  if (!targetNode) return
  e.stopPropagation()
  go(transformIdToPath(targetNode.TreeNodeID))
}

const TreeMenuRouteStore = getTreeMenuRouteStore()
const { getFullPathNames } = useNodePath()
async function save(content: string) {
  try {
    const name = svgFilename.value === 'room2DMapTemplate' ? getFullPathNames(props.nodeInfo.TreeNodeID) : svgFilename.value
    await saveSvgImage(`${name}.svg`, content)
    if (svgFilename.value === 'room2DMapTemplate') {
      await editTreeNode({ ...props.nodeInfo, TreeNodePictureFile: name }) // 同步修改到配置管理
      TreeMenuRouteStore.EditLocalMenageTreeInfo({ ...props.nodeInfo, TreeNodePictureFile: name }, 'Edit', props.nodeInfo.TreeNodeID)
    }
    loadSvg(name)
  } catch (error) {
    ErrorHandle(error)
  }
}

// Drawio 编辑
const { startEdit } = useDrawio(() => `/pwsvg/svg/${svgFilename.value}.svg`, props.nodeInfo, content => save(content))

const { serviceConfig } = useSystemStore()

async function resetSvgView() {
  await nextTick()
  panZoom?.resize()
  panZoom?.fit()
  panZoom?.center()
}

defineExpose({
  resetSvgView,
})
</script>

<template>
  <div class="w-full h-full">
    <a-dropdown v-if="svgContent" :trigger="['contextmenu']">
      <div class="w-full h-full cursor-pointer no-drag" @mousemove="onMousemove($event)" @click.stop="onClick($event)">
        <div ref="svgRef" class="w-full h-full svg-container" v-html="svgContent" />
        <div v-show="showTooltip" ref="tooltipRef" class="svg-tooltip">Tooltip内容</div>
      </div>
      <template #overlay>
        <a-menu>
          <a-menu-item key="1" @click="startEdit">
            <Icon icon="修改节点|svg" />
            编辑
          </a-menu-item>
        </a-menu>
      </template>
    </a-dropdown>

    <div v-show="serviceConfig.Is3DRoomShow" class="control-bar">
      <button @click.stop="emit('toggleShowMode')">
        <a-tooltip title="切换">
          <img src="@/assets/images/switch3DRoom.svg" alt="switch-3d-button">
        </a-tooltip>
      </button>
      <button @click="resetSvgView()">
        <a-tooltip title="还原">
          <img src="@/assets/images/复原.svg">
        </a-tooltip>
      </button>
    </div>
  </div>
</template>

<style scoped>
:deep(svg) {
  width: 100%;
  height: 100%;
}

.svg-tooltip {
  position: absolute;
  background-color: white;
  padding: 5px;
  color: black;
  box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.5);
}
</style>

<style>
/* 闪烁动画 */
@keyframes blink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

.svg-container .blinking [fill] {
  animation: blink 1s infinite ease-in-out;
}

.svg-container svg:active {
  cursor: grabbing;
}
</style>
