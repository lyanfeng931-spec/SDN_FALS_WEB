<script lang="ts" setup>
import { ArrowLeftOutlined, DatabaseOutlined, InfoCircleOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { computed, nextTick, ref, watch } from 'vue'
import fieldMappings from './fieldMappings'

defineOptions({
  name: 'PowerMapInfoDrawer',
})
const props = defineProps({
  open: { type: Boolean, required: true },
  info: { type: Object, required: true },
  highlightKey: { type: String, default: '' },
})
const emit = defineEmits(['close', 'openPowerQuery'])
const currentView = ref('rack')
const detailInfo = ref(null)
const itemRefs = ref(new Map())
const showPowerInfo = ref(true)
const U_HEIGHT = 20
const U_GAP = 1
const bayWidth = ref(165)
const RACK_EDGE_WIDTH = 10
const INDICATOR_WIDTH = 30
const UNUM_WIDTH = 20
const HOLE_WIDTH = 10
const EQUIPMENT_BAY_START_X = RACK_EDGE_WIDTH + INDICATOR_WIDTH + UNUM_WIDTH + HOLE_WIDTH
const EQUIPMENT_BLOCK_OFFSET = 10
const EXTERNAL_DEVICE_DOT_X = EQUIPMENT_BAY_START_X
const EXTERNAL_ENDPOINT_X = RACK_EDGE_WIDTH / 2
const setItemRef = (el, key) => {
  if (el) itemRefs.value.set(key, el)
}
watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      setTimeout(() => {
        const bayElement = document.querySelector('.equipment-bay')
        if (bayElement) {
          bayWidth.value = bayElement.clientWidth
        }
      }, 350)
    }
  },
)
const handleClose = () => {
  emit('close')
  setTimeout(() => {
    currentView.value = 'rack'
    detailInfo.value = null
  }, 300)
}
const showDetailView = (deviceData) => {
  detailInfo.value = deviceData
  currentView.value = 'detail'
}
const showRackView = () => {
  currentView.value = 'rack'
  detailInfo.value = null
}
watch(
  () => props.highlightKey,
  (newKey) => {
    if (newKey) {
      nextTick(() => {
        const element = itemRefs.value.get(newKey)
        if (element) element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      })
    }
  },
)
watch(
  () => props.info.id,
  () => {
    currentView.value = 'rack'
    detailInfo.value = null
  },
)
const isDeviceLoad = computed(() => props.info.type === 'DeviceLoad')
const isDeviceDC = computed(() => props.info.type === 'DeviceDC')
const showPowerQueryButton = computed(() => isDeviceLoad.value || isDeviceDC.value)

const handlePowerQuery = () => {
  emit('openPowerQuery', {
    type: props.info.type,
    deviceId: props.info.id,
  })
}

