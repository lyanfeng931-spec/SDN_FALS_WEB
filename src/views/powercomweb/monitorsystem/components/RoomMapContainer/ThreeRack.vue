<script setup lang="ts">
import type { Cabinet } from './useRoomMap'
import { ArrowLeftOutlined } from '@ant-design/icons-vue'
import * as TWEEN from '@tweenjs/tween.js'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { createFloorGroup } from '@/components/ThreeRoomEditor/model'
import { getSolidMetalMaterial } from '@/components/ThreeRoomEditor/utils/materialUtils'
import { createDoor, createHandle, createMountingRail, createTextMesh } from '@/components/ThreeRoomEditor/utils/rackUtils'

const props = defineProps<{
  cabinet: Cabinet | null
  floorConfig: any
}>()
const emit = defineEmits<{
  goBack: []
}>()
const isFrontDoorOpen = ref(false)
const isBackDoorLeftOpen = ref(false)
const isBackDoorRightOpen = ref(false)
const meshTexture = ref()
const cabinetResource = ref<Cabinet | null>(null) // 机柜资源数据
const equipmentList = computed(() => cabinetResource.value?.equipment)// 设备列表

// 非响应式属性声明
let scene
let camera
let renderer
let controls
let frontDoorGroup
let backDoorLeftGroup
let backDoorRightGroup
let highlightedMesh
// let originalMaterials = new Map()
const highlightMaterial = new THREE.LineBasicMaterial({
  color: 0xFFFFFF,
})
let highlightEdge
const equipmentMeshes = new Map() // 移到这里，防止 Three.js 对象被 Vue 代理

let frontDoorTween
let backDoorLeftTween
let backDoorRightTween

const tweenGroup = new TWEEN.Group()

const containerRef = ref<Nullable<HTMLElement>>(null)
onMounted(async () => {
  await nextTick()
  const bindEventsAndAnimate = () => {
    window.addEventListener('resize', onWindowResize)
    if (containerRef.value) {
      containerRef.value.addEventListener('click', onContainerClick)
      containerRef.value.addEventListener(
        'mousemove',
        onContainerMousemove,
      )
    }

    // 动画驱动：使用 renderer.setAnimationLoop 启动
    renderer.setAnimationLoop((time) => {
      tweenGroup.update(time)
      if (controls) {
        controls.update()
      }
      if (renderer && scene && camera) {
        renderer.render(scene, camera)
      }
    })
  }

  loadTextures()
    .then(() => {
      initThree()
      createCabinet()

      // 🔧 加载机柜设备资源
      loadCabinetResource()

      bindEventsAndAnimate()
    })
    .catch((error) => {
      console.error('贴图加载失败。渲染时将使用默认材质。', error)
      initThree()
      createCabinet()

      // 🔧 即使贴图加载失败，也尝试加载设备资源
      loadCabinetResource()

      bindEventsAndAnimate()
    })
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onWindowResize)
  if (containerRef.value) {
    containerRef.value.removeEventListener('click', onContainerClick)
    containerRef.value.removeEventListener(
      'mousemove',
      onContainerMousemove,
    )
  }
  if (renderer) {
    renderer.setAnimationLoop(null)
    renderer.dispose()
  }
  TWEEN.removeAll()
  if (tweenGroup) {
    tweenGroup.removeAll()
  }
})
watch(() => props.cabinet, (newVal) => {
  cabinetResource.value = newVal
  loadCabinetResource()
}, { immediate: true })
// 🔧 加载机柜设备资源
async function loadCabinetResource() {
  // 更新机柜名称标签
  updateCabinetNameLabel()

  // 渲染设备到机柜中
  renderEquipment()
}

// 🔧 渲染设备到机柜中
function renderEquipment() {
  if (!scene || !equipmentList.value?.length) {
    return
  }

  console.log('🎨 开始渲染设备...')

  // 机柜尺寸参数（与 createCabinet 保持一致）
  const W = 0.6 // 机柜宽度
  const H = 2.2 // 机柜高度
  const D = 0.6 // 机柜深度
  const U_HEIGHT = 0.04445 // 1U 高度 (44.45mm)

  // 设备深度（从前面板到后面）
  const DEVICE_DEPTH = 0.45

  // 设备位置偏移
  const DEVICE_Z_OFFSET = D / 2 - 0.06 - DEVICE_DEPTH / 2 // 从机柜前面开始

  equipmentList.value?.forEach((equipment) => {
    const { id, name, type, unit_number } = equipment

    // 解析 U位范围 "16-19" -> startU=16, endU=19
    const [startU, endU] = parseUnitNumber(unit_number)
    const uCount = endU - startU + 1

    console.log(`  📦 渲染设备: ${name} (${id}), U位: ${unit_number}, 占用: ${uCount}U`)

    // 计算设备尺寸和位置
    const deviceHeight = uCount * U_HEIGHT
    const deviceWidth = W - 0.14 // 留出两侧空间

    // 计算 Y 位置（从底部开始计数）
    // 机柜底部 Y = -H/2, 第1U开始于底部
    const deviceY = -H / 2 + (startU - 1) * U_HEIGHT + deviceHeight / 2

    // 创建设备
    const deviceMesh = createDeviceMesh(equipment, deviceWidth, deviceHeight, DEVICE_DEPTH)
    deviceMesh.position.set(0, deviceY, DEVICE_Z_OFFSET)
    deviceMesh.userData.equipmentId = id
    deviceMesh.userData.isPulledOut = false
    deviceMesh.userData.originalZ = DEVICE_Z_OFFSET

    scene.add(deviceMesh)

    // 保存到映射表
    equipmentMeshes.set(id, {
      mesh: deviceMesh,
      isPulledOut: false,
      originalZ: DEVICE_Z_OFFSET,
      name, // 保存名称用于标签显示
      width: deviceWidth, // 保存尺寸
      height: deviceHeight,
      depth: DEVICE_DEPTH,
    })
  })

  console.log(`✅ 成功渲染 ${equipmentMeshes.size} 个设备`)
}

// 🔧 解析 U位字符串
function parseUnitNumber(unitNumber) {
  if (!unitNumber) return [1, 1]

  const match = unitNumber.match(/(\d+)-(\d+)/)
  if (match) {
    return [Number.parseInt(match[1]), Number.parseInt(match[2])]
  }

  // 单个 U 位 "14-14" or "14"
  const num = Number.parseInt(unitNumber)
  return [num, num]
}

