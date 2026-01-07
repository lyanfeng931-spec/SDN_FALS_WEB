<script setup lang="ts">
import type { Cabinet } from './useRoomMap'
import { FormOutlined } from '@ant-design/icons-vue'
import * as TWEEN from '@tweenjs/tween.js'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { getRealData } from '@/api/sys/AmConfig/Amcfg'
import { editTreeNode, getTreeNodeStates } from '@/api/sys/graphtree'
import { ErrorHandle } from '@/common/common'
import {
  createCabinet,
  createComponentAirConditioner,
  createComponentBatteryGroup,
  createComponentDoubleDoor,
  createComponentLeftDoor,
  createComponentRightDoor,
  createComponentSensor,
  createComponentStaircase,
  createComponentTextLabel,
  createComponentWindow,
  createFloorGroup,
  createLights,
  createWallChannelMesh,
  updateAllRackMaterials,
} from '@/components/ThreeRoomEditor/model'
import { defHttp } from '@/utils/http/axios'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'

const props = defineProps<{
  nodeInfo: any
  cabinetMap: Map<string, Cabinet>
}>()
const emit = defineEmits<{
  showRack: [cabinetId: string, floorConfig: any]
  toggleShowMode: []
}>()

// 核心 Three.js 对象 (非响应式)
let scene
let camera
let renderer
let controls
let defaultFloor
let tweenGroup
let currentZoomTween

let raycaster
let mouse

// 🚀 [性能优化] 存储当前悬停机柜的 BoxHelper (复用对象)
let hoveredHelper
// 🚀 [新增] 跟踪当前悬停的机柜ID，避免重复操作
let currentHoveredRackId
// 🚀 [新增] 跟踪当前悬停的门对象，用于发光边框效果
let currentHoveredDoor
// 🚀 [新增] ResizeObserver 实例
let resizeObserver

const originalConfig = ref<any>({
  components: [],
  cameraSettings: null,
})
const floorConfig = ref<any>({
  id: 'floor-001',
  type: 'Floor',
  props: {
    length: 20.0,
    width: 20.0,
  },
})
const alarmStatuses = ref<any>()
const alarmBlinkTime = ref(0)
const acAlarmStatuses = ref<any>()
const batteryAlarmStatuses = ref<any>()
const doorStatuses = ref<any>()
const needsRender = ref(true)
const isControlsActive = ref(false)

// 🚀 [性能优化] 在 created 中初始化非响应式数据
let components: any[] = []
let meshTexture
const alarmRacks = new Map()
const alarmACs = new Map()
const alarmBatteries = new Map()
const openDoors = new Map()
let sensorData = new Map()
let animationId
onMounted(() => {
  tweenGroup = new TWEEN.Group()

  initThree()
  initResizeObserver() // 🚀 [新增] 初始化 ResizeObserver
  initEventListeners()
  loadTextures()
  loadSceneFromJson()
  animate()

  // 🚀 [新增] 启动传感器数据轮询
  startSensorPolling()

  window.addEventListener('message', handleMessage)
})
onBeforeUnmount(() => {
  window.removeEventListener('message', handleMessage)
  stopPolling()
  stopSensorPolling() // 🚀 [新增] 停止传感器轮询

  // 🚀 [新增] 停止 ResizeObserver
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
  if (animationId) {
    cancelAnimationFrame(animationId)
  }

  // 清理全局纹理
  if (meshTexture) {
    meshTexture.dispose()
    meshTexture = null
  }

  // 清理Tween
  if (tweenGroup) {
    tweenGroup.removeAll()
    tweenGroup = null
  }

  disposeScene()
  removeEventListeners()
  if (renderer) {
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement = null
    renderer = null
  }
})

const router = useRouter()
let threeEditorWindow: Window | null = null
function navigateToEditor() {
  // this.$router.push({ path: "/three-room-editor" });
  const routeUrl = router.resolve({
    path: '/3d-room-editor',
    query: {
      treeNodeId: props.nodeInfo.TreeNodeID,
    },
  })

  // window.open(URL, 目标窗口名称)
  // '_blank' 表示在新标签页/新窗口中打开
  threeEditorWindow = window.open(routeUrl.href, '_blank')
}

function addLights() {
  createLights(scene)
}

function getComponentDimensions(type, mesh: any = null) {
  let dims
  if (type === 'Rack') dims = { width: 1.0, depth: 1.0, height: 2.0 }
  if (type === 'LeftDoor') dims = { width: 0.8, depth: 0.1, height: 2.0 }
  if (type === 'LeftDoor') dims = { width: 0.8, depth: 0.1, height: 2.0 }
  if (type === 'RightDoor') dims = { width: 0.8, depth: 0.1, height: 2.0 }
  if (type === 'AirConditioner')
    dims = { width: 0.6, depth: 0.5, height: 1.975 }
  if (type === 'Wall') {
    let depth = getDefaultProps('Wall').floorDepth
    if (mesh) {
      const comp = components.find(c => c.mesh === mesh)
      if (comp && comp.props.floorDepth !== undefined) {
        depth = comp.props.floorDepth
      }
    }
    dims = { width: 0.1, depth, height: 3.0 }
  }
  if (type === 'Floor') {
    dims = {
      width: floorConfig.value.props.width,
      depth: floorConfig.value.props.length,
      height: 0.01,
    }
  }

  if (!dims) return { width: 1.0, depth: 1.0, height: 2.0 }

  if (mesh && type !== 'Floor') {
    const rotY = mesh.rotation.y % (Math.PI * 2)
    if (
      Math.abs(rotY - Math.PI / 2) < 0.01
      || Math.abs(rotY - (3 * Math.PI) / 2) < 0.01
    ) {
      const temp = dims.width
      dims.width = dims.depth
      dims.depth = temp
    }
  }
  return dims
}
const containerRef = ref<Nullable<HTMLElement>>(null)
function initThree() {
  const container = containerRef.value
  if (!container) return
  const width = container.clientWidth
  const height = container.clientHeight

  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0A264C)

  // 🚀 [修复] 防止高度为0导致 aspect 为 NaN
  const aspect = height > 0 ? width / height : 1.0
  camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000)
  camera.position.set(2, 2, 5)
  camera.lookAt(0, 1, 0)

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    logarithmicDepthBuffer: false, // 🚀 [性能优化] 关闭对数深度缓冲区，避免小场景抖动
  })
  renderer.setPixelRatio(window.devicePixelRatio) // 🚀 [高清优化] 设置像素比
  renderer.setSize(width, height)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.2
  renderer.sortObjects = true
  container.appendChild(renderer.domElement)

  addLights()

  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.05
  controls.enablePan = true // 🚀 启用平移（鼠标中键拖动）
  controls.screenSpacePanning = false
  controls.minDistance = 1
  controls.maxDistance = 50
  controls.maxPolarAngle = Math.PI / 2

  // 🚀 [性能优化] 只在控制器变化时触发渲染
  controls.addEventListener('change', () => {
    requestRender()
  })

  // 🚀 [修复] 控制器开始/结束事件，确保 billboard 正确更新
  controls.addEventListener('start', () => {
    isControlsActive.value = true
  })
  controls.addEventListener('end', () => {
    isControlsActive.value = false
    requestRender()
  })

  raycaster = new THREE.Raycaster()
  mouse = new THREE.Vector2()

  const floorGroup = createFloorGroup()
  floorGroup.userData.id = floorConfig.value.id
  floorGroup.userData.componentType = floorConfig.value.type
  scene.add(floorGroup)
  defaultFloor = floorGroup

  components.push({
    id: floorConfig.value.id,
    type: floorConfig.value.type,
    mesh: floorGroup,
    props: floorConfig.value.props,
  })
}