const drawerTitle = computed(() => {
  if (!isDeviceLoad.value) {
    return props.info.name || '对象信息'
  }
  return currentView.value === 'rack'
    ? props.info.name
    : detailInfo.value?.name || '设备详情'
})
const rackInfo = computed(() => {
  if (props.info.type !== 'DeviceLoad' || !props.info.unit_count) {
    return {
      summary: { total: 0, occupied: 0, available: 0 },
      equipments: [],
      wiringLines: [],
      endpointDots: [],
      pduOutputDots: [],
      pduOutputLabels: [],
      deviceInputDots: [],
    }
  }
  const totalU = props.info.unit_count
  const totalHeight = totalU * U_HEIGHT + (totalU - 1) * U_GAP
  let occupiedSlots = 0
  const wiringLines = []
  const endpointDots = []
  const pduOutputDots = []
  const pduOutputLabels = []
  const deviceInputDots = []
  const pduMap = new Map()
  const equipmentsData = (props.info.equipment || [])
    .map((eq) => {
      if (!eq.unit_number) return null
      const unitNumStr = String(eq.unit_number)
      const unitRange = unitNumStr.split('-').map(n => Number.parseInt(n.trim(), 10))
      const startU = Math.min(...unitRange)
      const endU = Math.max(...unitRange)
      const height = endU - startU + 1
      const position = startU - 1
      occupiedSlots += height
      const isPDU = eq.type === 'DevicePDU'
      const eqData = {
        name: eq.name,
        height,
        position,
        isPDU,
        inputCount: isPDU ? eq.pdu_input_capacity?.length || 0 : 0,
        outputCount: isPDU ? eq.pdu_output_capacity?.length || 0 : 0,
        raw: { ...eq },
      }
      if (isPDU) {
        pduMap.set(eq.id, eqData)
      }
      return eqData
    })
    .filter(Boolean)
  equipmentsData.forEach((equip) => {
    const eqHeightPx = equip.height * U_HEIGHT + (equip.height - 1) * U_GAP
    const eqBottomPx = equip.position * (U_HEIGHT + U_GAP)
    const powerSources = []
    if (Array.isArray(equip.raw.ps) && equip.raw.ps.length > 0) {
      equip.raw.ps.forEach((sourceInfo, index) => {
        let sourceTypeLabel = `电源 ${index + 1}`
        if (index === 0) sourceTypeLabel = '主用'
        if (index === 1) sourceTypeLabel = '备用'
        powerSources.push({
          type: `${sourceTypeLabel} (来自 ${sourceInfo.source_eq}:${sourceInfo.source_branch})`,
          source: sourceInfo.source_eq,
          port: sourceInfo.source_branch,
        })
      })
    }
    powerSources.forEach((ps, index) => {
      const sourcePDU = pduMap.get(ps.source)
      if (sourcePDU) {
        const portIndex = ps.port - 1
        if (portIndex >= 0 && portIndex < sourcePDU.outputCount) {
          const targetX
            = EQUIPMENT_BAY_START_X
              - EQUIPMENT_BLOCK_OFFSET
              + ((portIndex + 1) / (sourcePDU.outputCount + 1))
              * (bayWidth.value + 2 * EQUIPMENT_BLOCK_OFFSET)
          const startY = totalHeight - (eqBottomPx + eqHeightPx) + 5
          deviceInputDots.push({ x: targetX, y: startY, type: ps.type })
          const pduBottomPx = sourcePDU.position * (U_HEIGHT + U_GAP)
          const targetY = totalHeight - (pduBottomPx + 5)
          wiringLines.push({ path: `M ${targetX} ${startY} V ${targetY}` })
        }
      } else {
        const dotRelativeY = (eqHeightPx / (powerSources.length + 1)) * (index + 1)
        const dotBottomPx = eqBottomPx + dotRelativeY
        const startY = totalHeight - dotBottomPx
        deviceInputDots.push({ x: EXTERNAL_DEVICE_DOT_X, y: startY, type: ps.type })
        wiringLines.push({
          path: `M ${EXTERNAL_DEVICE_DOT_X} ${startY} H ${EXTERNAL_ENDPOINT_X}`,
        })
        endpointDots.push({ x: EXTERNAL_ENDPOINT_X, y: startY, source: ps.type })
      }
    })
    if (equip.isPDU) {
      for (let i = 0; i < equip.outputCount; i++) {
        const dotX
          = EQUIPMENT_BAY_START_X
            - EQUIPMENT_BLOCK_OFFSET
            + ((i + 1) / (equip.outputCount + 1)) * (bayWidth.value + 2 * EQUIPMENT_BLOCK_OFFSET)
        const dotBottomPx = eqBottomPx + 5
        const dotY = totalHeight - dotBottomPx
        pduOutputDots.push({ x: dotX, y: dotY, port: i + 1 })
        pduOutputLabels.push({ x: dotX, y: dotY - 10, text: i + 1 })
      }
    }
  })
  return {
    summary: { total: totalU, occupied: occupiedSlots, available: totalU - occupiedSlots },
    equipments: equipmentsData,
    wiringLines,
    endpointDots,
    pduOutputDots,
    pduOutputLabels,
    deviceInputDots,
  }
})

const uNumbers = computed(() => {
  if (!rackInfo.value) return []
  return Array.from(
    { length: rackInfo.value.summary.total },
    (_, i) => rackInfo.value.summary.total - i,
  )
})
const getMatrixRowCount = (arr) => {
  return Math.ceil((arr?.length || 0) / 10)
}

