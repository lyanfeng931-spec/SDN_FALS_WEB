import * as THREE from 'three'

// --- 0. Constants Definition
const AC_DIMENSIONS_DEFAULT = { W: 0.6, H: 1.975, D: 0.5 } // 600mm x 1975mm x 500mm
const BODY_COLOR = 0x2B2B2B // Dark grey, slightly lighter than pure black
const VENT_COLOR = 0x1A1A1A // Very dark grey for vents
const SCREEN_COLOR = 0x000000 // Black screen
const SCREEN_GLOW_COLOR = 0x00FF00 // Greenish glow
const INTERNAL_COLOR = 0x3A4A5A // Blueish grey for internal components

// --- I. Material Creation Functions ---

function getBodyMaterial() {
  return new THREE.MeshStandardMaterial({
    color: BODY_COLOR,
    metalness: 0.2,
    roughness: 0.7,
    side: THREE.DoubleSide,
  })
}

function getVentMaterial() {
  return new THREE.MeshStandardMaterial({
    color: VENT_COLOR,
    metalness: 0.3,
    roughness: 0.8,
    side: THREE.DoubleSide,
  })
}

function getInternalMaterial() {
  return new THREE.MeshStandardMaterial({
    color: INTERNAL_COLOR,
    metalness: 0.4,
    roughness: 0.6,
    side: THREE.DoubleSide,
  })
}

function getScreenMaterial() {
  return new THREE.MeshStandardMaterial({
    color: SCREEN_COLOR,
    emissive: SCREEN_GLOW_COLOR,
    emissiveIntensity: 0.1,
    metalness: 0.8,
    roughness: 0.2,
  })
}

// --- II. Helper Functions ---

/**
 * Create a detailed vent grille
 * @param {number} width Total width
 * @param {number} height Total height
 * @param {number} depth Depth of the slats
 * @param {number} count Number of horizontal slats
 * @param {boolean} splitVertical Whether to add a vertical divider
 */
function createDetailedVent(width, height, depth, count, splitVertical = false) {
  const group = new THREE.Group()

  // 1. Background (Internal components simulation)
  const backGeo = new THREE.BoxGeometry(width, height, 0.01)
  const backMat = getInternalMaterial()
  const backMesh = new THREE.Mesh(backGeo, backMat)
  backMesh.position.z = -depth / 2
  backMesh.castShadow = false // No shadow
  group.add(backMesh)

  // 2. Horizontal Slats
  const slatHeight = height / (count * 2.5) // Thinner slats
  const slatGeo = new THREE.BoxGeometry(width, slatHeight, depth)
  const material = getVentMaterial()

  for (let i = 0; i < count; i++) {
    const slat = new THREE.Mesh(slatGeo, material)
    // Distribute from top to bottom
    const y = height / 2 - (i + 0.5) * (height / count)
    slat.position.set(0, y, 0)
    slat.rotation.x = Math.PI / 6 // Slight angle for realism
    slat.castShadow = false // No shadow
    group.add(slat)
  }

  // 3. Vertical Divider (if needed)
  if (splitVertical) {
    const divW = 0.02
    const divGeo = new THREE.BoxGeometry(divW, height, depth)
    const divMesh = new THREE.Mesh(divGeo, material)
    divMesh.position.z = depth / 2
    divMesh.castShadow = false // No shadow
    group.add(divMesh)
  }

  return group
}

/**
 * Create the control panel based on the image
 */
function createControlPanel() {
  const panelGroup = new THREE.Group()

  // Panel Base (Black rectangular area)
  const baseW = 0.18
  const baseH = 0.08
  const baseD = 0.01
  const baseGeo = new THREE.BoxGeometry(baseW, baseH, baseD)
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 })
  const baseMesh = new THREE.Mesh(baseGeo, baseMat)
  baseMesh.castShadow = false
  panelGroup.add(baseMesh)

  // Screen (LCD area)
  const screenW = 0.06
  const screenH = 0.04
  const screenD = 0.002
  const screenGeo = new THREE.BoxGeometry(screenW, screenH, screenD)
  const screenMat = getScreenMaterial()
  const screenMesh = new THREE.Mesh(screenGeo, screenMat)
  screenMesh.position.set(-0.04, 0, baseD / 2 + screenD / 2)
  screenMesh.castShadow = false
  panelGroup.add(screenMesh)

  // Buttons (Simple representation)
  const btnSize = 0.008
  const btnGeo = new THREE.BoxGeometry(btnSize, btnSize, screenD)
  const btnMat = new THREE.MeshStandardMaterial({ color: 0xCCCCCC })

  // 3x2 grid of buttons
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 2; j++) {
      const btn = new THREE.Mesh(btnGeo, btnMat)
      btn.position.set(0.02 + i * 0.015, 0.01 - j * 0.015, baseD / 2 + screenD / 2)
      btn.castShadow = false
      panelGroup.add(btn)
    }
  }

  return panelGroup
}

// --- III. Main Component Creation Function ---

