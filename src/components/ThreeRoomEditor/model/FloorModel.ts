/*
 * @Author: Sakya Hon hasyou@outlook.com
 * @Date: 2025-11-06 08:58:56
 * @LastEditors: Sakya Hon hasyou@outlook.com
 * @LastEditTime: 2025-11-06 09:05:34
 * @FilePath: /three/src/components/ComponentFloor.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// ComponentFloor.js

import * as THREE from 'three'

export function createFloorGroup() {
  const floorGroup = new THREE.Group()
  floorGroup.name = 'DefaultFloorGroup'

  const floorSize = 30
  const floorThickness = 0.18

  const floorGeometry = new THREE.BoxGeometry(
    floorSize,
    floorThickness,
    floorSize,
  )
  const floorMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xEAEAF0,
    roughness: 0.6,
    metalness: 0.0,
    clearcoat: 0.0,
    side: THREE.DoubleSide,
  })

  floorMaterial.polygonOffset = true
  floorMaterial.polygonOffsetFactor = 0.5
  floorMaterial.polygonOffsetUnits = 0.5

  const floorMesh = new THREE.Mesh(floorGeometry, floorMaterial)
  floorMesh.position.y = -floorThickness / 2
  floorMesh.receiveShadow = true
  floorMesh.castShadow = false
  floorMesh.renderOrder = 0
  floorGroup.add(floorMesh)

  // ---------- 网格 (保持不变) ----------
  const gridDivisions = Math.ceil(Math.max(floorSize, floorSize))
  const gridSize = floorSize
  const colorCenterLine = 0x9FBFE8
  const colorGrid = 0xCFE6FB
  const gridHelper = new THREE.GridHelper(
    gridSize,
    gridDivisions,
    colorCenterLine,
    colorGrid,
  )
  gridHelper.position.y = 0.001 // 🚀 [修复] 降低网格位置避免与墙底冲突
  if (gridHelper.material) {
    gridHelper.material.transparent = true
    gridHelper.material.opacity = 0.22
  }
  gridHelper.renderOrder = 1 // 🚀 [修复] 设置渲染顺序：地板(0) < 网格(1) < 墙(2)
  floorGroup.add(gridHelper)

  return floorGroup
}
