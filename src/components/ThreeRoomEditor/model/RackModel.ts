import * as TWEEN from '@tweenjs/tween.js'
// ComponentRack.js
import * as THREE from 'three'

// --- 0. 常量定义
const RACK_DIMENSIONS_DEFAULT = { W: 0.6, H: 2.0, D: 0.6 }
// const U_UNITS = 42
// const U_HEIGHT = 0.04445
const T = 0.01 // Thickness
// const RAIL_WIDTH = 0.02
// const RAIL_THICKNESS = 0.005
// const RAIL_SIDE_MARGIN = 0.03
// const RAIL_DEPTH_OFFSET = 0.05
// const HOLE_SIZE = 0.005
// const HOLE_SPACING = U_HEIGHT / 3

// --- I. 材质创建函数 (确保 getSolidMetalMaterial 只有一处定义) ---
export function getSolidMetalMaterial() {
  return new THREE.MeshStandardMaterial({
    color: 0xAAAAAA, // 固体金属框架颜色
    metalness: 0.9, // 统一 PBR 属性
    roughness: 0.3, // 统一 PBR 属性
    side: THREE.DoubleSide,
  })
}

// 【修改】合并原 createMeshMaterial 到 getMeshMaterial，确保统一
export function getMeshMaterial(texture) {
  const doorMatProps: any = {
    color: 0xAAAAAA,
    metalness: 0.9, // 统一为 0.9
    roughness: 0.3, // 统一为 0.3
    side: THREE.DoubleSide,
  }

  if (texture) {
    doorMatProps.alphaMap = texture
    doorMatProps.transparent = true
    doorMatProps.alphaTest = 0.01
    doorMatProps.opacity = 1.0 // 配合 alphaMap 使用
  } else {
    // 纹理未加载时，设置为不透明占位符
    doorMatProps.transparent = false
    doorMatProps.opacity = 1
  }

  return new THREE.MeshStandardMaterial(doorMatProps)
}

// 【新增】从 ThreeRoom.vue 移入的 updateRackMaterials，改名为 updateAllRackMaterials
export function updateAllRackMaterials(scene, texture) {
  if (!texture || !scene) return
  const meshMaterial = getMeshMaterial(texture) // 使用本文件的 getMeshMaterial
  scene.traverse((child) => {
    if (
      child.userData.componentType === 'Rack'
      && typeof child.traverse === 'function'
    ) {
      child.traverse((subChild) => {
        if (
          subChild.name === 'DoorMeshPanel'
          && subChild instanceof THREE.Mesh
        ) {
          subChild.material = meshMaterial
          subChild.material.needsUpdate = true
        }
      })
    }
  })
}

// 匹配 Rack.vue 把手材质属性 (镜面高光)
export function getHandleMaterial(type = 'base') {
  const brightMaterialProps = {
    color: 0xFFFFFF, // 纯白，最大化反射颜色
    metalness: 1.0, // 完全金属
    roughness: 0.05, // 极低粗糙度，镜面反射
    side: THREE.DoubleSide,
  }

  if (type === 'base' || type === 'panel') {
    return new THREE.MeshStandardMaterial(brightMaterialProps)
  }
  return new THREE.MeshStandardMaterial({ color: 0xCCCCCC })
}

export function getHoleMaterial() {
  return new THREE.MeshBasicMaterial({
    color: 0x000000,
    side: THREE.DoubleSide,
  })
}

// --- II. 部件创建辅助函数 ---

/**
 * 🚀 [极致优化] 创建极简单的门板 - 单一网格
 */
function createSimplifiedDoor(doorW, doorH, doorT, panelMaterial) {
  const doorGroup = new THREE.Group()
  doorGroup.name = 'SimplifiedDoorGroup'

  // 单一门面板 - 合并所有边框和网孔为一个网格
  const doorGeometry = new THREE.BoxGeometry(doorW, doorH, doorT)
  const doorMesh = new THREE.Mesh(doorGeometry, panelMaterial)
  doorMesh.name = 'SimpleDoorPanel'
  doorMesh.castShadow = false
  doorMesh.receiveShadow = false
  doorGroup.add(doorMesh)

  // 🚀 极简单把手 - 只是一个小条
  const handleGeo = new THREE.BoxGeometry(0.01, 0.15, doorT * 1.2)
  const handleMat = new THREE.MeshStandardMaterial({
    color: 0xCCCCCC,
    metalness: 0.8,
    roughness: 0.3,
  })
  const handleMesh = new THREE.Mesh(handleGeo, handleMat)
  handleMesh.position.set(-doorW / 2 + 0.05, 0, doorT / 2 + 0.01)
  handleMesh.castShadow = false
  handleMesh.receiveShadow = false
  doorGroup.add(handleMesh)

  doorGroup.userData.isDoor = true
  return doorGroup
}

// 🚀 [已移除] createHandle - 不再使用复杂把手
// 🚀 [已移除] createMountingRail - 已完全移除导轨