function initEventListeners() {
  // window.addEventListener('resize', onWindowResize) // 🚀 [移除] 改用 ResizeObserver
  // 🚀 [修复] 监听场景重绘事件 (来自 Troika Text)
  // 🚀 [修复] 监听场景重绘事件 (来自 Troika Text)
  window.addEventListener('scene-needs-render', requestRender)

  // 🚀 [更新] 添加 mousemove 监听，用于悬停选中
  if (renderer) {
    renderer.domElement.addEventListener(
      'mousemove',
      onSceneMouseMove,
    )
    // 保留双击监听，用于导航（不处理选中效果）
    renderer.domElement.addEventListener(
      'dblclick',
      onSceneDoubleClick,
    )
  }
}
function removeEventListeners() {
  // window.removeEventListener('resize', this.onWindowResize)
  window.removeEventListener('scene-needs-render', requestRender)
  if (renderer) {
    // 🚀 [更新] 移除 mousemove 监听
    renderer.domElement.removeEventListener(
      'mousemove',
      onSceneMouseMove,
    )
    renderer.domElement.removeEventListener(
      'dblclick',
      onSceneDoubleClick,
    )
  }
}

function animate(time) {
  if (!renderer) return // 如果renderer已被销毁，停止动画
  animationId = requestAnimationFrame(animate)
  tweenGroup.update(time)
  // 🚀 [性能] 阻尼控制器需要持续更新，但change事件会触发渲染
  if (controls) controls.update()

  // 🚀 [更新] 更新 hoveredHelper
  if (hoveredHelper) {
    hoveredHelper.update()
  }

  // 🔴 告警闪烁效果 (使用正弦波实现平滑闪烁)
  if (
    alarmRacks.size > 0
    || alarmACs.size > 0
    || alarmBatteries.size > 0
  ) {
    alarmBlinkTime.value += 0.08
    const BLINK_SPEED = 3.0
    const blinkPhase
      = (Math.sin(alarmBlinkTime.value * BLINK_SPEED) + 1) / 2
    const blinkIntensity = 0.3 + blinkPhase * 0.7

    // 🔴 更新机柜告警闪烁
    const alarmColor = new THREE.Color(0xFF0000) // 🚀 [性能] 提前创建颜色对象
    const glowColor = new THREE.Color(0xFF3333)
    const blackColor = new THREE.Color(0x000000)

    for (const [rackId, rackInfo] of alarmRacks.entries()) {
      if (rackInfo.alarmStatus === 'alarm') {
        const originalColor = rackInfo.originalColor

        rackInfo.mesh.traverse((child) => {
          if (child.isMesh && child.material) {
            const material = Array.isArray(child.material)
              ? child.material[0]
              : child.material

            if (material) {
              if (material.color) {
                material.color.lerpColors(
                  originalColor,
                  alarmColor,
                  blinkIntensity,
                )
              }
              if (material.emissive) {
                material.emissive.lerpColors(
                  new THREE.Color(0x000000),
                  glowColor,
                  blinkIntensity * 0.8,
                )
              }
              if (material.transparent !== undefined) {
                material.opacity = 0.85 + blinkIntensity * 0.15
              }
            }
          }
        })
      }
    }

    // 🚀 更新空调告警闪烁
    for (const [acId, acInfo] of alarmACs.entries()) {
      if (acInfo.alarmStatus === 'alarm') {
        const originalColor = acInfo.originalColor

        acInfo.mesh.traverse((child) => {
          if (child.isMesh && child.material) {
            const material = Array.isArray(child.material)
              ? child.material[0]
              : child.material

            if (material) {
              if (material.color) {
                material.color.lerpColors(
                  originalColor,
                  alarmColor,
                  blinkIntensity,
                )
              }
              if (material.emissive) {
                material.emissive.lerpColors(
                  new THREE.Color(0x000000),
                  glowColor,
                  blinkIntensity * 0.8,
                )
              }
              if (material.transparent !== undefined) {
                material.opacity = 0.85 + blinkIntensity * 0.15
              }
            }
          }
        })
      }
    }

    // 🚀 更新蓄电池组告警闪烁
    for (const [batteryId, batteryInfo] of alarmBatteries.entries()) {
      if (batteryInfo.alarmStatus === 'alarm') {
        const originalColor = batteryInfo.originalColor

        batteryInfo.mesh.traverse((child) => {
          if (child.isMesh && child.material) {
            const material = Array.isArray(child.material)
              ? child.material[0]
              : child.material

            if (material) {
              if (material.color) {
                material.color.lerpColors(
                  originalColor,
                  alarmColor,
                  blinkIntensity,
                )
              }
              if (material.emissive) {
                material.emissive.lerpColors(
                  new THREE.Color(0x000000),
                  glowColor,
                  blinkIntensity * 0.8,
                )
              }
              // 🔑 不修改opacity，避免架子变透明看起来有洞
              // if (material.transparent !== undefined) {
              //   material.opacity = 0.85 + blinkIntensity * 0.15;
              // }
            }
          }
        })
      }
    }
  }

  // 🚀 [关键修复] 手动更新传感器 billboard 效果
  if (camera) {
    scene.traverse((child) => {
      if (child.userData && child.userData.needsBillboard) {
        child.quaternion.copy(camera.quaternion)
      }
    })
  }

  // 🚀 [性能优化] 只在控制器移动或有告警闪烁时渲染
  // 🚀 [修复] 控制器活动时持续渲染，确保 billboard 正确更新
  const hasAlarms
    = alarmRacks.size > 0
      || alarmACs.size > 0
      || alarmBatteries.size > 0
  if (needsRender.value || hasAlarms || isControlsActive.value) {
    if (scene && camera && renderer) {
      renderer.render(scene, camera)
    }
    // 如果没有告警，重置渲染标志
    if (!hasAlarms) {
      needsRender.value = false
    }
  }
}
function requestRender() {
  needsRender.value = true
}

function loadTextures() {
  const loader = new THREE.TextureLoader()
  loader.load(
    '/images/mesh_pattern.png',
    (texture) => {
      meshTexture = texture
      meshTexture.wrapS = THREE.RepeatWrapping
      meshTexture.wrapT = THREE.RepeatWrapping
      meshTexture.repeat.set(1, 3)
      meshTexture.minFilter = THREE.LinearFilter
      updateAllRackMaterials(scene, texture)
    },
    undefined,
    error => console.error('Failed to load mesh texture:', error),
  )
}

function getDefaultProps(type) {
  switch (type) {
    case 'Wall':
      return { floorDepth: 15.0 }
    case 'Rack':
      return { rackId: '', equipmentId: '' }
    case 'LeftDoor':
      return { isLeftDoorOpen: false }
    case 'RightDoor':
      return { isRightDoorOpen: false }
    case 'AirConditioner':
      return { targetId: '' }
    case 'Floor':
      return floorConfig.value.props
    default:
      return {}
  }
}

function getCurrentCameraSettings() {
  if (!camera || !controls) {
    return null
  }
  return {
    position: camera.position.clone(),
    target: controls.target.clone(),
    zoom: camera.zoom,
  }
}

function applyCameraSettings(settings) {
  if (!settings || !controls || !camera) return

  const { distance, polarAngle, azimuthalAngle } = settings

  if (
    distance !== undefined
    && polarAngle !== undefined
    && azimuthalAngle !== undefined
  ) {
    // 1. Calculate target position based on spherical coordinates
    const spherical = new THREE.Spherical(
      distance,
      polarAngle,
      azimuthalAngle,
    )

    const offset = new THREE.Vector3().setFromSpherical(spherical)

    // 2. Calculate new camera position (assuming target is 0,0,0 or preserving current target if needed)
    // For initial load, we usually want to animate from the default position to the configured position
    const targetTarget = new THREE.Vector3(0, 0, 0) // Default target
    const targetPos = targetTarget.clone().add(offset)

    // 3. Animate to the new position
    const startPos = camera.position.clone()
    const startTarget = controls.target.clone()

    new TWEEN.Tween(startPos, tweenGroup)
      .to(targetPos, 1500) // Longer duration for initial load smoothness
      .easing(TWEEN.Easing.Cubic.Out)
      .onUpdate(() => {
        camera.position.copy(startPos)
      })
      .start()

    new TWEEN.Tween(startTarget, tweenGroup)
      .to(targetTarget, 1500)
      .easing(TWEEN.Easing.Cubic.Out)
      .onUpdate(() => {
        controls.target.copy(startTarget)
        controls.update()
      })
      .start()
  }
}

