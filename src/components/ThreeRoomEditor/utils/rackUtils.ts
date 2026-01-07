// rackUtils.js
// Rack/Cabinet rendering utilities for Three.js components
import * as THREE from 'three'
import { createCanvasTexture, getHandleMaterial, getMeshMaterial, getSolidMetalMaterial } from './materialUtils.js'

/**
 * Generate U-position square hole array
 * @param {number} uUnits - Total U positions
 * @param {number} railThickness - Rail thickness
 * @param {number} holeSize - Square hole side length
 * @param {THREE.Material} material - Hole material (for simulating hole color)
 * @returns {THREE.Group} Group containing all square holes
 */
export function createUholes(uUnits, railThickness, holeSize, material) {
  const railGroup = new THREE.Group()

  const U_HEIGHT = 0.04445 // 1U height (44.45mm)
  const HOLE_PITCH = 0.0127 // 0.5 inch (12.7mm)
  // const BASE_OFFSET = 0.00635; // Old: 0.25 inch (6.35mm) from 1U line
  const BASE_OFFSET = U_HEIGHT / 2 // New: Center vertically (22.225mm)

  // Calculate total U space height
  const uSpaceHeight = uUnits * U_HEIGHT

  // Starting Y position (first hole of the bottommost U)
  let currentY = -uSpaceHeight / 2 + BASE_OFFSET

  const holeDepth = railThickness + 0.001
  const holeGeo = new THREE.BoxGeometry(holeSize, holeSize, holeDepth)

  for (let i = 0; i < uUnits; i++) {
    // U position hole pattern: 0.25" -> hole1 -> 0.5" -> hole2 -> 0.5" -> hole3
    // [Core modification] Only draw one positioning hole at the start of each U (at 0.25" offset)
    const hole = new THREE.Mesh(holeGeo, material)
    hole.position.y = currentY
    hole.position.z = railThickness / 2 // Position at front surface of rail
    railGroup.add(hole)

    // Move to next U position start (current position + 1U height)
    currentY += U_HEIGHT
  }

  return railGroup
}

/**
 * Create mounting rail with square holes
 * @param {number} railWidth
 * @param {number} railHeight
 * @param {number} railThickness
 * @param {THREE.Material} holeMaterial
 * @param {THREE.Material} solidMaterial
 * @param {number} uUnits
 * @param {number} holeSize
 * @returns {THREE.Group}
 */
export function createMountingRail(
  railWidth,
  railHeight,
  railThickness,
  holeMaterial,
  solidMaterial,
  uUnits,
  holeSize,
) {
  const railGroup = new THREE.Group()

  // 1. Create rail body
  const railGeo = new THREE.BoxGeometry(
    railWidth,
    railHeight,
    railThickness,
  )
  const railMesh = new THREE.Mesh(railGeo, solidMaterial)
  railGroup.add(railMesh)

  // 2. Create U position holes and add to rail group
  const holesGroup = createUholes(
    uUnits,
    railThickness,
    holeSize,
    holeMaterial,
  )

  railGroup.add(holesGroup)

  return railGroup
}

/**
 * Create door handle
 * @param {THREE.Group} doorGroup - The door group to add handle to
 * @param {number} doorW - Door width
 * @param {number} doorThickness - Door thickness
 * @param {number} frameMarginX - Frame margin X
 * @param {string} doorType - Door type: 'front', 'backLeft', or 'backRight'
 */
