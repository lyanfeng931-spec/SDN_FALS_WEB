import * as THREE from 'three'

// Individual Battery Dimensions
const BAT_W = 0.165
const BAT_D = 0.195
const BAT_H = 0.35

// Layout Configuration
const TIER_COUNT = 2
const ROWS_PER_TIER = 2 // Front and Back rows
const COLS_PER_ROW = 6 // 6 side by side

const GAP_X = 0.015 // Gap between batteries sideways
const GAP_Z = 0.04 // Gap between front and back rows
const RACK_THICKNESS = 0.04
const SHELF_VERTICAL_SPACING = BAT_H + 0.15 // Height allocated for each tier

// Total Dimensions Calculation
const INNER_W = COLS_PER_ROW * BAT_W + (COLS_PER_ROW - 1) * GAP_X
const INNER_D = ROWS_PER_TIER * BAT_D + (ROWS_PER_TIER - 1) * GAP_Z

const TOTAL_W = INNER_W + RACK_THICKNESS * 2 + 0.1 // Add some margin
const TOTAL_D = INNER_D + RACK_THICKNESS * 2 + 0.05

// Exact Height Calculation
const topBatteryY = (TIER_COUNT - 1) * SHELF_VERTICAL_SPACING + 0.05 + BAT_H
const RACK_H = topBatteryY + 0.02

export const BATTERY_GROUP_DIMENSIONS = { W: TOTAL_W, H: RACK_H, D: TOTAL_D }

// Materials
const MAT_BATTERY_BODY = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.6, metalness: 0.2 })
const MAT_BATTERY_TOP = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.5, metalness: 0.2 })
const MAT_RACK = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.8, metalness: 0.6 })
const MAT_TERMINAL_POS = new THREE.MeshStandardMaterial({ color: 0xCC0000, roughness: 0.3, metalness: 0.5 })
const MAT_TERMINAL_NEG = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3, metalness: 0.5 })
const MAT_BUSBAR = new THREE.MeshStandardMaterial({ color: 0xB87333, roughness: 0.3, metalness: 0.8 })
const MAT_LABEL = new THREE.MeshBasicMaterial({ color: 0x0066CC })

function createBattery() {
  const group = new THREE.Group()

  // 🔑 克隆材质，确保每个蓄电池都有独立的材质实例
  const matBatteryBody = MAT_BATTERY_BODY.clone()
  const matBatteryTop = MAT_BATTERY_TOP.clone()
  const matTerminalPos = MAT_TERMINAL_POS.clone()
  const matTerminalNeg = MAT_TERMINAL_NEG.clone()
  const matLabel = MAT_LABEL.clone()

  // Body
  const bodyGeo = new THREE.BoxGeometry(BAT_W, BAT_H - 0.02, BAT_D)
  const body = new THREE.Mesh(bodyGeo, matBatteryBody)
  body.position.y = (BAT_H - 0.02) / 2
  body.castShadow = false
  group.add(body)

  // Top Cover
  const topGeo = new THREE.BoxGeometry(BAT_W, 0.02, BAT_D)
  const top = new THREE.Mesh(topGeo, matBatteryTop)
  top.position.y = BAT_H - 0.01
  top.castShadow = false
  group.add(top)

  // Terminals
  const termGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.03, 16)

  const posTerm = new THREE.Mesh(termGeo, matTerminalPos)
  posTerm.position.set(BAT_W * 0.25, BAT_H + 0.015, 0)
  posTerm.castShadow = false
  group.add(posTerm)

  const negTerm = new THREE.Mesh(termGeo, matTerminalNeg)
  negTerm.position.set(-BAT_W * 0.25, BAT_H + 0.015, 0)
  negTerm.castShadow = false
  group.add(negTerm)

  // Label
  const labelGeo = new THREE.PlaneGeometry(BAT_W * 0.6, 0.05)
  const label = new THREE.Mesh(labelGeo, matLabel)
  label.position.set(0, BAT_H * 0.6, BAT_D / 2 + 0.001)
  label.castShadow = false
  group.add(label)

  return group
}

