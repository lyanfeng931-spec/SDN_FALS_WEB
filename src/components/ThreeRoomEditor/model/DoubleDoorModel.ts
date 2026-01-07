// ComponentDoubleDoor.js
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
const SINGLE_DOOR_WIDTH = 0.8 // 单扇门宽
const DOUBLE_DOOR_WIDTH = SINGLE_DOOR_WIDTH * 2 // 双门总宽 1.6
const DOOR_THICKNESS = 0.1 // 门厚
const TOTAL_HEIGHT = 2.0 // 门总高
const LINTEL_HEIGHT = 0.4 // 门楣高
const PANEL_HEIGHT = 1.6 // 门扇高

/**
 * 创建单扇门的地面符号 (左开或右开)
 */
function createSingleDoorSymbol(doorWidth, doorThickness, type) {
  const symbolGroup = new THREE.Group()
  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0x444444,
    linewidth: 4,
    depthTest: false,
  })

  const HALF_DOOR_THICKNESS = doorThickness / 2
  const HALF_DOOR_WIDTH = doorWidth / 2

  // 门轴点 (Pivot)
  // LeftDoor: Pivot at Left (-Width/2)
  // RightDoor: Pivot at Right (+Width/2)
  // let pPivot, pEnd
  // let startAngle, endAngle
  // let clockwise

  if (type === 'left') {
    // 左开门：轴在左侧
    const pPivot = new THREE.Vector3(-HALF_DOOR_WIDTH, 0, -HALF_DOOR_THICKNESS)
    // 门扇直线终点 (打开状态? 不，符号通常画打开轨迹)
    // 这里的符号画的是门扇打开90度后的位置? 还是关闭位置?
    // ComponentLeftDoor 画的是：
    // 1. 门扇直线 (从轴心向Z轴正向延伸) -> 表示打开90度后的门扇
    // 2. 圆弧 (从X轴正向扫到Z轴正向) -> 表示轨迹

    // 1. 门扇直线 (打开90度)
    const fanEndPoint = new THREE.Vector3(pPivot.x, 0, pPivot.z + doorWidth)
    const fanLineGeometry = new THREE.BufferGeometry().setFromPoints([
      pPivot,
      fanEndPoint,
    ])
    symbolGroup.add(new THREE.Line(fanLineGeometry, lineMaterial))

    // 2. 圆弧 (从关闭到打开)
    // 关闭位置：沿X轴正向延伸
    // 打开位置：沿Z轴正向延伸
    const arcCurve = new THREE.ArcCurve(
      pPivot.x,
      pPivot.z,
      doorWidth,
      0,
      Math.PI / 2,
      false,
    )
    const points = arcCurve.getPoints(32)
    const arcPoints = points.map(p => new THREE.Vector3(p.x, 0, p.y))
    symbolGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(arcPoints),
        lineMaterial,
      ),
    )
  } else {
    // 右开门：轴在右侧
    const pPivot = new THREE.Vector3(HALF_DOOR_WIDTH, 0, -HALF_DOOR_THICKNESS)

    // 1. 门扇直线 (打开90度，向Z轴正向)
    const fanEndPoint = new THREE.Vector3(pPivot.x, 0, pPivot.z + doorWidth)
    const fanLineGeometry = new THREE.BufferGeometry().setFromPoints([
      pPivot,
      fanEndPoint,
    ])
    symbolGroup.add(new THREE.Line(fanLineGeometry, lineMaterial))

    // 2. 圆弧 (从关闭到打开)
    // 关闭位置：沿X轴负向延伸 (从右向左) -> PI
    // 打开位置：沿Z轴正向延伸 -> PI/2 ? No.
    // ComponentRightDoor: Start PI/2 (90deg? No, PI/2 is +Y in 2D, +Z in 3D).
    // Wait, ArcCurve is 2D X-Y.
    // LeftDoor: 0 to PI/2. (X+ to Y+). Y+ maps to Z+. Correct.
    // RightDoor: PI to PI/2? (X- to Y+). Clockwise?
    // ComponentRightDoor code says: Start Math.PI/2, End Math.PI, false (counter-clockwise).
    // PI/2 (Y+) to PI (X-). This is closing?
    // Or Opening from X- to Y+?
    // If Start is PI/2 and End is PI. CCW goes PI/2 -> PI.
    // That is Y+ -> X-.
    // So it draws arc from Open to Closed. Visual result is the same.

    const arcCurve = new THREE.ArcCurve(
      pPivot.x,
      pPivot.z,
      doorWidth,
      Math.PI / 2,
      Math.PI,
      false,
    )
    const points = arcCurve.getPoints(32)
    const arcPoints = points.map(p => new THREE.Vector3(p.x, 0, p.y))
    symbolGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(arcPoints),
        lineMaterial,
      ),
    )
  }

  return symbolGroup
}

/**
 * 创建双门组件
 */