// --- III. 主机柜创建函数 ---
export function createCabinet(config, meshTexture: any = null, tweenGroup) {
  const { id, position, rotation, props } = config
  const { W, H, D } = RACK_DIMENSIONS_DEFAULT

  const cabinetGroup = new THREE.Group()
  cabinetGroup.name = 'CabinetComponentGroup'
  cabinetGroup.userData.componentId = id
  cabinetGroup.userData.componentType = 'Rack'
  cabinetGroup.userData.props = props || {}

  const localTweenGroup = tweenGroup || new TWEEN.Group()

  const solidMaterial = getSolidMetalMaterial()
  const meshMaterial = getMeshMaterial(meshTexture) // 使用本文件的 getMeshMaterial

  // const holeMaterial = getHoleMaterial()

  // --- 1. 框架 (Frame) ---
  const frameGeometry = new THREE.BoxGeometry(W, H, D)
  const frameMesh = new THREE.Mesh(frameGeometry, solidMaterial)
  frameMesh.name = 'FrameMesh'
  frameMesh.castShadow = false // 🚀 [性能] 禁用阴影
  frameMesh.receiveShadow = false
  cabinetGroup.add(frameMesh)

  // --- 2. 内部导轨 (Mounting Rails) ---
  // 🚀 [性能优化] 完全移除导轨 - 每个机柜减少4个导轨组
  // const railW = RAIL_WIDTH;
  // const railH = H - T;
  // const railD = RAIL_THICKNESS;

  // 前导轨 - 已移除
  // 后导轨 - 已移除

  // --- 3. 门 (Doors) ---
  const doorW = W - 2 * T
  const doorH = H - 2 * T
  const doorT = T / 2

  // A. 前门 - 🚀 极简化版本
  const frontDoorGroup = createSimplifiedDoor(doorW, doorH, doorT, meshMaterial)

  const frontDoorPivot: any = new THREE.Group()
  frontDoorPivot.name = 'FrontDoorPivot'
  frontDoorPivot.rotationDirection = 1

  // 将门组添加到 Pivot
  frontDoorPivot.add(frontDoorGroup)

  // 1) 确定铰链位置 (Pivot Point)
  const hingeOffset = doorW / 2 - doorW / 10
  frontDoorPivot.position.set(hingeOffset, 0, -(D / 2 - doorT / 2 - T / 2))

  // 2) 门组相对于 Pivot 的位置
  frontDoorGroup.position.set(-hingeOffset, 0, 0)
  cabinetGroup.add(frontDoorPivot)

  // B. 后门 (Back Doors) - 🚀 [性能优化] 完全移除后门
  // 后左门 - 已移除
  // 后右门 - 已移除

  // --- 4. 门开启动画和初始状态 ---
  // 🚀 [性能优化] 移除后门动画
  cabinetGroup.userData.toggleDoor = (isOpen) => {
    const targetAngle = isOpen ? Math.PI / 2 : 0
    const duration = 600

    // 前门
    new TWEEN.Tween(frontDoorPivot.rotation, localTweenGroup)
      .to({ y: targetAngle * frontDoorPivot.rotationDirection }, duration)
      .easing(TWEEN.Easing.Quartic.Out)
      .start()
  }

  // 初始状态 - 🚀 [性能优化] 只处理前门
  if (props.isDoorOpen) {
    frontDoorPivot.rotation.y = (Math.PI / 2) * frontDoorPivot.rotationDirection
  } else {
    frontDoorPivot.rotation.y = 0
  }

  // --- 5. 最终位置和旋转 ---
  // 🚀 [Fix] Ignore input y (which might be negative) and force sit on floor
  const finalY = H / 2
  cabinetGroup.position.set(position.x, finalY, position.z)
  cabinetGroup.rotation.set(rotation.x, rotation.y, rotation.z)

  return cabinetGroup
}

// --- IV. 预览 Mesh 函数 ---
export function createRackPreviewMesh() {
  const { W, H, D } = RACK_DIMENSIONS_DEFAULT
  const T = 0.01

  const previewGroup = new THREE.Group()
  const solidMaterial = getSolidMetalMaterial()
  const meshMaterial = getMeshMaterial(null) // 此处 meshMaterial 仍为不透明占位符

  const frameGeo = new THREE.BoxGeometry(W, H, D)
  const frameMat = solidMaterial.clone()
  frameMat.opacity = 0.3 // 预览的边框可以保持半透明
  frameMat.transparent = true
  const frameMesh = new THREE.Mesh(frameGeo, frameMat)
  previewGroup.add(frameMesh)

  const doorW = W - 2 * T
  const doorH = H - 2 * T
  const doorT = T / 2
  // const frameMarginX = 0.05
  // const H_panel = 0.08

  // 简化版预览门
  // 简化版预览门
  const frontDoorGroup = createSimplifiedDoor(
    doorW,
    doorH,
    doorT,
    meshMaterial,
  )
  frontDoorGroup.position.set(0, 0, -(D / 2 - doorT / 2 - T / 2))
  previewGroup.add(frontDoorGroup)

  return previewGroup
}