// 🔧 创建设备 Mesh
function createDeviceMesh(equipment, width, height, depth) {
  const { type, name } = equipment

  // 机柜内设备颜色跟机柜柜体一致 (深黑色)
  const color = 0x222222

  const group = new THREE.Group()
  group.name = name

  // 设备主体
  const bodyGeometry = new THREE.BoxGeometry(width, height, depth)
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.7,
    roughness: 0.3,
  })
  const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial)
  bodyMesh.name = 'EquipmentBody' // 方便后续查找
  group.add(bodyMesh)

  // 前面板（稍微突出）
  const panelGeometry = new THREE.BoxGeometry(width - 0.01, height - 0.005, 0.002)
  const panelMaterial = new THREE.MeshStandardMaterial({
    color, // 前面板也使用相同颜色
    metalness: 0.8,
    roughness: 0.2,
  })
  const panelMesh = new THREE.Mesh(panelGeometry, panelMaterial)
  panelMesh.position.z = depth / 2 + 0.001
  panelMesh.name = 'FrontPanel'
  group.add(panelMesh)

  // 🔩 添加固定耳朵（左右两侧）- 完全覆盖定位孔
  // 导轨位置参数（从 createCabinet 中获取）
  const W = 0.6 // 机柜宽度
  const T = 0.005 // 机柜框架厚度
  const RAIL_WIDTH = 0.04 // 导轨宽度
  const RAIL_SIDE_MARGIN = 0.0 // 导轨侧边距
  const HOLE_SIZE = 0.012 // 定位孔大小

  // 计算导轨的 X 位置
  const leftRailX = -W / 2 + T + RAIL_SIDE_MARGIN + RAIL_WIDTH / 2
  const rightRailX = W / 2 - T - RAIL_SIDE_MARGIN - RAIL_WIDTH / 2

  // 计算耳朵需要延伸的距离
  // 修正：耳朵太长漏出机柜，调整为刚好覆盖导轨 (RAIL_WIDTH / 2)
  const extraExtension = RAIL_WIDTH / 2
  const leftEarExtension = Math.abs(-width / 2 - leftRailX) + extraExtension
  const rightEarExtension = Math.abs(width / 2 - rightRailX) + extraExtension

  const earHeight = height // 耳朵高度与设备相同
  const earThickness = 0.004 // 耳朵厚度

  // 耳朵颜色与设备主体一致
  const earMaterial = new THREE.MeshStandardMaterial({
    color, // 使用设备颜色
    metalness: 0.7,
    roughness: 0.3,
  })

  // 左耳朵 - 延伸到左侧导轨外侧
  const leftEarGeometry = new THREE.BoxGeometry(leftEarExtension, earHeight, earThickness)
  const leftEar = new THREE.Mesh(leftEarGeometry, earMaterial)
  leftEar.position.set(
    -width / 2 - leftEarExtension / 2, // 从设备左边缘延伸
    0,
    depth / 2 + earThickness / 2 + 0.004, // 调整 Z 位置避免闪烁 (原 0.003 -> 0.004)
  )
  leftEar.name = 'LeftMountingEar'
  group.add(leftEar)

  // 右耳朵 - 延伸到右侧导轨外侧
  const rightEarGeometry = new THREE.BoxGeometry(rightEarExtension, earHeight, earThickness)
  const rightEar = new THREE.Mesh(rightEarGeometry, earMaterial)
  rightEar.position.set(
    width / 2 + rightEarExtension / 2, // 从设备右边缘延伸
    0,
    depth / 2 + earThickness / 2 + 0.004, // 调整 Z 位置避免闪烁
  )
  rightEar.name = 'RightMountingEar'
  group.add(rightEar)

  // 🔩 添加明亮的固定螺丝
  const U_HEIGHT = 0.04445 // 1U 高度
  const BASE_OFFSET = U_HEIGHT / 2 // 从 1U 线偏移 (居中对齐)
  const RAIL_THICKNESS = 0.002 // 导轨厚度

  // 计算设备占用的 U 位范围
  const [startU, endU] = parseUnitNumber(equipment.unit_number)
  const uCount = endU - startU + 1

  // 明亮的螺丝参数
  const screwRadius = 0.003
  const screwLength = earThickness + RAIL_THICKNESS + 0.006 // 穿过耳朵和导轨
  const screwGeometry = new THREE.CylinderGeometry(screwRadius, screwRadius, screwLength, 16)
  const screwHeadGeometry = new THREE.CylinderGeometry(screwRadius * 2, screwRadius * 2, 0.003, 16)

  // 明亮的镀铬螺丝材质
  const screwMaterial = new THREE.MeshStandardMaterial({
    color: 0xDDDDDD, // 亮银色
    metalness: 1.0, // 最高金属度
    roughness: 0.05, // 非常光滑，像镀铬
  })

  // 为每个 U 位添加螺丝
  for (let i = 0; i < uCount; i++) {
    const yPosInDevice = -height / 2 + i * U_HEIGHT + BASE_OFFSET

    // 左侧螺丝
    const leftScrewGroup = new THREE.Group()

    // 螺丝杆
    const leftScrewShaft = new THREE.Mesh(screwGeometry, screwMaterial)
    leftScrewShaft.rotation.x = Math.PI / 2
    leftScrewGroup.add(leftScrewShaft)

    // 螺丝头（更大更明显）
    const leftScrewHead = new THREE.Mesh(screwHeadGeometry, screwMaterial)
    leftScrewHead.rotation.x = Math.PI / 2
    leftScrewHead.position.z = screwLength / 2 + 0.0015
    leftScrewGroup.add(leftScrewHead)

    leftScrewGroup.position.set(
      leftRailX, // 在导轨中心位置
      yPosInDevice,
      depth / 2 + earThickness / 2 + 0.003,
    )
    leftScrewGroup.name = `LeftScrew_U${startU + i}`
    group.add(leftScrewGroup)

    // 右侧螺丝
    const rightScrewGroup = new THREE.Group()

    // 螺丝杆
    const rightScrewShaft = new THREE.Mesh(screwGeometry, screwMaterial)
    rightScrewShaft.rotation.x = Math.PI / 2
    rightScrewGroup.add(rightScrewShaft)

    // 螺丝头（更大更明显）
    const rightScrewHead = new THREE.Mesh(screwHeadGeometry, screwMaterial)
    rightScrewHead.rotation.x = Math.PI / 2
    rightScrewHead.position.z = screwLength / 2 + 0.0015
    rightScrewGroup.add(rightScrewHead)

    rightScrewGroup.position.set(
      rightRailX, // 在导轨中心位置
      yPosInDevice,
      depth / 2 + earThickness / 2 + 0.003,
    )
    rightScrewGroup.name = `RightScrew_U${startU + i}`
    group.add(rightScrewGroup)
  }

  // 添加一些细节（LED 指示灯）
  const ledGeometry = new THREE.CircleGeometry(0.003, 8)
  const ledMaterial = new THREE.MeshBasicMaterial({ color: 0x00FF00 })

  for (let i = 0; i < 4; i++) {
    const ledMesh = new THREE.Mesh(ledGeometry, ledMaterial)
    ledMesh.position.set(
      width / 2 - 0.02 - i * 0.015,
      height / 2 - 0.01,
      depth / 2 + 0.002,
    )
    group.add(ledMesh)
  }

  // 移除设备面板上的文字标签

  return group
}