function createRack(w: number, h: number, d: number) {
  const group = new THREE.Group()

  // 🔑 克隆材质，确保每个架子都有独立的材质实例
  const matRack = MAT_RACK.clone()

  // 4 Corner Posts
  const postGeo = new THREE.BoxGeometry(RACK_THICKNESS, h, RACK_THICKNESS)
  const positions = [
    [-w / 2 + RACK_THICKNESS / 2, h / 2, -d / 2 + RACK_THICKNESS / 2],
    [w / 2 - RACK_THICKNESS / 2, h / 2, -d / 2 + RACK_THICKNESS / 2],
    [-w / 2 + RACK_THICKNESS / 2, h / 2, d / 2 - RACK_THICKNESS / 2],
    [w / 2 - RACK_THICKNESS / 2, h / 2, d / 2 - RACK_THICKNESS / 2],
  ]

  positions.forEach((pos: [number, number, number]) => {
    const post = new THREE.Mesh(postGeo, matRack)
    post.position.set(...pos)
    post.castShadow = false
    group.add(post)
  })

  // Shelves
  for (let i = 0; i < TIER_COUNT; i++) {
    const y = i * SHELF_VERTICAL_SPACING + 0.05

    // Side Beams (Left/Right)
    const beamSideGeo = new THREE.BoxGeometry(RACK_THICKNESS, RACK_THICKNESS, d)
    const beamL = new THREE.Mesh(beamSideGeo, matRack)
    beamL.position.set(-w / 2 + RACK_THICKNESS / 2, y, 0)
    beamL.castShadow = false
    group.add(beamL)

    const beamR = new THREE.Mesh(beamSideGeo, matRack)
    beamR.position.set(w / 2 - RACK_THICKNESS / 2, y, 0)
    beamR.castShadow = false
    group.add(beamR)

    // Front/Back Beams
    const beamFrontGeo = new THREE.BoxGeometry(w, RACK_THICKNESS, RACK_THICKNESS)
    const beamF = new THREE.Mesh(beamFrontGeo, matRack)
    beamF.position.set(0, y, d / 2 - RACK_THICKNESS / 2)
    beamF.castShadow = false
    group.add(beamF)

    const beamB = new THREE.Mesh(beamFrontGeo, matRack)
    beamB.position.set(0, y, -d / 2 + RACK_THICKNESS / 2)
    beamB.castShadow = false
    group.add(beamB)

    // Middle Support Beam (since we have 2 rows)
    const beamM = new THREE.Mesh(beamFrontGeo, matRack)
    beamM.position.set(0, y, 0)
    beamM.castShadow = false
    group.add(beamM)
  }

  // Top Frame (Flush with top batteries)
  const topY = h - RACK_THICKNESS / 2
  const beamFrontGeo = new THREE.BoxGeometry(w, RACK_THICKNESS, RACK_THICKNESS)
  const beamF = new THREE.Mesh(beamFrontGeo, matRack)
  beamF.position.set(0, topY, d / 2 - RACK_THICKNESS / 2)
  beamF.castShadow = false
  group.add(beamF)

  const beamB = new THREE.Mesh(beamFrontGeo, matRack)
  beamB.position.set(0, topY, -d / 2 + RACK_THICKNESS / 2)
  beamB.castShadow = false
  group.add(beamB)

  const beamSideGeo = new THREE.BoxGeometry(RACK_THICKNESS, RACK_THICKNESS, d)
  const beamL = new THREE.Mesh(beamSideGeo, matRack)
  beamL.position.set(-w / 2 + RACK_THICKNESS / 2, topY, 0)
  beamL.castShadow = false
  group.add(beamL)

  const beamR = new THREE.Mesh(beamSideGeo, matRack)
  beamR.position.set(w / 2 - RACK_THICKNESS / 2, topY, 0)
  beamR.castShadow = false
  group.add(beamR)

  const beamM = new THREE.Mesh(beamFrontGeo, matRack)
  beamM.position.set(0, topY, 0)
  beamM.castShadow = false
  group.add(beamM)

  // 克隆busbar材质
  const matBusbar = MAT_BUSBAR.clone()

  // Busbar (Copper Connector Bar on Top)
  const busbarGeo = new THREE.BoxGeometry(w - 0.1, 0.015, 0.04)
  const busbar = new THREE.Mesh(busbarGeo, matBusbar)
  busbar.position.set(0, h + 0.008, 0)
  busbar.castShadow = false
  group.add(busbar)

  return group
}

function createBusbars(startX: number, startZ: number, y: number, countX: number, spacingX: number) {
  const group = new THREE.Group()
  const offset = BAT_W * 0.25
  const barGeo = new THREE.BoxGeometry(spacingX - 2 * offset, 0.005, 0.02)

  for (let i = 0; i < countX - 1; i++) {
    const x = startX + i * spacingX + spacingX / 2

    // 🔑 每个bar都克隆独立的材质，避免共享
    const matBusbar = MAT_BUSBAR.clone()
    const bar = new THREE.Mesh(barGeo, matBusbar)

    bar.position.set(x, y + BAT_H + 0.03, startZ)
    bar.castShadow = false
    group.add(bar)
  }
  return group
}

