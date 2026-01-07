// ComponentWallGizmo.js
import * as THREE from 'three'
import { WALL_BOTTOM_OFFSET } from './WallModel'

// 【新增常量】用于墙体拉伸功能（从 ThreeRoom.vue 移入）
const WALL_WIDTH = 0.1
const WALL_HEIGHT = 2.0
const WALL_RESIZE_HANDLE_NAME = 'WallResizerGizmo'
const WALL_RESIZE_COLOR = 0xFF0000
const WALL_RESIZE_SIZE = 0.2 // Gizmo 尺寸

// 默认墙体属性（从 getDefaultProps 复制相关部分）
const DEFAULT_WALL_DEPTH = 15.0

export interface WallResizerGizmos {
  front: THREE.Mesh
  back: THREE.Mesh
}

export function createResizerGizmo(scene: THREE.Scene): WallResizerGizmos {
  const geometry = new THREE.BoxGeometry(
    WALL_RESIZE_SIZE,
    0.06,
    WALL_RESIZE_SIZE,
  )
  const material = new THREE.MeshBasicMaterial({
    color: WALL_RESIZE_COLOR,
    transparent: true,
    opacity: 0.95,
    depthTest: false, // 保证始终可见（不被遮挡导致点击失效）
  })

  // 前端手柄 (Z轴正向)
  const frontGizmo = new THREE.Mesh(geometry, material)
  frontGizmo.name = `${WALL_RESIZE_HANDLE_NAME}_Front`
  frontGizmo.userData.isGizmo = true
  frontGizmo.userData.direction = 1 // 1 表示正向
  frontGizmo.visible = false
  frontGizmo.frustumCulled = false
  scene.add(frontGizmo)

  // 后端手柄 (Z轴负向)
  const backGizmo = new THREE.Mesh(geometry, material)
  backGizmo.name = `${WALL_RESIZE_HANDLE_NAME}_Back`
  backGizmo.userData.isGizmo = true
  backGizmo.userData.direction = -1 // -1 表示负向
  backGizmo.visible = false
  backGizmo.frustumCulled = false
  scene.add(backGizmo)

  return { front: frontGizmo, back: backGizmo }
}

export function showResizerGizmo(wallResizerGizmos, wallMesh, components) {
  if (!wallResizerGizmos || !wallMesh) return

  const comp = components.find(c => c.mesh === wallMesh)
  if (!comp || comp.type !== 'Wall') {
    hideResizerGizmo(wallResizerGizmos)
    return
  }

  const depth = comp.props.floorDepth || DEFAULT_WALL_DEPTH

  // Gizmo 位于墙体局部 Z 轴正向末端（Y=1.0 是 center）
  // 前端
  const frontLocalPos = new THREE.Vector3(0, WALL_HEIGHT / 2, depth / 2)
  const frontWorldPos = new THREE.Vector3()
  wallMesh.localToWorld(frontWorldPos.copy(frontLocalPos))

  wallResizerGizmos.front.position.copy(frontWorldPos)
  wallResizerGizmos.front.quaternion.copy(wallMesh.quaternion)
  wallResizerGizmos.front.visible = true
  wallResizerGizmos.front.renderOrder = 3
  wallResizerGizmos.front.userData.wallId = comp.id

  // 后端
  const backLocalPos = new THREE.Vector3(0, WALL_HEIGHT / 2, -depth / 2)
  const backWorldPos = new THREE.Vector3()
  wallMesh.localToWorld(backWorldPos.copy(backLocalPos))

  wallResizerGizmos.back.position.copy(backWorldPos)
  wallResizerGizmos.back.quaternion.copy(wallMesh.quaternion)
  wallResizerGizmos.back.visible = true
  wallResizerGizmos.back.renderOrder = 3
  wallResizerGizmos.back.userData.wallId = comp.id
}

export function hideResizerGizmo(wallResizerGizmos) {
  if (wallResizerGizmos) {
    if (wallResizerGizmos.front) {
      wallResizerGizmos.front.visible = false
      wallResizerGizmos.front.userData.wallId = null
    }
    if (wallResizerGizmos.back) {
      wallResizerGizmos.back.visible = false
      wallResizerGizmos.back.userData.wallId = null
    }
  }
}