export function createHandle(
  doorGroup,
  doorW,
  doorThickness,
  frameMarginX,
  doorType,
) {
  const handleGroup = new THREE.Group()
  handleGroup.name = 'DoorHandleGroup'

  // --- 1. Handle base dimensions (adjusted thickness) ---
  const handleBaseW = 0.012
  const handleBaseH = 0.22
  const handleBaseD = doorThickness * 1.5 // Slightly reduced thickness for better fit

  // Create handle base
  const handleBaseGeometry = new THREE.BoxGeometry(
    handleBaseW,
    handleBaseH,
    handleBaseD,
  )
  const handleBaseMaterial = getHandleMaterial('base')
  const handleBaseMesh = new THREE.Mesh(
    handleBaseGeometry,
    handleBaseMaterial,
  )
  handleBaseMesh.name = 'DoorHandleBase'
  handleGroup.add(handleBaseMesh)

  // --- 2. Light stainless steel panel dimensions (enlarged) ---
  const handlePanelW = 0.01 // Increased width/thickness (X axis)
  const handlePanelH = 0.2 // Increased height (Y axis)
  const handlePanelD = handleBaseD / 2

  const handlePanelGeometry = new THREE.BoxGeometry(
    handlePanelW,
    handlePanelH,
    handlePanelD,
  )
  const handlePanelMaterial = getHandleMaterial('panel')
  const handlePanelMesh = new THREE.Mesh(
    handlePanelGeometry,
    handlePanelMaterial,
  )
  handlePanelMesh.name = 'DoorHandlePanel'
  handlePanelMesh.position.set(
    0,
    0,
    handleBaseD / 2 - handlePanelD / 2 - 0.001,
  )
  handleGroup.add(handlePanelMesh)

  let targetX

  const meshPanel = doorGroup.children.find(c =>
    c.name.includes('DoorMeshPanel'),
  )
  if (!meshPanel) return
  const meshOffsetX = meshPanel.position.x
  const meshPanelW = doorW - 2 * frameMarginX

  // Calculate handle X position: at the center of the vertical frame
  if (doorType === 'front' || doorType === 'backLeft') {
    // Hinge on left, handle on right vertical frame center
    targetX = meshOffsetX + meshPanelW / 2 + frameMarginX / 2
  } else if (doorType === 'backRight') {
    // Hinge on right, handle on left vertical frame center
    targetX = meshOffsetX - meshPanelW / 2 - frameMarginX / 2
  } else {
    targetX = 0
  }

  handleGroup.position.set(targetX, 0, 0)
  doorGroup.add(handleGroup)
}

/**
 * Create a text mesh using CanvasTexture with proper aspect ratio
 * @param {string} text - Text to display
 * @param {number} requestedFontSize - Font pixel size
 * @param {string} font - Font family name (e.g., "Microsoft YaHei")
 * @param {string} color - Color (e.g., "#ffffff")
 * @param {number} worldWidth - Text label world width in Three.js (controls spacing)
 * @returns {THREE.Mesh} Text mesh
 */
export function createTextMesh(text, requestedFontSize, font, color, worldWidth) {
  // Create canvas texture
  const texture = createCanvasTexture(text, requestedFontSize, font, color)

  // Get canvas dimensions for aspect ratio calculation
  const canvas = texture.image
  const canvasAspectRatio = canvas.width / canvas.height

  // --- Three.js Mesh Sizing (FIX: preserve aspect ratio and apply horizontal scaling) ---
  const FONT_TO_WORLD_UNIT_RATIO = 0.002 // Convert 1 pixel to world units (e.g., 40px -> 0.08m)

  // 1. Final mesh height (determined by FONT_PX_SIZE)
  const finalMeshHeight = requestedFontSize * FONT_TO_WORLD_UNIT_RATIO

  // 2. Intrinsic undistorted width (determined by height and texture aspect ratio)
  const intrinsicMeshWidth = finalMeshHeight * canvasAspectRatio

  // 3. Apply TEXT_WORLD_WIDTH (assuming 0.5 is reference value) as horizontal scaling factor
  const REFERENCE_WIDTH_FACTOR = 0.5
  const widthScaleFactor = worldWidth / REFERENCE_WIDTH_FACTOR

  // 4. Final mesh width
  const finalMeshWidth = intrinsicMeshWidth * widthScaleFactor

  // Create material and geometry
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    side: THREE.DoubleSide,
    depthTest: false,
    depthWrite: false,
  })

  // Use new mesh dimensions
  const geometry = new THREE.PlaneGeometry(finalMeshWidth, finalMeshHeight)

  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = 'CabinetTextLabel'

  return mesh
}

