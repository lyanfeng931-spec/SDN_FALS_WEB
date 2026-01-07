<script setup lang="ts">
import type { BBox } from '@antv/l7'
import type { TreeNodeState } from '@/api/sys/graphtree'
import { anchorType, LineLayer, Marker, PolygonLayer, Scene } from '@antv/l7'
import { MapLibre } from '@antv/l7-maps'
import * as turf from '@turf/turf'
import { message } from 'ant-design-vue'
import { compact } from 'es-toolkit'
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { getTreeNodeStates } from '@/api/sys/graphtree'
import { ErrorHandle, optionsStationVoltageLevel } from '@/common/common'
import { useGo } from '@/hooks/web/usePage'
import { devUrl, isDevMode } from '@/utils/env'
import { transformIdToPath } from '@/utils/pathIdTransform'
import 'maplibre-gl/dist/maplibre-gl.css'

const props = defineProps<{ nodeInfo: any }>()

const emit = defineEmits<{
  changeViewMode: [mode: string]
}>()

const DataSetID = localStorage.getItem('DataSetID')

const stations = computed(() => findStations(props.nodeInfo)) // 当前节点下所有站点
function findStations(node: any): any[] {
  let result: any[] = []

  if (node.TreeNodeType === 'ntStation') {
    result.push(node)
  }

  if (node?.ChildTreeNodeExInfos?.length) {
    for (const child of node.ChildTreeNodeExInfos) {
      result = result.concat(findStations(child))
    }
  }

  return result
}
const stationsState = ref<TreeNodeState[]>([])
async function fetchStationsState() {
  try {
    const ids = stations.value.map(item => item.TreeNodeID)
    const { result } = await getTreeNodeStates({ DataSetID, TreeNodeIDs: ids })
    stationsState.value = result
  } catch (err) {
    ErrorHandle(err)
  }
}

const mapContainerRef = ref(null)
let scene: Scene
const stationMarkers = ref<Marker[]>([])
const allStationData = computed(() => stations.value.map(item => ({
  key: item.TreeNodeID,
  name: item.TreeNodeName,
  point: {
    lng: item.TreeNodeDisplayTypeData.CenterPoint[0] ?? 0,
    lat: item.TreeNodeDisplayTypeData.CenterPoint[1] ?? 0,
  },
  alarmState: getAlarmState(item.TreeNodeID),
  voltage: item.TreeNodeResData.EpolicyResourceinfo?.VoltageLevel?.replace(/KV|kv|Kv/, 'kV'),
  region: item.TreeNodeDisplayTypeData?.StatinMap,
  // testState: '未核容', // 预留
})))

function getAlarmState(key: string) {
  const state = stationsState.value.find(s => s.TreeNodeID === key)?.TreeNodeState
  if (!state) return 'unknown'
  return state === 'nsNormal' ? 'normal' : state === 'nsUnknown' ? 'unknown' : 'alarm'
}

type Station = (typeof allStationData.value)[number]

const filters = reactive({
  region: 'all',
  voltage: 'all',
  alarm: 'all',
  // testing: 'all',
})

const filteredStations = computed(() => allStationData.value.filter((station) => {
  const regionMatch = filters.region === 'all' || filters.region.includes(station.region)
  const voltageMatch = filters.voltage === 'all' || station.voltage === filters.voltage
  const alarmMatch = filters.alarm === 'all' || station.alarmState === filters.alarm
  return regionMatch && voltageMatch && alarmMatch
}))

watch(filteredStations, (newStations) => {
  if (!scene?.loaded) return
  stationMarkers.value.forEach(marker => marker?.remove())
  stationMarkers.value = []
  createMarkersForStations(newStations)
})

const go = useGo()

function createMarkersForStations(stations: Station[]) {
  stations.forEach((station) => {
    const container = document.createElement('div')
    container.className = 'station-marker-container'
    const statusIconsContainer = document.createElement('div')
    statusIconsContainer.className = 'status-icons-container'

    if (station.alarmState === 'alarm') {
      const alarmIcon = document.createElement('img')
      alarmIcon.className = 'status-icon'
      alarmIcon.src = '/icons/alarm.png'
      statusIconsContainer.appendChild(alarmIcon)
    }
    // 预留
    // if (station.testState === '正在核容') {
    //   const testIcon = document.createElement('img')
    //   testIcon.className = 'status-icon'
    //   testIcon.src = '/icons/capacity.png'
    //   statusIconsContainer.appendChild(testIcon)
    // }
    const label = document.createElement('div')
    label.className = 'station-label'
    label.textContent = station.name
    label.addEventListener('click', () => go(transformIdToPath(station.key)))
    const icon = document.createElement('img')
    icon.className = 'station-marker-icon'
    if (station.alarmState === 'unknown') {
      icon.classList.add('unknown-state')
    }
    icon.src = '/icons/map-marker.png'
    icon.style.width = icon.style.height = '24px'
    container.appendChild(statusIconsContainer)
    container.appendChild(label)
    container.appendChild(icon)
    if (station.point.lat > -90 && station.point.lat < 90) {
      const stationMarker = new Marker({ element: container, anchor: anchorType.BOTTOM }).setLnglat(station.point)
      scene.addMarker(stationMarker)
      stationMarkers.value.push(stationMarker)
    } else {
      message.error(`站点"${station.name}"的纬度值不处于[-90,90]: ${station.point.lat}，请检查站点坐标配置。`)
    }
  })
}

