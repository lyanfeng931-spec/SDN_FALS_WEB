// componentUtils.js
import * as THREE from 'three'

/**
 * Get the dimensions of a component (mesh)
 * @param {THREE.Object3D} mesh
 * @returns {object} { width, height, depth }
 */
export function getComponentDimensions(mesh) {
  const box = new THREE.Box3().setFromObject(mesh)
  const size = new THREE.Vector3()
  box.getSize(size)
  return {
    width: size.x,
    height: size.y,
    depth: size.z,
  }
}