export function createComponentBatteryGroup(config) {
  const { id, position, rotation, props } = config
  const { W, H, D } = BATTERY_GROUP_DIMENSIONS

  const group = new THREE.Group()
  group.name = 'BatteryGroup'
  group.userData.componentId = id
  group.userData.componentType = 'BatteryGroup'
  group.userData.props = props || {}

  // 1. Rack
  const rack = createRack(W, H, D)
  group.add(rack)

  // 2. Batteries
  const startX = -INNER_W / 2 + BAT_W / 2
  const startZ = -INNER_D / 2 + BAT_D / 2
  const spacingX = BAT_W + GAP_X
  const spacingZ = BAT_D + GAP_Z

  for (let tier = 0; tier < TIER_COUNT; tier++) {
    const y = tier * SHELF_VERTICAL_SPACING + 0.05 + RACK_THICKNESS / 2

    for (let row = 0; row < ROWS_PER_TIER; row++) {
      const z = startZ + row * spacingZ

      for (let col = 0; col < COLS_PER_ROW; col++) {
        const battery = createBattery()
        const x = startX + col * spacingX
        battery.position.set(x, y, z)
        group.add(battery)
      }

      // Add Busbars for this row
      const busbars = createBusbars(startX, z, y, COLS_PER_ROW, spacingX)
      group.add(busbars)
    }
  }

  // Center the group vertically based on rack height
  // Shift geometry down by H/2 so that local origin is at center of height
  group.children.forEach(c => c.position.y -= H / 2)

  // 🚀 [修复3] 添加不可见碰撞盒，改善选择体验
  const hitBoxGeo = new THREE.BoxGeometry(W, H, D)
  const hitBoxMat = new THREE.MeshBasicMaterial({
    color: 0x00FF00,
    transparent: true,
    opacity: 0.0, // 完全透明
    depthWrite: false,
    side: THREE.DoubleSide,
  })
  const hitBox = new THREE.Mesh(hitBoxGeo, hitBoxMat)
  hitBox.position.set(0, 0, 0) // 与 group 中心对齐
  hitBox.userData.isHitBox = true // 标记为碰撞盒
  group.add(hitBox)

  // 🚀 [修复1] 强制贴地面：忽略 position.y，始终将底部放在 y=0
  group.position.set(position.x, H / 2, position.z)
  group.rotation.set(rotation.x, rotation.y, rotation.z)

  return group
}

export function createBatteryGroupPreviewMesh() {
  const { W, H, D } = BATTERY_GROUP_DIMENSIONS
  const group = new THREE.Group()

  // 1. 添加架子
  const rack = createRack(W, H, D)
  group.add(rack)

  // 2. 添加蓄电池（缩小版本，显示代表性的蓄电池）
  const startX = -INNER_W / 2 + BAT_W / 2
  const startZ = -INNER_D / 2 + BAT_D / 2
  const spacingX = BAT_W + GAP_X
  const spacingZ = BAT_D + GAP_Z

  // 只显示每层的几个代表性蓄电池（前后排各3个）
  for (let tier = 0; tier < TIER_COUNT; tier++) {
    const y = tier * SHELF_VERTICAL_SPACING + 0.05 + RACK_THICKNESS / 2

    // 前排：显示左、中、右3个电池
    for (const col of [0, 2, 5]) {
      const battery = createBattery()
      const x = startX + col * spacingX
      const z = startZ
      battery.position.set(x, y, z)
      group.add(battery)
    }

    // 后排：显示左、中、右3个电池
    for (const col of [0, 2, 5]) {
      const battery = createBattery()
      const x = startX + col * spacingX
      const z = startZ + spacingZ
      battery.position.set(x, y, z)
      group.add(battery)
    }

    // 添加Busbars（前后排）
    const busbars1 = createBusbars(startX, startZ, y, COLS_PER_ROW, spacingX)
    group.add(busbars1)
    const busbars2 = createBusbars(startX, startZ + spacingZ, y, COLS_PER_ROW, spacingX)
    group.add(busbars2)
  }

  // 垂直居中
  group.children.forEach(c => c.position.y -= H / 2)

  return group
}