const displayableInfo = computed(() => {
  const dataToShow
    = isDeviceLoad.value && currentView.value === 'detail' ? detailInfo.value : props.info
  if (!dataToShow) return []
  const result = []
  const defaultIcon = InfoCircleOutlined
  const blacklistedKeys = new Set([
    'name',
    'three',
    'vue',
    'state',
    'position',
    'orderedKeys',
    'equipment',
    'unit_count',
    'pdu',
    'battery',
    'dc',
    'unit_number',
  ])
  const keysToIterate = dataToShow.orderedKeys || Object.keys(dataToShow)

  for (const key of keysToIterate) {
    if (blacklistedKeys.has(key)) continue

    if (key === 'ps') {
      const psValue = dataToShow[key]
      if (Array.isArray(psValue) && psValue.length > 0) {
        const formattedPsData = psValue.map((source, index) => ({
          path: `${index + 1}路`,
          eq: source.source_eq,
          branch: source.source_branch,
        }))
        const mapping = fieldMappings[key] || { label: key, icon: defaultIcon }
        result.push({
          key,
          label: mapping.label,
          value: formattedPsData,
          icon: mapping.icon,
          isPs: true,
        })
      }
      continue
    }

    let value = dataToShow[key]
    if (value === undefined || value === null || value === '') continue

    if (!Array.isArray(value)) {
      value = String(value)
    }
    const mapping = fieldMappings[key]
    result.push({
      key,
      label: mapping ? mapping.label : key,
      value,
      icon: mapping ? mapping.icon : defaultIcon,
    })
  }
  return result
})
</script>