function rebuildScene(configComponents) {
  if (!scene || typeof scene.traverse !== 'function') {
    return
  }

  const toRemove = []
  scene.traverse((child) => {
    if (
      child.userData.componentType
      && child.userData.componentType !== 'Floor'
    ) {
      toRemove.push(child)
    }
  })
  toRemove.forEach((child) => {
    scene.remove(child)
    disposeObject(child)
  })

  components.forEach((comp) => {
    if (comp.type === 'Floor') return
    if (comp.mesh) {
      disposeObject(comp.mesh)
      scene.remove(comp.mesh)
    }
  })

  components = components.filter(c => c.type === 'Floor')

  configComponents.forEach((item) => {
    if (item.type === 'Floor') {
      // 保留完整的 Floor props（包括 cameraSettings）
      floorConfig.value.props = {
        ...floorConfig.value.props,
        ...item.props,
      }

      if (defaultFloor) {
        defaultFloor.scale.set(
          floorConfig.value.props.width / 30.0,
          1.0,
          floorConfig.value.props.length / 30.0,
        )
      }
      return
    }
    if (!item.props) {
      item.props = {}
    }
    if (!item.position) item.position = { x: 0, y: 0, z: 0 }
    if (!item.rotation) item.rotation = { x: 0, y: 0, z: 0 }

    if (item.type === 'Wall' && item.props.floorDepth === undefined) {
      item.props.floorDepth = getDefaultProps('Wall').floorDepth
    }

    let mesh: any = null
    switch (item.type) {
      case 'Wall':
        mesh = createWallChannelMesh(item)
        break
      case 'Rack':
        mesh = createCabinet(item, meshTexture, tweenGroup)
        break
      case 'LeftDoor':
        mesh = createComponentLeftDoor(item)
        break
      case 'RightDoor':
        mesh = createComponentRightDoor(item)
        break
      case 'DoubleDoor':
        mesh = createComponentDoubleDoor(item)
        break
      case 'AirConditioner':
        mesh = createComponentAirConditioner(item)
        break
      case 'BatteryGroup':
        mesh = createComponentBatteryGroup(item)
        break
      case 'TextLabel':
        mesh = createComponentTextLabel(item)
        break
      case 'Window':
        mesh = createComponentWindow(item)
        break
      case 'Staircase':
        mesh = createComponentStaircase(item)
        break
      case 'TempHumiditySensor':
        mesh = createComponentSensor(item, 'TempHumidity')
        break
      case 'SmokeSensor':
        mesh = createComponentSensor(item, 'Smoke')
        break
      case 'WaterSensor':
        mesh = createComponentSensor(item, 'Water')
        break
    }
    if (mesh) {
      mesh.userData.id = item.id
      mesh.userData.componentType = item.type
      if (item.rotation) {
        mesh.rotation.set(
          item.rotation.x,
          item.rotation.y,
          item.rotation.z,
        )
      }
      scene.add(mesh)

      components.push({
        id: item.id,
        type: item.type,
        mesh,
        props: item.props,
      })
    }
  })

  if (meshTexture) {
    updateAllRackMaterials(scene, meshTexture)
  }
  if (renderer && scene && camera) {
    renderer.render(scene, camera)
  }
}

function animateCameraZoom(startDistance, endDistance) {
  if (startDistance === endDistance || !controls) return
  const cameraPos = camera.position.clone()
  const targetPos = controls.target.clone()
  const direction = cameraPos.sub(targetPos).normalize()
  const targetVector = direction.multiplyScalar(endDistance)
  const targetCameraPos = targetPos.add(targetVector)
  const start = { x: cameraPos.x, y: cameraPos.y, z: cameraPos.z }
  const end = {
    x: targetCameraPos.x,
    y: targetCameraPos.y,
    z: targetCameraPos.z,
  }
  if (currentZoomTween) {
    currentZoomTween.stop()
  }

  currentZoomTween = new TWEEN.Tween(start, tweenGroup)
    .to(end, 600) // Slightly faster but with InOut easing for "silky" feel
    .easing(TWEEN.Easing.Quadratic.InOut) // InOut creates a smooth acceleration and deceleration
    .onUpdate(() => {
      camera.position.set(start.x, start.y, start.z)
    })
    .onComplete(() => {
      currentZoomTween = null
    })
    .start()
}
function zoomIn() {
  const currentDist = camera.position.distanceTo(controls.target)
  const newDist = Math.max(currentDist * 0.8, controls.minDistance) // Less aggressive step (0.8 vs 0.7)
  animateCameraZoom(currentDist, newDist)
}
function zoomOut() {
  const currentDist = camera.position.distanceTo(controls.target)
  const newDist = Math.min(currentDist * 1.2, controls.maxDistance) // Less aggressive step (1.2 vs 1.3)
  animateCameraZoom(currentDist, newDist)
}
function resetView() {
  let targetPos = new THREE.Vector3(2, 2, 5)
  let targetTarget = new THREE.Vector3(0, 0, 0) // Default target center

  // Use config settings from Floor props if available
  if (floorConfig.value.props?.cameraSettings) {
    const settings = floorConfig.value.props.cameraSettings
    if (
      settings.distance !== undefined
      && settings.polarAngle !== undefined
      && settings.azimuthalAngle !== undefined
    ) {
      const spherical = new THREE.Spherical(
        settings.distance,
        settings.polarAngle,
        settings.azimuthalAngle,
      )
      const offset = new THREE.Vector3().setFromSpherical(spherical)
      targetPos = targetTarget.clone().add(offset)
    }
  }

  const duration = 1000 // Slightly longer for better effect

  new TWEEN.Tween(camera.position, tweenGroup)
    .to(targetPos, duration)
    .easing(TWEEN.Easing.Cubic.Out)
    .start()

  new TWEEN.Tween(controls.target, tweenGroup)
    .to(targetTarget, duration)
    .easing(TWEEN.Easing.Cubic.Out)
    .onUpdate(() => {
      // Only update controls when target changes to ensure damping/state is correct
      controls.update()
    })
    .start()
}

// 🚀 [新增] 鼠标移动事件处理：用于悬停选中效果 (BoxHelper + 发光边框)
function onSceneMouseMove(event) {
  if (!renderer || !camera || !raycaster || !scene)
    return

  const rect = renderer.domElement.getBoundingClientRect()
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(mouse, camera)

  const raycastableMeshes = scene?.children?.filter(
    obj => obj.isMesh || obj.isGroup,
  )
  const intersects = raycaster.intersectObjects(
    raycastableMeshes,
    true,
  )

  let hoverTarget: any = null
  let hoverRackId = null
  let isDoor = false // 🚀 标记是否为门

  if (intersects.length > 0) {
    // 🚀 [优化] 优先检查 MegaHitBox
    // 如果命中了 MegaHitBox，直接使用它作为目标
    // 但我们需要向上查找组件根节点
    let hitObject = intersects[0].object

    // 向上遍历，找到组件的根对象
    let current = hitObject
    while (current && !current.userData.componentType) {
      current = current.parent
    }

    if (current) {
      hoverTarget = current
      const type = hoverTarget.userData.componentType

      if (
        type === 'Rack'
        || type === 'AirConditioner'
        || type === 'BatteryGroup'
        || type === 'LeftDoor'
        || type === 'RightDoor'
        || type === 'DoubleDoor' // 🚀 [新增] 支持双开门
      ) {
        hoverRackId = hoverTarget.userData.id
        isDoor = ['LeftDoor', 'RightDoor', 'DoubleDoor'].includes(type)
      }
    }
  }

  // 情况 1: 鼠标从一个组件移开，或移到空白处
  if (hoverRackId === null || hoverRackId !== currentHoveredRackId) {
    // 移除/隐藏 BoxHelper
    if (hoveredHelper) {
      hoveredHelper.visible = false // 🚀 [性能优化] 仅隐藏，不销毁
    }

    // 🚀 [新增] 隐藏之前门的发光边框
    if (currentHoveredDoor) {
      currentHoveredDoor.traverse((child) => {
        if (child.userData.isGlowEdge && child.material) {
          child.material.opacity = 0 // 隐藏发光边框
        }
      })
      currentHoveredDoor = null
    }

    currentHoveredRackId = null
    document.body.style.cursor = 'default' // 恢复默认鼠标
  }

  // 情况 2: 鼠标悬停到一个新的组件上
  if (hoverRackId !== null && hoverRackId !== currentHoveredRackId) {
    if (hoverTarget) {
      hoverTarget.updateWorldMatrix(true, true)
    }

    document.body.style.cursor = 'pointer' // 🚀 [新增] 变为手型鼠标

    if (isDoor) {
      // 🌟 [新增] 门使用发光边框效果
      hoverTarget.traverse((child) => {
        if (child.userData.isGlowEdge && child.material) {
          child.material.opacity = 1.0 // 🚀 [增强] 显示发光边框，完全不透明更明显
          child.material.color.set(0x0088FF) // 🚀 [增强] 使用更深的青蓝色，更容易看清
          child.material.depthTest = false // 确保始终可见
        }
      })
      currentHoveredDoor = hoverTarget
    } else {
      // 其他组件使用BoxHelper
      // 🚀 [性能优化] 复用 BoxHelper
      if (!hoveredHelper) {
        hoveredHelper = new THREE.BoxHelper(
          new THREE.Mesh(),
          0xFFFF00,
        )
        if (hoveredHelper.material) {
          hoveredHelper.material.depthTest = false
          hoveredHelper.material.depthWrite = false
        }
        scene.add(hoveredHelper)
      }

      // 确保 helper 在场景中 (如果之前被移除了)
      if (hoveredHelper.parent !== scene) {
        scene.add(hoveredHelper)
      }

      hoveredHelper.setFromObject(hoverTarget)
      hoveredHelper.visible = true
    }

    currentHoveredRackId = hoverRackId
    requestRender()
  }
}

