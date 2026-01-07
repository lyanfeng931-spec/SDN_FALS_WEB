// ComponentLeftDoor.js
import * as THREE from 'three'

// 从 ComponentWall.js 提取的墙体材质参数 - 用于门楣（上部）
const WALL_COLOR = 0x7F95BD
const WALL_OPACITY = 0.3 // 与墙一致
const WALL_TRANSMISSION = 1.0 // 与墙一致
const WALL_ROUGHNESS = 0.0 // 与墙一致
const WALL_METALNESS = 0.0 // 与墙一致
const WALL_IOR = 1.01 // 与墙一致
const WALL_THICKNESS = 0.001 // 与墙一致

// 门扇（下部）的材质参数 - 保持原样式
const PANEL_OPACITY = 0.9
const PANEL_TRANSMISSION = 0.0
const PANEL_ROUGHNESS = 0.5

// 几何体尺寸参数
const DOOR_WIDTH = 0.8 // 门宽
const DOOR_THICKNESS = 0.1 // 门厚
const TOTAL_HEIGHT = 2.0 // 门总高
// const LINTEL_HEIGHT = 0.4 // 门楣高
// const PANEL_HEIGHT = 1.6 // 门扇高

/**
 * 创建左开门的地面符号 Group (贴到地板上)。
 * **已将所有线条加粗 (linewidth=4)，并添加了门锁侧的短标记线。**
 * @returns {THREE.Group}
 */
function createDoorSymbol(doorWidth, doorThickness = 0.1) {
  const symbolGroup = new THREE.Group()

  // ⭐ 线条加粗：linewidth 设为 4
  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0x444444,
    linewidth: 4,
    depthTest: false,
  })

  // 门框定义点
  const HALF_DOOR_THICKNESS = doorThickness / 2 // 0.05
  const HALF_DOOR_WIDTH = doorWidth / 2 // 0.3

  // A1 (门轴/左上角/内侧，门扇旋转轴心)
  const pA1 = new THREE.Vector3(-HALF_DOOR_WIDTH, 0, -HALF_DOOR_THICKNESS) // X=-0.3, Z=-0.05
  // A2 (门轴/左下角/外侧)
  // const pA2 = new THREE.Vector3(-HALF_DOOR_WIDTH, 0, HALF_DOOR_THICKNESS) // X=-0.3, Z=0.05
  // C1 (门锁/右上角/内侧)
  // const pC1 = new THREE.Vector3(HALF_DOOR_WIDTH, 0, -HALF_DOOR_THICKNESS) // X=0.3, Z=-0.05
  // C2 (门锁/右下角/外侧)
  // const pC2 = new THREE.Vector3(HALF_DOOR_WIDTH, 0, HALF_DOOR_THICKNESS) // X=0.3, Z=0.05

  // --- 2. 门锁处的短标记线 (门右侧，内角) ---

  // --- 3. 门扇直线 (Fan Line) ---
  // 从轴心 pA1 向 Z 轴正方向延伸门宽 0.6
  const fanEndPoint = new THREE.Vector3(pA1.x, 0, pA1.z + doorWidth)
  const fanLineGeometry = new THREE.BufferGeometry().setFromPoints([
    pA1,
    fanEndPoint,
  ])
  symbolGroup.add(new THREE.Line(fanLineGeometry, lineMaterial))

  const pA11 = new THREE.Vector3(
    -HALF_DOOR_WIDTH + 0.1,
    0,
    -HALF_DOOR_THICKNESS + 0.1,
  ) // X=-0.3, Z=-0.05
  const fanEndPoint1 = new THREE.Vector3(
    pA1.x + 0.1,
    0,
    pA1.z + doorWidth - 0.01,
  )
  const fanLineGeometry1 = new THREE.BufferGeometry().setFromPoints([
    pA11,
    fanEndPoint1,
  ])
  symbolGroup.add(new THREE.Line(fanLineGeometry1, lineMaterial))

  // --- 4. 门扇扫过的圆弧 ---
  // 圆心: pA1
  // 角度：从 X 轴正向 (0度) 扫到 Z 轴正向 (90度)，逆时针。
  const arcCurve = new THREE.ArcCurve(
    pA1.x, // X 中心 (-0.3)
    pA1.z, // Z 中心 (-0.05)
    doorWidth, // 半径 (0.6)
    0, // 起始角：0度 (X 轴正向)
    Math.PI / 2, // 终止角：90度 (Z 轴正向)
    false, // 逆时针
  )

  const points = arcCurve.getPoints(32)
  const arcPoints = points.map(p => new THREE.Vector3(p.x, 0, p.y))
  const arcGeometry = new THREE.BufferGeometry().setFromPoints(arcPoints)

  symbolGroup.add(new THREE.Line(arcGeometry, lineMaterial))

  return symbolGroup
}