// 🔧 切换设备抽出/收回状态
// function toggleDevicePullOut(equipmentId) {
//   const deviceInfo = equipmentMeshes.get(equipmentId)
//   if (!deviceInfo) return

//   const { mesh, isPulledOut, originalZ } = deviceInfo
//   const targetZ = isPulledOut ? originalZ : originalZ + 0.25 // 抽出25cm

//   console.log(`${isPulledOut ? '📥 收回' : '📤 抽出'} 设备:`, equipmentId)

//   // 动画抽出/收回
//   const startZ = mesh.position.z
//   new TWEEN.Tween({ z: startZ }, tweenGroup)
//     .to({ z: targetZ }, 800)
//     .easing(TWEEN.Easing.Cubic.Out)
//     .onUpdate((obj) => {
//       mesh.position.z = obj.z
//     })
//     .onComplete(() => {
//       deviceInfo.isPulledOut = !isPulledOut
//       equipmentMeshes.set(equipmentId, deviceInfo)
//     })
//     .start()
// }

// 🔧 更新机柜名称标签
// function updateCabinetNameLabel() {
//   if (!scene || !cabinetResource.value) return

//   // 查找并移除旧的文本标签
//   const oldLabel = scene.getObjectByName('CabinetTextLabel')
//   if (oldLabel) {
//     scene.remove(oldLabel)
//     if (oldLabel.geometry) oldLabel.geometry.dispose()
//     if (oldLabel.material) {
//       if (oldLabel.material.map) oldLabel.material.map.dispose()
//       oldLabel.material.dispose()
//     }
//   }

//   // 创建新的文本标签
//   const CABINET_NAME = cabinetResource.value.name
//   const FONT_SIZE = 20
//   const FONT_FACE = 'Microsoft YaHei'
//   const TEXT_COLOR = '#ffffff'
//   const TEXT_WORLD_WIDTH = 0.55

//   const textMesh = createTextMesh(
//     CABINET_NAME,
//     FONT_SIZE,
//     FONT_FACE,
//     TEXT_COLOR,
//     TEXT_WORLD_WIDTH,
//   )

//   // 设置位置（与原来的位置一致）
//   const D = 0.6
//   const DOOR_THICKNESS = 0.005
//   const FRAME_MARGIN_Y = 0.1
//   const H = 2.2

//   const frontDoorZ = D / 2
//   const meshPanelH = H - 2 * FRAME_MARGIN_Y
//   const Y_center_offset = meshPanelH / 2
//   const frontTopY = Y_center_offset + FRAME_MARGIN_Y / 2
//   const textZ = frontDoorZ + DOOR_THICKNESS / 2 + 0.0005

//   textMesh.position.set(0, frontTopY, textZ)
//   scene.add(textMesh)

//   console.log(`📝 机柜名称已更新为: ${CABINET_NAME}`)
// }

// function loadTextures() {
//   const loader = new THREE.TextureLoader()
//   return new Promise((resolve, reject) => {
//     loader.load(
//       '/images/mesh_pattern.png',
//       (texture) => {
//         meshTexture.value = texture
//         meshTexture.value.wrapS = THREE.RepeatWrapping
//         meshTexture.value.wrapT = THREE.RepeatWrapping
//         meshTexture.value.repeat.set(1, 3)
//         meshTexture.value.minFilter = THREE.LinearFilter
//         resolve()
//       },
//       undefined,
//       (error) => {
//         console.warn('Texture load failed, using fallback.', error)
//         resolve()
//       },
//     )
//   })
// }

function initThree() {
  const container = containerRef.value
  if (!container) {
    console.error('Container ref is not available.')
    return
  }

  let width = container.clientWidth
  let height = container.clientHeight
  const H = 2.2

  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0A264C) // Corrected background color

  // Define initCamera as a method of the component, not nested here
  // The user's provided snippet seems to incorrectly place initCamera inside initThree
  // Assuming initCamera is meant to be a separate method, or its contents integrated.
  // Given the structure, I will integrate the camera setup directly into initThree
  // and correct the syntax.

  // Camera setup based on the provided snippet's intent
  camera = new THREE.PerspectiveCamera(
    45, // FOV
    container.clientWidth / container.clientHeight,
    0.1,
    100,
  )
  // 调整相机位置：拉远距离以显示完整机柜
  camera.position.set(1.5, 1.5, 4.0)
  camera.lookAt(0, 0, 0) // 暂时保留，controls.target会覆盖

  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(container.clientWidth, container.clientHeight)
  renderer.shadowMap.enabled = true
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.alpha = true
  container.appendChild(renderer.domElement)

  // 轨道控制器
  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.05

  // 📌 核心修改 2：调整轨道控制器目标 (将焦点放在地面/机柜底部)
  controls.target.set(0, -0.2, 0)
  controls.minDistance = 2.5
  controls.maxDistance = 8
  controls.update()

  // 灯光
  const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.6)
  scene.add(ambientLight)

  const dirLight = new THREE.DirectionalLight(0xFFFFFF, 5.0)
  dirLight.position.set(5, 5, 5)
  scene.add(dirLight)

  // Use shared floor group if config is available
  // Use shared floor group style but with fixed size for Rack view
  const floorGroup = createFloorGroup()
  // Do NOT apply the large scale from the room config, as it dwarfs the single cabinet
  // Instead, keep it at a reasonable fixed scale for the single rack view
  // The original plane was 10x10. createFloorGroup makes a 30x30 floor.
  // We can scale it down slightly or leave it as is, but definitely don't use the huge room dimensions.
  // Let's scale it to be roughly 10x10 like the original plane (10/30 = 0.33)
  // User requested smaller floor: 0.15 (approx 4.5m x 4.5m)
  // 同时也缩小 Y 轴缩放，使地板变薄 (0.15)
  floorGroup.scale.set(0.15, 0.15, 0.15)

  // Ensure it's positioned correctly at the bottom
  // The original plane was at -H/2. createFloorGroup centers vertically around 0 but has mesh at -thickness/2
  // We need to move the whole group to -H/2
  floorGroup.position.y = -H / 2

  scene.add(floorGroup)

  // --- 📌 核心修改：添加网格助手 (GridHelper) ---
  // size: 网格总尺寸 (10x10)
  // divisions: 网格细分数量 (10x10)
  // colorCenterLine: 中心线的颜色 (可选，默认是灰色)
  // colorGrid: 网格线的颜色 (可选，默认是灰色)
  const size = 10
  const divisions = 10
  const gridHelper = new THREE.GridHelper(
    size,
    divisions,
    0x888888, // 中心线颜色 (深灰色)
    0xAAAAAA, // 网格线颜色 (浅灰色)
  )

  // 将网格向上移动到地平面位置，使其可见
  // 地板在 Y = -H/2 = -1.1，所以网格也应在 Y = -1.1
  gridHelper.position.y = -H / 2 + 0.001 // 稍微抬高 0.001 避免Z-fighting

  // Only add grid helper if we are NOT using the floor group (though we are now always using it)
  // createFloorGroup has its own grid, so we likely don't need this extra one.
  // However, the user might want the specific grid helper defined here.
  // Since createFloorGroup has a grid, let's skip this one to avoid double grids.
  // if (!this.floorConfig) {
  //   this.scene.add(gridHelper);
  // }
  // --- 📌 网格助手添加结束 ---
}