// 🚀 [更新] 双击事件处理方法：仅用于路由跳转
function onSceneDoubleClick(event) {
  if (
    !renderer
    || !camera
    || !raycaster
    || !scene
  ) {
    return
  }

  const rect = renderer.domElement.getBoundingClientRect()
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(mouse, camera)

  const raycastableMeshes = scene?.children?.filter(
    obj => obj.isMesh || obj.isGroup,
  )
  const intersects = raycaster.intersectObjects(
    raycastableMeshes,
    true,
  )

  if (intersects.length > 0) {
    let dblClickTarget = intersects[0].object

    // 🚀 [优化] 向上查找组件根节点 (支持 MegaHitBox)
    while (dblClickTarget && !dblClickTarget.userData.componentType) {
      dblClickTarget = dblClickTarget.parent
    }

    // 检查是否是机柜 (Rack) - 使用rackId跳转
    if (
      dblClickTarget
      && dblClickTarget.userData.componentType === 'Rack'
    ) {
      const componentId = dblClickTarget.userData.id
      const comp = components.find(c => c.id === componentId)

      if (comp && comp.props && comp.props.rackId) {
        const rackId = comp.props.rackId

        if (rackId && rackId.toString().trim() !== '') {
          emit('show-rack', rackId, floorConfig.value)
        }
      }
    }

    // 检查是否是门 (LeftDoor / RightDoor / DoubleDoor)
    if (
      dblClickTarget
      && (dblClickTarget.userData.componentType === 'LeftDoor'
        || dblClickTarget.userData.componentType === 'RightDoor'
        || dblClickTarget.userData.componentType === 'DoubleDoor') // 🚀 [新增] 支持双开门
    ) {
      alert('预留以后门的控制')
    }

    // 检查是否是空调 (AirConditioner)
    if (
      dblClickTarget
      && dblClickTarget.userData.componentType === 'AirConditioner'
    ) {
      alert('预留以后空调的控制')
    }
  }
}

function onWindowResize() {
  const container = containerRef.value
  if (!container || !camera || !renderer) return
  const width = container.clientWidth
  const height = container.clientHeight

  if (height === 0) return // 防止除以0

  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
  requestRender() // 🚀 [新增] 调整大小后请求渲染
}

// 🚀 [新增] 初始化 ResizeObserver
function initResizeObserver() {
  const container = containerRef.value
  if (!container) return

  resizeObserver = new ResizeObserver((entries) => {
    // 我们只需要知道尺寸变了，具体尺寸在 onWindowResize 中获取即可
    // 或者使用 entry.contentRect
    for (const entry of entries) {
      if (entry.target === container) {
        onWindowResize()
      }
    }
  })

  resizeObserver.observe(container)
}

// 🛠️ 收集场景中所有有效的机柜设备 ID (equipmentId，用于告警)
function collectRackEquipmentIds() {
  const ids = new Set()
  components.forEach((c) => {
    if (c.type === 'Rack' && c.props && c.props.equipmentId) {
      ids.add(String(c.props.equipmentId))
    }
  })

  const validIds = Array.from(ids).filter(
    (id: any) => id && id !== 'undefined' && id !== 'null' && id.trim() !== '',
  )
  return validIds
}

// 🛠️ 收集场景中所有有效的机柜 ID (rackId，用于获取资源和名称)
function collectRackIds() {
  const ids = new Set()
  components.forEach((c) => {
    if (c.type === 'Rack' && c.props && c.props.rackId) {
      ids.add(String(c.props.rackId))
    }
  })

  const validIds = Array.from(ids).filter(
    (id: any) => id && id !== 'undefined' && id !== 'null' && id.trim() !== '',
  )
  return validIds
}

// 🚪 收集场景中所有有效的门 ID (targetId)
function collectDoorIds() {
  const ids = new Set()
  components.forEach((c) => {
    if (
      ['LeftDoor', 'RightDoor', 'DoubleDoor'].includes(c.type)
      && c.props
      && c.props.targetId
    ) {
      ids.add(String(c.props.targetId))
    }
  })

  const validIds = Array.from(ids).filter(
    (id: string) => id && id !== 'undefined' && id !== 'null' && id.trim() !== '',
  )
  return validIds
}

// 🚀 [新增] 收集场景中所有有效的空调 ID (targetId)
function collectACIds() {
  const ids = new Set()
  components.forEach((c) => {
    if (c.type === 'AirConditioner' && c.props && c.props.targetId) {
      ids.add(String(c.props.targetId))
    }
  })

  const validIds = Array.from(ids).filter(
    (id: any) => id && id !== 'undefined' && id !== 'null' && id.trim() !== '',
  )
  return validIds
}

// 🚀 [新增] 收集场景中所有有效的蓄电池组 ID (targetId)
function collectBatteryIds() {
  const ids = new Set()

  components.forEach((c) => {
    if (c.type === 'BatteryGroup') {
      if (c.props && c.props.targetId) {
        ids.add(String(c.props.targetId))
      }
    }
  })

  const validIds = Array.from(ids).filter(
    (id: any) => id && id !== 'undefined' && id !== 'null' && id.trim() !== '',
  )
  return validIds
}
const DataSetID = localStorage.getItem('DataSetID') ?? ''

// 🔴 获取告警状态（机柜 - 使用设备ID）
async function fetchAlarmStatuses() {
  const equipmentIds = collectRackEquipmentIds()
  if (equipmentIds.length === 0) {
    return
  }

  try {
    const { result } = await getTreeNodeStates({ DataSetID, TreeNodeIDs: equipmentIds })

    // 更新告警状态 Map（key是equipmentId）
    alarmStatuses.value = {}
    result.forEach((item) => {
      if (item) {
        alarmStatuses.value[item.TreeNodeID] = ['nsUnknown', 'nsNormal', 'nsShield'].includes(item.TreeNodeState) ? 'normal' : 'alarm'
      }
    })

    // 更新场景显示
    updateRackAlarmStatus()
  } catch (error) {
    ErrorHandle(error)
  }
}