/**
 * 创建主场景中的左开门组件 (ComponentLeftDoor)。
 * @returns {THREE.Group}
 */
export function createComponentLeftDoor(config) {
  const {
    id,
    position = { x: 0, y: 0, z: 0 },
    rotation = { x: 0, y: 0, z: 0 },
  } = config

  const doorGroup = new THREE.Group()
  doorGroup.name = 'LeftDoorComponent'
  doorGroup.userData.componentId = id
  doorGroup.userData.componentType = 'LeftDoor'

  // --- 1. 门楣 (上半部分: 高 0.4m, 墙体材质) ---
  const LINTEL_HEIGHT = 0.4
  const lintelGeometry = new THREE.BoxGeometry(
    DOOR_WIDTH,
    LINTEL_HEIGHT,
    DOOR_THICKNESS,
  )
  const lintelMaterial = new THREE.MeshPhysicalMaterial({
    color: WALL_COLOR,
    transparent: true,
    opacity: WALL_OPACITY,
    transmission: WALL_TRANSMISSION,
    roughness: WALL_ROUGHNESS,
    metalness: WALL_METALNESS,
    ior: WALL_IOR,
    thickness: WALL_THICKNESS,
    side: THREE.DoubleSide, // 与墙一致
    depthWrite: false, // 与墙一致
    depthTest: true,
  })
  const lintelMesh = new THREE.Mesh(lintelGeometry, lintelMaterial)

  lintelMesh.position.set(0, TOTAL_HEIGHT / 2 - LINTEL_HEIGHT / 2, 0)
  lintelMesh.receiveShadow = true
  lintelMesh.castShadow = false
  lintelMesh.renderOrder = 2

  // 添加边缘线（和墙体一样的样式）
  const lintelEdges = new THREE.EdgesGeometry(lintelGeometry, 30)
  const lintelEdgeMat = new THREE.LineBasicMaterial({
    color: 0xBBBBCC, // 浅灰色
    transparent: true,
    opacity: 0.7,
    linewidth: 2,
  })
  const lintelEdgeLines = new THREE.LineSegments(lintelEdges, lintelEdgeMat)
  lintelEdgeLines.renderOrder = 3
  lintelMesh.add(lintelEdgeLines)

  doorGroup.add(lintelMesh)

  // --- 2. 门扇 (下半部分: 高 1.6m, 白色透明) ---
  const PANEL_HEIGHT = 1.6
  const doorPanelGeometry = new THREE.BoxGeometry(
    DOOR_WIDTH,
    PANEL_HEIGHT,
    DOOR_THICKNESS,
  )
  const doorPanelMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xFFFFFF,
    transparent: true,
    opacity: PANEL_OPACITY, // 使用门扇专用参数
    transmission: PANEL_TRANSMISSION, // 使用门扇专用参数
    roughness: PANEL_ROUGHNESS, // 使用门扇专用参数
    metalness: WALL_METALNESS,
    ior: WALL_IOR,
    thickness: WALL_THICKNESS,
    side: THREE.DoubleSide,
    depthWrite: true,
    depthTest: true,
  })
  const doorPanelMesh = new THREE.Mesh(doorPanelGeometry, doorPanelMaterial)

  // 🔑 添加标记，方便后续查找门扇
  doorPanelMesh.userData.isDoorPanel = true

  doorPanelMesh.position.set(0, -(TOTAL_HEIGHT / 2 - PANEL_HEIGHT / 2), 0)
  doorPanelMesh.receiveShadow = true
  doorPanelMesh.castShadow = false
  doorPanelMesh.renderOrder = 2
  doorGroup.add(doorPanelMesh)

  // --- 3. 添加深色门把手 ---
  const handleGeometry = new THREE.BoxGeometry(0.02, 0.1, 0.02) // 把手尺寸 (宽, 高, 厚)
  const handleMaterial = new THREE.MeshBasicMaterial({ color: 0x333333 }) // 深灰色
  const handleMesh = new THREE.Mesh(handleGeometry, handleMaterial)

  // 🔑 添加标记，方便后续查找门把手
  handleMesh.userData.isDoorHandle = true

  const HANDLE_OFFSET_FROM_EDGE = 0.05 // 距离门边缘的偏移量
  const HANDLE_HEIGHT_OFFSET = -0.0

  handleMesh.position.set(
    DOOR_WIDTH / 2 - HANDLE_OFFSET_FROM_EDGE,
    HANDLE_HEIGHT_OFFSET,
    DOOR_THICKNESS / 2,
  )
  handleMesh.receiveShadow = true
  handleMesh.castShadow = false
  handleMesh.renderOrder = 5
  doorGroup.add(handleMesh)

  // --- 4. 地面开启符号 ---
  const doorSymbolGroup = createDoorSymbol(DOOR_WIDTH, DOOR_THICKNESS)
  doorSymbolGroup.position.set(0, -TOTAL_HEIGHT / 2 + 0.003, 0) // 略微抬高
  doorSymbolGroup.renderOrder = 5
  doorSymbolGroup.renderOrder = 5
  doorGroup.add(doorSymbolGroup)

  // --- 5. 🚀 [全新方案] 超大固定碰撞区域 + 发光边框 ---
  //
  // 策略：创建一个L型的大碰撞区域，覆盖门关闭和打开（90度旋转）的所有位置
  // 这样无论门开还是关，用户点击门所在区域都能选中
  //
  // 左开门：
  // - 关闭时：门在 (-0.4, 0) 位置
  // - 打开后：门扇旋转90度，范围延伸到 (-0.4, 0) 到 (-0.4, 0.8)
  //
  // 碰撞区域设计：覆盖门关闭和打开（90度旋转）的区域
  // 左开门：
  // - 关闭时：X [-0.4, 0.4], Z [-0.05, 0.05]
  // - 打开时：X [-0.4, -0.3], Z [-0.05, 0.75]
  // - 综合包围盒：X [-0.4, 0.4], Z [-0.05, 0.75]
  // - 宽度 (X): 0.8
  // - 深度 (Z): 0.8
  // - 中心 X: 0
  // - 中心 Z: 0.35

  const COLLISION_WIDTH = 0.8
  const COLLISION_DEPTH = 0.8
  const COLLISION_HEIGHT = TOTAL_HEIGHT

  const megaHitBoxGeo = new THREE.BoxGeometry(
    COLLISION_WIDTH,
    COLLISION_HEIGHT,
    COLLISION_DEPTH,
  )

  const megaHitBoxMat = new THREE.MeshBasicMaterial({
    color: 0xFF0000,
    transparent: true,
    opacity: 0.0, // 完全透明
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    visible: true,
  })

  const megaHitBox = new THREE.Mesh(megaHitBoxGeo, megaHitBoxMat)

  // 🔑 关键：碰撞区域固定在门轴附近，覆盖开关两种状态
  megaHitBox.position.set(0, 0, 0.35) // 中心在 (0, 0, 0.35)

  megaHitBox.userData.isHitBox = true
  megaHitBox.userData.isMegaHitBox = true // 标记为超大碰撞盒
  // 🚀 [Fix] Remove componentType so the raycaster bubbles up to the parent Group
  // megaHitBox.userData.componentType = "LeftDoor";
  // megaHitBox.userData.componentId = id;
  megaHitBox.name = 'LeftDoor_MegaHitBox'
  doorGroup.add(megaHitBox)

  // --- 6. 🌟 添加发光边框用于悬停高亮 ---
  // 为门扇和门楣添加边缘几何体，用于悬停时的发光效果
  // const createGlowEdges = (geometry, parent) => {
  //   const edges = new THREE.EdgesGeometry(geometry, 15) // 角度阈值15度
  //   const edgeMaterial = new THREE.LineBasicMaterial({
  //     color: 0x00FFFF, // 青色发光
  //     linewidth: 3,
  //     transparent: true,
  //     opacity: 0, // 初始不可见
  //     depthTest: false, // 确保始终可见
  //   })
  //   const edgeLines = new THREE.LineSegments(edges, edgeMaterial)
  //   edgeLines.name = 'GlowEdges'
  //   edgeLines.userData.isGlowEdge = true
  //   edgeLines.renderOrder = 1000 // 确保在最上层
  //   parent.add(edgeLines)
  //   return edgeLines
  // }

  // 为门楣添加发光边框
  // const lintelGlowEdges = createGlowEdges(lintelGeometry, lintelMesh)

  // 为门扇添加发光边框
  // const panelGlowEdges = createGlowEdges(doorPanelGeometry, doorPanelMesh)

  // 设置 Group 的整体位置
  doorGroup.position.set(position.x, position.y + TOTAL_HEIGHT / 2, position.z)
  // doorGroup.position.y += 0.02 // 🚀 [修复] 移除偏移
  doorGroup.rotation.set(rotation.x, rotation.y, rotation.z)

  return doorGroup
}