/**
 * 机柜创建函数 (已修正后门中央填充板的位置)
 */
function createCabinet() {
  if (!scene) {
    console.error('Scene is not initialized. Cannot create cabinet.')
    return
  }

  // --- 核心尺寸定义 (修正 ReferenceError，并确保所有部件使用统一的常量) ---
  const W = 0.6 // 宽度
  const H = 2.2 // 高度
  const D = 0.6 // 深度
  const T = 0.005 // 机柜框架厚度
  const FRAME_MARGIN_Y = 0.1 // 门的上下边框高度 (也是填充块的高度)
  const FRAME_MARGIN_X = 0.04 // 门的左右边框宽度
  const CENTER_GAP = 0.002 // 背面双开门之间的缝隙
  const HALF_GAP = CENTER_GAP / 2
  const DOOR_THICKNESS = 0.005 // 门的厚度
  // ------------------------------------------------------------------

  // 【新增：U位和导轨常量】
  const U_UNITS = 42 // 总U位数，控制 U 位数量
  const HOLE_SIZE = 0.012 // 方孔边长 (9mm)
  const RAIL_WIDTH = 0.04 // 导轨宽度 (30mm)
  const RAIL_THICKNESS = 0.002 // 导轨厚度 (2mm)
  const RAIL_DEPTH_OFFSET = 0.05 // 导轨相对于机柜前方的深度偏移 (50mm)
  const RAIL_SIDE_MARGIN = 0.0 // 导轨侧边离机柜框架的距离

  // 【新增：文本常量】
  // 使用资源中的机柜名称，如果没有则使用默认值
  const CABINET_NAME = cabinetResource.value?.name || '机柜' // 机柜名称
  const FONT_SIZE = 20 // Canvas字体大小
  const FONT_FACE = 'Microsoft YaHei' // 微软雅黑
  const TEXT_COLOR = '#ffffff' // 白色
  const TEXT_WORLD_WIDTH = 0.55 // 文本在世界中的显示宽度
  // 获取材质
  const solidMaterial = getSolidMetalMaterial()

  // 【新增：导轨和孔洞材质】
  const holeMaterial = new THREE.MeshBasicMaterial({ color: 0x444444 }) // 浅灰色材质，让定位孔更明显
  const railSolidMaterial = new THREE.MeshBasicMaterial({
    color: 0x666666,
  }) // 浅灰色材质模拟导轨

  // 1. 绘制机柜主体框架 (保持不变)
  const parts = [
    // 顶板
    { w: W, h: T, d: D, x: 0, y: H / 2 - T / 2, z: 0 },
    // 底板
    { w: W, h: T, d: D, x: 0, y: -H / 2 + T / 2, z: 0 },
    // 右侧板
    { w: T, h: H, d: D, x: W / 2 - T / 2, y: 0, z: 0 },
    // 左侧板
    { w: T, h: H, d: D, x: -W / 2 + T / 2, y: 0, z: 0 },
  ]
  parts.forEach((p, index) => {
    const geo = new THREE.BoxGeometry(p.w, p.h, p.d)
    const mesh = new THREE.Mesh(geo, solidMaterial)
    mesh.position.set(p.x, p.y, p.z)
    mesh.name = `CabinetBody_${index}`
    scene.add(mesh)
  })
  // --- 机柜主体创建完毕 ---

  // 2. 新增：门的上下填充面板 (固定不动)

  // 门内净宽（前门宽度）
  const innerW = W - 2 * T
  // 网孔板的高度（用于Y轴偏移）
  const meshPanelH = H - 2 * FRAME_MARGIN_Y
  const Y_center_offset = meshPanelH / 2

  const frontDoorZ = D / 2
  const backDoorZ = -D / 2

  // --- 2.1. 前门填充 ---
  const frontFillGeo = new THREE.BoxGeometry(
    innerW,
    FRAME_MARGIN_Y,
    DOOR_THICKNESS,
  )

  const frontTopY = Y_center_offset + FRAME_MARGIN_Y / 2
  const frontBottomY = -Y_center_offset - FRAME_MARGIN_Y / 2

  const frontTopFill = new THREE.Mesh(frontFillGeo, solidMaterial)
  frontTopFill.position.set(0, frontTopY, frontDoorZ)
  frontTopFill.isInteractable = true
  frontTopFill.name = 'FrontFillTop'
  scene.add(frontTopFill)

  const frontBottomFill = new THREE.Mesh(frontFillGeo, solidMaterial)
  frontBottomFill.position.set(0, frontBottomY, frontDoorZ)
  frontBottomFill.isInteractable = true
  frontBottomFill.name = 'FrontFillBottom'
  scene.add(frontBottomFill)

  // <<-- 在此插入机柜名称文本代码 -->>
  // 创建并添加机柜名称文本
  const textMesh = createTextMesh(
    CABINET_NAME,
    FONT_SIZE,
    FONT_FACE,
    TEXT_COLOR,
    TEXT_WORLD_WIDTH,
  )

  // 计算文本位置:
  // Z: frontDoorZ + DOOR_THICKNESS / 2 + 0.0005 (在填充块前面一点)
  const textZ = frontDoorZ + DOOR_THICKNESS / 2 + 0.0005
  textMesh.position.set(0, frontTopY, textZ) // X=0, Y=填充块中心

  scene.add(textMesh)
  // <<-- 文本代码插入结束 -->>
  // --- 2.2. 后门填充 (双开门) ---
  const backDoorPanelW = (innerW - CENTER_GAP) / 2
  const backFillGeo = new THREE.BoxGeometry(
    backDoorPanelW,
    FRAME_MARGIN_Y,
    DOOR_THICKNESS,
  )

  const backLeftX = -(backDoorPanelW / 2 + HALF_GAP)
  const backRightX = backDoorPanelW / 2 + HALF_GAP

  const backTopLeftFill = new THREE.Mesh(backFillGeo, solidMaterial)
  backTopLeftFill.position.set(backLeftX, frontTopY, backDoorZ)
  backTopLeftFill.isInteractable = true
  backTopLeftFill.name = 'BackFillTopLeft'
  scene.add(backTopLeftFill)

  const backTopRightFill = new THREE.Mesh(backFillGeo, solidMaterial)
  backTopRightFill.position.set(backRightX, frontTopY, backDoorZ)
  backTopRightFill.isInteractable = true
  backTopRightFill.name = 'BackFillTopRight'
  scene.add(backTopRightFill)

  const backBottomLeftFill = new THREE.Mesh(backFillGeo, solidMaterial)
  backBottomLeftFill.position.set(backLeftX, frontBottomY, backDoorZ)
  backBottomLeftFill.isInteractable = true
  backBottomLeftFill.name = 'BackFillBottomLeft'
  scene.add(backBottomLeftFill)

  const backBottomRightFill = new THREE.Mesh(backFillGeo, solidMaterial)
  backBottomRightFill.position.set(backRightX, frontBottomY, backDoorZ)
  backBottomRightFill.isInteractable = true
  backBottomRightFill.name = 'BackFillBottomRight'
  scene.add(backBottomRightFill)
  // --- 填充面板创建完毕 ---

  // 3. 创建门组 (修正门高和后门旋转方向)

  // 修正 1: 门的实际高度，扣除上下填充部分
  const doorH = H - 2 * FRAME_MARGIN_Y

  // 前门 (宽度 frontDoorW=innerW 保持不变)
  const frontDoorW = innerW
  frontDoorGroup = createDoor(
    frontDoorW,
    doorH,
    DOOR_THICKNESS,
    -W / 2 + T / 2,
    0,
    frontDoorZ,
    frontDoorW / 2,
    -1,
    FRAME_MARGIN_X,
    FRAME_MARGIN_Y,
    meshTexture.value,
    scene,
  )
  frontDoorGroup.name = 'FrontDoorGroup'

  createHandle(
    frontDoorGroup,
    frontDoorW,
    DOOR_THICKNESS,
    FRAME_MARGIN_X,
    'front',
  )

  // 后门左侧 (修正门高和旋转方向)
  const backLeftDoorW = innerW / 2
  const leftDoorGroupX = -(backLeftDoorW + HALF_GAP)
  // 修正 2: 左门应向左/逆时针 (rotationDirection: 1) 打开
  backDoorLeftGroup = createDoor(
    backLeftDoorW,
    doorH,
    DOOR_THICKNESS,
    leftDoorGroupX,
    0,
    backDoorZ,
    backLeftDoorW / 2,
    1,
    FRAME_MARGIN_X,
    FRAME_MARGIN_Y,
    meshTexture.value,
    scene,
  )
  backDoorLeftGroup.name = 'BackDoorLeftGroup'

  createHandle(
    backDoorLeftGroup,
    backLeftDoorW,
    DOOR_THICKNESS,
    FRAME_MARGIN_X,
    'backLeft',
  )

  // 后门右侧 (修正门高和旋转方向)
  const backRightDoorW = innerW / 2
  const rightDoorGroupX = backRightDoorW + HALF_GAP
  // 修正 2: 右门应向右/顺时针 (rotationDirection: -1) 打开
  backDoorRightGroup = createDoor(
    backRightDoorW,
    doorH,
    DOOR_THICKNESS,
    rightDoorGroupX,
    0,
    backDoorZ,
    -backRightDoorW / 2,
    -1,
    FRAME_MARGIN_X,
    FRAME_MARGIN_Y,
    meshTexture.value,
    scene,
  )
  backDoorRightGroup.name = 'BackDoorRightGroup'
  createHandle(
    backDoorRightGroup,
    backRightDoorW,
    DOOR_THICKNESS,
    FRAME_MARGIN_X,
    'backRight',
  )

  // 3. 新增：内部U位安装导轨
  // Z 轴位置计算：
  // 前导轨 Z 轴位置：从前框架 (D/2) 向后偏移 RAIL_DEPTH_OFFSET
  const frontRailZ
    = frontDoorZ - T - RAIL_DEPTH_OFFSET - RAIL_THICKNESS / 2

  // 后导轨 Z 轴位置：从后框架 (-D/2) 向前偏移 RAIL_DEPTH_OFFSET
  // -D/2 (后框架) + T (框架厚度) + RAIL_DEPTH_OFFSET + RAIL_THICKNESS / 2
  const backRailZ = backDoorZ + T + RAIL_DEPTH_OFFSET + RAIL_THICKNESS / 2

  // X 轴位置 (左右两侧导轨共用)

  const leftRailX = -W / 2 + T + RAIL_SIDE_MARGIN + RAIL_WIDTH / 2
  const rightRailX = W / 2 - T - RAIL_SIDE_MARGIN - RAIL_WIDTH / 2

  // --- 前部导轨 (带孔) ---
  // 创建左侧导轨
  const frontLeftRailGroup = createMountingRail(
    RAIL_WIDTH,
    doorH,
    RAIL_THICKNESS,
    holeMaterial,
    railSolidMaterial,
    U_UNITS, // U_UNITS > 0, 绘制孔洞
    HOLE_SIZE,
  )
  frontLeftRailGroup.position.set(leftRailX, 0, frontRailZ)
  frontLeftRailGroup.name = 'FrontLeftMountingRail'
  scene.add(frontLeftRailGroup)

  // 创建右侧导轨
  const frontRightRailGroup = createMountingRail(
    RAIL_WIDTH,
    doorH,
    RAIL_THICKNESS,
    holeMaterial,
    railSolidMaterial,
    U_UNITS, // U_UNITS > 0, 绘制孔洞
    HOLE_SIZE,
  )
  frontRightRailGroup.position.set(rightRailX, 0, frontRailZ)
  frontRightRailGroup.name = 'FrontRightMountingRail'
  scene.add(frontRightRailGroup)

  // --- 后部导轨 (不带孔) ---
  // 创建左侧导轨
  const backLeftRailGroup = createMountingRail(
    RAIL_WIDTH,
    doorH,
    RAIL_THICKNESS,
    holeMaterial,
    railSolidMaterial,
    0, // <--- 关键修改：U_UNITS = 0，不绘制孔洞
    HOLE_SIZE,
  )
  backLeftRailGroup.position.set(leftRailX, 0, backRailZ)
  backLeftRailGroup.name = 'BackLeftMountingRail'
  scene.add(backLeftRailGroup)

  // 创建右侧导轨
  const backRightRailGroup = createMountingRail(
    RAIL_WIDTH,
    doorH,
    RAIL_THICKNESS,
    holeMaterial,
    railSolidMaterial,
    0, // <--- 关键修改：U_UNITS = 0，不绘制孔洞
    HOLE_SIZE,
  )
  backRightRailGroup.position.set(rightRailX, 0, backRailZ)
  backRightRailGroup.name = 'BackRightMountingRail'
  scene.add(backRightRailGroup)
}

