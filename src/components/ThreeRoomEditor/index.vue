<script setup lang="ts">
// 🚀 [修复] 移除所有可能引发问题的对齐图标，并替换为兼容性更好的图标
import {
  AlignLeftOutlined,
  AlignRightOutlined,
  CloseOutlined,
  ColumnWidthOutlined,
  CopyOutlined,
  DeleteOutlined,
  LockOutlined, // 🚀 [新增] 锁定图标
  SaveOutlined,
  SyncOutlined,
  UndoOutlined,
  UnlockOutlined, // 🚀 [新增] 解锁图标
  VerticalAlignBottomOutlined, // 新增: 替代 AlignBottomOutlined
  VerticalAlignTopOutlined, // 新增: 替代 AlignTopOutlined
} from '@ant-design/icons-vue'
import * as TWEEN from '@tweenjs/tween.js'
import { message } from 'ant-design-vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import { v4 as uuidv4 } from 'uuid'
import { computed, markRaw, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { saveWebFile } from '@/api/econf/econf'
import { editTreeNode } from '@/api/sys/graphtree'
import { ErrorHandle } from '@/common/common'
import { useNodePath } from '@/composables/useNodePath'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { defHttp } from '@/utils/http/axios'
import { useRoomMap } from '@/views/powercomweb/monitorsystem/components/RoomMapContainer/useRoomMap'
import {
  BATTERY_GROUP_DIMENSIONS,
  createAirConditionerPreviewMesh,
  createBatteryGroupPreviewMesh,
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
  createResizerGizmo,
  createStaircasePreviewMesh,
  createTextLabelPreviewMesh,
  createWallChannelMesh,
  createWallColliderMesh,
  createWindowPreviewMesh,
  hideResizerGizmo,
  showResizerGizmo,
  updateAllRackMaterials,
  updateWallGeometry,
  WALL_BOTTOM_OFFSET,
} from './model'
import DrawerAttribute from './ui/DrawerAttribute.vue'
import DrawerModel from './ui/DrawerModel.vue'
import {
  alignObjects as alignObjectsUtil,
  distributeObjects as distributeObjectsUtil,
} from './utils/editorUtils'

let scene
let camera
let renderer
let controls
let defaultFloor
let raycaster
let mouse
let plane
let intersection
let offset
let tweenGroup
let wallResizerGizmo
let boxHelper // 单选 BoxHelper
let multiBoxHelper // 🚀 [新增] 多选 BoxHelper
let deleteButtonWorldPoint
let resizeStartPoint
let fixedDragPlane

const drawerVisible = ref(true)
const drawerAttributeVisible = ref(true)
// const isEditing = ref(true)
const isDraggingObject = ref(false)
const isResizingWall = ref(false)
const selectedComponent = ref()
const selectedObject = ref()
const selectedObjects = ref<any[]>([]) // 🚀 [新增] 存储所有被选中的 THREE.Object3D (mesh))
const dragReferenceObject = ref() // 🚀 [批量拖动] 拖动时的参考对象（被点击的对象）)
const deleteLeft = ref(0)
const deleteTop = ref(0)
const multiControlsLeft = ref(0) // 🚀 [新增] 多选控制栏位置)
const multiControlsTop = ref(0) // 🚀 [新增] 多选控制栏位置)
const meshTexture = ref()
const components = ref<any[]>([])
const originalConfig = ref({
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
const resizeWallComponent = ref()
const originalWallDepth = ref(0)
const Y_LOCK_HEIGHT = ref(1.0)
// const RACK_RACK_GAP = ref(-0.39)
// const WALL_DOOR_GAP = ref(0.0)
// const WALL_WALL_GAP = ref(0.0)
const raycastableMeshes = ref<any[]>([])
// const DEFAULT_DISTRIBUTION_GAP = ref(0.2) // 🚀 [新增] 默认等间距
const distributionGapInput = ref(0.05) // 🚀 [新增] 等间距输入值
const historyStack = ref<any[]>([]) // 🚀 [新增] 历史栈用于撤销
const maxHistorySize = ref(50) // 🚀 [新增] 最大历史记录数
const needsRender = ref(true) // 🚀 [性能优化] 标记是否需要重新渲染
const previousHighlightedObjects = ref<any[]>([]) // 🚀 [新增] 跟踪之前高亮的对象

const lastClickTime = ref(0)// 🚀 [新增] 连续点击循环选择重叠对象
const lastClickPosition = ref({ x: 0, y: 0 })
const overlappingObjects = ref<any[]>([])
const currentOverlapIndex = ref(0)
const isControlsActive = ref(false) // 🚀 [修复] 跟踪控制器是否正在活动
const selectedComponentData = computed(() => {
  if (!selectedObject.value || selectedObjects.value.length > 1) return null
  const data = components.value.find(c => c.mesh === selectedObject.value)
  if (!data) return null
  if (data.type === 'Floor' && !data.props) {
    data.props = floorConfig.value.props
  }
  return data
})
const allComponentIds = computed(() => {
  return components.value.map(c => c.id)
})
const canUndo = computed(() => {
  return historyStack.value.length > 0
})
// 🚀 [新增] 计算属性：判断当前单选对象是否锁定
const isLocked = computed(() => {
  if (!selectedComponentData.value) return false
  return !!selectedComponentData.value.props.locked
})
// 🚀 [新增] 计算属性：判断当前多选对象是否全部锁定
const isMultiLocked = computed(() => {
  if (selectedObjects.value.length <= 1) return false
  // 如果所有选中的对象都锁定了，则显示锁定状态
  return selectedObjects.value.every((obj) => {
    const comp = components.value.find(c => c.mesh === obj)
    return comp && comp.props.locked
  })
})
watch(selectedObject, (newObject, oldObject) => {
  // 🚀 [修复] 只在单选模式下处理
  // 如果是多选模式（selectedObjects.length > 1），由selectedObjects监听器处理

  if (oldObject && selectedObjects.value.length <= 1) {
    // 只有在单选模式下才需要清理旧对象的高亮
    // 多选模式下的清理由selectedObjects监听器统一处理
    const isStillSelected = selectedObjects.value.includes(oldObject)
    if (!isStillSelected) {
      unhighlightObject(oldObject)
    }

    hideResizerGizmo(wallResizerGizmo)
    deleteButtonWorldPoint.set(0, 0, 0)
    requestRender()
  }

  if (newObject && selectedObjects.value.length === 1) {
    // 只在单选模式下高亮新对象
    if (newObject.userData.componentType !== 'Floor') {
      highlightObject(newObject)
      requestRender()
    }

    const box = new THREE.Box3().setFromObject(newObject)
    const center = new THREE.Vector3()
    box.getCenter(center)
    deleteButtonWorldPoint.set(center.x, box.max.y + 0.05, center.z)

    if (newObject.userData.componentType === 'Wall') {
      showResizerGizmo(wallResizerGizmo, newObject, components.value)
      requestRender()
    }
  }

  updateMultiBoxHelper()
})

watch(selectedObjects, (newObjects) => {
  // 🚀 [修复] Step 1: 先清理所有旧的高亮状态
  // 取消之前跟踪列表中所有对象的高亮
  if (previousHighlightedObjects.value.length > 0) {
    previousHighlightedObjects.value.forEach(unhighlightObject)
  }

  // 🚀 [修复] Step 2: 根据新的选中情况进行处理
  if (newObjects.length === 0) {
    // 取消所有选择
    selectedObject.value = null
    previousHighlightedObjects.value = []
    hideResizerGizmo(wallResizerGizmo)
  } else if (newObjects.length === 1) {
    // 单选
    selectedObject.value = newObjects[0]
    previousHighlightedObjects.value = []

    // 单选时的高亮由selectedObject的watch处理，这里不重复处理
  } else {
    // 多选（>1）
    selectedObject.value = null // 多选时清空单选对象

    // 高亮所有新选中的对象
    newObjects.forEach((obj) => {
      if (obj && obj.userData.componentType !== 'Floor') {
        highlightObject(obj)
      }
    })

    // 更新跟踪列表
    previousHighlightedObjects.value = [...newObjects]

    hideResizerGizmo(wallResizerGizmo)
  }

  // 更新多选辅助框
  updateMultiBoxHelper()
  requestRender()
})

onMounted(() => {
  raycaster = new THREE.Raycaster()
  mouse = new THREE.Vector2()
  plane = new THREE.Plane()
  intersection = new THREE.Vector3()
  offset = new THREE.Vector3()
  tweenGroup = new TWEEN.Group()
  resizeStartPoint = new THREE.Vector3()
  fixedDragPlane = new THREE.Plane()
  deleteButtonWorldPoint = new THREE.Vector3()

  initThree()
  initEventListeners()
  loadTextures()
  animate()

  initializeEditorState()
})
onBeforeUnmount(() => {
  removeEventListeners()
  disposeScene()
  // 🚀 [修复] 确保释放控件，并从 DOM 中移除和释放 Renderer
  if (controls) controls.dispose()
  if (renderer) {
    // 移除 canvas 元素
    if (renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(
        renderer.domElement,
      )
    }
    renderer.dispose() // 释放 WebGL 上下文
  }
})

// 🚀 [新增] 保存当前状态到历史栈
function saveState() {
  const currentState = serializeComponents()
  // 避免连续保存相同状态
  if (historyStack.value.length > 0) {
    const lastState = historyStack.value.at(-1)
    if (JSON.stringify(lastState) === JSON.stringify(currentState)) {
      return
    }
  }
  historyStack.value.push(JSON.parse(JSON.stringify(currentState)))
  // 限制历史栈大小
  if (historyStack.value.length > maxHistorySize.value) {
    historyStack.value.shift()
  }
}

// 🚀 [新增] 撤销操作
function undo() {
  if (historyStack.value.length === 0) return

  // 移除最后一个状态（当前状态）
  historyStack.value.pop()

  // 获取上一个状态
  let previousState
  if (historyStack.value.length > 0) {
    previousState = historyStack.value.at(-1)
  } else {
    // 如果没有历史了，使用原始配置
    previousState = originalConfig.value.components
  }

  // 恢复到上一个状态
  rebuildScene(previousState)

  // 清空选择
  selectedObject.value = null
  selectedObjects.value = []

  // 渲染场景
  requestRender() // 🚀 [性能] 标记需要重新渲染
}

// 🚀 [新增] 批量删除
async function deleteSelectedComponents() {
  if (selectedObjects.value.length === 0) return

  // 🚀 [Lock Check] Filter out locked components
  const idsToDelete = selectedObjects.value
    .filter((obj) => {
      const comp = components.value.find(c => c.mesh === obj)
      return comp && !comp.props.locked
    })
    .map(obj => obj.userData.id)
    .filter(id => id !== floorConfig.value.id)

  for (const id of idsToDelete) {
    const index = components.value.findIndex(c => c.id === id)
    if (index !== -1) {
      const comp = components.value[index]
      if (comp.mesh) {
        scene.remove(comp.mesh)
        disposeObject(comp.mesh)
      }
      if (comp.collider) {
        scene.remove(comp.collider)
        disposeObject(comp.collider)
      }
      components.value.splice(index, 1)
    }
  }

  selectedObject.value = null
  selectedObjects.value = []
  updateRaycastableMeshes()
  saveState()
  await saveChanges()
  requestRender() // 🚀 [性能] 标记需要重新渲染
}

// 🚀 [修改 1] 更新多选辅助框和控制栏位置
function updateMultiBoxHelper() {
  if (multiBoxHelper && multiBoxHelper.parent === scene) {
    scene.remove(multiBoxHelper)
    disposeObject(multiBoxHelper)
    multiBoxHelper = null
  }
  multiControlsLeft.value = 0
  multiControlsTop.value = 0

  if (selectedObjects.value.length > 1) {
    const box = new THREE.Box3()
    selectedObjects.value.forEach((obj) => {
      box.expandByObject(obj)
    })

    // 🚀 [已移除] 旧的 BoxHelper 辅助框，现在使用统一的 highlightObject 高亮样式
    // 不再创建 multiBoxHelper，只计算控制栏位置

    // 控制栏位置 (以组合边界框中心作为基准)
    const center = new THREE.Vector3()
    box.getCenter(center)

    // 🚀 [修改 1] 增加 Y 轴偏移量 (从 0.05 增加到 0.5)
    const WORLD_OFFSET_Y = 5
    const worldPoint = new THREE.Vector3(
      center.x,
      box.max.y + WORLD_OFFSET_Y,
      center.z,
    )
    worldPoint.project(camera)
    const width = renderer.domElement.clientWidth
    const height = renderer.domElement.clientHeight
    multiControlsLeft.value = (worldPoint.x * 0.5 + 0.5) * width
    multiControlsTop.value = (-worldPoint.y * 0.5 + 0.5) * height
  }
  requestRender() // 🚀 [性能] 标记需要重新渲染
}

// 🚀 [修改 2B] 对齐方法，实现临近面 0 距离相接
function alignObjects(alignment) {
  // 🚀 [锁定检查-改进] 允许第一个对象（基准对象）被锁定
  // 基准对象不会移动，其他对象相对于它对齐
  // const baseObject = selectedObjects.value[0]
  const objectsToMove = selectedObjects.value.slice(1)

  // 检查需要移动的对象（除了基准对象）是否有锁定的
  const hasLockedMovableObject = objectsToMove.some((obj) => {
    const comp = components.value.find(c => c.mesh === obj)
    return comp && comp.props && comp.props.locked
  })

  if (hasLockedMovableObject) {
    return message.warning('选中的对象中包含已锁定的元素（非基准对象），无法执行对齐操作')
  }

  alignObjectsUtil(selectedObjects.value, alignment, components.value)
  updateMultiBoxHelper()
  requestRender() // 🚀 [性能]
  saveState()
}

// 🚀 [新增] 高亮对象 (变暗)
function highlightObject(object) {
  if (!object) return

  // 🔑 [修复] 防御性检查：确保对象未被销毁
  try {
    object.traverse((child) => {
      if (child.isMesh && child.material) {
        // 🚀 [修复] 跳过 Troika Text 对象，防止材质被破坏导致文字消失或 Shader 错误
        // Troika Text 对象通常有 isText 属性，或者我们可以通过 name 判断
        if (
          child.isText
          || (child.userData && child.userData.isTroikaText)
          || child.constructor.name === 'Text' // 额外检查构造函数名
          || (child.material
            && (child.material.uniforms?.uTroikaSDFTexture // 检查 Troika 特有 uniform
              || child.material.defines?.IS_TROIKA)) // 检查 defines
        ) {
          return
        }

        // 也可以检查材质类型，Troika 使用 ShaderMaterial 或 DerivedMaterial
        if (
          child.material.type === 'ShaderMaterial'
          && child.material.uniforms
          && child.material.uniforms.uTroikaSDFTexture
        ) {
          return
        }

        // 🔑 防止重复高亮：如果已经高亮过，不再处理
        if (child.userData.isHighlighted) return

        if (Array.isArray(child.material)) {
          // 暂不处理多材质数组
        } else {
          // 🌟 Clone材质，避免影响其他使用相同材质的mesh
          const originalMaterial = child.material

          // 🔑 检查材质是否有效
          if (!originalMaterial || originalMaterial.disposed) return

          child.material = originalMaterial.clone()

          // 存储原始材质引用
          child.userData.originalMaterial = originalMaterial

          // 🚀 设置为通透的深蓝色
          child.material.color.setHex(0x003366) // 深蓝底色
          if (child.material.emissive) {
            child.material.emissive.setHex(0x0066FF) // 亮蓝发光
          }
          if (child.material.transparent) {
            child.material.opacity = 0.8
          }

          // 标记为已高亮
          child.userData.isHighlighted = true
        }
      }
    })
  } catch (error) {
    console.warn('highlightObject error:', error)
  }
}

// 🚀 [新增] 取消高亮
function unhighlightObject(object) {
  if (!object) return

  // 🔑 [修复] 防御性检查：确保对象未被销毁
  try {
    object.traverse((child) => {
      if (child.isMesh && child.material) {
        if (!Array.isArray(child.material)) {
          // 🌟 恢复原始材质
          if (child.userData.originalMaterial) {
            // 🔑 检查当前材质是否有效再释放
            if (child.material && !child.material.disposed) {
              child.material.dispose()
            }
            // 恢复原始材质引用
            child.material = child.userData.originalMaterial
            delete child.userData.originalMaterial
          }

          // 🔑 强制清除高亮标记（无论是否有originalMaterial）
          if (child.userData.isHighlighted) {
            delete child.userData.isHighlighted
          }
        }
      }
    })
  } catch (error) {
    console.warn('unhighlightObject error:', error)
  }
}

// 🚀 [移除] 等间距方法 (handleDistributeMenuClick is removed)
function distributeObjects(distributionType, gap) {
  // 🚀 [锁定检查-改进] 允许第一个对象（基准对象）被锁定
  // 基准对象不会移动，其他对象相对于它分布
  // const baseObject = selectedObjects.value[0]
  const objectsToMove = selectedObjects.value.slice(1)

  // 检查需要移动的对象（除了基准对象）是否有锁定的
  const hasLockedMovableObject = objectsToMove.some((obj) => {
    const comp = components.value.find(c => c.mesh === obj)
    return comp && comp.props && comp.props.locked
  })

  if (hasLockedMovableObject) {
    return message.warning('选中的对象中包含已锁定的元素（非基准对象），无法执行等间距操作')
  }

  distributeObjectsUtil(
    selectedObjects.value,
    distributionType,
    gap,
    components.value,
  )
  saveState()
  requestRender() // 🚀 [修复] 强制重新渲染
}

function rotateSelectedComponent() {
  // 仅支持单选旋转
  if (selectedObjects.value.length !== 1 || !selectedObject.value) return

  // 🚀 [Lock Check]
  if (isLocked.value) return

  const object = selectedObject.value
  const rotationStep = Math.PI / 4
  object.rotation.y += rotationStep

  const comp = components.value.find(c => c.mesh === object)
  if (comp?.collider) {
    comp.collider.rotation.y += rotationStep
  }
  if (boxHelper) {
    boxHelper.update()
  }
  const box = new THREE.Box3().setFromObject(selectedObject.value)
  const center = new THREE.Vector3()
  box.getCenter(center)
  deleteButtonWorldPoint.set(center.x, box.max.y + 0.05, center.z)
  if (object.userData.componentType === 'Wall') {
    hideResizerGizmo(wallResizerGizmo)
    showResizerGizmo(wallResizerGizmo, object, components.value)
  }
  saveState()
  saveChanges()
  requestRender() // 🚀 [修复] 强制重新渲染
}
// 🚀 [新增] 切换单选锁定状态
function toggleLock() {
  if (!selectedComponentData.value) return

  // 切换锁定状态
  selectedComponentData.value.props.locked
    = !selectedComponentData.value.props.locked

  // 如果锁定了，隐藏 Gizmo
  if (selectedComponentData.value.props.locked) {
    hideResizerGizmo(wallResizerGizmo)
  } else if (selectedComponentData.value.type === 'Wall') {
    // 解锁且是墙，显示 Gizmo
    showResizerGizmo(
      wallResizerGizmo,
      selectedComponentData.value.mesh,
      components.value,
    )
  }

  saveState()
  saveChanges()
  requestRender() // 🚀 [修复] 强制重新渲染
}
// 🚀 [新增] 切换多选锁定状态
function toggleMultiLock() {
  if (selectedObjects.value.length <= 1) return

  const currentLockedState = isMultiLocked.value
  const newLockedState = !currentLockedState

  selectedObjects.value.forEach((obj) => {
    const comp = components.value.find(c => c.mesh === obj)
    if (comp) {
      // 确保 props 对象存在
      if (!comp.props) comp.props = {}
      comp.props.locked = newLockedState
    }
  })

  // 如果锁定了，隐藏 Gizmo (虽然多选时不显示Gizmo，但以防万一)
  if (newLockedState) {
    hideResizerGizmo(wallResizerGizmo)
  }

  saveState()
  saveChanges()
  requestRender() // 🚀 [修复] 强制重新渲染
}
// function copyComponent() {
//   // 🚀 [批量复制] 支持单选和多选复制
//   if (selectedObjects.value.length === 0) return

//   // 过滤掉地板
//   const objectsToCopy = selectedObjects.value.filter(
//     obj => obj.userData.componentType !== 'Floor',
//   )

//   if (objectsToCopy.length === 0) return

//   const newlyCreatedMeshes: any[] = [] // 存储新创建的mesh

//   // 遍历所有要复制的对象
//   objectsToCopy.forEach((selectedObj) => {
//     const originalComp = components.value.find(
//       c => c.mesh === selectedObj,
//     )
//     if (!originalComp) return

//     // 生成新的ID
//     const newId = uuidv4()

//     // 🚀 [关键修复] position.y 应该传入 0
//     // 因为组件创建函数会在 position.y 基础上加偏移量（如 +1.0 或 +height/2）
//     // 所以要传入原始值 0，而不是复制 mesh.position.y
//     // 这样才能保证复制品与原对象高度一致

//     // 复制位置和旋转
//     const position = {
//       x: originalComp.mesh.position.x + 0.5, // 向右偏移0.5单位
//       y: 0, // 🔑 传入0，让组件创建函数自己计算偏移量
//       z: originalComp.mesh.position.z + 0.5, // 向前偏移0.5单位
//     }

//     const rotation = {
//       x: originalComp.mesh.rotation.x,
//       y: originalComp.mesh.rotation.y,
//       z: originalComp.mesh.rotation.z,
//     }

//     // 复制属性
//     const props = JSON.parse(JSON.stringify(originalComp.props || {}))

//     // 创建配置
//     const config = { id: newId, position, rotation, props }

//     // 🚀 [修复] 复制时重置锁定状态
//     if (config.props.locked) {
//       config.props.locked = false
//     }

//     let mesh: any = null
//     let colliderMesh: any = null

//     // 根据类型创建新的网格
//     switch (originalComp.type) {
//       case 'Wall':
//         mesh = createWallChannelMesh(config)
//         colliderMesh = createWallColliderMesh(config)
//         break
//       case 'Rack':
//         mesh = createCabinet(config, meshTexture, tweenGroup)
//         break
//       case 'LeftDoor':
//         mesh = createComponentLeftDoor(config)
//         break
//       case 'RightDoor':
//         mesh = createComponentRightDoor(config)
//         break
//       case 'DoubleDoor':
//         mesh = createComponentDoubleDoor(config)
//         break
//       case 'AirConditioner':
//         mesh = createComponentAirConditioner(config)
//         break
//       case 'BatteryGroup':
//         mesh = createComponentBatteryGroup(config)
//         break
//       case 'TextLabel':
//         mesh = createComponentTextLabel(config)
//         break
//       case 'Window':
//         mesh = createComponentWindow(config)
//         break
//       case 'Staircase':
//         mesh = createComponentStaircase(config)
//         break
//       case 'TempHumiditySensor':
//         mesh = createComponentSensor(config, 'TempHumidity')
//         break
//       case 'SmokeSensor':
//         mesh = createComponentSensor(config, 'Smoke')
//         break
//       case 'WaterSensor':
//         mesh = createComponentSensor(config, 'Water')
//         break
//     }

//     if (!mesh) {
//       console.error(`Failed to create mesh for type: ${originalComp.type}`)
//       return
//     }

//     // 设置用户数据
//     mesh.userData.id = newId
//     mesh.userData.componentType = originalComp.type

//     // 应用旋转
//     mesh.rotation.set(rotation.x, rotation.y, rotation.z)

//     // 添加到场景
//     scene.add(mesh)

//     if (colliderMesh) {
//       colliderMesh.userData.id = newId
//       colliderMesh.userData.componentType = originalComp.type
//       colliderMesh.userData.isCollider = true
//       colliderMesh.rotation.set(rotation.x, rotation.y, rotation.z)
//       scene.add(colliderMesh)
//     }

//     // 添加到组件列表
//     components.value.push({
//       id: newId,
//       type: originalComp.type,
//       mesh: markRaw(mesh),
//       collider: colliderMesh ? markRaw(colliderMesh) : null,
//       props,
//     })

//     // 收集新创建的mesh
//     newlyCreatedMeshes.push(mesh)

//     // 如果是机柜，更新材质
//     if (originalComp.type === 'Rack' && meshTexture) {
//       updateAllRackMaterials(scene, meshTexture)
//     }
//   })

//   // 更新可射线检测的网格
//   updateRaycastableMeshes()

//   // 🚀 [批量选中] 选中所有新创建的对象
//   selectedObjects.value = newlyCreatedMeshes

//   // 保存更改
//   saveState()
//   saveChanges()
// }
function addLights() {
  createLights(scene)
}
function updateRaycastableMeshes() {
  raycastableMeshes.value = components.value
    .map(c => (c.type === 'Wall' && c.collider ? c.collider : c.mesh))
    .filter(mesh => mesh !== null && mesh !== undefined)
}
function getComponentDimensions(type, mesh: any = null) {
  let dims
  if (type === 'Rack') dims = { width: 1.0, depth: 1.0, height: 2.0 }
  if (type === 'LeftDoor') dims = { width: 0.8, depth: 0.1, height: 2.0 }
  if (type === 'LeftDoor') dims = { width: 0.8, depth: 0.1, height: 2.0 }
  if (type === 'RightDoor') dims = { width: 0.8, depth: 0.1, height: 2.0 }
  if (type === 'AirConditioner')
    dims = { width: 0.6, depth: 0.5, height: 1.975 }
  if (type === 'BatteryGroup') {
    dims = {
      width: BATTERY_GROUP_DIMENSIONS.W,
      depth: BATTERY_GROUP_DIMENSIONS.D,
      height: BATTERY_GROUP_DIMENSIONS.H,
    }
  }
  if (type === 'TextLabel') dims = { width: 1.0, depth: 0.5, height: 0.01 }
  if (type === 'Window') dims = { width: 1.2, depth: 0.1, height: 1.2 }
  if (type === 'Staircase') dims = { width: 1.0, depth: 2.0, height: 1.0 }
  if (type === 'TempHumiditySensor')
    dims = { width: 2.0, depth: 0.5, height: 0.01 }
  if (type === 'SmokeSensor')
    dims = { width: 2.0, depth: 0.5, height: 0.01 }
  if (type === 'WaterSensor')
    dims = { width: 2.0, depth: 0.5, height: 0.01 }
  if (type === 'Wall') {
    let depth = getDefaultProps('Wall').floorDepth
    if (mesh) {
      const comp = components.value.find(c => c.mesh === mesh)
      if (comp && comp.props.floorDepth !== undefined) {
        depth = comp.props.floorDepth
      }
    }
    dims = { width: 0.1, depth, height: 2.0 }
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
  camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000)
  camera.position.set(2, 2, 5)
  camera.lookAt(0, 1, 0)
  renderer = new THREE.WebGLRenderer({
    antialias: true,
    logarithmicDepthBuffer: true, // 🚀 [修复] 启用对数深度缓冲区解决地板墙体抖动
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
  controls.screenSpacePanning = false
  controls.minDistance = 1
  controls.maxDistance = 50
  controls.maxPolarAngle = Math.PI / 2

  // 控制器变化时触发渲染并更新多选控制栏位置
  controls.addEventListener('change', () => {
    requestRender()
    // 如果有多选对象，更新控制栏位置
    if (selectedObjects.value.length > 1) {
      updateMultiBoxHelper()
    }
  })

  // 控制器开始/结束事件
  controls.addEventListener('start', () => {
    isControlsActive.value = true
  })
  controls.addEventListener('end', () => {
    isControlsActive.value = false
    requestRender()
  })
  const floorGroup = markRaw(createFloorGroup())
  floorGroup.userData.id = floorConfig.value.id
  floorGroup.userData.componentType = floorConfig.value.type
  scene.add(floorGroup)
  defaultFloor = floorGroup
  components.value.push({
    id: floorConfig.value.id,
    type: floorConfig.value.type,
    mesh: floorGroup,
    collider: null,
    props: floorConfig.value.props,
  })
  updateRaycastableMeshes()
  // 🚀 [移除] snapIndicator 初始化
  wallResizerGizmo = createResizerGizmo(scene)
}
function initEventListeners() {
  window.addEventListener('resize', onWindowResize)
  // 🚀 [修复] 监听场景重绘事件 (来自 Troika Text)
  window.addEventListener('scene-needs-render', requestRender)

  if (renderer) {
    renderer.domElement.addEventListener(
      'mousemove',
      onSceneMouseMove,
    )
    renderer.domElement.addEventListener(
      'mousedown',
      onSceneMouseDown,
    )
    renderer.domElement.addEventListener(
      'mouseup',
      onSceneMouseUp,
    )
  }
}
function removeEventListeners() {
  window.removeEventListener('resize', onWindowResize)
  window.removeEventListener('scene-needs-render', requestRender)

  if (renderer) {
    renderer.domElement.removeEventListener(
      'mousemove',
      onSceneMouseMove,
    )
    renderer.domElement.removeEventListener(
      'mousedown',
      onSceneMouseDown,
    )
    renderer.domElement.removeEventListener(
      'mouseup',
      onSceneMouseUp,
    )
  }
}
function updateComponentProps(id, newProps) {
  const comp = components.value.find(c => c.id === id)
  if (!comp) return

  comp.props = newProps

  // 🚀 [锁定检查] 如果组件被锁定，不允许修改属性
  if (comp.props.locked) {
    // 允许修改 locked 属性本身 (虽然通常是通过 toggleLock 修改，但为了安全起见)
    // 但这里 newProps 是全量替换。
    // 如果 newProps.locked !== comp.props.locked，说明可能是在尝试解锁？
    // 不，DrawerAttribute 目前不控制 locked 属性。
    // 所以只要当前是 locked，就拒绝所有来自 Drawer 的更新。
    console.warn(`Component ${id} is locked. Update prevented.`)
    return
  }
  if (comp.type === 'Floor') {
    floorConfig.value.props = newProps
    if (defaultFloor) {
      defaultFloor.scale.set(
        newProps.width / 30.0,
        1.0,
        newProps.length / 30.0,
      )
    }
    if (newProps.cameraSettings) {
      applyCameraSettings(newProps.cameraSettings)
    }
    saveState()
    saveChanges()
    requestRender() // 🚀 [修复] 强制重新渲染
    return
  }
  if (
    comp.type === 'Wall'
    && newProps.floorDepth !== undefined
    && comp.mesh
  ) {
    updateWallGeometry(comp, newProps.floorDepth, wallResizerGizmo)
    if (comp.collider) {
      comp.collider.geometry.dispose()
      const newGeometry = new THREE.BoxGeometry(
        1.0,
        2.0,
        newProps.floorDepth,
      )
      comp.collider.geometry = newGeometry
      comp.collider.position.copy(comp.mesh.position)
      comp.collider.rotation.copy(comp.mesh.rotation)
    }
    if (selectedObject.value === comp.mesh) {
      if (boxHelper) {
        boxHelper.update()
      }
      const box = new THREE.Box3().setFromObject(comp.mesh)
      const center = new THREE.Vector3()
      box.getCenter(center)
      deleteButtonWorldPoint.set(center.x, box.max.y + 0.05, center.z)
    }
    if (renderer && scene && camera) {
      renderer.render(scene, camera)
    }
  }
  if (
    comp.type === 'TextLabel'
    && comp.mesh
    && comp.mesh.userData.updateText
  ) {
    if (newProps.text !== undefined) {
      comp.mesh.userData.updateText(newProps.text)
    }
  }
  saveState()
  saveChanges()
  requestRender() // 🚀 [修复] 强制重新渲染以立即显示更改
}
let resizeDirection
// 🚀 [移除] calculateSnapPosition
function onSceneMouseMove(event) {
  if (!renderer || !camera) return
  const rect = renderer.domElement.getBoundingClientRect()
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(mouse, camera)

  if (isResizingWall.value && resizeWallComponent.value) {
    // ... (墙体缩放逻辑保持不变)
    const wallMesh = resizeWallComponent.value.mesh
    const intersectionPoint = new THREE.Vector3()
    if (
      raycaster.ray.intersectPlane(
        fixedDragPlane,
        intersectionPoint,
      )
    ) {
      const wallLocalZDir = new THREE.Vector3(0, 0, 1)
        .applyQuaternion(wallMesh.quaternion)
        .normalize()
      const dragDelta = intersectionPoint
        .clone()
        .sub(resizeStartPoint)
      const totalDragDistance = dragDelta.dot(wallLocalZDir)

      // 🚀 [修改] 根据拉伸方向调整深度变化
      // resizeDirection: 1 (Front), -1 (Back)
      const depthChange = totalDragDistance * resizeDirection

      const newDepth = originalWallDepth.value + depthChange
      updateWallGeometry(
        resizeWallComponent.value,
        newDepth,
        wallResizerGizmo,
        resizeDirection,
      )
      if (resizeWallComponent.value.collider) {
        resizeWallComponent.value.collider.geometry.dispose()
        const newGeometry = new THREE.BoxGeometry(1.0, 2.0, newDepth)
        resizeWallComponent.value.collider.geometry = newGeometry
      }
      if (selectedObject.value) {
        if (boxHelper) {
          boxHelper.update()
        }
        const box = new THREE.Box3().setFromObject(selectedObject.value)
        const center = new THREE.Vector3()
        box.getCenter(center)
        deleteButtonWorldPoint.set(
          center.x,
          box.max.y + 0.05,
          center.z,
        )
      }
    }
    return
  }

  if (
    !isDraggingObject.value
    || selectedObjects.value.length === 0
    || !dragReferenceObject.value
  ) {
    // 🚀 [修复] 检查是否有拖动参考对象
    return
  }

  // 🚀 [锁定检查-改进] 允许第一个被点击的对象（dragReferenceObject）被锁定
  // 锁定的基准对象不会移动，但其他对象可以随它一起拖动（多选情况）
  const hasLockedMovableObject = selectedObjects.value.some((obj) => {
    const comp = components.value.find(c => c.mesh === obj)
    // 如果是拖动参考对象且被锁定，允许（它不会移动）
    if (obj === dragReferenceObject.value) {
      return false
    }
    return comp && comp.props.locked
  })

  if (hasLockedMovableObject) {
    return
  }

  if (raycaster.ray.intersectPlane(plane, intersection)) {
    // 🚀 [批量拖动] 使用被点击的对象作为参考点
    const currentDragObject = dragReferenceObject.value
    const newPosition = intersection.clone().sub(offset)
    newPosition.y = Y_LOCK_HEIGHT.value + 0.001

    // 计算位移增量
    const delta = newPosition.clone().sub(currentDragObject.position)
    delta.y = 0 // 仅水平移动

    // 批量更新位置
    selectedObjects.value.forEach((obj) => {
      // 🚀 [锁定基准对象跳过] 如果是锁定的拖动参考对象，跳过移动
      const comp = components.value.find(c => c.mesh === obj)
      if (obj === dragReferenceObject.value && comp && comp.props.locked) {
        return // 跳过锁定的基准对象
      }

      // 🚀 [传感器高度锁定] 为不同类型设置固定高度
      let targetY = Y_LOCK_HEIGHT.value + 0.001
      if (comp) {
        if (
          comp.type === 'TempHumiditySensor'
          || comp.type === 'SmokeSensor'
        ) {
          targetY = 3.0 // 温湿度和烟雾固定3米
        } else if (comp.type === 'WaterSensor') {
          targetY = 0.15 // 水浸固定0.15米
        } else if (comp.type === 'TextLabel') {
          targetY = 1.0 // 标签保持默认高度(内部有偏移)
        } else if (comp.type === 'Staircase') {
          targetY = 1.0 // 楼梯口固定高度偏移
        } else if (
          [
            'Rack',
            'BatteryGroup',
            'AirConditioner',
            'LeftDoor',
            'RightDoor',
            'DoubleDoor',
            'Wall',
          ].includes(comp.type)
        ) {
          // 🚀 [修复] 对于落地设备，根据高度计算中心点，确保底部贴地
          const dims = getComponentDimensions(comp.type, comp.mesh)
          targetY = dims.height / 2
          // 🚀 [修复 Z-fighting] 墙体底部需要稍微抬高，使用极小偏移避免放大后悬空明显
          if (comp.type === 'Wall') {
            targetY += WALL_BOTTOM_OFFSET
          }
        }
      }

      if (obj === currentDragObject) {
        const lockedPosition = newPosition.clone()
        lockedPosition.y = targetY
        obj.position.copy(lockedPosition)
      } else {
        const horizontalDelta = delta.clone()
        horizontalDelta.y = 0
        obj.position.add(horizontalDelta)
        obj.position.y = targetY // 确保高度锁定
      }

      if (comp && comp.collider) {
        comp.collider.position.copy(obj.position)
        if (
          comp
          && comp.type === 'Wall'
          && wallResizerGizmo
          && wallResizerGizmo.front
          && wallResizerGizmo.front.visible
        ) {
          // 检查 Gizmo 是否属于当前正在移动的墙体
          if (wallResizerGizmo.front.userData.wallId === comp.id) {
            // 将墙体网格的位移增量 (delta) 应用到两个 Gizmo 上
            wallResizerGizmo.front.position.add(delta)
            wallResizerGizmo.back.position.add(delta)
          }
        }
      }
    })

    // 🚀 [新增/修改] 拖拽时更新单选BoxHelper和控制栏世界坐标
    if (selectedObjects.value.length === 1 && selectedObject.value) {
      // 1. 更新 BoxHelper
      if (boxHelper) {
        boxHelper.update()
      }

      // 2. 更新 deleteButtonWorldPoint (用于单选控制栏)
      const box = new THREE.Box3().setFromObject(selectedObject.value)
      const center = new THREE.Vector3()
      box.getCenter(center)
      deleteButtonWorldPoint.set(center.x, box.max.y + 0.05, center.z)
    }

    // 更新多选辅助框和控制栏位置
    updateMultiBoxHelper()
  }
}

function onSceneMouseDown(event) {
  if (
    event.target.closest('.object-controls-bar')
    || event.target.closest('#controls-bar')
    || event.target.closest('.ant-drawer-wrapper-body')
    || event.target.closest('.multi-object-controls-bar')
  ) {
    return
  }
  const rect = renderer.domElement.getBoundingClientRect()
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  if (isDraggingObject.value || isResizingWall.value) return
  raycaster.setFromCamera(mouse, camera)

  // 墙体缩放 Gizmo 交互
  // 🚀 [修改] 检查 front 是否存在和可见 (front/back 同步显示)
  if (
    wallResizerGizmo
    && wallResizerGizmo.front
    && wallResizerGizmo.front.visible
  ) {
    const gizmoIntersects = raycaster.intersectObjects(
      [wallResizerGizmo.front, wallResizerGizmo.back],
      true,
    )
    if (gizmoIntersects.length > 0) {
      const hitGizmo = gizmoIntersects[0].object
      const wallId = hitGizmo.userData.wallId
      const component = components.value.find(c => c.id === wallId)
      if (component) {
        isResizingWall.value = true
        resizeWallComponent.value = component

        // 🚀 [锁定检查] 墙体缩放前检查
        if (component.props.locked) {
          isResizingWall.value = false
          resizeWallComponent.value = null
          return
        }

        // 🚀 [新增] 获取拉伸方向 (1 or -1)
        resizeDirection = hitGizmo.userData.direction
        originalWallDepth.value
          = component.props.floorDepth
            || getDefaultProps('Wall').floorDepth
        if (controls) controls.enabled = false
        const initialGizmoWorldPos = new THREE.Vector3()
        hitGizmo.getWorldPosition(initialGizmoWorldPos)
        resizeStartPoint.copy(initialGizmoWorldPos)
        const wallMesh = component.mesh
        const wallLocalZDir = new THREE.Vector3(0, 0, 1)
          .applyQuaternion(wallMesh.quaternion)
          .normalize()
        const cameraDir = new THREE.Vector3()
        camera.getWorldDirection(cameraDir).normalize()
        const projOnZ = wallLocalZDir
          .clone()
          .multiplyScalar(cameraDir.dot(wallLocalZDir))
        let planeNormal = cameraDir.clone().sub(projOnZ).normalize()
        if (planeNormal.lengthSq() < 1e-6) {
          planeNormal = new THREE.Vector3(0, 1, 0)
            .cross(wallLocalZDir)
            .normalize()
          if (planeNormal.lengthSq() < 1e-6) {
            planeNormal = new THREE.Vector3(1, 0, 0)
          }
        }
        fixedDragPlane.setFromNormalAndCoplanarPoint(
          planeNormal,
          initialGizmoWorldPos,
        )
        selectedObject.value = component.mesh // 单选墙体
        selectedObjects.value = [selectedObject.value]
        return
      }
    }
  }

  const intersects = raycaster.intersectObjects(
    raycastableMeshes.value,
    true,
  )

  let isHitComponent: any = false
  let hitObject: any = null

  if (intersects.length > 0) {
    // 🚀 [新增] 连续点击循环选择功能
    const currentTime = Date.now()
    const clickPosition = { x: event.clientX, y: event.clientY }
    const CLICK_TIME_THRESHOLD = 500 // 500ms内视为连续点击
    const CLICK_POSITION_THRESHOLD = 5 // 5像素内视为同一位置

    const isSamePosition
      = Math.abs(clickPosition.x - lastClickPosition.value.x)
        < CLICK_POSITION_THRESHOLD
        && Math.abs(clickPosition.y - lastClickPosition.value.y)
        < CLICK_POSITION_THRESHOLD

    const isQuickClick
      = currentTime - lastClickTime.value < CLICK_TIME_THRESHOLD

    // 🚀 [修复] 改进选择逻辑：支持连续点击循环选择
    let hitIntersection = intersects[0]

    // 收集所有距离接近的候选对象（在一定范围内的所有对象）
    const OVERLAP_DISTANCE_THRESHOLD = 0.2
    const candidateHits = intersects
      .filter((hit) => {
        return (
          hit.distance < intersects[0].distance + OVERLAP_DISTANCE_THRESHOLD
        )
      })
      .map((hit) => {
        let target = hit.object
        while (target && !target.userData.componentType) {
          target = target.parent
        }
        return target
      })
      .filter(target => target && target.userData.componentType)

    // 去重
    const uniqueCandidates = [...new Set(candidateHits)]

    // 如果是在同一位置快速连续点击，循环选择
    if (isSamePosition && isQuickClick && uniqueCandidates.length > 1) {
      // 循环选择下一个对象
      currentOverlapIndex.value
        = (currentOverlapIndex.value + 1) % uniqueCandidates.length
      const selectedCandidate = uniqueCandidates[currentOverlapIndex.value]

      // 找到对应的intersection
      hitIntersection
        = intersects.find((hit) => {
          let target = hit.object
          while (target && !target.userData.componentType) {
            target = target.parent
          }
          return target === selectedCandidate
        }) || intersects[0]
    } else {
      // 新的点击位置，重置循环索引
      currentOverlapIndex.value = 0
      overlappingObjects.value = uniqueCandidates

      // 🚀 [优先级策略] 窗户/文字 > 其他组件 > 墙/地板
      // 如果点击的位置有窗户或文字标签，优先选中它们

      // 第1优先级：检查窗户（在ALL intersects中查找，无距离限制）
      // 窗户经常嵌入墙体，必须强制优先选择
      const windowHit = intersects.find((hit) => {
        let target = hit.object
        while (target && !target.userData.componentType) {
          target = target.parent
        }
        return target && target.userData.componentType === 'Window'
      })

      // 第2优先级：文字标签（较大容差）
      const HIGH_PRIORITY_THRESHOLD = 0.3
      const textLabelHit = !windowHit
        ? intersects.find((hit) => {
            let target = hit.object
            while (target && !target.userData.componentType) {
              target = target.parent
            }
            const isReasonablyClose
              = hit.distance
                < intersects[0].distance + HIGH_PRIORITY_THRESHOLD
            return (
              target
              && target.userData.componentType === 'TextLabel'
              && isReasonablyClose
            )
          })
        : null

      if (windowHit) {
        // 最高优先级：窗户（无论距离）
        hitIntersection = windowHit
      } else if (textLabelHit) {
        // 次优先级：文字标签
        hitIntersection = textLabelHit
      } else {
        // 第2优先级：其他非墙体/地板的对象（较小容差）
        const CLOSE_DISTANCE_THRESHOLD = 0.05
        const betterHit = intersects.find((hit) => {
          let target = hit.object
          while (target && !target.userData.componentType) {
            target = target.parent
          }
          const isVeryClose
            = hit.distance
              < intersects[0].distance + CLOSE_DISTANCE_THRESHOLD
          return (
            target
            && target.userData.componentType !== 'Wall'
            && target.userData.componentType !== 'Floor'
            && isVeryClose
          )
        })

        if (betterHit) {
          hitIntersection = betterHit
        }
      }
    }

    // 更新点击时间和位置
    lastClickTime.value = currentTime
    lastClickPosition.value = clickPosition

    let dragTarget = hitIntersection.object
    while (dragTarget && !dragTarget.userData.componentType) {
      dragTarget = dragTarget.parent
    }
    if (dragTarget && dragTarget.userData.componentType) {
      if (dragTarget.userData.isCollider) {
        const component = components.value.find(
          c => c.collider === dragTarget,
        )
        if (component) {
          dragTarget = component.mesh
        }
      }
      hitObject = dragTarget
      isHitComponent = true
      const isFloor = hitObject.userData.componentType === 'Floor'

      if (!isFloor) {
        // 🚀 [锁定检查] 检查当前点击的对象是否锁定
        const clickedComp = components.value.find(
          c => c.mesh === hitObject,
        )
        if (clickedComp && clickedComp.props && clickedComp.props.locked) {
          // 如果点击的是锁定对象，不允许拖动
          // 但如果是 Shift 多选，允许选择（不开始拖动）
          if (event.shiftKey) {
            const index = selectedObjects.value.indexOf(hitObject)
            if (index === -1) {
              selectedObjects.value = [...selectedObjects.value, hitObject]
            } else {
              selectedObjects.value = selectedObjects.value.filter(
                obj => obj !== hitObject,
              )
            }
          } else {
            // 单击锁定对象，只选中，不拖动
            selectedObjects.value = [hitObject]
          }
          return // 不启动拖动
        }

        isDraggingObject.value = true
        if (controls) controls.enabled = false
        plane.setFromNormalAndCoplanarPoint(
          new THREE.Vector3(0, 1, 0),
          new THREE.Vector3(0, Y_LOCK_HEIGHT.value + 0.001, 0),
        )
        const P_onPlane = new THREE.Vector3()
        raycaster.ray.intersectPlane(plane, P_onPlane)
        offset.copy(P_onPlane).sub(hitObject.position)

        // 🚀 [批量拖动] 保存被点击的对象作为拖动参考
        dragReferenceObject.value = hitObject

        // 🚀 [批量拖动修复] 多选逻辑
        if (event.shiftKey) {
          // Shift键：切换选择
          const index = selectedObjects.value.indexOf(hitObject)
          if (index === -1) {
            // 添加到选中列表
            selectedObjects.value = [...selectedObjects.value, hitObject]
          } else {
            // 从选中列表移除
            selectedObjects.value = selectedObjects.value.filter(
              obj => obj !== hitObject,
            )
          }
        } else {
          // 🔑 关键修复：如果点击的对象已经在选中列表中，保持现有选择
          const isAlreadySelected
            = selectedObjects.value.includes(hitObject)
          if (!isAlreadySelected) {
            // 只有点击未选中的对象时，才重置为单选
            selectedObjects.value = [hitObject]
          }
          // 如果已经选中，不改变selectedObjects，允许直接拖动多个对象
        }
      }
    }
  }

  // 🚀 [修复] 处理点击空白处 - 重构逻辑避免重复unhighlight
  if (!isResizingWall.value && !isHitComponent) {
    if (!event.shiftKey) {
      // 🔑 直接清空选择数组，让 watch 监听器统一处理 unhighlight
      selectedObject.value = null
      selectedObjects.value = []
      // previousHighlightedObjects 会在 watch 监听器中清空
    }
    if (controls) controls.enabled = true
    hideResizerGizmo(wallResizerGizmo)
    return
  }

  // 如果是单选地板，设置 selectedObject 和 selectedObjects
  if (hitObject?.userData.componentType === 'Floor') {
    selectedObject.value = hitObject
    selectedObjects.value = [hitObject]
  }
  updateMultiBoxHelper()
}
function onSceneMouseUp() {
  if (isDraggingObject.value) {
    isDraggingObject.value = false
    dragReferenceObject.value = null // 🚀 [批量拖动] 清空拖动参考对象
    if (controls) controls.enabled = true
    saveState()
    saveChanges()
  }
  if (isResizingWall.value) {
    isResizingWall.value = false
    resizeWallComponent.value = null
    if (controls) controls.enabled = true
    saveState()
    saveChanges()
  }
  // 🚀 [移除] snapIndicator 逻辑
}
// 🚀 [新增] 从三参数格式应用视角到场景
function applyCameraSettings(settings) {
  if (!settings || !controls || !camera) return

  const { distance, polarAngle, azimuthalAngle } = settings

  if (
    distance !== undefined
    && polarAngle !== undefined
    && azimuthalAngle !== undefined
  ) {
    // 1. 根据新的三参数计算相对于目标点的偏移向量
    const spherical = new THREE.Spherical(
      distance,
      polarAngle,
      azimuthalAngle,
    )

    const offset = new THREE.Vector3().setFromSpherical(spherical)

    // 2. 新位置 = 目标点 + 偏移向量
    // 注意：假设 this.controls.target 是场景中心 (0, 0, 0)
    const newPosition = controls.target.clone().add(offset)

    // 3. 应用新位置
    camera.position.copy(newPosition)

    camera.updateProjectionMatrix()
    controls.update() // 必须调用 update
    // render(); // 假设您有渲染方法
  }
}

// 🚀 [新增] 获取当前摄像机视角并转换为三参数格式 (用于初始创建和保存)
function getCurrentCameraSettings() {
  return { distance: 25, polarAngle: 0.8, azimuthalAngle: -0.1 } // 返回默认值
}

function updateDeleteButtonPosition() {
  // 仅在单选或无选时显示单选控制栏
  if (
    !selectedObject.value
    || selectedObjects.value.length > 1
    || selectedObject.value.userData.componentType === 'Floor'
  ) {
    deleteLeft.value = 0
    deleteTop.value = 0
    return
  }
  if (
    selectedObject.value
    && camera
    && renderer
    && deleteButtonWorldPoint
    && deleteButtonWorldPoint.lengthSq() > 0
  ) {
    const projectedPoint = deleteButtonWorldPoint.clone()
    projectedPoint.project(camera)
    const width = renderer.domElement.clientWidth
    const height = renderer.domElement.clientHeight
    deleteLeft.value = (projectedPoint.x * 0.5 + 0.5) * width
    deleteTop.value = (-projectedPoint.y * 0.5 + 0.5) * height
  }
}
async function deleteComponent(id) {
  if (id === floorConfig.value.id) return
  const index = components.value.findIndex(c => c.id === id)
  if (index !== -1) {
    const comp = components.value[index]

    // 🚀 [Lock Check]
    if (comp.props.locked) return

    selectedObject.value = null
    selectedObjects.value = [] // 🚀 [修改] 清空多选
    if (comp.mesh) {
      if (comp.mesh.removeFromParent) {
        comp.mesh.removeFromParent()
      } else if (scene) {
        scene.remove(comp.mesh)
      }
      disposeObject(comp.mesh)
    }
    if (comp.collider) {
      if (comp.collider.removeFromParent) {
        comp.collider.removeFromParent()
      } else if (scene) {
        scene.remove(comp.collider)
      }
      disposeObject(comp.collider)
    }
    if (renderer && scene && camera) {
      requestRender() // 🚀 [修复] 使用统一的 requestRender
    }
    components.value.splice(index, 1)
    updateRaycastableMeshes()
    saveState()
    await saveChanges()
  }
}
function animate(time) {
  requestAnimationFrame(animate)
  tweenGroup.update(time)
  if (controls) controls.update()

  // 只在有选中对象时更新删除按钮位置
  if (selectedObject.value) {
    updateDeleteButtonPosition()
  }

  // 只在控制器活动时更新传感器 billboard 效果（性能优化）
  if (isControlsActive.value && camera) {
    scene.traverse((child) => {
      if (child.userData && child.userData.needsBillboard) {
        child.quaternion.copy(camera.quaternion)
      }
    })
  }

  // 只在需要时渲染
  if (
    needsRender.value
    || isDraggingObject.value
    || isResizingWall.value
    || isControlsActive.value
  ) {
    if (renderer && scene && camera) {
      renderer.render(scene, camera)
    }
    needsRender.value = false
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
      meshTexture.value = texture
      meshTexture.value.wrapS = THREE.RepeatWrapping
      meshTexture.value.wrapT = THREE.RepeatWrapping
      meshTexture.value.repeat.set(1, 3)
      meshTexture.value.minFilter = THREE.LinearFilter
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
    case 'DoubleDoor':
      return { isDoubleDoorOpen: false }
    case 'AirConditioner':
      return { targetId: '' }
    case 'BatteryGroup':
      return { targetId: '' }
    case 'Floor':
      return floorConfig.value.props
    case 'TextLabel':
      return { text: 'Label', color: '#000000', fontSize: 1.0 }
    case 'Window':
      return {}
    case 'Staircase':
      return {}
    case 'TempHumiditySensor':
      return { tempQuantityId: '', humidityQuantityId: '' }
    case 'SmokeSensor':
      return { quantityId: '' }
    case 'WaterSensor':
      return { quantityId: '' }
    default:
      return {}
  }
}
function onDrop(event) {
  const type = event.dataTransfer.getData('componentType')
  if (!type) return

  const rect = renderer.domElement.getBoundingClientRect()
  const mouse = new THREE.Vector2()
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

  raycaster.setFromCamera(mouse, camera)

  // Create a plane at y=0 (floor level)
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const intersection = new THREE.Vector3()

  if (raycaster.ray.intersectPlane(plane, intersection)) {
    intersection.y = 0

    addComponent(type, {
      x: intersection.x,
      y: intersection.y,
      z: intersection.z,
    })

    // 立即触发渲染，确保组件显示
    requestRender()
  }
}
// 🚀 [新增] 复制组件
function copyComponent() {
  // 1. 获取要复制的对象列表
  let targets: any[] = []
  if (selectedObjects.value.length > 0) {
    targets = [...selectedObjects.value]
  } else if (selectedObject.value) {
    targets = [selectedObject.value]
  }

  if (targets.length === 0) return

  const newSelection: any[] = []

  // 2. 遍历复制
  targets.forEach((obj) => {
    // 过滤掉不可复制的对象 (如地板)
    if (obj.userData.componentType === 'Floor') return

    const originalComp = components.value.find(c => c.mesh === obj)
    if (!originalComp) return

    // 3. 生成新 ID 和位置偏移
    const newId = uuidv4()
    const offset = 0.5 // 偏移量

    // 4. 深拷贝配置
    // 🚀 [修复] 确保位置是深拷贝，避免引用同一对象
    const newPosition = {
      x: originalComp.mesh.position.x + offset,
      y: originalComp.mesh.position.y,
      z: originalComp.mesh.position.z + offset,
    }

    const newRotation = {
      x: originalComp.mesh.rotation.x,
      y: originalComp.mesh.rotation.y,
      z: originalComp.mesh.rotation.z,
    }

    // 🚀 [需求] 复制出来的元素不锁定
    const newProps = JSON.parse(JSON.stringify(originalComp.props || {}))
    if (newProps.locked) {
      newProps.locked = false
    }

    const newConfig = {
      id: newId,
      type: originalComp.type,
      position: newPosition,
      rotation: newRotation,
      props: newProps,
    }

    // 5. 创建新组件
    let newGroup
    let newCollider
    switch (newConfig.type) {
      case 'Wall':
        newGroup = createWallChannelMesh(newConfig)
        newCollider = createWallColliderMesh(newConfig)
        break
      case 'Rack':
        newGroup = createCabinet(
          newConfig,
          meshTexture.value,
          tweenGroup,
        )
        break
      case 'LeftDoor':
        newGroup = createComponentLeftDoor(newConfig)
        break
      case 'RightDoor':
        newGroup = createComponentRightDoor(newConfig)
        break
      case 'DoubleDoor':
        newGroup = createComponentDoubleDoor(newConfig)
        break
      case 'AirConditioner':
        newGroup = createComponentAirConditioner(newConfig)
        break
      case 'BatteryGroup':
        newGroup = createComponentBatteryGroup(newConfig)
        break
      case 'TextLabel':
        newGroup = createComponentTextLabel(newConfig)
        break
      case 'Window':
        newGroup = createComponentWindow(newConfig)
        break
      case 'Staircase':
        newGroup = createComponentStaircase(newConfig)
        break
      case 'TempHumiditySensor':
        newGroup = createComponentSensor(newConfig, 'TempHumidity')
        break
      case 'SmokeSensor':
        newGroup = createComponentSensor(newConfig, 'Smoke')
        break
      case 'WaterSensor':
        newGroup = createComponentSensor(newConfig, 'Water')
        break
      default:
        console.warn('Unknown component type for copy:', newConfig.type)
        return
    }

    if (newGroup) {
      newGroup.userData.id = newId
      newGroup.userData.componentType = newConfig.type
      scene.add(newGroup)

      if (newCollider) {
        newCollider.userData.id = newId
        newCollider.userData.componentType = newConfig.type
        newCollider.userData.isCollider = true
        scene.add(newCollider)
      }

      // 6. 添加到组件列表
      components.value.push({
        id: newId,
        type: newConfig.type,
        mesh: markRaw(newGroup),
        collider: newCollider ? markRaw(newCollider) : null,
        props: newProps,
      })

      newSelection.push(newGroup)
    }
  })

  // 7. 选中新复制的对象
  if (newSelection.length > 0) {
    // 清除旧选择
    selectedObject.value = null
    selectedObjects.value = []

    // 设置新选择
    if (newSelection.length === 1) {
      selectedObject.value = newSelection[0]
      selectedObjects.value = [newSelection[0]]
    } else {
      selectedObjects.value = newSelection
    }

    // 更新高亮和UI
    updateRaycastableMeshes()
    saveState()
    requestRender()

    // Assuming $message is available in the Vue component context
    message.success(`已复制 ${newSelection.length} 个组件`)
  }
}
function addComponent(type, position) {
  const id = uuidv4()
  const rotation = { x: 0, y: 0, z: 0 }
  const props = getDefaultProps(type)
  const config = { id, position, rotation, props }
  let mesh: any = null
  let colliderMesh: any = null
  switch (type) {
    case 'Wall':
      mesh = createWallChannelMesh(config)
      colliderMesh = createWallColliderMesh(config)
      break
    case 'Rack':
      mesh = createCabinet(config, meshTexture.value, tweenGroup)
      break
    case 'LeftDoor':
      mesh = createComponentLeftDoor(config)
      break
    case 'RightDoor':
      mesh = createComponentRightDoor(config)
      break
    case 'DoubleDoor':
      mesh = createComponentDoubleDoor(config)
      break

    case 'AirConditioner':
      mesh = createComponentAirConditioner(config)
      break
    case 'BatteryGroup':
      mesh = createComponentBatteryGroup(config)
      break
    case 'TextLabel':
      mesh = createComponentTextLabel(config)
      break
    case 'Window':
      mesh = createComponentWindow(config)
      break
    case 'Staircase':
      mesh = createComponentStaircase(config)
      break
    case 'TempHumiditySensor':
      mesh = createComponentSensor(config, 'TempHumidity')
      break
    case 'SmokeSensor':
      mesh = createComponentSensor(config, 'Smoke')
      break
    case 'WaterSensor':
      mesh = createComponentSensor(config, 'Water')
      break
  }
  if (!mesh) {
    console.error(`Failed to create mesh for type: ${type}`)
    return
  }
  mesh.userData.id = id
  mesh.userData.componentType = type
  // 🚀 [修复 Z-fighting] Wall 的偏移已在 createWallChannelMesh 中处理，这里不再需要
  if (['LeftDoor', 'RightDoor', 'DoubleDoor', 'TextLabel', 'Window', 'Staircase'].includes(type)
  ) {
    mesh.position.y += 0.001
  } else if (type === 'Rack') {
    mesh.position.y += 0.001
  } else if (type === 'AirConditioner') {
    mesh.position.y += 0.001
  } else if (type === 'BatteryGroup') {
    mesh.position.y += 0.001
  }
  scene.add(mesh)
  if (colliderMesh) {
    colliderMesh.userData.id = id
    colliderMesh.userData.componentType = type
    colliderMesh.userData.isCollider = true
    scene.add(colliderMesh)
  }
  components.value.push({
    id,
    type,
    mesh: markRaw(mesh),
    collider: colliderMesh ? markRaw(colliderMesh) : null,
    props,
  })
  updateRaycastableMeshes()
  if (type === 'Rack' && meshTexture.value) {
    updateAllRackMaterials(scene, meshTexture.value)
  }
  saveState()
}
function selectComponent(type) {
  selectedComponent.value = type
}
function serializeComponents() {
  return components.value.map((comp) => {
    if (comp.type === 'Floor') {
      return {
        id: comp.id,
        type: comp.type,
        props: comp.props,
      }
    }
    const position = {
      x: comp.mesh.position.x,
      y: comp.mesh.position.y,
      z: comp.mesh.position.z,
    }
    if (
      comp.type === 'Rack'
      || comp.type === 'LeftDoor'
      || comp.type === 'RightDoor'
      || comp.type === 'DoubleDoor'
      || comp.type === 'AirConditioner'
    ) {
      position.y -= 1.0
    } else if (comp.type === 'BatteryGroup') {
      position.y -= BATTERY_GROUP_DIMENSIONS.H / 2
    } else if (comp.type === 'Wall') {
      position.y -= 1.0
    } else if (comp.type === 'Window') {
      position.y -= 1.0
    } else if (comp.type === 'Staircase') {
      position.y -= 1.0
    } else if (comp.type === 'TextLabel') {
      position.y -= 1.0
    } else if (comp.type === 'TempHumiditySensor') {
      position.y = 0 // Fixed height sensors, y stored directly
    } else if (comp.type === 'SmokeSensor') {
      position.y = 0
    } else if (comp.type === 'WaterSensor') {
      position.y = 0
    }
    return {
      id: comp.id,
      type: comp.type,
      position,
      rotation: {
        x: comp.mesh.rotation.x,
        y: comp.mesh.rotation.y,
        z: comp.mesh.rotation.z,
      },
      props: comp.props,
    }
  })
}
const route = useRoute()
const { nodeInfo, cabinetList, deviceList, quantityList } = useRoomMap(route.query.treeNodeId as string)
const mapFileUrl = computed(() => `pwsvg/svg/${nodeInfo.value.TreeNodePictureFile}.json`)
const { getFullPathNames } = useNodePath()
async function saveChanges() {
  // 只保存 components，cameraSettings 已经在 Floor props 中了
  const config = {
    components: serializeComponents(),
  }
  originalConfig.value = JSON.parse(JSON.stringify(config))

  const jsonString = JSON.stringify(config, null, 2)

  try {
    let url = mapFileUrl.value
    if (!nodeInfo.value.TreeNodePictureFile) {
      url = `pwsvg/svg/${getFullPathNames(nodeInfo.value.TreeNodeID)}.json`
      window.opener?.postMessage(
        {
          type: '3D_MAP_UPDATED',
          payload: {
            filename: getFullPathNames(nodeInfo.value.TreeNodeID),
          },
        },
        window.location.origin,
      )
    }
    await saveWebFile(url, jsonString)
  } catch (error) {
    ErrorHandle(error)
    console.error('Save error:', error)
  }
}
function cancelChanges() {
  if (originalConfig.value.components) {
    rebuildScene(originalConfig.value.components)
    applyCameraSettings(originalConfig.value.cameraSettings)
  } else {
    rebuildScene(originalConfig.value)
  }
  selectedObject.value = null
  selectedObjects.value = [] // 🚀 [修改] 清空多选
  window.close()
}
function rebuildScene(configComponents) {
  if (!scene || typeof scene.traverse !== 'function') {
    console.warn(
      'Scene is not initialized or not a valid scene object:',
      scene,
    )
    return
  }
  const toRemove: any[] = []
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
  components.value.forEach((comp) => {
    if (comp.type === 'Floor') return
    if (comp.mesh) {
      disposeObject(comp.mesh)
      scene.remove(comp.mesh)
    }
    if (comp.collider) {
      disposeObject(comp.collider)
      scene.remove(comp.collider)
    }
  })
  components.value = components.value.filter(c => c.type === 'Floor')
  selectedObject.value = null
  selectedObjects.value = [] // 🚀 [修改] 清空多选
  deleteButtonWorldPoint.set(0, 0, 0)
  configComponents.forEach((item) => {
    if (item.type === 'Floor') {
      // 保留完整的 Floor props（包括 cameraSettings）
      floorConfig.value.props = {
        ...floorConfig.value.props,
        ...item.props,
      }

      // ⚠️ 重要：同时更新 components 数组中 Floor 的 props 引用
      const floorComp = components.value.find(c => c.type === 'Floor')
      if (floorComp) {
        floorComp.props = floorConfig.value.props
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
    if (!item.position) {
      item.position = { x: 0, y: 0, z: 0 }
    }
    if (!item.rotation) {
      item.rotation = { x: 0, y: 0, z: 0 }
    }
    if (item.type === 'Wall' && item.props.floorDepth === undefined) {
      item.props.floorDepth = getDefaultProps('Wall').floorDepth
    }
    let mesh: any = null
    let colliderMesh: any = null
    switch (item.type) {
      case 'Wall':
        mesh = createWallChannelMesh(item)
        colliderMesh = createWallColliderMesh(item)
        break
      case 'Rack':
        mesh = createCabinet(item, meshTexture.value, tweenGroup)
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
      if (colliderMesh) {
        colliderMesh.userData.id = item.id
        colliderMesh.userData.componentType = item.type
        colliderMesh.userData.isCollider = true
        colliderMesh.rotation.set(
          item.rotation.x,
          item.rotation.y,
          item.rotation.z,
        )
        scene.add(colliderMesh)
      }
      components.value.push({
        id: item.id,
        type: item.type,
        mesh: markRaw(mesh),
        collider: colliderMesh ? markRaw(colliderMesh) : null,
        props: item.props,
      })
    }
  })
  updateRaycastableMeshes()
  if (meshTexture.value) {
    updateAllRackMaterials(scene, meshTexture.value)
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
  new TWEEN.Tween(start, tweenGroup)
    .to(end, 500)
    .easing(TWEEN.Easing.Quadratic.Out)
    .onUpdate(() => {
      camera.position.set(start.x, start.y, start.z)
      controls.update()
    })
    .start()
}
function zoomIn() {
  const currentDist = camera.position.distanceTo(controls.target)
  const newDist = Math.max(currentDist * 0.7, controls.minDistance)
  animateCameraZoom(currentDist, newDist)
}
function zoomOut() {
  const currentDist = camera.position.distanceTo(controls.target)
  const newDist = Math.min(currentDist * 1.3, controls.maxDistance)
  animateCameraZoom(currentDist, newDist)
}
function resetView() {
  const targetPos = new THREE.Vector3(2, 2, 5)
  const targetTarget = new THREE.Vector3(0, 1, 0)
  const duration = 800
  new TWEEN.Tween(camera.position, tweenGroup)
    .to(targetPos, duration)
    .easing(TWEEN.Easing.Cubic.Out)
    .onUpdate(() => controls.update())
    .start()
  new TWEEN.Tween(controls.target, tweenGroup)
    .to(targetTarget, duration)
    .easing(TWEEN.Easing.Cubic.Out)
    .onUpdate(() => controls.update())
    .start()
}
function onDrawerAfterOpenChange(visible) {
  // 保持不变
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
function disposeScene() {
  if (!scene) return
  components.value.forEach((comp) => {
    if (comp.type === 'Floor') return
    if (comp.mesh) {
      disposeObject(comp.mesh)
      scene.remove(comp.mesh)
    }
    if (comp.collider) {
      disposeObject(comp.collider)
      scene.remove(comp.collider)
    }
  })
  components.value = components.value.filter(c => c.type === 'Floor')
  if (boxHelper) {
    disposeObject(boxHelper)
    scene.remove(boxHelper)
    boxHelper = null
  }
  if (multiBoxHelper) {
    disposeObject(multiBoxHelper)
    scene.remove(multiBoxHelper)
    multiBoxHelper = null
  }
  // if (snapIndicator) {
  //   if (snapIndicator.geometry) snapIndicator.geometry.dispose()
  //   if (snapIndicator.material) snapIndicator.material.dispose()
  //   scene.remove(snapIndicator)
  // }
  if (wallResizerGizmo) {
    disposeObject(wallResizerGizmo)
    scene.remove(wallResizerGizmo)
  }
  if (defaultFloor) {
    disposeObject(defaultFloor)
    scene.remove(defaultFloor)
  }
}

async function initializeEditorState() {
  try {
    const data = await defHttp.get({ url: mapFileUrl.value })
    let config: any = { components: [], cameraSettings: null }
    if (Array.isArray(data)) {
      config.components = data
    } else {
      config = data
    }
    rebuildScene(config.components || [])

    // Apply camera settings if available
    if (floorConfig.value.props.cameraSettings) {
      // Use a short timeout to ensure controls are ready
      setTimeout(() => {
        applyCameraSettings(floorConfig.value.props.cameraSettings)
      }, 100)
    }

    originalConfig.value = JSON.parse(JSON.stringify(config))
  } catch (error) {
    console.error('Failed to load editor state:', error)
  }
}
</script>

<template>
  <div id="floor-container" ref="containerRef" @dragover.prevent @drop="onDrop">
    <a-alert message="编辑模式" type="error" class="edit-mode-alert" />

    <DrawerModel
      :visible="drawerVisible"
      :selected-component="selectedComponent"
      @update:visible="drawerVisible = $event"
      @after-open-change="onDrawerAfterOpenChange"
      @select-component="selectComponent"
    />
    <DrawerAttribute
      :visible="drawerAttributeVisible"
      :selected-component-data="selectedComponentData"
      :all-component-ids="allComponentIds"
      :all-components="components"
      :data="{ cabinetList, deviceList, quantityList }"
      @update:visible="drawerAttributeVisible = $event"
      @update-component-props="updateComponentProps"
    />

    <div id="controls-bar">
      <button :disabled="!canUndo" title="撤销" @click="undo">
        <UndoOutlined />
      </button>

      <button title="保存更改" @click="saveChanges">
        <SaveOutlined />
      </button>
      <button title="取消并返回" @click="cancelChanges">
        <CloseOutlined />
      </button>
    </div>

    <div
      v-if="selectedObject && selectedObjects.length <= 1"
      class="object-controls-bar"
      :style="{ left: `${deleteLeft}px`, top: `${deleteTop}px` }"
    >
      <a-button
        type="text"
        shape="circle"
        size="small"
        title="旋转45度"
        @click="rotateSelectedComponent"
      >
        <SyncOutlined />
      </a-button>
      <a-button
        v-if="selectedObject.userData.componentType !== 'Floor'"
        type="text"
        shape="circle"
        size="small"
        title="复制"
        @click="copyComponent"
      >
        <CopyOutlined />
      </a-button>
      <a-button
        v-if="selectedObject.userData.componentType !== 'Floor'"
        type="text"
        shape="circle"
        size="small"
        title="删除"
        @click="deleteComponent(selectedObject.userData.id)"
      >
        <DeleteOutlined />
      </a-button>
      <!-- 🚀 [新增] 单选锁定按钮 -->
      <a-button
        v-if="selectedObject.userData.componentType !== 'Floor'"
        type="text"
        shape="circle"
        size="small"
        :title="isLocked ? '解锁' : '锁定'"
        @click="toggleLock"
      >
        <LockOutlined v-if="isLocked" style="color: #ff4d4f" />
        <UnlockOutlined v-else />
      </a-button>
    </div>

    <div
      v-if="selectedObjects.length > 1"
      class="multi-object-controls-bar"
      :style="{ left: `${multiControlsLeft}px`, top: `${multiControlsTop}px` }"
    >
      <a-button
        size="small"
        type="primary"
        title="左对齐"
        @click="
          alignObjects('alignLeft');
          saveChanges();
        "
      >
        <AlignLeftOutlined />
      </a-button>
      <a-button
        size="small"
        type="primary"
        title="右对齐"
        @click="
          alignObjects('alignRight');
          saveChanges();
        "
      >
        <AlignRightOutlined />
      </a-button>
      <a-button
        size="small"
        type="primary"
        title="顶对齐 (Z轴最小)"
        @click="
          alignObjects('alignTop');
          saveChanges();
        "
      >
        <VerticalAlignTopOutlined />
      </a-button>
      <a-button
        size="small"
        type="primary"
        title="底对齐 (Z轴最大)"
        @click="
          alignObjects('alignBottom');
          saveChanges();
        "
      >
        <VerticalAlignBottomOutlined />
      </a-button>

      <a-button
        size="small"
        type="primary"
        title="临近面水平0距离相接"
        @click="
          alignObjects('alignCenterX');
          saveChanges();
        "
      >
        <ColumnWidthOutlined />
      </a-button>

      <a-button
        size="small"
        type="primary"
        title="临近面垂直0距离相接"
        @click="
          alignObjects('alignCenterZ');
          saveChanges();
        "
      >
        <ColumnWidthOutlined :rotate="90" />
      </a-button>

      <a-input-number
        v-model:value="distributionGapInput"
        :min="0.0"
        :step="0.01"
        style="width: 70px; margin-right: 8px"
        size="small"
        title="等间距数值"
      />

      <a-button
        size="small"
        type="primary"
        title="横向等间距"
        @click="
          distributeObjects('distributeHorizontal', distributionGapInput);
          saveChanges();
        "
      >
        <ColumnWidthOutlined />
      </a-button>
      <a-button
        size="small"
        type="primary"
        title="纵向等间距"
        @click="
          distributeObjects('distributeVertical', distributionGapInput);
          saveChanges();
        "
      >
        <ColumnWidthOutlined :rotate="90" />
      </a-button>

      <!-- 🚀 [批量操作] 复制和删除按钮 -->
      <a-button
        size="small"
        type="default"
        style="
          background: #52c41a;
          border-color: #52c41a;
          color: white;
          margin-left: 16px;
        "
        title="批量复制"
        @click="copyComponent"
      >
        <CopyOutlined />
      </a-button>
      <a-button
        size="small"
        danger
        title="批量删除"
        @click="deleteSelectedComponents"
      >
        <DeleteOutlined />
      </a-button>
      <!-- 🚀 [新增] 批量锁定按钮 -->
      <a-button
        size="small"
        :type="isMultiLocked ? 'primary' : 'default'"
        :danger="isMultiLocked"
        :title="isMultiLocked ? '批量解锁' : '批量锁定'"
        style="margin-left: 8px"
        @click="toggleMultiLock"
      >
        <LockOutlined v-if="isMultiLocked" />
        <UnlockOutlined v-else />
      </a-button>
    </div>
  </div>
</template>

<style scoped>
#floor-container {
  width: 100%;
  height: 100vh;
  position: relative;
  overflow: hidden;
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
  transition:
    color 0.2s,
    background-color 0.2s;
}

#controls-bar button:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: #1890ff;
}

#controls-bar button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

#controls-bar button:disabled:hover {
  background-color: transparent;
  color: white;
}

.edit-mode-alert {
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 20;
  min-width: 200px;
  text-align: center;
}

.edit-mode-alert :deep(.ant-alert-message) {
  text-align: center;
  font-weight: bold;
}

.object-controls-bar {
  /* 单选控制栏 */
  position: absolute;
  z-index: 20;
  pointer-events: auto;
  background-color: rgba(0, 0, 0, 0.7);
  padding: 4px;
  border-radius: 6px;
  display: flex;
  gap: 4px;
  transform: translate(-50%, -100%);
  transition:
    top 0.05s,
    left 0.05s;
}

.object-controls-bar :deep(.ant-btn) {
  background: none;
  border: none;
  color: white;
  font-size: 16px;
}

.object-controls-bar :deep(.ant-btn:hover) {
  background-color: rgba(255, 255, 255, 0.2);
}

.object-controls-bar :deep(.ant-btn:hover .anticon-delete) {
  color: #ff7875;
}

.object-controls-bar :deep(.ant-btn:hover .anticon-redo) {
  color: #52c41a;
}

/* 🚀 [新增] 多选控制栏样式 */
.multi-object-controls-bar {
  position: absolute;
  z-index: 20;
  pointer-events: auto;
  background-color: rgba(0, 0, 0, 0.7);
  padding: 6px 8px;
  border-radius: 6px;
  display: flex;
  gap: 8px;
  transform: translate(-50%, -100%);
  transition:
    top 0.05s,
    left 0.05s;
}

.multi-object-controls-bar :deep(.ant-btn-primary) {
  background-color: #1890ff;
  border-color: #1890ff;
}
.multi-object-controls-bar :deep(.ant-btn-primary:hover) {
  background-color: #40a9ff;
  border-color: #40a9ff;
}
.multi-object-controls-bar :deep(.ant-btn-danger) {
  background-color: #ff4d4f;
  border-color: #ff4d4f;
}
.multi-object-controls-bar :deep(.ant-btn-danger:hover) {
  background-color: #ff7875;
  border-color: #ff7875;
}
</style>
