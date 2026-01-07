// ComponentWall.js
import * as THREE from 'three'

export const WALL_BOTTOM_OFFSET = -0.01

/**
 * 创建主场景中的半透明墙/通道 Mesh。
 * @param {object} config - 包含 id, position, rotation, props 的配置对象。
 * @returns {THREE.Mesh} 创建的墙体 Mesh
 */
export function createWallChannelMesh(config: any): THREE.Mesh {
  const {
    id,
    position = { x: 0, y: 0, z: 0 },
    rotation = { x: 0, y: 0, z: 0 },
    props = {},
  } = config

  const DEFAULT_WALL_DEPTH = 2.0
  const WALL_DEPTH
    = props.floorDepth !== undefined ? props.floorDepth : DEFAULT_WALL_DEPTH

  const WALL_WIDTH = 0.2
  const WALL_HEIGHT = 2

  // 几何体
  const wallGeometry = new THREE.BoxGeometry(
    WALL_WIDTH,
    WALL_HEIGHT,
    WALL_DEPTH,
  )

  const wallMaterial = new THREE.MeshPhysicalMaterial({
    // 【修改 1：主颜色】极浅淡紫蓝色，接近纯白
    color: 0x7F95BD,
    transparent: true,

    // 【修改 2：可见度】极低不透明度，让它看起来像一层淡影
    opacity: 0.3,

    // 【修改 3：物理属性】拉满透射、极低光滑度、极低折射率
    transmission: 1.0,
    roughness: 0.0,
    ior: 1.01,
    thickness: 0.001,

    metalness: 0.0,
    side: THREE.DoubleSide,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0.0,

    // 【关键渲染设置】
    depthWrite: false,
    depthTest: true,
  })

  const wallMesh = new THREE.Mesh(wallGeometry, wallMaterial)
  wallMesh.name = 'WallChannelMesh'
  wallMesh.userData.componentId = id
  wallMesh.userData.componentType = 'Wall'

  // 添加细边缘线
  const edges = new THREE.EdgesGeometry(wallGeometry, 30)
  const edgeMat = new THREE.LineBasicMaterial({
    // 【修改 7：边框颜色】使用柔和的浅灰色
    color: 0xBBBBCC,
    transparent: true,
    opacity: 0.7,
    linewidth: 2,
  })
  const edgeLines = new THREE.LineSegments(edges, edgeMat)
  edgeLines.name = 'edgeLines'
  edgeLines.renderOrder = 3
  wallMesh.add(edgeLines)

  // ⭐ 【新增】创建黑色底部轮廓线 (宽度 4) ⭐
  const BOTTOM_LINE_COLOR = 0x808080 // 黑色
  const BOTTOM_LINE_WIDTH = 1

  const bottomLineMaterial = new THREE.LineBasicMaterial({
    color: BOTTOM_LINE_COLOR,
    linewidth: BOTTOM_LINE_WIDTH,
    depthTest: true, // 🚀 [修复] 启用深度测试防止闪烁
    depthWrite: false,
  })

  // 1. 定义墙体尺寸的一半
  const HALF_W = WALL_WIDTH / 2
  const HALF_D = WALL_DEPTH / 2
  // 墙体底部 Y 坐标 (-WALL_HEIGHT / 2)
  const BOTTOM_Y = -WALL_HEIGHT / 2 + 0.005 // 🚀 [修复] 调整以匹配墙体偏移

  // 2. 定义底部四个角的坐标，并闭合循环 (用于 THREE.Line)
  const points = [
    // 1. 左前角: X 负, Z 正
    new THREE.Vector3(-HALF_W, BOTTOM_Y, HALF_D),
    // 2. 右前角: X 正, Z 正
    new THREE.Vector3(HALF_W, BOTTOM_Y, HALF_D),
    // 3. 右后角: X 正, Z 负
    new THREE.Vector3(HALF_W, BOTTOM_Y, -HALF_D),
    // 4. 左后角: X 负, Z 负
    new THREE.Vector3(-HALF_W, BOTTOM_Y, -HALF_D),
    // 5. 闭合回路，回到起点
    new THREE.Vector3(-HALF_W, BOTTOM_Y, HALF_D),
  ]

  // 3. 创建几何体
  const lineGeometry = new THREE.BufferGeometry().setFromPoints(points)

  // 4. 创建线对象 (使用 THREE.Line 画出闭合的轮廓)
  const bottomOutline = new THREE.Line(lineGeometry, bottomLineMaterial)
  bottomOutline.name = 'bottomOutline'

  // 5. 定位和添加到 wallMesh
  // 线条已相对墙体中心 (0, 0, 0) 正确定位在底部 (Y=-1.0)
  bottomOutline.renderOrder = 5 // 🚀 [修复] 提高渲染顺序防止与地板网格冲突
  wallMesh.add(bottomOutline)

  // 设置位置和微小偏移
  const WALL_HEIGHT_HALF = WALL_HEIGHT / 2
  // 🚀 [修复 Z-fighting] 使用极小的偏移（0.001）+ polygonOffset 避免深度冲突，同时防止放大后悬空明显
  wallMesh.position.set(
    position.x,
    WALL_HEIGHT_HALF + position.y + WALL_BOTTOM_OFFSET,
    position.z,
  )
  wallMesh.rotation.set(rotation.x, rotation.y, rotation.z)

  wallMesh.renderOrder = 2

  return wallMesh
}