/**
 * 创建用于 Drawer 预览的门 Mesh。
 * **已导出。**
 * @returns {THREE.Group}
 */
export function createLeftDoorPreviewMesh() {
  const PREVIEW_HEIGHT = 1.5
  const doorPreviewGroup = new THREE.Group()

  // 门楣
  const LINTEL_HEIGHT = 0.3
  const lintelGeometry = new THREE.BoxGeometry(
    DOOR_WIDTH,
    LINTEL_HEIGHT,
    DOOR_THICKNESS,
  )
  const lintelMaterial = new THREE.MeshBasicMaterial({ color: WALL_COLOR })
  const lintelMesh = new THREE.Mesh(lintelGeometry, lintelMaterial)
  lintelMesh.position.y = PREVIEW_HEIGHT / 2 - LINTEL_HEIGHT / 2
  doorPreviewGroup.add(lintelMesh)

  // 门扇
  const PANEL_HEIGHT = 1.2
  const doorPanelGeometry = new THREE.BoxGeometry(
    DOOR_WIDTH,
    PANEL_HEIGHT,
    DOOR_THICKNESS,
  )
  const doorPanelMaterial = new THREE.MeshBasicMaterial({
    color: 0xFFFFFF,
    transparent: true,
    opacity: 0.4,
  })
  const doorPanelMesh = new THREE.Mesh(doorPanelGeometry, doorPanelMaterial)
  doorPanelMesh.position.y = -(PREVIEW_HEIGHT / 2 - PANEL_HEIGHT / 2)
  doorPreviewGroup.add(doorPanelMesh)

  // 预览图也添加门把手
  const handleGeometry = new THREE.BoxGeometry(0.02, 0.1, 0.02)
  const handleMaterial = new THREE.MeshBasicMaterial({ color: 0x333333 })
  const doorHandlePreview = new THREE.Mesh(handleGeometry, handleMaterial)

  const HANDLE_OFFSET_FROM_EDGE_PREVIEW = 0.05
  const HANDLE_HEIGHT_OFFSET_PREVIEW = -0.0
  doorHandlePreview.position.set(
    DOOR_WIDTH / 2 - HANDLE_OFFSET_FROM_EDGE_PREVIEW,
    HANDLE_HEIGHT_OFFSET_PREVIEW,
    DOOR_THICKNESS / 2,
  )
  doorPreviewGroup.add(doorHandlePreview)

  // 门符号 (已调整线条)
  const doorSymbolGroup = createDoorSymbol(DOOR_WIDTH, DOOR_THICKNESS)
  doorSymbolGroup.position.y = -PREVIEW_HEIGHT / 2 + 0.005
  doorPreviewGroup.add(doorSymbolGroup)

  return doorPreviewGroup
}