function clearHighlight() {
  if (highlightEdge) {
    if (highlightEdge.parent) {
      highlightEdge.traverse((child) => {
        if (child.isLineSegments) {
          child.geometry.dispose()
          if (child.material) child.material.dispose()
        }
      })
      highlightEdge.parent.remove(highlightEdge)
    }
    highlightEdge = null
  }
  highlightedMesh = null
}

/**
 * 鼠标移动高亮 (只显示最外围边框)
 */
function highlightMesh(group) {
  if (highlightedMesh === group) return
  clearHighlight()

  if (group) {
    highlightedMesh = group

    // 🔧 处理设备高亮
    if (group.userData && group.userData.equipmentId) {
      const bodyMesh = group.getObjectByName('EquipmentBody')
      if (bodyMesh) {
        const { width, height, depth } = bodyMesh.geometry.parameters

        // 创建高亮线框
        const geometry = new THREE.BoxGeometry(width, height, depth)
        const edges = new THREE.EdgesGeometry(geometry)
        const highlightLine = new THREE.LineSegments(edges, highlightMaterial)
        highlightLine.name = 'HighlightEdges'

        // 设备主体在 group 中是居中的 (0,0,0)
        highlightLine.position.set(0, 0, 0)

        group.add(highlightLine)
        highlightEdge = highlightLine
      }
      return
    }

    // 处理门高亮
    const meshPanel = group.children.find(c =>
      c.name.includes('DoorMeshPanel'),
    )
    const frameTop = group.children.find(c =>
      c.name.includes('DoorFrameTop'),
    )

    if (!meshPanel || !frameTop) return

    const doorW = frameTop.geometry.parameters.width
    const doorH
      = meshPanel.geometry.parameters.height
        + 2 * frameTop.geometry.parameters.height
    const depth = meshPanel.geometry.parameters.depth
    const meshOffsetX = meshPanel.position.x

    const fullDoorGeometry = new THREE.BoxGeometry(doorW, doorH, depth)

    const edges = new THREE.EdgesGeometry(fullDoorGeometry, 1)
    const edgeMaterial = highlightMaterial
    const highlightLine = new THREE.LineSegments(edges, edgeMaterial)
    highlightLine.name = 'HighlightEdges'

    highlightLine.position.set(meshOffsetX, 0, 0)

    group.add(highlightLine)
    highlightEdge = highlightLine
  }
}