/**
 * 创建用于 Drawer 预览的墙 Mesh。
 * @returns {THREE.Mesh} 创建的墙体预览 Mesh
 */
export function createWallPreviewMesh() {
  const WALL_WIDTH = 0.1
  const WALL_HEIGHT = 1.5
  const WALL_DEPTH = 3

  const wallGeometry = new THREE.BoxGeometry(
    WALL_WIDTH,
    WALL_HEIGHT,
    WALL_DEPTH,
  )

  // 预览窗口也使用物理玻璃材质
  const wallMaterial = new THREE.MeshPhysicalMaterial({
    // 【修改 1：主颜色】极浅淡紫蓝色，接近纯白
    color: 0x7F95BD,
    transparent: true,

    // 【修改 2：可见度】极低不透明度，让它看起来像一层淡影
    opacity: 0.3,

    // 【修改 3：物理属性】拉满透射、极低光滑度、极低折射率
    transmission: 1.0,
    roughness: 0.0,
    ior: 1.01,
    thickness: 0.001,

    metalness: 0.0,
    side: THREE.DoubleSide,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0.0,

    // 【关键渲染设置】
    depthWrite: false,
    depthTest: true,
  })

  const wallMesh = new THREE.Mesh(wallGeometry, wallMaterial)

  // 预览窗口的边缘线
  const edges = new THREE.EdgesGeometry(wallGeometry, 30)
  const edgeMat = new THREE.LineBasicMaterial({
    color: 0xBBBBCC,
    transparent: true,
    opacity: 0.8,
  })
  const edgeLines = new THREE.LineSegments(edges, edgeMat)
  edgeLines.renderOrder = 3
  wallMesh.add(edgeLines)

  wallMesh.position.y = WALL_HEIGHT / 2
  return wallMesh
}

/**
 * 创建墙体碰撞体 Mesh (隐形)
 * @param {object} config
 * @returns {THREE.Mesh} 创建的墙体碰撞体 Mesh
 */
export function createWallColliderMesh(config: any): THREE.Mesh {
  const depth = config.props.floorDepth || 15.0
  const height = 2.0
  const geometry = new THREE.BoxGeometry(1.0, height, depth)
  const material = new THREE.MeshBasicMaterial({
    color: 0xFF0000,
    transparent: true,
    opacity: 0.0, // 隐形
    depthWrite: false,
    side: THREE.DoubleSide, // 保证从内部也能选中
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = 'WallCollider'

  // Set position and rotation
  if (config.position) {
    mesh.position.set(
      config.position.x,
      config.position.y + 1.0, // Center is at y=1.0 for height=2.0
      config.position.z,
    )
  }
  if (config.rotation) {
    mesh.rotation.set(config.rotation.x, config.rotation.y, config.rotation.z)
  }

  return mesh
}