// 🔴 更新机柜告警视觉状态
function updateRackAlarmStatus() {
  // 1️⃣ 清理孤儿告警状态（对应的机柜已不存在或 Mesh 已变化）
  const validRackIds = new Set(
    components
      .filter(
        c => c.type === 'Rack' && c.mesh && c.props && c.props.equipmentId,
      )
      .map(c => c.id),
  )

  // 清理 alarmRacks Map 中不再有效的条目
  for (const [rackId, rackInfo] of alarmRacks.entries()) {
    if (!validRackIds.has(rackId)) {
      // 恢复颜色
      if (rackInfo.mesh) {
        rackInfo.mesh.traverse((child) => {
          if (child.isMesh && child.material && child.material.color) {
            child.material.color.copy(rackInfo.originalColor)
          }
        })
      }
      alarmRacks.delete(rackId)
    }
  }

  // 2️⃣ 更新当前有效机柜的告警状态（使用equipmentId）
  components.forEach((comp) => {
    if (
      comp.type === 'Rack'
      && comp.mesh
      && comp.props?.equipmentId
    ) {
      const equipmentId = String(comp.props.equipmentId)
      const alarmStatus = alarmStatuses.value[equipmentId]

      if (alarmStatus === 'alarm') {
        if (!alarmRacks.has(comp.id)) {
          let originalColor = new THREE.Color(0xAAAAAA)

          comp.mesh.traverse((child) => {
            if (
              child.isMesh
              && child.material
              && child.material.color
              && !alarmRacks.has(comp.id)
            ) {
              originalColor = child.material.color.clone()
            }
          })

          alarmRacks.set(comp.id, {
            mesh: comp.mesh,
            originalColor,
            alarmStatus: 'alarm',
          })
        }
      } else {
        // 正常状态或无告警数据，移除告警
        if (alarmRacks.has(comp.id)) {
          const rackInfo = alarmRacks.get(comp.id)

          comp.mesh.traverse((child) => {
            if (child.isMesh && child.material && child.material.color) {
              child.material.color.copy(rackInfo.originalColor)
            }
          })

          alarmRacks.delete(comp.id)
        }
      }
    }
  })
}

// 🚀 [新增] 获取空调告警状态（使用设备ID）
async function fetchACAlarmStatuses() {
  const acIds = collectACIds()
  if (acIds.length === 0) return

  try {
    const { result } = await getTreeNodeStates({ DataSetID, TreeNodeIDs: acIds })

    acAlarmStatuses.value = {}
    result.forEach((item) => {
      if (item) {
        acAlarmStatuses.value[item.TreeNodeID] = ['nsUnknown', 'nsNormal', 'nsShield'].includes(item.TreeNodeState) ? 'normal' : 'alarm'
      }
    })

    updateACAlarmStatus()
  } catch (error) {
    ErrorHandle(error)
  }
}

// 🚀 [新增] 更新空调告警视觉状态
function updateACAlarmStatus() {
  // 清理孤儿告警状态
  const validACIds = new Set(
    components
      .filter(
        c =>
          c.type === 'AirConditioner'
          && c.mesh
          && c.props
          && c.props.targetId,
      )
      .map(c => c.id),
  )

  for (const [acId, acInfo] of alarmACs.entries()) {
    if (!validACIds.has(acId)) {
      if (acInfo.mesh) {
        acInfo.mesh.traverse((child) => {
          if (child.isMesh && child.material && child.material.color) {
            child.material.color.copy(acInfo.originalColor)
          }
        })
      }
      alarmACs.delete(acId)
    }
  }

  // 更新当前有效空调的告警状态
  components.forEach((comp) => {
    if (
      comp.type === 'AirConditioner'
      && comp.mesh
      && comp.props
      && comp.props.targetId
    ) {
      const targetId = String(comp.props.targetId)
      const alarmStatus = acAlarmStatuses.value[targetId]

      if (alarmStatus === 'alarm') {
        if (!alarmACs.has(comp.id)) {
          let originalColor = new THREE.Color(0xAAAAAA)

          comp.mesh.traverse((child) => {
            if (
              child.isMesh
              && child.material?.color
              && !alarmACs.has(comp.id)
            ) {
              originalColor = child.material.color.clone()
            }
          })

          alarmACs.set(comp.id, {
            mesh: comp.mesh,
            originalColor,
            alarmStatus: 'alarm',
          })
        }
      } else {
        if (alarmACs.has(comp.id)) {
          const acInfo = alarmACs.get(comp.id)

          comp.mesh.traverse((child) => {
            if (child.isMesh && child.material && child.material.color) {
              child.material.color.copy(acInfo.originalColor)
            }
          })

          alarmACs.delete(comp.id)
        }
      }
    }
  })
}

// 🚀 [新增] 获取蓄电池组告警状态（使用设备ID）
async function fetchBatteryAlarmStatuses() {
  const batteryIds = collectBatteryIds()
  if (batteryIds.length === 0) return

  try {
    const { result } = await getTreeNodeStates({ DataSetID, TreeNodeIDs: batteryIds })

    batteryAlarmStatuses.value = {}
    result.forEach((item) => {
      if (item) {
        batteryAlarmStatuses.value[item.TreeNodeID] = ['nsUnknown', 'nsNormal', 'nsShield'].includes(item.TreeNodeState) ? 'normal' : 'alarm'
      }
    })

    updateBatteryAlarmStatus()
  } catch (error) {
    console.error('Failed to fetch Battery alarm statuses:', error)
  }
}

// 🚀 [新增] 更新蓄电池组告警视觉状态
function updateBatteryAlarmStatus() {
  // 清理孤儿告警状态
  const validBatteryIds = new Set(
    components
      .filter(
        c =>
          c.type === 'BatteryGroup' && c.mesh && c.props && c.props.targetId,
      )
      .map(c => c.id),
  )

  for (const [batteryId, batteryInfo] of alarmBatteries.entries()) {
    if (!validBatteryIds.has(batteryId)) {
      if (batteryInfo.mesh) {
        batteryInfo.mesh.traverse((child) => {
          if (child.isMesh && child.material && child.material.color) {
            child.material.color.copy(batteryInfo.originalColor)
          }
        })
      }
      alarmBatteries.delete(batteryId)
    }
  }

  // 更新当前有效蓄电池组的告警状态
  components.forEach((comp) => {
    // 🔑 关键：只处理有targetId的蓄电池组
    if (comp.type === 'BatteryGroup' && comp.mesh) {
      const hasTargetId = comp.props && comp.props.targetId
      const targetId = hasTargetId ? String(comp.props.targetId) : null
      const alarmStatus = targetId
        ? batteryAlarmStatuses.value[targetId]
        : undefined

      // 🔑 严格检查：必须有targetId 且 状态为alarm 才设置告警
      if (hasTargetId && alarmStatus === 'alarm') {
        if (!alarmBatteries.has(comp.id)) {
          let originalColor = new THREE.Color(0x888888)

          comp.mesh.traverse((child) => {
            if (
              child.isMesh
              && child.material?.color
              && !alarmBatteries.has(comp.id)
            ) {
              originalColor = child.material.color.clone()
            }
          })

          alarmBatteries.set(comp.id, {
            mesh: comp.mesh,
            originalColor,
            alarmStatus: 'alarm',
          })
        }
      } else {
        // 🔑 所有其他情况（没有targetId、状态是normal、状态是undefined）都清除告警
        if (alarmBatteries.has(comp.id)) {
          const batteryInfo = alarmBatteries.get(comp.id)

          comp.mesh.traverse((child) => {
            if (child.isMesh && child.material && child.material.color) {
              child.material.color.copy(batteryInfo.originalColor)
            }
          })

          alarmBatteries.delete(comp.id)
        }
      }
    }
  })
}

// TODO: 系统没有门相关配置，先不写
// 🚪 获取门状态（使用量ID）
async function fetchDoorStatuses() {
  const doorIds = collectDoorIds()
  if (doorIds.length === 0) {
    return
  }

  try {
    // 使用axios代替fetch以便Mock.js拦截
    const promises = doorIds.map(async (id: string) => {
      try {
        // const response = await axios.get(`/api/quantity/value?id=${id}`)
        // if (response.data.code === 200) {
        // response.data.data = { value: '1' or '0', alarm: 0 or 1 }
        // 门开关状态由value决定（遥信），告警状态由alarm决定
        const doorStatus = 0
        const alarmStatus = 0
        return { targetId: id, status: doorStatus, alarm: alarmStatus }
        // }
      } catch (err) {
        console.error(`Failed to fetch quantity value for ${id}:`, err)
      }
      return null
    })

    const results = await Promise.all(promises)

    // 更新门状态 Map
    doorStatuses.value = {}
    results.forEach((item) => {
      if (item) {
        doorStatuses.value[item.targetId] = item.status
      }
    })

    // 更新场景显示
    updateDoorStatus()
  } catch (error) {
    console.error('Failed to fetch door statuses:', error)
  }
}
let sensorPollingTimer
// 🚀 [新增] 启动传感器数据轮询
function startSensorPolling() {
  sensorPollingTimer = setInterval(async () => {
    await updateSensorData()
  }, 3000) // 每3秒更新一次传感器数据
}