/**
 * Create a door with frame and mesh panel
 * @param {number} doorW - Door width
 * @param {number} doorH - Door height
 * @param {number} depth - Door depth/thickness
 * @param {number} groupX - Door group X position
 * @param {number} groupY - Door group Y position
 * @param {number} groupZ - Door group Z position
 * @param {number} meshOffsetX - Mesh panel offset X
 * @param {number} rotationDirection - Rotation direction (1 or -1)
 * @param {number} frameMarginX - Frame margin X
 * @param {number} frameMarginY - Frame margin Y
 * @param {THREE.Texture|null} meshTexture - Optional mesh texture
 * @param {THREE.Scene} scene - Scene to add door to
 * @returns {THREE.Group} Door group
 */
export function createDoor(
  doorW,
  doorH,
  depth,
  groupX,
  groupY,
  groupZ,
  meshOffsetX,
  rotationDirection,
  frameMarginX,
  frameMarginY,
  meshTexture,
  scene,
) {
  const solidMaterial = getSolidMetalMaterial()
  const meshMaterial = getMeshMaterial(meshTexture)
  const doorGroup = new THREE.Group()

  // Door hinge axis position
  doorGroup.position.set(groupX, groupY, groupZ)
  doorGroup.rotationDirection = rotationDirection

  const meshPanelW = doorW - 2 * frameMarginX
  const meshPanelH = doorH - 2 * frameMarginY
  const H_panel = frameMarginY

  // 1. Middle mesh panel
  const meshGeometry = new THREE.BoxGeometry(meshPanelW, meshPanelH, depth)
  const meshPanel = new THREE.Mesh(meshGeometry, meshMaterial)
  meshPanel.position.set(meshOffsetX, 0, 0)
  meshPanel.name = 'DoorMeshPanel'
  doorGroup.add(meshPanel)

  // 2. Top and bottom frames (Horizontal Frames)
  const hPanelGeometry = new THREE.BoxGeometry(doorW, H_panel, depth)
  const Y_offset = meshPanelH / 2
  const topPanelY = Y_offset + H_panel / 2
  const topPanel = new THREE.Mesh(hPanelGeometry, solidMaterial)
  topPanel.position.set(meshOffsetX, topPanelY, 0)
  topPanel.name = 'DoorFrameTop'
  doorGroup.add(topPanel)

  const bottomPanelY = -Y_offset - H_panel / 2
  const bottomPanel = new THREE.Mesh(hPanelGeometry, solidMaterial)
  bottomPanel.position.set(meshOffsetX, bottomPanelY, 0)
  bottomPanel.name = 'DoorFrameBottom'
  doorGroup.add(bottomPanel)

  // 3. Left and right frames (Vertical Frames)
  const wPanelGeometry = new THREE.BoxGeometry(
    frameMarginX,
    meshPanelH,
    depth,
  )
  const X_offset = meshPanelW / 2

  const leftPanelX = meshOffsetX - X_offset - frameMarginX / 2
  const leftPanel = new THREE.Mesh(wPanelGeometry, solidMaterial)
  leftPanel.position.set(leftPanelX, 0, 0)
  leftPanel.name = 'DoorFrameLeft'
  doorGroup.add(leftPanel)

  const rightPanelX = meshOffsetX + X_offset + frameMarginX / 2
  const rightPanel = new THREE.Mesh(wPanelGeometry, solidMaterial)
  rightPanel.position.set(rightPanelX, 0, 0)
  rightPanel.name = 'DoorFrameRight'
  doorGroup.add(rightPanel)

  scene.add(doorGroup)
  return doorGroup
}