// 🔧 切换设备抽出/收回状态
function toggleDevicePullOut(equipmentId, direction = 1) {
  const deviceInfo = equipmentMeshes.get(equipmentId)
  if (!deviceInfo) return

  const { mesh, isPulledOut, originalZ } = deviceInfo

  // 如果已经抽出，则收回（回到 originalZ）
  // 如果未抽出，则根据 direction 抽出
  // direction: 1 (向前), -1 (向后)

  let targetZ
  if (isPulledOut) {
    targetZ = originalZ
  } else {
    targetZ = originalZ + (0.25 * direction)
  }

  console.log(`${isPulledOut ? '📥 收回' : '📤 抽出'} 设备:`, equipmentId, direction === 1 ? '(前)' : '(后)')

  // 动画抽出/收回
  const startZ = mesh.position.z
  new TWEEN.Tween({ z: startZ }, tweenGroup)
    .to({ z: targetZ }, 800)
    .easing(TWEEN.Easing.Cubic.Out)
    .onUpdate((obj) => {
      mesh.position.z = obj.z
    })
    .onComplete(() => {
      deviceInfo.isPulledOut = !isPulledOut
      // 记录抽出方向，以便正确复位（可选，目前简单复位到 originalZ 即可）
      equipmentMeshes.set(equipmentId, deviceInfo)
    })
    .start()
}

// 🔧 更新机柜名称标签
function updateCabinetNameLabel() {
  if (!scene || !cabinetResource.value) return

  // 查找并移除旧的文本标签
  const oldLabel = scene.getObjectByName('CabinetTextLabel')
  if (oldLabel) {
    scene.remove(oldLabel)
    if (oldLabel.geometry) oldLabel.geometry.dispose()
    if (oldLabel.material) {
      if (oldLabel.material.map) oldLabel.material.map.dispose()
      oldLabel.material.dispose()
    }
  }

  // 创建新的文本标签
  const CABINET_NAME = cabinetResource.value?.name
  const FONT_SIZE = 20
  const FONT_FACE = 'Microsoft YaHei'
  const TEXT_COLOR = '#ffffff'
  const TEXT_WORLD_WIDTH = 0.55

  const textMesh = createTextMesh(
    CABINET_NAME,
    FONT_SIZE,
    FONT_FACE,
    TEXT_COLOR,
    TEXT_WORLD_WIDTH,
  )

  // 设置位置（与原来的位置一致）
  const D = 0.6
  const DOOR_THICKNESS = 0.005
  const FRAME_MARGIN_Y = 0.1
  const H = 2.2

  const frontDoorZ = D / 2
  const meshPanelH = H - 2 * FRAME_MARGIN_Y
  const Y_center_offset = meshPanelH / 2
  const frontTopY = Y_center_offset + FRAME_MARGIN_Y / 2
  const textZ = frontDoorZ + DOOR_THICKNESS / 2 + 0.0005

  textMesh.position.set(0, frontTopY, textZ)
  scene.add(textMesh)

  console.log(`📝 机柜名称已更新为: ${CABINET_NAME}`)
}