// 🚀 [新增] 停止传感器数据轮询
function stopSensorPolling() {
  if (sensorPollingTimer) {
    clearInterval(sensorPollingTimer)
    sensorPollingTimer = null
  }
}

// 🚀 [新增] 更新所有传感器的数据
async function updateSensorData() {
  // 收集所有传感器组件
  const sensors = components.filter(comp =>
    ['TempHumiditySensor', 'SmokeSensor', 'WaterSensor'].includes(comp.type),
  )

  if (sensors.length === 0) return

  // 收集所有需要查询的量ID
  const quantityIds = new Set()
  sensors.forEach((sensor) => {
    if (sensor.type === 'TempHumiditySensor') {
      if (sensor.props?.tempQuantityId)
        quantityIds.add(sensor.props.tempQuantityId)
      if (sensor.props?.humidityQuantityId)
        quantityIds.add(sensor.props.humidityQuantityId)
    } else if (
      sensor.type === 'SmokeSensor'
      || sensor.type === 'WaterSensor'
    ) {
      if (sensor.props?.quantityId)
        quantityIds.add(sensor.props.quantityId)
    }
  })

  if (quantityIds.size === 0) return

  // 批量获取所有量的值和告警状态
  const quantityData = {}
  try {
    const { result } = await getRealData({ QuantityIDs: [...quantityIds] })
    result.forEach((item) => {
      if (item) {
        quantityData[item.QuantityID] = {
          value: item.QuantityValue ?? 0,
          status: ['CLEAR', 'UNKNOWN'].includes(item.QuantityState) ? 'normal' : 'alarm',
        }
      }
    })
  } catch (error) {
    ErrorHandle(error)
    return
  }

  // 更新每个传感器的显示
  sensors.forEach((sensor) => {
    try {
      if (sensor.type === 'TempHumiditySensor') {
        const tempId = sensor.props?.tempQuantityId
        const humId = sensor.props?.humidityQuantityId

        const tempData = tempId ? quantityData[tempId] : null
        const humData = humId ? quantityData[humId] : null

        if (sensor.mesh && sensor.mesh.userData.updateData) {
          sensor.mesh.userData.updateData({
            temperature: tempData ? tempData.value : '--',
            tempStatus: tempData ? tempData.status : 'normal',
            humidity: humData ? humData.value : '--',
            humStatus: humData ? humData.status : 'normal',
          })
        }
      } else if (
        sensor.type === 'SmokeSensor'
        || sensor.type === 'WaterSensor'
      ) {
        const quantityId = sensor.props?.quantityId
        const data = quantityId ? quantityData[quantityId] : null

        if (sensor.mesh && sensor.mesh.userData.updateData) {
          sensor.mesh.userData.updateData({
            status: data ? data.status : 'normal',
          })
        }
      }
    } catch (error) {
      console.error('Failed to update sensor display:', error)
    }
  })

  requestRender()
}

// 🚪 更新门的视觉状态
function updateDoorStatus() {
  // 1️⃣ 清理孤儿门状态
  const validDoorIds = new Set(
    components
      .filter(
        c =>
          ['LeftDoor', 'RightDoor', 'DoubleDoor'].includes(c.type)
          && c.mesh
          && c.props
          && c.props.targetId,
      )
      .map(c => c.id),
  )

  // 清理 openDoors Map 中不再有效的条目
  for (const [doorId, doorInfo] of openDoors.entries()) {
    if (!validDoorIds.has(doorId)) {
      // 恢复原始状态
      if (doorInfo.doorPanel) {
        doorInfo.doorPanel.position.copy(doorInfo.panelOriginalPosition)
        doorInfo.doorPanel.rotation.copy(doorInfo.panelOriginalRotation)
        doorInfo.doorPanel.material.color.copy(doorInfo.originalColor)
      }
      if (doorInfo.doorHandle) {
        doorInfo.doorHandle.position.copy(doorInfo.handleOriginalPosition)
        doorInfo.doorHandle.rotation.copy(doorInfo.handleOriginalRotation)
      }
      openDoors.delete(doorId)
    }
  }

  // 2️⃣ 更新当前有效门的状态
  components.forEach((comp) => {
    if (
      ['LeftDoor', 'RightDoor', 'DoubleDoor'].includes(comp.type)
      && comp.mesh
      && comp.props
      && comp.props.targetId
    ) {
      const targetId = String(comp.props.targetId)
      const doorStatus = doorStatuses.value[targetId]

      // 🔑 使用userData查找门扇和门把手，避免因颜色变化（如红色告警）导致找不到
      let doorPanel: any = null
      let doorHandle: any = null

      comp.mesh.traverse((child) => {
        if (child.isMesh) {
          if (child.userData.isDoorPanel) {
            doorPanel = child // 门扇
          } else if (child.userData.isDoorHandle) {
            doorHandle = child // 门把手
          }
        }
      })

      // 🚀 [新增] 双门处理逻辑
      if (comp.type === 'DoubleDoor') {
        let leftLeaf: any = null
        let rightLeaf: any = null
        comp.mesh.traverse((child) => {
          if (child.userData.isLeftLeaf) leftLeaf = child
          if (child.userData.isRightLeaf) rightLeaf = child
        })

        if (!leftLeaf || !rightLeaf) {
          console.warn(`[DoubleDoor] Missing leaves for door ${comp.id}`)
          return
        }

        if (doorStatus === 1) {
          // 开门
          if (!openDoors.has(comp.id)) {
            // 保存状态
            openDoors.set(comp.id, {
              leftLeaf,
              rightLeaf,
              leftOriginalPos: leftLeaf.position.clone(),
              leftOriginalRot: leftLeaf.rotation.clone(),
              rightOriginalPos: rightLeaf.position.clone(),
              rightOriginalRot: rightLeaf.rotation.clone(),
              // 颜色保存 (假设两个门扇材质一样，只存一个即可，或者遍历修改)
              // 这里简化，只修改门扇Mesh颜色
              status: 1,
            })

            // 旋转
            // 左门：绕 -0.8 旋转 PI/2
            rotateDoorPartAroundHinge(leftLeaf, -0.8, -Math.PI / 2)
            // 右门：绕 0.8 旋转 -PI/2
            rotateDoorPartAroundHinge(rightLeaf, 0.8, Math.PI / 2)

            // 变色 (遍历子对象找 doorPanel)
            const setRed = (leaf) => {
              leaf.traverse((c) => {
                if (c.userData.isDoorPanel) {
                  if (!c.userData.originalColor)
                    c.userData.originalColor = c.material.color.clone()
                  c.material.color.set(0xFF0000)
                }
              })
            }
            setRed(leftLeaf)
            setRed(rightLeaf)
          }
        } else {
          // 关门
          if (openDoors.has(comp.id)) {
            const info = openDoors.get(comp.id)
            info.leftLeaf.position.copy(info.leftOriginalPos)
            info.leftLeaf.rotation.copy(info.leftOriginalRot)
            info.rightLeaf.position.copy(info.rightOriginalPos)
            info.rightLeaf.rotation.copy(info.rightOriginalRot)

            // 恢复颜色
            const restoreColor = (leaf) => {
              leaf.traverse((c) => {
                if (c.userData.isDoorPanel && c.userData.originalColor) {
                  c.material.color.copy(c.userData.originalColor)
                }
              })
            }
            restoreColor(info.leftLeaf)
            restoreColor(info.rightLeaf)

            openDoors.delete(comp.id)
          }
        }
        return // 双门处理完毕
      }

      if (!doorPanel) return // 没找到门扇，跳过

      if (doorStatus === 1) {
        // 开门状态
        if (!openDoors.has(comp.id)) {
          // 保存原始状态
          const originalColor = doorPanel.material.color.clone()
          const panelOriginalPosition = doorPanel.position.clone()
          const panelOriginalRotation = doorPanel.rotation.clone()
          const handleOriginalPosition = doorHandle
            ? doorHandle.position.clone()
            : null
          const handleOriginalRotation = doorHandle
            ? doorHandle.rotation.clone()
            : null

          openDoors.set(comp.id, {
            doorPanel,
            doorHandle,
            originalColor,
            panelOriginalPosition,
            panelOriginalRotation,
            handleOriginalPosition,
            handleOriginalRotation,
            status: 1,
          })

          // 设置开门旋转
          const openAngle
            = comp.type === 'LeftDoor' ? Math.PI / 2 : -Math.PI / 2
          const hingeX = comp.type === 'LeftDoor' ? -0.4 : 0.4

          // 旋转门扇：绕门轴旋转
          rotateDoorPartAroundHinge(doorPanel, hingeX, openAngle)

          // 旋转门把手：绕门轴旋转
          if (doorHandle) {
            rotateDoorPartAroundHinge(doorHandle, hingeX, openAngle)
          }

          // 设置为红色表示告警
          doorPanel.material.color.set(0xFF0000)
        }
      } else {
        // 关门状态
        if (openDoors.has(comp.id)) {
          const doorInfo = openDoors.get(comp.id)

          // 恢复门扇
          doorInfo.doorPanel.position.copy(doorInfo.panelOriginalPosition)
          doorInfo.doorPanel.rotation.copy(doorInfo.panelOriginalRotation)
          doorInfo.doorPanel.material.color.copy(doorInfo.originalColor)

          // 恢复门把手
          if (doorInfo.doorHandle) {
            doorInfo.doorHandle.position.copy(
              doorInfo.handleOriginalPosition,
            )
            doorInfo.doorHandle.rotation.copy(
              doorInfo.handleOriginalRotation,
            )
          }

          openDoors.delete(comp.id)
        }
      }
    }
  })
}