export function updateWallGeometry(wallComp, newDepth, wallResizerGizmos, resizeDirection = 1) {
  const MIN_DEPTH = 0.5
  if (newDepth < MIN_DEPTH) newDepth = MIN_DEPTH

  const oldDepth = wallComp.props.floorDepth
  const depthChange = newDepth - oldDepth

  // 1. 更新组件配置
  wallComp.props.floorDepth = newDepth

  // 2. 重新生成 Mesh 几何体 (假设墙体Mesh的几何体是 BoxGeometry)
  const oldMesh = wallComp.mesh

  if (oldMesh.geometry.parameters) {
    // 销毁旧几何体
    oldMesh.geometry.dispose()

    // 创建新几何体 (width, height, depth)
    const newGeometry = new THREE.BoxGeometry(
      WALL_WIDTH,
      WALL_HEIGHT,
      newDepth,
    )
    oldMesh.geometry = newGeometry
    oldMesh.geometry.needsUpdate = true

    // 🚀 【新增关键】强制更新包围盒，修复选中区域问题 (问题 2)
    oldMesh.geometry.computeBoundingBox()
    oldMesh.geometry.computeBoundingSphere()
  }

  // 3. 调整墙体 Mesh 的位置
  // 如果拉伸前端 (dir=1)，中心向 +Z 移动 depthChange/2
  // 如果拉伸后端 (dir=-1)，中心向 -Z 移动 depthChange/2 (因为后端向 -Z 延伸，中心要跟过去)
  // 修正：
  // Front (Z+): newCenter = oldCenter + Z * (dL/2)
  // Back (Z-): newCenter = oldCenter - Z * (dL/2)
  const localZDir = new THREE.Vector3(0, 0, 1).applyQuaternion(
    oldMesh.quaternion,
  )

  // resizeDirection: 1 (Front), -1 (Back)
  oldMesh.position.add(localZDir.multiplyScalar(resizeDirection * depthChange / 2))

  // 4. 更新 Gizmo 位置
  showResizerGizmo(wallResizerGizmos, oldMesh, [wallComp]) // 传递 [wallComp] 以模拟 find

  // 5. 【新增修复】拖动墙后底部闪烁问题：确保Y位置略高于地板，避免Z-fighting
  // 🚀 [修复 Z-fighting] 使用极小的偏移（0.001），与 createWallChannelMesh 中的偏移保持一致
  const WALL_HEIGHT_HALF = WALL_HEIGHT / 2
  oldMesh.position.y = WALL_HEIGHT_HALF + WALL_BOTTOM_OFFSET

  // 6. 【新增】更新边缘线和底部轮廓线
  // 更新边缘线
  const edgeLines = oldMesh.children.find(
    child => child.name === 'edgeLines', // ⭐ 【修改】使用 name 精确匹配边缘线
  )
  if (edgeLines) {
    edgeLines.geometry.dispose()
    const newEdges = new THREE.EdgesGeometry(oldMesh.geometry, 30)
    edgeLines.geometry = newEdges
  }

  // 更新底部轮廓线
  const bottomOutline = oldMesh.children.find(
    child => child.name === 'bottomOutline', // ⭐ 【修改】使用 name 精确匹配底部黑线
  )
  if (bottomOutline) {
    bottomOutline.geometry.dispose()
    const HALF_W = WALL_WIDTH / 2
    const HALF_D = newDepth / 2
    const BOTTOM_Y = -WALL_HEIGHT / 2
    const points = [
      new THREE.Vector3(-HALF_W, BOTTOM_Y, HALF_D),
      new THREE.Vector3(HALF_W, BOTTOM_Y, HALF_D),
      new THREE.Vector3(HALF_W, BOTTOM_Y, -HALF_D),
      new THREE.Vector3(-HALF_W, BOTTOM_Y, -HALF_D),
      new THREE.Vector3(-HALF_W, BOTTOM_Y, HALF_D),
    ]
    const newLineGeometry = new THREE.BufferGeometry().setFromPoints(points)
    bottomOutline.geometry = newLineGeometry
  }
}