function loadTextures() {
  const loader = new THREE.TextureLoader()
  return new Promise((resolve, reject) => {
    // 这里可以加载纹理，目前返回 null
    resolve(null)
  })
}

function onContainerMousemove(event) {
  const hitGroup = getHitMesh(event)

  if (hitGroup) {
    highlightMesh(hitGroup)
  } else {
    clearHighlight()
  }
}

function getHitMesh(event) {
  if (!containerRef.value) return
  const rect = containerRef.value.getBoundingClientRect()
  const x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  const y = -((event.clientY - rect.top) / rect.height) * 2 + 1

  const raycaster = new THREE.Raycaster()
  raycaster.setFromCamera({ x, y }, camera)

  // --- 收集所有可交互的 Mesh（门 + 设备）---
  const interactiveMeshes = []

  // 1. 收集门的 Mesh
  const doors = [
    frontDoorGroup,
    backDoorLeftGroup,
    backDoorRightGroup,
  ]

  doors.forEach((group) => {
    if (group) {
      group.traverse((object) => {
        if (object.isMesh) {
          interactiveMeshes.push(object)
        }
      })
    }
  })

  // 2. 收集设备的 Mesh
  equipmentMeshes.forEach((deviceInfo) => {
    if (deviceInfo.mesh) {
      deviceInfo.mesh.traverse((object) => {
        if (object.isMesh) {
          interactiveMeshes.push(object)
        }
      })
    }
  })

  // 3. 排除机柜主体（避免误点击）
  scene.traverse((object) => {
    if (
      object.name === 'GroundPlane'
      || object.name.startsWith('CabinetBody')
      || object.name.endsWith('Margin')
      || object.name === 'CabinetLintel'
    ) {
      if (object.isMesh) {
        interactiveMeshes.push(object)
      }
    }
  })

  // 检查射线是否与这些 Mesh 相交
  const intersects = raycaster.intersectObjects(interactiveMeshes, false)

  if (intersects.length > 0) {
    let hitMesh = intersects[0].object

    // 过滤掉不可交互的 Mesh
    if (
      hitMesh.name === 'GroundPlane'
      || hitMesh.name.startsWith('CabinetBody')
      || hitMesh.name.endsWith('Margin')
      || hitMesh.name === 'CabinetLintel'
    ) {
      return null
    }

    // 向上查找父级
    let parent = hitMesh.parent

    // 检查是否是设备
    while (parent) {
      if (parent.userData && parent.userData.equipmentId) {
        console.log('🎯 检测到设备点击:', parent.userData.equipmentId)
        return parent
      }

      // 检查是否是门
      if (parent === frontDoorGroup
        || parent === backDoorLeftGroup
        || parent === backDoorRightGroup) {
        return parent
      }

      parent = parent.parent
    }

    return null
  }
  return null
}

function onContainerClick(event) {
  const hitGroup = getHitMesh(event)

  // 获取点击点的详细信息（需要重新射线检测以获取 point）
  // getHitMesh 只返回了 object，我们需要 point
  // 为了性能，我们可以修改 getHitMesh 返回 { object, point }，或者在这里重新计算
  // 这里简单重新计算一下
  const rect = containerRef.value.getBoundingClientRect()
  const x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  const y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  const raycaster = new THREE.Raycaster()
  raycaster.setFromCamera({ x, y }, camera)

  // 🔧 优先检查是否点击了设备
  if (hitGroup && hitGroup.userData && hitGroup.userData.equipmentId) {
    const equipmentId = hitGroup.userData.equipmentId

    // 重新检测以获取点击点
    const intersects = raycaster.intersectObject(hitGroup, true)
    if (intersects.length > 0) {
      const point = intersects[0].point
      const meshZ = hitGroup.position.z // 设备中心 Z

      // 判断点击的是前面还是后面
      // Z > meshZ -> 前面
      // Z < meshZ -> 后面
      const isFrontClick = point.z > meshZ

      if (isFrontClick) {
        // 尝试向前抽出
        if (isFrontDoorOpen.value) {
          console.log('🖱️ 点击设备前部 -> 向前抽出:', equipmentId)
          toggleDevicePullOut(equipmentId, 1)
        } else {
          console.log('⚠️ 请先打开前门')
        }
      } else {
        // 尝试向后抽出
        // 要求两个后门都打开
        if (isBackDoorLeftOpen.value && isBackDoorRightOpen.value) {
          console.log('🖱️ 点击设备后部 -> 向后抽出:', equipmentId)
          toggleDevicePullOut(equipmentId, -1)
        } else {
          console.log('⚠️ 请先打开双后门')
        }
      }
    }
    return
  }

  // 原有的门点击逻辑
  if (hitGroup === frontDoorGroup) {
    toggleFrontDoor(hitGroup)
  } else if (hitGroup === backDoorLeftGroup) {
    toggleBackLeftDoor(hitGroup)
  } else if (hitGroup === backDoorRightGroup) {
    toggleBackRightDoor(hitGroup)
  }
}

function toggleFrontDoor(doorGroup) {
  isFrontDoorOpen.value = !isFrontDoorOpen.value
  const targetAngle = isFrontDoorOpen.value
    ? (Math.PI / 2) * doorGroup.rotationDirection
    : 0
  animateDoor(doorGroup, targetAngle, 'front')
}

function toggleBackLeftDoor(doorGroup) {
  isBackDoorLeftOpen.value = !isBackDoorLeftOpen.value
  const targetAngle = isBackDoorLeftOpen.value
    ? (Math.PI / 2) * doorGroup.rotationDirection
    : 0
  animateDoor(doorGroup, targetAngle, 'backLeft')
}

function toggleBackRightDoor(doorGroup) {
  isBackDoorRightOpen.value = !isBackDoorRightOpen.value
  const targetAngle = isBackDoorRightOpen.value
    ? (Math.PI / 2) * doorGroup.rotationDirection
    : 0
  animateDoor(doorGroup, targetAngle, 'backRight')
}