// 🚪 辅助方法：绕门轴旋转门部件
function rotateDoorPartAroundHinge(part, hingeX, angle) {
  // 保存原始位置
  const originalPos = part.position.clone()

  // 计算相对于门轴的偏移
  const offsetX = originalPos.x - hingeX
  const offsetZ = originalPos.z

  // 应用旋转矩阵
  const cosA = Math.cos(angle)
  const sinA = Math.sin(angle)

  // 新位置 = 旋转后的偏移 + 门轴位置
  const newOffsetX = offsetX * cosA - offsetZ * sinA
  const newOffsetZ = offsetX * sinA + offsetZ * cosA

  part.position.x = hingeX + newOffsetX
  part.position.z = newOffsetZ
  part.rotation.y = angle
}

watch(() => props.cabinetMap, () => {
  fetchCabinetNames()
})
// 🏷️ 获取机柜名称并显示标签
async function fetchCabinetNames() {
  // 1️⃣ 清理孤儿标签（对应的 Mesh 已不存在或 UUID 已变化）
  const validMeshUUIDs = new Set(
    components
      .filter(c => c.type === 'Rack' && c.mesh)
      .map(c => c.mesh.uuid),
  )

  const orphanLabels = scene?.children?.filter(
    child =>
      child.name === 'CabinetNameLabel'
      && !validMeshUUIDs.has(child.userData.ownerMeshId),
  )

  if (orphanLabels.length > 0) {
    orphanLabels.forEach(label => removeLabel(label))
  }

  // 3️⃣ 遍历所有 Rack 组件，同步标签状态（使用rackId）
  components.forEach((c) => {
    if (c.type === 'Rack' && c.mesh) {
      const rackId = c?.props?.rackId
      const newName = rackId ? props.cabinetMap.get(rackId)?.name : null

      updateCabinetLabel(c.mesh, newName)
    }
  })
}

// 🏷️ 更新机柜标签（创建、更新或移除）
function updateCabinetLabel(mesh, name) {
  const existingLabel = scene?.children?.find(
    child =>
      child.name === 'CabinetNameLabel'
      && child.userData.ownerMeshId === mesh.uuid,
  )

  if (name) {
    // 情况1: 需要显示标签
    if (existingLabel) {
      // 如果名称变了，重建标签
      if (existingLabel.userData.currentName !== name) {
        // console.log(`🔄 更新标签: ${existingLabel.userData.currentName} -> ${name}`);
        removeLabel(existingLabel)
        createLabelSprite(mesh, name)
      }
    } else {
      // 不存在则创建
      // //console.log(`🏷️ 创建新标签: ${name}`);
      createLabelSprite(mesh, name)
    }
  } else {
    // 情况2: 不需要显示标签 (ID被移除或无效)
    if (existingLabel) {
      // console.log(`🗑️ 移除过时标签: ${existingLabel.userData.currentName}`);
      removeLabel(existingLabel)
    }
  }
}

// 🗑️ 移除标签辅助方法
function removeLabel(label) {
  scene.remove(label)
  if (label.material.map) label.material.map.dispose()
  label.material.dispose()
}

