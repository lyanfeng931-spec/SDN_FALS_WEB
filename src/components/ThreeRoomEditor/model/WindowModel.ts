import * as THREE from 'three'

const WINDOW_WIDTH = 1.2
const WINDOW_HEIGHT = 1.2
const FRAME_THICKNESS = 0.05
const FRAME_WIDTH = 0.03 // Width of the frame border
const FRAME_DEPTH = 0.05

export function createComponentWindow(config: any): THREE.Group {
  const {
    id,
    position = { x: 0, y: 0, z: 0 },
    rotation = { x: 0, y: 0, z: 0 },
  } = config

  const group = new THREE.Group()
  group.name = 'WindowComponent'
  group.userData.componentId = id
  group.userData.componentType = 'Window'

  // Frame Geometry
  // Top
  const topGeo = new THREE.BoxGeometry(WINDOW_WIDTH, FRAME_WIDTH, FRAME_THICKNESS)
  const topMesh = new THREE.Mesh(topGeo, new THREE.MeshStandardMaterial({ color: 0xFFFFFF }))
  topMesh.position.set(0, WINDOW_HEIGHT / 2 - FRAME_THICKNESS / 2, 0)
  topMesh.castShadow = false
  group.add(topMesh)

  const bottomMesh = new THREE.Mesh(topGeo, new THREE.MeshStandardMaterial({ color: 0xFFFFFF }))
  bottomMesh.position.set(0, -WINDOW_HEIGHT / 2 + FRAME_THICKNESS / 2, 0)
  bottomMesh.castShadow = false
  group.add(bottomMesh)

  const leftGeo = new THREE.BoxGeometry(FRAME_THICKNESS, WINDOW_HEIGHT - 2 * FRAME_THICKNESS, FRAME_DEPTH)
  const leftMesh = new THREE.Mesh(leftGeo, new THREE.MeshStandardMaterial({ color: 0xFFFFFF }))
  leftMesh.position.set(-WINDOW_WIDTH / 2 + FRAME_THICKNESS / 2, 0, 0)
  leftMesh.castShadow = false
  group.add(leftMesh)

  const rightMesh = new THREE.Mesh(leftGeo, new THREE.MeshStandardMaterial({ color: 0xFFFFFF }))
  rightMesh.position.set(WINDOW_WIDTH / 2 - FRAME_THICKNESS / 2, 0, 0)
  rightMesh.castShadow = false
  group.add(rightMesh)

  // Muntins (Grid) - 2x2
  // Vertical bar
  const vMuntinGeo = new THREE.BoxGeometry(FRAME_THICKNESS / 2, WINDOW_HEIGHT - 2 * FRAME_THICKNESS, FRAME_DEPTH / 2)
  const vMuntin = new THREE.Mesh(vMuntinGeo, new THREE.MeshStandardMaterial({ color: 0xFFFFFF }))
  vMuntin.position.set(0, 0, 0)
  vMuntin.castShadow = false
  group.add(vMuntin)

  // Horizontal bar
  const hMuntinGeo = new THREE.BoxGeometry(WINDOW_WIDTH - 2 * FRAME_THICKNESS, FRAME_THICKNESS / 2, FRAME_DEPTH / 2)
  const hMuntin = new THREE.Mesh(hMuntinGeo, new THREE.MeshStandardMaterial({ color: 0xFFFFFF }))
  hMuntin.position.set(0, 0, 0)
  hMuntin.castShadow = false
  group.add(hMuntin)

  // Glass
  const glassGeo = new THREE.PlaneGeometry(WINDOW_WIDTH - 2 * FRAME_WIDTH, WINDOW_HEIGHT - 2 * FRAME_WIDTH)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x88CCFF,
    transparent: true,
    opacity: 0.3,
    transmission: 0.9,
    roughness: 0.1,
    metalness: 0.0,
    side: THREE.DoubleSide,
  })
  const glassMesh = new THREE.Mesh(glassGeo, glassMat)
  group.add(glassMesh)

  // Center the window vertically relative to a standard wall height (e.g. 2.4m)
  // If the wall is 2.4m, center is 1.2m.
  // The group pivot is at y=1.0 (standard component height).
  // So we shift content by 0.2 to reach 1.2.

  const CENTER_HEIGHT = 0.2

  // Create a container for the window parts to shift them up
  const windowContainer = new THREE.Group()
  windowContainer.add(topMesh)
  windowContainer.add(bottomMesh)
  windowContainer.add(leftMesh)
  windowContainer.add(rightMesh)
  windowContainer.add(vMuntin)
  windowContainer.add(hMuntin)
  windowContainer.add(glassMesh)

  windowContainer.position.y = CENTER_HEIGHT
  group.add(windowContainer)

  // 🚀 [窗户选择修复] 增大hitBox深度，让它能穿透墙体
  // 因为窗户完全嵌入墙体，需要更厚的碰撞盒才能被射线检测到
  const HIT_BOX_DEPTH = 0.3 // 从0.05增加到0.3，穿透墙体
  const hitBoxGeo = new THREE.BoxGeometry(WINDOW_WIDTH, WINDOW_HEIGHT, HIT_BOX_DEPTH)
  const hitBoxMat = new THREE.MeshBasicMaterial({
    visible: false, // 保持不可见
    transparent: true,
    opacity: 0,
  })
  const hitBox = new THREE.Mesh(hitBoxGeo, hitBoxMat)
  hitBox.position.y = CENTER_HEIGHT
  hitBox.userData.isWindowHitBox = true // 标记为窗户碰撞盒
  group.add(hitBox)

  group.position.set(position.x, position.y + 1.0, position.z)
  group.rotation.set(rotation.x, rotation.y, rotation.z)

  return group
}