export function createComponentAirConditioner(config) {
  const { id, position, rotation, props } = config
  const { W, H, D } = AC_DIMENSIONS_DEFAULT

  const acGroup = new THREE.Group()
  acGroup.name = 'AirConditionerComponentGroup'
  acGroup.userData.componentId = id
  acGroup.userData.componentType = 'AirConditioner'
  acGroup.userData.props = props || {}

  const bodyMaterial = getBodyMaterial()

  // 1. Main Body Shell (Hollowed out effectively by placing vents on top)
  // Actually, we'll make a solid box and place vents "on" it, but visually recessed
  const bodyGeo = new THREE.BoxGeometry(W, H, D)
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMaterial)
  bodyMesh.name = 'ACBody'
  bodyMesh.castShadow = false // 🔴 NO SHADOW
  bodyMesh.receiveShadow = true
  acGroup.add(bodyMesh)

  // 2. Front Top Vent (Recessed)
  const topVentW = W * 0.85
  const topVentH = H * 0.25
  const topVentD = 0.05

  // Create a "hole" visual by placing a black box first?
  // Or just place the vent grille slightly in front.
  // Let's place the vent grille.
  const topVent = createDetailedVent(topVentW, topVentH, topVentD, 12, true) // Split vertical
  topVent.position.set(0, H / 2 - topVentH / 2 - 0.05, D / 2 + 0.01)
  acGroup.add(topVent)

  // 3. Front Bottom Vent (Large)
  const bottomVentW = W * 0.85
  const bottomVentH = H * 0.45
  const bottomVent = createDetailedVent(bottomVentW, bottomVentH, topVentD, 25, false)

  // Add two vertical dividers for the bottom vent to mimic the 3-section look
  const divGeo = new THREE.BoxGeometry(0.015, bottomVentH, topVentD)
  const divMat = getBodyMaterial()
  const div1 = new THREE.Mesh(divGeo, divMat)
  div1.position.set(-bottomVentW / 6, 0, topVentD / 2)
  div1.castShadow = false
  bottomVent.add(div1)

  const div2 = new THREE.Mesh(divGeo, divMat)
  div2.position.set(bottomVentW / 6, 0, topVentD / 2)
  div2.castShadow = false
  bottomVent.add(div2)

  bottomVent.position.set(0, -H / 2 + bottomVentH / 2 + 0.05, D / 2 + 0.01)
  acGroup.add(bottomVent)

  // 4. Control Panel
  const panel = createControlPanel()
  // Positioned in the solid area between top and bottom vents
  panel.position.set(0, 0.15, D / 2 + 0.01)
  acGroup.add(panel)

  // 5. Side Vent (Lower Left Side)
  // Refined to look more integrated
  const sideVentW = D * 0.6 // Wider
  const sideVentH = H * 0.3 // Taller
  const sideVent = createDetailedVent(sideVentW, sideVentH, 0.02, 15, false)
  sideVent.rotation.y = -Math.PI / 2
  sideVent.position.set(-W / 2 - 0.005, -H / 2 + sideVentH / 2 + 0.15, 0) // Slightly lower
  acGroup.add(sideVent)

  // 6. Valves (Removed as per user request)
  // The user specifically asked to remove the "orange/yellow cans".

  // 7. Side Panel Details (Seams/Lines)
  // Add a vertical seam line to simulate a removable side panel
  const seamGeo = new THREE.BoxGeometry(0.005, H * 0.9, 0.002)
  const seamMat = new THREE.MeshBasicMaterial({ color: 0x000000 })

  // Left Side Seam
  const leftSeam = new THREE.Mesh(seamGeo, seamMat)
  leftSeam.position.set(-W / 2 - 0.001, 0, -D / 4) // Towards the back
  leftSeam.rotation.y = Math.PI / 2
  acGroup.add(leftSeam)

  // Right Side Seam
  const rightSeam = new THREE.Mesh(seamGeo, seamMat)
  rightSeam.position.set(W / 2 + 0.001, 0, -D / 4)
  rightSeam.rotation.y = Math.PI / 2
  acGroup.add(rightSeam)

  // 8. Logo (Top Right)
  const logoGeo = new THREE.PlaneGeometry(0.08, 0.03)
  const logoMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
  const logo = new THREE.Mesh(logoGeo, logoMat)
  logo.position.set(W / 2 - 0.06, H / 2 - 0.04, D / 2 + 0.001)
  logo.castShadow = false
  acGroup.add(logo)

  // 8. Positioning
  // 🚀 [Fix] Ignore position.y to prevent sinking. Force sit on floor.
  const finalY = H / 2
  acGroup.position.set(position.x, finalY, position.z)
  acGroup.rotation.set(rotation.x, rotation.y, rotation.z)

  return acGroup
}

// --- IV. Preview Mesh Function ---

export function createAirConditionerPreviewMesh() {
  const { W, H, D } = AC_DIMENSIONS_DEFAULT
  const previewGroup = new THREE.Group()

  const bodyMaterial = getBodyMaterial()
  bodyMaterial.opacity = 1.0 // Solid for preview

  const bodyGeo = new THREE.BoxGeometry(W, H, D)
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMaterial)
  bodyMesh.castShadow = false
  previewGroup.add(bodyMesh)

  // Simplified Vents for preview
  const ventMat = new THREE.MeshBasicMaterial({ color: 0x111111 })

  const topVentGeo = new THREE.BoxGeometry(W * 0.85, H * 0.25, 0.01)
  const topVent = new THREE.Mesh(topVentGeo, ventMat)
  topVent.position.set(0, H / 2 - (H * 0.25) / 2 - 0.05, D / 2 + 0.01)
  topVent.castShadow = false
  previewGroup.add(topVent)

  const bottomVentGeo = new THREE.BoxGeometry(W * 0.85, H * 0.45, 0.01)
  const bottomVent = new THREE.Mesh(bottomVentGeo, ventMat)
  bottomVent.position.set(0, -H / 2 + (H * 0.45) / 2 + 0.05, D / 2 + 0.01)
  bottomVent.castShadow = false
  previewGroup.add(bottomVent)

  // Preview Screen
  const screenGeo = new THREE.BoxGeometry(0.1, 0.05, 0.01)
  const screenMat = new THREE.MeshBasicMaterial({ color: 0x00FF00 })
  const screen = new THREE.Mesh(screenGeo, screenMat)
  screen.position.set(0, 0.15, D / 2 + 0.01)
  screen.castShadow = false
  previewGroup.add(screen)

  return previewGroup
}