async function fetchMapJson() {
  const file = props.nodeInfo.TreeNodeDisplayTypeData?.FileName
  try {
    const response = await fetch(`/map/${file}.json`)
    const res = await response.json()
    return res
  } catch {
    message.error(`地图文件不存在，请检查文件路径: /map/${file}.json:`)
    return null
  }
}

let bounds: BBox // 保存一下初始状态

function initMap() {
  if (mapContainerRef.value) {
    const localTileUrl = `${isDevMode() ? devUrl() : location.origin}/output_xyz/{z}/{x}/{y}.png`
    scene = new Scene({
      id: mapContainerRef.value,
      logoVisible: false,
      map: new MapLibre({
        style: {
          version: 8,
          // glyphs: 'http://10.10.25.251:8888/fonts/{fontstack}/{range}.pbf',
          name: 'Local Raster Tiles',
          sources: {
            'local-raster-tiles': {
              type: 'raster',
              tiles: [localTileUrl],
              tileSize: 256,
            },
          },
          layers: [
            {
              id: 'background',
              type: 'background',
              paint: { 'background-color': '#f0f0f0' },
            },
            {
              id: 'simple-tiles',
              type: 'raster',
              source: 'local-raster-tiles',
              minzoom: 0,
              maxzoom: 18,
            },
          ],
        },
        center: [116.3974, 39.9092],
        zoom: 10,
        pitch: 0,
        renderWorldCopies: false,
      }),
    })
    scene.on('loaded', async () => {
      const allFeatures: any[] = []
      const regionColors = [
        '#1E90FF',
        '#228B22',
        '#DAA520',
        '#FF4500',
        '#9400D3',
      ]
      let colorIndex = 0

      // 提取文件名（去掉路径和扩展名）
      const geoJsonData = await fetchMapJson()

      if (geoJsonData?.features?.length > 0) {
        allFeatures.push(...geoJsonData.features)

        const color = regionColors[colorIndex % regionColors.length]
        colorIndex++

        const fillLayer = new PolygonLayer({})
          .source(geoJsonData)
          .shape('fill')
          .color(color)
          .style({ opacity: 0.1 })

        const lineLayer = new LineLayer({})
          .source(geoJsonData)
          .shape('line')
          .color(color)
          .size(1.5)
          .style({ opacity: 1.0 })

        scene.addLayer(fillLayer)
        scene.addLayer(lineLayer)
      }

      if (allFeatures.length > 0) {
        const featureCollection = turf.featureCollection(allFeatures)
        bounds = turf.bbox(featureCollection)
        scene.fitBounds(
          [
            [bounds[0], bounds[1]],
            [bounds[2], bounds[3]],
          ],
          { padding: 40 },
        )
      }
      createMarkersForStations(filteredStations.value)
    })
  }
}

onMounted(() => {
  fetchStationsState()
  initMap()
})

onUnmounted(() => {
  if (scene) scene.destroy()
})

function resetScene() {
  if (scene) {
    scene.fitBounds(
      [
        [bounds[0], bounds[1]],
        [bounds[2], bounds[3]],
      ],
      { padding: 40 },
    )
  }
}

const regionOptions = compact([...new Set(allStationData.value.map(s => s.region))])
const voltageOptions = compact([...new Set(allStationData.value.map(s => s.voltage))]).sort().toReversed()
const alarmOptions = compact([{ label: '告警', value: 'alarm' }, { label: '正常', value: 'normal' }, { label: '无效', value: 'unknown' }])
// const testingOptions = ref(["无核容设备", "正在核容", "未核容"]);
</script>