export function createWindowPreviewMesh() {
  const group = new THREE.Group()
  const PREVIEW_SIZE = 1.0
  const FRAME_THICKNESS = 0.05

  // Frame
  // Use an array of materials to make the center transparent (glass-like)
  // But BoxGeometry has 6 faces.
  // Easier to make a frame from 4 boxes.

  const frameMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF })

  const top = new THREE.Mesh(new THREE.BoxGeometry(PREVIEW_SIZE, FRAME_THICKNESS, FRAME_THICKNESS), frameMat)
  top.position.y = PREVIEW_SIZE / 2 - FRAME_THICKNESS / 2
  group.add(top)

  const bottom = new THREE.Mesh(new THREE.BoxGeometry(PREVIEW_SIZE, FRAME_THICKNESS, FRAME_THICKNESS), frameMat)
  bottom.position.y = -PREVIEW_SIZE / 2 + FRAME_THICKNESS / 2
  group.add(bottom)

  const left = new THREE.Mesh(new THREE.BoxGeometry(FRAME_THICKNESS, PREVIEW_SIZE, FRAME_THICKNESS), frameMat)
  left.position.x = -PREVIEW_SIZE / 2 + FRAME_THICKNESS / 2
  group.add(left)

  const right = new THREE.Mesh(new THREE.BoxGeometry(FRAME_THICKNESS, PREVIEW_SIZE, FRAME_THICKNESS), frameMat)
  right.position.x = PREVIEW_SIZE / 2 - FRAME_THICKNESS / 2
  group.add(right)

  // Grid
  const vMuntin = new THREE.Mesh(new THREE.BoxGeometry(FRAME_THICKNESS / 2, PREVIEW_SIZE, FRAME_THICKNESS / 2), frameMat)
  group.add(vMuntin)

  const hMuntin = new THREE.Mesh(new THREE.BoxGeometry(PREVIEW_SIZE, FRAME_THICKNESS / 2, FRAME_THICKNESS / 2), frameMat)
  group.add(hMuntin)

  // Glass
  const glassGeo = new THREE.PlaneGeometry(PREVIEW_SIZE - 0.1, PREVIEW_SIZE - 0.1)
  const glassMat = new THREE.MeshBasicMaterial({ color: 0x88CCFF, transparent: true, opacity: 0.3, side: THREE.DoubleSide })
  const glass = new THREE.Mesh(glassGeo, glassMat)
  group.add(glass)

  return group
}