<template>
  <a-drawer
    :visible="open"
    placement="right"
    width="400"
    :body-style="{ background: '#f0f2f5', color: '#333', padding: '24px' }"
    :header-style="{ background: '#fff', color: '#333', borderBottom: '1px solid #e8e8e8' }"
    @close="handleClose"
  >
    <template #title>
      <div class="drawer-title-wrapper">
        <div class="drawer-title-left">
          <a-tooltip v-if="showPowerQueryButton" title="负载电源查询">
            <a-button
              type="text"
              shape="circle"
              class="power-query-btn"
              @click="handlePowerQuery"
            >
              <SearchOutlined />
            </a-button>
          </a-tooltip>
        </div>
        <div class="drawer-title">
          <a-button
            v-if="isDeviceLoad && currentView === 'detail'"
            type="text"
            shape="circle"
            class="back-button"
            @click="showRackView"
          >
            <ArrowLeftOutlined />
          </a-button>
          <DatabaseOutlined />
          <span>{{ drawerTitle }}</span>
        </div>
      </div>
    </template>

    <div v-if="isDeviceLoad && currentView === 'rack'" class="u-positioning-panel">
      <div class="summary-info">
        <span>
          总U位: <strong>{{ rackInfo.summary.total }}U</strong>
        </span>
        <span>
          已占用: <strong class="occupied">{{ rackInfo.summary.occupied }}U</strong>
        </span>
        <span>
          剩余: <strong class="available">{{ rackInfo.summary.available }}U</strong>
        </span>
      </div>

      <div class="rack-wrapper">
        <div class="rack-assembly">
          <div class="rack-header">
            <div class="header-spacer" />
            <span class="header-title">前</span>
            <div class="power-switch-container">
              <span>显示电源</span>
              <a-switch v-model:checked="showPowerInfo" size="small" />
            </div>
          </div>

          <div class="rack-container">
            <div class="rack-frame-edge left" />
            <div class="indicator-column left">
              <div v-for="u in uNumbers" :key="`left-ind-${u}`" class="u-slot-segment">
                <svg class="indicator-svg" width="9" height="10" viewBox="0 0 8.66 10">
                  <polygon class="triangle-path" points="0,0 8.66,5 0,10" />
                </svg>
              </div>
            </div>
            <div class="u-number-column-left left">
              <div v-for="u in uNumbers" :key="`left-num-${u}`" class="u-slot-segment number-cell">
                {{ String(u).padStart(2, '0') }}
              </div>
            </div>
            <div class="mounting-hole-column-left left">
              <div v-for="u in uNumbers" :key="`left-hole-${u}`" class="u-slot-segment">
                <div class="hole-group">
                  <div class="hole" />
                  <div class="hole" />
                  <div class="hole" />
                </div>
              </div>
            </div>

            <div class="equipment-bay">
              <div v-for="u in rackInfo.summary.total" :key="`slot-${u}`" class="u-slot" />
              <div
                v-for="(equip, index) in rackInfo.equipments"
                :key="`equip-${index}`"
                class="equipment-block"
                :style="{
                  height: `calc(${equip.height} * var(--u-height) + ${
                    equip.height - 1
                  } * var(--u-gap))`,
                  bottom: `calc(${equip.position} * (var(--u-height) + var(--u-gap)))`,
                }"
                :title="equip.name"
                @click="showDetailView(equip.raw)"
              >
                <span class="equipment-name">{{ equip.name }}</span>
              </div>
            </div>

            <div class="mounting-hole-column-right right">
              <div v-for="u in uNumbers" :key="`right-hole-${u}`" class="u-slot-segment">
                <div class="hole-group">
                  <div class="hole" />
                  <div class="hole" />
                  <div class="hole" />
                </div>
              </div>
            </div>
            <div class="u-number-column-right right">
              <div v-for="u in uNumbers" :key="`right-num-${u}`" class="u-slot-segment number-cell">
                {{ String(u).padStart(2, '0') }}
              </div>
            </div>
            <div class="indicator-column right">
              <div v-for="u in uNumbers" :key="`right-ind-${u}`" class="u-slot-segment">
                <svg class="indicator-svg" width="9" height="10" viewBox="0 0 8.66 10">
                  <polygon class="triangle-path" points="8.66,0 0,5 8.66,10" />
                </svg>
              </div>
            </div>
            <div class="rack-frame-edge right" />

            <svg v-if="showPowerInfo" class="wiring-overlay">
              <path
                v-for="(line, index) in rackInfo.wiringLines"
                :key="`line-${index}`"
                :d="line.path"
                class="wiring-line"
              />
              <circle
                v-for="(dot, index) in rackInfo.pduOutputDots"
                :key="`pdu-out-dot-${index}`"
                :cx="dot.x"
                :cy="dot.y"
                r="3"
                class="power-dot pdu-output"
                :title="`输出端口 ${dot.port}`"
              />
              <text
                v-for="(label, index) in rackInfo.pduOutputLabels"
                :key="`pdu-label-${index}`"
                :x="label.x"
                :y="label.y"
                class="pdu-port-label"
              >
                {{ label.text }}
              </text>
              <g v-for="(dot, index) in rackInfo.deviceInputDots" :key="`dev-in-dot-${index}`">
                <circle :cx="dot.x" :cy="dot.y" r="3" class="power-dot device-input">
                  <title>{{ dot.type }}</title>
                </circle>
              </g>
              <g
                v-for="(dot, index) in rackInfo.endpointDots"
                :key="`ep-dot-${index}`"
                class="svg-interactive"
              >
                <circle :cx="dot.x" :cy="dot.y" r="3" class="power-dot-endpoint">
                  <title>{{ dot.source }}</title>
                </circle>
              </g>
            </svg>
          </div>
          <div class="rack-footer" />
        </div>
      </div>
    </div>

    <div v-else-if="displayableInfo.length" class="info-list">
      <div
        v-for="item in displayableInfo"
        :key="item.key"
        :ref="(el) => setItemRef(el, item.key)"
        class="info-item"
        :class="{ highlighted: item.key === highlightKey }"
      >
        <div class="info-item-label">
          <component :is="item.icon" v-if="item.icon" />
          <span>{{ item.label }}</span>
        </div>

        <div v-if="!item.isPs && !Array.isArray(item.value)" class="info-item-value">
          {{ item.value }}
        </div>

        <div v-else-if="item.isPs" class="ps-value-container">
          <div v-for="(line, index) in item.value" :key="index" class="ps-line">
            <span class="ps-path-number">{{ line.path }}</span>
            <span class="ps-eq-name">{{ line.eq }}</span>
            <span class="ps-branch-number">{{ line.branch }}</span>
          </div>
        </div>

        <div v-else-if="Array.isArray(item.value)" class="matrix-container" />
      </div>
    </div>
    <a-empty v-else description="无详细信息" />
  </a-drawer>