export function createComponentDoubleDoor(config) {
  const {
    id,
    position = { x: 0, y: 0, z: 0 },
    rotation = { x: 0, y: 0, z: 0 },
  } = config

  const doorGroup = new THREE.Group()
  doorGroup.name = 'DoubleDoorComponent'
  doorGroup.userData.componentId = id
  doorGroup.userData.componentType = 'DoubleDoor'

  // --- 材质 ---
  const lintelMaterial = new THREE.MeshPhysicalMaterial({
    color: WALL_COLOR,
    transparent: true,
    opacity: WALL_OPACITY,
    transmission: WALL_TRANSMISSION,
    roughness: WALL_ROUGHNESS,
    metalness: WALL_METALNESS,
    ior: WALL_IOR,
    thickness: WALL_THICKNESS,
    side: THREE.DoubleSide,
    depthWrite: false,
    depthTest: true,
  })

  const doorPanelMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xFFFFFF,
    transparent: true,
    opacity: PANEL_OPACITY,
    transmission: PANEL_TRANSMISSION,
    roughness: PANEL_ROUGHNESS,
    metalness: WALL_METALNESS,
    ior: WALL_IOR,
    thickness: WALL_THICKNESS,
    side: THREE.DoubleSide,
    depthWrite: true,
    depthTest: true,
  })

  const handleMaterial = new THREE.MeshBasicMaterial({ color: 0x333333 })

  // --- 辅助函数：创建单扇门部分 ---
  function createDoorLeaf(type, hingeX) {
    const leafGroup = new THREE.Group()

    // 计算 Mesh 相对于轴心的偏移
    // 左门：轴在左(-0.8)，Mesh中心在右(+0.4) -> 相对位置 +0.4
    // 右门：轴在右(+0.8)，Mesh中心在左(-0.4) -> 相对位置 -0.4
    const meshOffset
      = type === 'left' ? SINGLE_DOOR_WIDTH / 2 : -SINGLE_DOOR_WIDTH / 2

    // 1. 门扇
    const doorPanelGeometry = new THREE.BoxGeometry(
      SINGLE_DOOR_WIDTH,
      PANEL_HEIGHT,
      DOOR_THICKNESS,
    )
    const doorPanelMesh = new THREE.Mesh(doorPanelGeometry, doorPanelMaterial)
    // 这里的 x 坐标是相对于 leafGroup (轴心) 的
    doorPanelMesh.position.set(
      meshOffset,
      -(TOTAL_HEIGHT / 2 - PANEL_HEIGHT / 2),
      0,
    )
    doorPanelMesh.receiveShadow = true
    doorPanelMesh.castShadow = false
    doorPanelMesh.userData.isDoorPanel = true
    leafGroup.add(doorPanelMesh)

    // 2. 把手（跟随门扇一起旋转）
    const handleGeometry = new THREE.BoxGeometry(0.02, 0.1, 0.02)
    const handleMesh = new THREE.Mesh(handleGeometry, handleMaterial)
    handleMesh.userData.isDoorHandle = true

    const HANDLE_OFFSET = 0.05

    // 计算把手位置 (相对于轴心)
    // 左门：轴在左，把手在右 (0.8 - 0.05 = 0.75)
    // 右门：轴在右，把手在左 (-0.8 + 0.05 = -0.75)
    let handleX
    if (type === 'left') {
      handleX = SINGLE_DOOR_WIDTH - HANDLE_OFFSET
    } else {
      handleX = -SINGLE_DOOR_WIDTH + HANDLE_OFFSET
    }

    const handleY = 0
    const handleZ = DOOR_THICKNESS / 2 // 0.05 (正面)

    handleMesh.position.set(handleX, handleY, handleZ)
    handleMesh.receiveShadow = true
    handleMesh.castShadow = false
    leafGroup.add(handleMesh)

    // 地面符号已移到doorGroup级别，不再在leafGroup中

    // 4. 发光边框（仅门扇）
    const createGlow = (geo, parent) => {
      const edges = new THREE.EdgesGeometry(geo, 15)
      const mat = new THREE.LineBasicMaterial({
        color: 0x00FFFF,
        linewidth: 3,
        transparent: true,
        opacity: 0,
        depthTest: false,
      })
      const lines = new THREE.LineSegments(edges, mat)
      lines.userData.isGlowEdge = true
      parent.add(lines)
    }
    createGlow(doorPanelGeometry, doorPanelMesh)

    // 设置 Group 的位置 (轴心位置)
    leafGroup.position.x = hingeX

    if (type === 'left') leafGroup.userData.isLeftLeaf = true
    if (type === 'right') leafGroup.userData.isRightLeaf = true
    return leafGroup
  }

  // 创建左侧门 (Left Door type) 和 右侧门 (Right Door type)
  // 左侧门轴心：-0.8 (最左侧)
  // 右侧门轴心：+0.8 (最右侧)
  const leftLeaf = createDoorLeaf('left', -SINGLE_DOOR_WIDTH)
  const rightLeaf = createDoorLeaf('right', SINGLE_DOOR_WIDTH)

  doorGroup.add(leftLeaf)
  doorGroup.add(rightLeaf)

  // --- 🎨 地面符号（在doorGroup级别，不随门扇旋转） ---
  const leftSymbol = createSingleDoorSymbol(
    SINGLE_DOOR_WIDTH,
    DOOR_THICKNESS,
    'left',
  )
  leftSymbol.position.set(-SINGLE_DOOR_WIDTH / 2, -TOTAL_HEIGHT / 2 + 0.003, 0)
  leftSymbol.name = 'LeftDoorSymbol'
  doorGroup.add(leftSymbol)

  const rightSymbol = createSingleDoorSymbol(
    SINGLE_DOOR_WIDTH,
    DOOR_THICKNESS,
    'right',
  )
  rightSymbol.position.set(SINGLE_DOOR_WIDTH / 2, -TOTAL_HEIGHT / 2 + 0.003, 0)
  rightSymbol.name = 'RightDoorSymbol'
  doorGroup.add(rightSymbol)

  // --- 🎨 统一门楣 (整块，覆盖两扇门) ---
  const unifiedLintelGeo = new THREE.BoxGeometry(
    DOUBLE_DOOR_WIDTH,
    LINTEL_HEIGHT,
    DOOR_THICKNESS,
  )
  const unifiedLintelMesh = new THREE.Mesh(unifiedLintelGeo, lintelMaterial)
  unifiedLintelMesh.position.set(0, TOTAL_HEIGHT / 2 - LINTEL_HEIGHT / 2, 0)
  unifiedLintelMesh.receiveShadow = true
  unifiedLintelMesh.castShadow = false

  // 门楣边缘
  const unifiedLintelEdges = new THREE.EdgesGeometry(unifiedLintelGeo, 30)
  const unifiedLintelEdgeMat = new THREE.LineBasicMaterial({
    color: 0xBBBBCC,
    transparent: true,
    opacity: 0.7,
    linewidth: 2,
  })
  unifiedLintelMesh.add(
    new THREE.LineSegments(unifiedLintelEdges, unifiedLintelEdgeMat),
  )
  doorGroup.add(unifiedLintelMesh)

  // --- Mega Hit Box ---
  const COLLISION_WIDTH = DOUBLE_DOOR_WIDTH
  const COLLISION_DEPTH = 0.8
  const megaHitBoxGeo = new THREE.BoxGeometry(
    COLLISION_WIDTH,
    TOTAL_HEIGHT,
    COLLISION_DEPTH,
  )
  const megaHitBoxMat = new THREE.MeshBasicMaterial({
    color: 0xFF0000,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide,
    visible: true,
  })
  const megaHitBox = new THREE.Mesh(megaHitBoxGeo, megaHitBoxMat)
  megaHitBox.position.set(0, 0, 0.35)
  megaHitBox.userData.isHitBox = true
  megaHitBox.userData.isMegaHitBox = true
  megaHitBox.name = 'DoubleDoor_MegaHitBox'
  doorGroup.add(megaHitBox)

  // 设置整体位置
  doorGroup.position.set(position.x, position.y + TOTAL_HEIGHT / 2, position.z)
  // doorGroup.position.y += 0.02 // 🚀 [修复] 移除偏移，防止悬空
  doorGroup.rotation.set(rotation.x, rotation.y, rotation.z)

  return doorGroup
}