<template>
  <div class="map-page-container">
    <div class="filter-panel">
      <div class="filter-item">
        <label />
        <a-select
          v-model:value="filters.region"
          style="width: 150px"
          popup-class-name="filter-dropdown"
        >
          <a-select-option value="all">全部地区</a-select-option>
          <a-select-option
            v-for="region in regionOptions"
            :key="region"
            :value="region"
          >
            {{ region }}
          </a-select-option>
        </a-select>
      </div>
      <div class="filter-item">
        <label />
        <a-select
          v-model:value="filters.voltage"
          style="width: 150px"
          popup-class-name="filter-dropdown"
        >
          <a-select-option value="all">全部等级</a-select-option>
          <a-select-option
            v-for="level in voltageOptions"
            :key="level"
            :value="level"
          >
            {{ optionsStationVoltageLevel[level] }}
          </a-select-option>
        </a-select>
      </div>
      <div class="filter-item">
        <label />
        <a-select
          v-model:value="filters.alarm"
          style="width: 150px"
          popup-class-name="filter-dropdown"
        >
          <a-select-option value="all">全部状态</a-select-option>
          <a-select-option
            v-for="state in alarmOptions"
            :key="state.value"
            :value="state.value"
          >
            {{ state.label }}
          </a-select-option>
        </a-select>
      </div>
      <!-- <div class="filter-item">
        <label />
        <a-select
          v-model:value="filters.testing"
          style="width: 150px"
          popup-class-name="filter-dropdown"
        >
          <a-select-option value="all">全部状态</a-select-option>
          <a-select-option
            v-for="state in testingOptions"
            :key="state"
            :value="state"
          >
            {{ state }}
          </a-select-option>
        </a-select>
      </div> -->
    </div>

    <div id="map-2d" ref="mapContainerRef" class="no-drag" />

    <div class="control-bar">
      <button @click="emit('changeViewMode', '3dMap')">
        <a-tooltip title="切换3D图">
          <img src="@/assets/images/switch3Dv2.svg">
        </a-tooltip>
      </button>
      <button @click="emit('changeViewMode', 'list')">
        <a-tooltip title="切换列表">
          <img src="@/assets/icons/switch2list.svg">
        </a-tooltip>
      </button>
      <button @click="scene?.zoomIn">
        <a-tooltip title="放大">
          <img src="@/assets/icons/放大.svg">
        </a-tooltip>
      </button>
      <button @click="scene?.zoomOut">
        <a-tooltip title="缩小">
          <img src="@/assets/icons/缩小.svg">
        </a-tooltip>
      </button>
      <button @click="resetScene">
        <a-tooltip title="复原">
          <img src="@/assets/icons/复原.svg">
        </a-tooltip>
      </button>
    </div>
  </div>
</template>

<style scoped>
.control-bar {
  background-color: rgba(0, 0, 0, 0.3);
}

.map-page-container {
  position: relative;
  width: 100%;
  height: 100%;
}
#map-2d {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}
:deep(.station-marker-container) {
  display: flex !important; /* L7会设置为block导致偏左 */
  flex-direction: column;
  align-items: center;
  transform-origin: bottom center;
}
:deep(.station-label) {
  background-color: #0a264c;
  color: #ffffff;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  margin-bottom: 6px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.3);
  cursor: pointer;
  transition: background-color 0.2s;
}
:deep(.station-label:hover) {
  background-color: #1a4a8d;
}
:deep(.station-marker-icon) {
  filter: drop-shadow(2px 2px 3px rgba(0, 0, 0, 0.5));
  user-select: none;
  -webkit-user-drag: none;
}
:deep(.station-marker-icon.unknown-state) {
  filter: grayscale(100%);
}
:deep(.status-icons-container) {
  display: flex;
  margin-bottom: 5px;
}
:deep(.status-icon) {
  width: 24px;
  height: 24px;
  margin: 0 2px;
}

.filter-panel {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 10;
  background-color: transparent;
  padding: 5px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.4);
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 2px;
}
.filter-item {
  display: flex;
  align-items: center;
  gap: 10px;
}
.filter-item label {
  color: #ffffff;
  font-size: 14px;
  white-space: nowrap;
}
:deep(.ant-select-selector) {
  background-color: #1a4a8d !important;
  border: 1px solid #3e6eaf !important;
  color: #ffffff !important;
}
:deep(.ant-select-arrow) {
  color: #ffffff !important;
}
:deep(.filter-dropdown) {
  background-color: #0a264c !important;
  border: 1px solid #3e6eaf !important;
}
:deep(.filter-dropdown .ant-select-item-option-content) {
  color: #ffffff !important;
}
:deep(.filter-dropdown .ant-select-item-option-selected:not(.ant-select-item-option-disabled)) {
  background-color: #1a4a8d !important;
}
:deep(.filter-dropdown .ant-select-item-option-active:not(.ant-select-item-option-disabled)) {
  background-color: #2c5a9d !important;
}
</style>
