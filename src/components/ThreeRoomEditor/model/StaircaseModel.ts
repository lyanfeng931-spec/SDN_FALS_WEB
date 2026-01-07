import * as THREE from 'three'

const STAIR_WIDTH = 1.0
const STAIR_LENGTH = 2.0
const RAILING_HEIGHT = 1.0

export function createComponentStaircase(config) {
  const {
    id,
    position = { x: 0, y: 0, z: 0 },
    rotation = { x: 0, y: 0, z: 0 },
  } = config

  const group = new THREE.Group()
  group.name = 'StaircaseComponent'
  group.userData.componentId = id
  group.userData.componentType = 'Staircase'

  // 1. The "Hole" - Black plane on floor
  const holeGeo = new THREE.PlaneGeometry(STAIR_WIDTH, STAIR_LENGTH)
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x000000 })
  const holeMesh = new THREE.Mesh(holeGeo, holeMat)
  holeMesh.rotation.x = -Math.PI / 2
  holeMesh.position.y = -1.0 + 0.002 // Slightly above floor, relative to pivot 1.0
  group.add(holeMesh)

  // 2. Fake Steps (Lines on the hole)
  const stepCount = 8
  const stepSize = STAIR_LENGTH / stepCount
  const linesGeo = new THREE.BufferGeometry()
  const points: THREE.Vector3[] = []
  for (let i = 1; i < stepCount; i++) {
    const z = -STAIR_LENGTH / 2 + i * stepSize
    points.push(new THREE.Vector3(-STAIR_WIDTH / 2, -1.0 + 0.003, z))
    points.push(new THREE.Vector3(STAIR_WIDTH / 2, -1.0 + 0.003, z))
  }
  linesGeo.setFromPoints(points)
  const linesMat = new THREE.LineBasicMaterial({ color: 0x555555 })
  const linesMesh = new THREE.LineSegments(linesGeo, linesMat)
  group.add(linesMesh)

  // 3. Railings
  // U-shape: Left, Right, and Back (assuming Front is entrance)
  // Let's say -Z is Back, +Z is Front.
  // So we put railings on Left (-X), Right (+X), and Back (-Z).

  const railingMat = new THREE.MeshStandardMaterial({ color: 0xCCCCCC, metalness: 0.5, roughness: 0.5 })
  const postGeo = new THREE.BoxGeometry(0.05, RAILING_HEIGHT, 0.05)
  const railGeo = new THREE.BoxGeometry(0.05, 0.05, STAIR_LENGTH) // Side rails
  const backRailGeo = new THREE.BoxGeometry(STAIR_WIDTH, 0.05, 0.05) // Back rail

  // Posts
  const postPositions = [
    [-STAIR_WIDTH / 2, -STAIR_LENGTH / 2], // Back Left
    [STAIR_WIDTH / 2, -STAIR_LENGTH / 2], // Back Right
    [-STAIR_WIDTH / 2, STAIR_LENGTH / 2], // Front Left
    [STAIR_WIDTH / 2, STAIR_LENGTH / 2], // Front Right
  ]

  postPositions.forEach(([x, z]) => {
    const post = new THREE.Mesh(postGeo, railingMat)
    post.position.set(x, -1.0 + RAILING_HEIGHT / 2, z)
    group.add(post)
  })

  // Top Rails
  // Left
  const leftRail = new THREE.Mesh(railGeo, railingMat)
  leftRail.position.set(-STAIR_WIDTH / 2, -1.0 + RAILING_HEIGHT, 0)
  group.add(leftRail)

  // Right
  const rightRail = new THREE.Mesh(railGeo, railingMat)
  rightRail.position.set(STAIR_WIDTH / 2, -1.0 + RAILING_HEIGHT, 0)
  group.add(rightRail)

  // Back
  const backRail = new THREE.Mesh(backRailGeo, railingMat)
  backRail.position.set(0, -1.0 + RAILING_HEIGHT, -STAIR_LENGTH / 2)
  group.add(backRail)

  // Hit Box
  const hitBoxGeo = new THREE.BoxGeometry(STAIR_WIDTH, RAILING_HEIGHT, STAIR_LENGTH)
  const hitBoxMat = new THREE.MeshBasicMaterial({ visible: false })
  const hitBox = new THREE.Mesh(hitBoxGeo, hitBoxMat)
  hitBox.position.y = -1.0 + RAILING_HEIGHT / 2
  group.add(hitBox)

  group.position.set(position.x, position.y + 1.0, position.z)
  group.rotation.set(rotation.x, rotation.y, rotation.z)

  return group
}

export function createStaircasePreviewMesh() {
  const group = new THREE.Group()

  // const holeGeo = new THREE.PlaneGeometry(STAIR_WIDTH, STAIR_LENGTH)
  // const holeMat = new THREE.MeshBasicMaterial({ color: 0x000000 })
  // const holeMesh = new THREE.Mesh(holeGeo, holeMat)
  // holeMesh.rotation.x = -Math.PI / 2; // Keep flat for preview? Or 3D?
  // If preview is 3D, we need to rotate it.
  // Assuming preview camera looks from angle.

  // Let's make a simplified 3D version
  const boxGeo = new THREE.BoxGeometry(STAIR_WIDTH, 0.1, STAIR_LENGTH)
  const boxMat = new THREE.MeshBasicMaterial({ color: 0x333333 })
  const box = new THREE.Mesh(boxGeo, boxMat)
  group.add(box)

  // Railing hints
  const railGeo = new THREE.BoxGeometry(STAIR_WIDTH, 0.5, 0.05)
  const rail = new THREE.Mesh(railGeo, new THREE.MeshBasicMaterial({ color: 0xCCCCCC }))
  rail.position.set(0, 0.25, -STAIR_LENGTH / 2)
  group.add(rail)

  return group
}