export function createDoubleDoorPreviewMesh() {
  const group = new THREE.Group()
  const PREVIEW_HEIGHT = 1.5
  const LINTEL_HEIGHT = 0.3
  const PANEL_HEIGHT = 1.2

  function createPreviewLeaf(type, xOffset) {
    const leaf = new THREE.Group()

    // Panel
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(SINGLE_DOOR_WIDTH, PANEL_HEIGHT, DOOR_THICKNESS),
      new THREE.MeshBasicMaterial({
        color: 0xFFFFFF,
        transparent: true,
        opacity: 0.4,
      }),
    )
    panel.position.y = -(PREVIEW_HEIGHT / 2 - PANEL_HEIGHT / 2)
    leaf.add(panel)

    // Handle
    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.1, 0.02),
      new THREE.MeshBasicMaterial({ color: 0x333333 }),
    )
    const handleX
      = type === 'left'
        ? SINGLE_DOOR_WIDTH / 2 - 0.05
        : -SINGLE_DOOR_WIDTH / 2 + 0.05
    handle.position.set(handleX, 0, DOOR_THICKNESS / 2)
    leaf.add(handle)

    // Symbol
    const symbol = createSingleDoorSymbol(
      SINGLE_DOOR_WIDTH,
      DOOR_THICKNESS,
      type,
    )
    symbol.position.y = -PREVIEW_HEIGHT / 2 + 0.005
    leaf.add(symbol)

    leaf.position.x = xOffset
    return leaf
  }

  group.add(createPreviewLeaf('left', -SINGLE_DOOR_WIDTH / 2))
  group.add(createPreviewLeaf('right', SINGLE_DOOR_WIDTH / 2))

  // 统一门楣
  const unifiedLintel = new THREE.Mesh(
    new THREE.BoxGeometry(DOUBLE_DOOR_WIDTH, LINTEL_HEIGHT, DOOR_THICKNESS),
    new THREE.MeshBasicMaterial({ color: WALL_COLOR }),
  )
  unifiedLintel.position.y = PREVIEW_HEIGHT / 2 - LINTEL_HEIGHT / 2
  group.add(unifiedLintel)

  return group
}