// 🎨 创建标签 Sprite 辅助方法
function createLabelSprite(mesh, name: string) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // 1. 设置字体 (必须在 measureText 之前设置)
  const fontSize = 40
  const font = `bold ${fontSize}px "Microsoft YaHei", sans-serif`
  ctx.font = font

  // 2. 测量文本宽度
  const textMetrics = ctx.measureText(name)
  const textWidth = textMetrics.width

  // 3. 动态计算 Canvas 宽度 (文本宽度 + 左右内边距)
  const paddingX = 40
  const minWidth = 64 // 最小宽度
  canvas.width = Math.max(textWidth + paddingX, minWidth)
  canvas.height = 128

  // ⚠️ 重置 Canvas 宽高会清空 Context 状态，需重新设置字体
  ctx.font = font

  const w = canvas.width
  const h = canvas.height
  const arrowHeight = 20
  const rectHeight = h - arrowHeight

  // 黄色背景
  ctx.fillStyle = '#FFD700'
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(w, 0)
  ctx.lineTo(w, rectHeight)
  ctx.lineTo(w / 2 + 20, rectHeight)
  ctx.lineTo(w / 2, h)
  ctx.lineTo(w / 2 - 20, rectHeight)
  ctx.lineTo(0, rectHeight)
  ctx.closePath()
  ctx.fill()

  // 黑色文字
  ctx.fillStyle = '#000000'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(name, w / 2, rectHeight / 2)

  const texture = new THREE.CanvasTexture(canvas)
  const material = new THREE.SpriteMaterial({
    map: texture,
    depthTest: false,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(material)

  // 4. 根据 Canvas 宽高比调整 Sprite 在世界坐标中的缩放比例
  // 保持高度为 0.5 (世界单位)，宽度按比例自适应
  const scaleY = 0.5
  const scaleX = scaleY * (canvas.width / canvas.height)
  sprite.scale.set(scaleX, scaleY, 1)

  const worldPos = new THREE.Vector3()
  mesh.getWorldPosition(worldPos)
  const box = new THREE.Box3().setFromObject(mesh)

  sprite.position.set(worldPos.x, box.max.y + 0.5, worldPos.z)

  sprite.name = 'CabinetNameLabel'
  sprite.userData.ownerMeshId = mesh.uuid
  sprite.userData.currentName = name
  sprite.renderOrder = 999

  scene.add(sprite)
}

// 🔄 手动刷新数据 (供外部调用)
// function refreshData() {
//   // console.log('🔄 手动触发数据刷新');
//   fetchAlarmStatuses()
//   fetchCabinetNames()
//   // fetchDoorStatuses()
//   fetchACAlarmStatuses() // 🚀 [新增] 空调告警
//   fetchBatteryAlarmStatuses() // 🚀 [新增] 蓄电池组告警
// }
let pollingInterval
let configCheckInterval
// ⏱️ 启动轮询
function startPolling() {
  if (pollingInterval) return
  // console.log('⏱️ 启动数据轮询 (告警&名称: 5s)');

  // 数据轮询（告警状态、机柜名称和门状态）
  pollingInterval = setInterval(() => {
    fetchAlarmStatuses()
    fetchCabinetNames()
    // fetchDoorStatuses()
    fetchACAlarmStatuses() // 🚀 [新增] 空调告警
    fetchBatteryAlarmStatuses() // 🚀 [新增] 蓄电池组告警
  }, 5000)

  // 配置文件监听（检测编辑器修改）
  configCheckInterval = setInterval(() => {
    checkConfigUpdate()
  }, 10000) // 每10秒检查一次配置文件
}

// 🛑 停止轮询
function stopPolling() {
  if (pollingInterval) {
    // console.log('🛑 停止数据轮询');
    clearInterval(pollingInterval)
    pollingInterval = null
  }
  if (configCheckInterval) {
    clearInterval(configCheckInterval)
    configCheckInterval = null
  }
}
const mapFileUrl = ref('')
let firstLoad = true
const TreeMenuRouteStore = getTreeMenuRouteStore()
async function handleMessage(event: MessageEvent) {
  if (event.origin !== window.location.origin) return
  if (event.data?.type === '3D_MAP_UPDATED') {
    const filename = event.data.payload.filename
    mapFileUrl.value = `pwsvg/svg/${filename}.json`
    await editTreeNode({ ...props.nodeInfo, TreeNodePictureFile: filename }) // 同步修改到配置管理
    TreeMenuRouteStore.EditLocalMenageTreeInfo({ ...props.nodeInfo, TreeNodePictureFile: filename }, 'Edit', props.nodeInfo.TreeNodeID)
  }
}
watch(() => props.nodeInfo.TreeNodePictureFile, (newVal) => {
  mapFileUrl.value = `pwsvg/svg/${newVal}.json`
  if (firstLoad) {
    loadSceneFromJson()
  } else {
    checkConfigUpdate()
  }
}, {immediate: true})
// 🔄 检查配置文件更新
async function checkConfigUpdate() {
  try {
    const response = await defHttp.get<never, { components: any[] }>({ url: mapFileUrl.value })
    const newConfigStr = JSON.stringify(response)
    const oldConfigStr = JSON.stringify(originalConfig.value)

    if (newConfigStr !== oldConfigStr) {
      // console.log('🔄 检测到配置文件更新，重新加载场景...');
      reloadScene(response)
    }
  } catch (error) {
    ErrorHandle(error)
    // 配置文件不可用，静默忽略
  }
}

// 🔄 重新加载场景（保持相机位置）
async function reloadScene(newConfig) {
  // console.log('🔄 开始重新加载场景...');

  // 保存当前相机状态
  const cameraSettings = getCurrentCameraSettings()

  // 停止轮询，避免重复请求
  stopPolling()

  // 🧹 清空告警状态 Map（避免旧状态污染新场景）
  // console.log('🧹 清空旧告警状态');
  alarmRacks.clear()
  alarmStatuses.value = {}
  alarmACs.clear() // 🚀 [新增]
  acAlarmStatuses.value = {} // 🚀 [新增]
  alarmBatteries.clear() // 🚀 [新增]
  batteryAlarmStatuses.value = {} // 🚀 [新增]
  openDoors.clear()
  doorStatuses.value = {}

  // 重建场景
  let config = newConfig
  if (Array.isArray(newConfig)) {
    config = { components: newConfig, cameraSettings: null }
  }

  rebuildScene(config.components || [])

  // 🎨 确保材质正确应用
  if (meshTexture) {
    updateAllRackMaterials(scene, meshTexture)
    // console.log('🎨 材质已重新应用');
  }

  // 恢复相机位置
  if (cameraSettings) {
    camera.position.copy(cameraSettings.position)
    controls.target.copy(cameraSettings.target)
    controls.update()
  }

  // 更新原始配置
  originalConfig.value = JSON.parse(JSON.stringify(config))

  // ⚠️ 重要：等待状态获取完成后再启动轮询
  // console.log('📡 获取告警状态和机柜名称...');
  await fetchAlarmStatuses()
  await fetchCabinetNames()
  // await fetchDoorStatuses()
  await fetchACAlarmStatuses() // 🚀 [新增]
  await fetchBatteryAlarmStatuses() // 🚀 [新增]

  // 重新启动轮询
  startPolling()

  // console.log('✅ 场景重新加载完成');
}

async function loadSceneFromJson() {
  firstLoad = false
  let config: any = { components: [], cameraSettings: null }
  try {
    const data = await defHttp.get<never, { components: any[] }>({ url: mapFileUrl.value })
    if (Array.isArray(data)) {
      config.components = data
    } else {
      config = data
    }
  } catch (error) {
    ErrorHandle(error)
  }
  rebuildScene(config.components || [])

  // applyCameraSettings 从 Floor props 中读取（rebuildScene 已经加载了）
  if (floorConfig.value.props.cameraSettings) {
    applyCameraSettings(floorConfig.value.props.cameraSettings)
  }

  originalConfig.value = JSON.parse(JSON.stringify(config))

  // 🔴 加载初始状态
  await fetchAlarmStatuses()
  await fetchCabinetNames()
  // await fetchDoorStatuses()
  await fetchACAlarmStatuses() // 🚀 [新增]
  await fetchBatteryAlarmStatuses() // 🚀 [新增]

  // ⏱️ 启动轮询
  startPolling()
}

function disposeObject(object) {
  if (!object) return
  object.traverse((child) => {
    if (
      child instanceof THREE.Mesh
      || child instanceof THREE.LineSegments
    ) {
      if (child.geometry) child.geometry.dispose()
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((mat) => {
            if (mat) {
              if (mat.map) mat.map.dispose()
              mat.dispose()
            }
          })
        } else {
          if (child.material.map) child.material.map.dispose()
          child.material.dispose()
        }
      }
    }
  })
}

// 🚀 [更新] 确保清理 hoveredHelper 和场景中的所有对象
function disposeScene() {
  if (!scene) return

  // 1. 清理组件
  components.forEach((comp) => {
    if (comp.type === 'Floor') return
    if (comp.mesh) {
      disposeObject(comp.mesh)
      scene.remove(comp.mesh)
    }
  })

  // 2. 清理 hoveredHelper
  if (hoveredHelper) {
    scene.remove(hoveredHelper)
    disposeObject(hoveredHelper)
    hoveredHelper = null
  }
  currentHoveredRackId = null

  // 3. 清理默认地板
  if (defaultFloor) {
    disposeObject(defaultFloor)
    scene.remove(defaultFloor)
    defaultFloor = null
  }

  // 4. 彻底清理场景中剩余的所有对象 (灯光、辅助线等)
  while (scene?.children?.length > 0) {
    const object = scene.children[0]
    disposeObject(object)
    scene.remove(object)
  }

  scene = null
  components = []
}
</script>

<template>
  <div id="floor-container" ref="containerRef">
    <div class="control-bar">
      <button @click.stop="$emit('toggleShowMode')">
        <a-tooltip title="切换">
          <img src="@/assets/images/switch2DRoom.svg">
        </a-tooltip>
      </button>
      <button @click="zoomIn">
        <a-tooltip title="放大">
          <img src="@/assets/images/放大.svg">
        </a-tooltip>
      </button>
      <button @click="zoomOut">
        <a-tooltip title="缩小">
          <img src="@/assets/images/缩小.svg">
        </a-tooltip>
      </button>
      <button @click="resetView(floorConfig)">
        <a-tooltip title="还原">
          <img src="@/assets/images/复原.svg">
        </a-tooltip>
      </button>
      <button title="编辑" @click="navigateToEditor">
        <img src="@/assets/icons/edit.svg">
      </button>
    </div>
  </div>
</template>

<style scoped>
#floor-container {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  background-color: #0a264c;
}

#controls-bar {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  display: flex;
  gap: 10px;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
  padding: 5px;
}

#controls-bar button {
  background: none;
  border: none;
  color: white;
  font-size: 18px;
  padding: 5px 10px;
  cursor: pointer;
  transition: color 0.2s, background-color 0.2s;
}

#controls-bar button:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: #1890ff;
}
</style>