</template>

<style scoped>
  /* ... 其他样式保持不变 ... */
.drawer-title-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}
.drawer-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
}
.drawer-title-left {
  position: absolute;
  right: 40px;
  top: 50%;
  transform: translateY(-50%);
}
.power-query-btn {
  background: #fff !important;
  border: 1px solid #d9d9d9 !important;
  color: #333 !important;
  width: 32px;
  height: 32px;
}
.power-query-btn:hover {
  background: #f5f5f5 !important;
  color: #1890ff !important;
}
.back-button {
  margin-right: 8px;
  padding: 0;
  height: auto;
  border: none;
  font-size: 16px;
  line-height: 1;
}
.u-positioning-panel {
  --rack-frame-bg: #f5f7fa;
  --rack-side-bg-light: #f2f2f2;
  --rack-side-bg-medium: #d8d8d8;
  --rack-side-bg-dark: #bfbfbf;
  --rack-border-color: #dcdfe6;
  --hole-border-color: #b8b8b8;
  --equip-bg-start: #cce7ff;
  --equip-bg-end: #a0cfff;
  --equip-border-color: #79bbff;
  --text-color: #303133;
  --equip-text: #000;
  --u-height: 20px;
  --u-gap: 1px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
.summary-info {
  display: flex;
  justify-content: space-around;
  padding: 10px;
  background-color: #f0f2f5;
  border-radius: 6px;
  font-size: 14px;
}
.summary-info strong {
  font-size: 16px;
}
.summary-info .occupied {
  color: #fa541c;
}
.summary-info .available {
  color: #52c41a;
}
.rack-wrapper {
  padding: 4px;
  background-color: #fff;
  border: 1px solid var(--rack-border-color);
  border-radius: 4px;
}
.rack-assembly {
  display: flex;
  flex-direction: column;
}
.rack-header,
.rack-footer {
  height: 30px;
  background-color: var(--rack-side-bg-dark);
  display: flex;
  align-items: center;
  color: var(--text-color);
  font-weight: 600;
  margin-left: 10px;
  margin-right: 10px;
}
.rack-header {
  justify-content: space-between;
  padding: 0 10px;
}
.header-spacer,
.power-switch-container {
  flex: 1;
}
.header-title {
  flex: 1;
  text-align: center;
}
.power-switch-container {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  font-size: 12px;
  font-weight: normal;
}
.rack-footer {
  justify-content: center;
}
.rack-container {
  position: relative;
  display: grid;
  grid-template-columns: 10px 30px 20px 10px 1fr 10px 20px 30px 10px;
}
.rack-frame-edge {
  background-color: var(--rack-side-bg-light);
}
.u-slot-segment {
  height: var(--u-height);
  margin-bottom: var(--u-gap);
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: var(--text-color);
  line-height: var(--u-height);
}
.u-slot-segment:last-child {
  margin-bottom: 0;
}
.indicator-column {
  background-color: var(--rack-side-bg-medium);
}
.u-number-column-left {
  background-color: var(--rack-side-bg-dark);
  border-left: 0.5px solid #333;
}
.mounting-hole-column-left {
  background-color: var(--rack-side-bg-dark);
  border-right: 0.5px solid #333;
}
.u-number-column-right {
  background-color: var(--rack-side-bg-dark);
  border-right: 0.5px solid #333;
}
.mounting-hole-column-right {
  background-color: var(--rack-side-bg-dark);
  border-left: 0.5px solid #333;
}
.indicator-svg {
  width: 9px;
  height: 10px;
}
.triangle-path {
  fill: transparent;
  stroke: var(--text-color);
  stroke-width: 1;
}
.number-cell {
  position: relative;
  font-weight: 500;
  font-size: 8px;
}
.number-cell:not(:last-child)::after {
  content: '';
  position: absolute;
  bottom: calc(var(--u-gap) * -1);
  right: 0;
  width: 30%;
  height: var(--u-gap);
  background-color: white;
  z-index: 1;
}
.hole-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  width: 100%;
  padding: 1px 1px;
  box-sizing: border-box;
  justify-content: space-between;
}
.hole {
  width: 8px;
  height: 5px;
  background-color: white;
  border: 0.5px solid #333;
}
.equipment-bay {
  position: relative;
  background-color: #fff;
  border-left: 1px solid var(--rack-border-color);
  border-right: 1px solid var(--rack-border-color);
}
.u-slot {
  height: var(--u-height);
  border-bottom: 1px solid #f5f7fa;
  box-sizing: border-box;
  margin-bottom: var(--u-gap);
}
.u-slot:last-child {
  border-bottom: none;
}
.equipment-block {
  position: absolute;
  left: -10px;
  width: calc(100% + 20px);
  background: #a4d6ff;
  border: 0.5px solid #333;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  z-index: 10;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}
.equipment-block:hover {
  border: 1px solid #333;
  z-index: 11;
}
.equipment-name {
  font-size: 12px;
  font-weight: 500;
  color: var(--equip-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 10px;
}
.wiring-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: visible;
  z-index: 12;
}
.wiring-line {
  stroke: #595959;
  stroke-width: 1.5px;
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.power-dot {
  stroke: white;
  stroke-width: 0.5px;
}
.power-dot.pdu-output {
  fill: #fa541c;
}
.power-dot.device-input {
  fill: #8c8c8c;
}
.power-dot-endpoint {
  fill: #595959;
  transition: all 0.2s ease-in-out;
}
.svg-interactive {
  pointer-events: auto;
  cursor: pointer;
}
.svg-interactive:hover .power-dot-endpoint {
  fill: #1890ff;
  stroke: #ffffff;
  stroke-width: 1px;
  r: 5;
}
.pdu-port-label {
  font-size: 9px;
  fill: #000;
  font-weight: 500;
  text-anchor: middle;
  dominant-baseline: middle;
}
.info-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.info-item {
  display: flex;
  flex-direction: column;
  padding: 12px;
  background-color: #fff;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid transparent;
  transition: all 0.3s ease;
}
.info-item-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #888;
  margin-bottom: 8px;
}
.info-item-value {
  font-size: 16px;
  color: #333;
  font-weight: 500;
  word-break: break-all;
  white-space: pre-wrap;
}
.info-item.highlighted {
  background-color: #e6f7ff;
  border-color: #91d5ff;
  transform: scale(1.02);
}
.matrix-container {
  display: grid;
  grid-template-columns: 30px 1fr;
  grid-template-rows: auto 1fr;
  gap: 5px;
  margin-top: 8px;
}
.matrix-col-headers,
.matrix-row-headers {
  font-size: 12px;
  font-weight: 500;
  color: #555;
}
.matrix-col-headers {
  grid-column: 2 / 3;
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  text-align: center;
}
.matrix-row-headers {
  grid-row: 2 / -1;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  text-align: right;
  padding-right: 5px;
}
.matrix-grid {
  grid-column: 2 / 3;
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 4px;
}
.matrix-cell {
  aspect-ratio: 1 / 1;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 11px;
  color: #333;
  background-color: #e9ecef;
  border: 1px solid #dee2e6;
  border-radius: 3px;
  cursor: help;
}

/* --- 【核心修改区域】PS 字段美化样式 --- */
.ps-value-container {
  display: flex;
  flex-direction: column;
  gap: 8px; /* 每路电源之间的间距 */
}
.ps-line {
  display: flex;
  align-items: center;
  gap: 8px; /* 行内元素间距 */
  font-size: 14px;
  background-color: #f0f2f5;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  padding: 6px 10px;
}
.ps-path-number {
  background-color: #e8e8e8;
  color: #0a264c;
  padding: 3px 8px;
  border-radius: 4px;
  font-weight: bold;
  font-size: 14px;
}
.ps-eq-name {
  flex-grow: 1; /* 让设备ID占据多余空间 */
  background-color: #0a264c;
  color: white;
  padding: 3px 10px;
  border-radius: 12px; /* 改为胶囊形状 */
  font-size: 14px;
  font-weight: bold;
  min-width: 30px;
  text-align: center;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
}
.ps-branch-number {
  background-color: #0a264c;
  color: white;
  padding: 3px 10px;
  border-radius: 12px; /* 改为胶囊形状 */
  font-size: 14px;
  font-weight: bold;
  min-width: 30px;
  text-align: center;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
}
</style>