function animateDoor(doorGroup, targetAngle, doorType) {
  let currentTween
  if (doorType === 'front') {
    currentTween = frontDoorTween
    if (currentTween) currentTween.stop()
  } else if (doorType === 'backLeft') {
    currentTween = backDoorLeftTween
    if (currentTween) currentTween.stop()
  } else if (doorType === 'backRight') {
    currentTween = backDoorRightTween
    if (currentTween) currentTween.stop()
  }

  const rot = { y: doorGroup.rotation.y }
  const tween = new TWEEN.Tween(rot, tweenGroup)
    .to({ y: targetAngle }, 600)
    .easing(TWEEN.Easing.Quartic.Out)
    .onStart(() => {})
    .onUpdate(() => {
      doorGroup.rotation.y = rot.y
    })
    .onComplete(() => {})
    .start(performance.now())

  if (doorType === 'front') {
    frontDoorTween = tween
  } else if (doorType === 'backLeft') {
    backDoorLeftTween = tween
  } else if (doorType === 'backRight') {
    backDoorRightTween = tween
  }

  // 在动画完成后处理标签和复位
  tween.onComplete(() => {
    if (doorType === 'front') {
      // 控制前门标签显示
      toggleDeviceLabels(true, isFrontDoorOpen.value)

      // 关门时自动复位设备
      if (!isFrontDoorOpen.value) {
        resetAllDevices()
      }
    } else if (doorType === 'backLeft' || doorType === 'backRight') {
      // 检查任一后门是否开启
      const isAnyBackOpen = isBackDoorLeftOpen.value || isBackDoorRightOpen.value
      // 控制后门标签显示
      toggleDeviceLabels(false, isAnyBackOpen)

      // 后门关闭时，如果任一后门关闭，则复位设备（防止穿模）
      // 注意：这里简化逻辑，只要动了后门且处于关闭状态就尝试复位
      // 更严谨的逻辑是：如果两个后门都关闭了，或者其中一个关闭导致无法抽出

      // 检查当前门是否关闭
      const isCurrentDoorOpen = doorType === 'backLeft' ? isBackDoorLeftOpen.value : isBackDoorRightOpen.value

      if (!isCurrentDoorOpen) {
        resetAllDevices()
      }
    }
  })
}

// 🏷️ 切换设备标签显示状态
function toggleDeviceLabels(isFront, visible) {
  equipmentMeshes.forEach((deviceInfo) => {
    if (isFront) {
      // 前门标签
      if (visible) {
        if (!deviceInfo.frontLabel) {
          deviceInfo.frontLabel = createLabel(deviceInfo, true)
          scene.add(deviceInfo.frontLabel)
        }
        deviceInfo.frontLabel.visible = true
      } else {
        if (deviceInfo.frontLabel) deviceInfo.frontLabel.visible = false
      }
    } else {
      // 后门标签
      if (visible) {
        if (!deviceInfo.backLabel) {
          deviceInfo.backLabel = createLabel(deviceInfo, false)
          scene.add(deviceInfo.backLabel)
        }
        deviceInfo.backLabel.visible = true
      } else {
        if (deviceInfo.backLabel) deviceInfo.backLabel.visible = false
      }
    }
  })
}

// 🏷️ 创建标签 (通用)
function createLabel(deviceInfo, isFront) {
  const { mesh, name, depth } = deviceInfo
  const labelGroup = new THREE.Group()

  // 1. 标签位置
  // 前标签：机柜右侧外部 (x=0.5)
  // 后标签：机柜左侧外部 (x=-0.5) -> 用户要求换一侧
  const labelX = isFront ? 0.5 : -0.5
  const labelY = mesh.position.y
  // Z轴位置：前标签与前面板平齐，后标签与后面板平齐
  const labelZ = isFront ? (mesh.position.z + depth / 2) : (mesh.position.z - depth / 2)

  labelGroup.position.set(labelX, labelY, labelZ)

  // 2. 创建文字标签 (Canvas) - 复用逻辑
  const labelCanvas = document.createElement('canvas')
  const ctx = labelCanvas.getContext('2d')
  if (!ctx) return
  labelCanvas.width = 512
  labelCanvas.height = 128

  const borderColor = '#00ffff'

  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)'
  ctx.fillRect(4, 4, 504, 120)

  ctx.strokeStyle = borderColor
  ctx.lineWidth = 6
  ctx.strokeRect(4, 4, 504, 120)

  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 48px "Microsoft YaHei", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(deviceInfo.name || '设备', 256, 64)

  const texture = new THREE.CanvasTexture(labelCanvas)
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    side: THREE.DoubleSide,
  })

  const geometry = new THREE.PlaneGeometry(0.25, 0.06)
  const labelMesh = new THREE.Mesh(geometry, material)

  if (!isFront) {
    labelMesh.rotation.y = Math.PI // 旋转180度，面向后方
  }

  labelGroup.add(labelMesh)

  // 3. 创建引线
  const linePoints: any[] = []

  if (isFront) {
    // 前标签 (右侧)：从设备右边缘 -> 标签左边缘
    // labelGroup.x = 0.5, 设备右边缘 x = 0.25 -> dx = -0.25
    linePoints.push(new THREE.Vector3(-0.25, 0, 0))
    linePoints.push(new THREE.Vector3(-0.13, 0, 0))
  } else {
    // 后标签 (左侧)：从设备左边缘 -> 标签右边缘
    // labelGroup.x = -0.5, 设备左边缘 x = -0.25 -> dx = 0.25
    linePoints.push(new THREE.Vector3(0.25, 0, 0))
    linePoints.push(new THREE.Vector3(0.13, 0, 0))
  }

  const lineGeometry = new THREE.BufferGeometry().setFromPoints(linePoints)
  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x00FFFF })
  const line = new THREE.Line(lineGeometry, lineMaterial)
  labelGroup.add(line)

  // 初始隐藏
  labelGroup.visible = false

  return labelGroup
}

// 📥 复位所有设备
function resetAllDevices() {
  equipmentMeshes.forEach((deviceInfo, id) => {
    if (deviceInfo.isPulledOut) {
      toggleDevicePullOut(id)
    }
  })
}

function onWindowResize() {
  const container = containerRef.value
  if (!container || !camera || !renderer) return

  const width = container.clientWidth
  const height = container.clientHeight

  camera.aspect = width / height
  camera.updateProjectionMatrix()

  renderer.setSize(width, height)
}
</script>

<template>
  <div id="cabinet-container" ref="containerRef">
    <div id="back-button-container">
      <a-button type="small" title="返回机房概览" @click="emit('goBack')">
        <ArrowLeftOutlined /> 返回
      </a-button>
    </div>
  </div>
</template>

<style scoped>
#cabinet-container {
  width: 100%;
  height: 100%;
  position: relative; /* 确保子元素可以绝对定位 */
  overflow: hidden;
}

#back-button-container {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 10; /* 确保在 canvas 上层 */
}
#back-button-container :deep(.ant-btn) {
  color: #ffffff !important; /* 白色文字和图标 */
}
</style>
