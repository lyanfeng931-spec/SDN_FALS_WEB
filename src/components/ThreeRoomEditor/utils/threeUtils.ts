// threeUtils.js
// General Three.js utility functions with singleton raycaster and scene disposal
import * as THREE from 'three'

/**
 * Recursively dispose of a Three.js object and its resources
 * @param {THREE.Object3D} object - Object to dispose
 */
export function disposeObject(object) {
  if (!object) return

  object.traverse((child) => {
    if (
      child instanceof THREE.Mesh
      || child instanceof THREE.LineSegments
    ) {
      if (child.geometry) child.geometry.dispose()
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((mat) => {
            if (mat) {
              if (mat.map) mat.map.dispose()
              mat.dispose()
            }
          })
        } else {
          if (child.material.map) child.material.map.dispose()
          child.material.dispose()
        }
      }
    }
  })
}

/**
 * Convert world position to screen coordinates
 * @param {THREE.Vector3} worldPoint - World position
 * @param {THREE.Camera} camera - Camera
 * @param {THREE.WebGLRenderer} renderer - Renderer
 * @returns {object} Screen coordinates {x, y}
 */
export function worldToScreen(worldPoint, camera, renderer) {
  const projected = worldPoint.clone().project(camera)
  const width = renderer.domElement.clientWidth
  const height = renderer.domElement.clientHeight

  return {
    x: (projected.x * 0.5 + 0.5) * width,
    y: (-projected.y * 0.5 + 0.5) * height,
  }
}

/**
 * Create or update a BoxHelper for an object
 * @param {THREE.Scene} scene - Scene
 * @param {THREE.BoxHelper|null} boxHelper - Existing BoxHelper (null to create new)
 * @param {THREE.Object3D} object - Object to create helper for
 * @param {number} color - Helper color
 * @returns {THREE.BoxHelper} The BoxHelper
 */
export function updateBoxHelper(scene, boxHelper, object, color = 0xFFFF00) {
  // Remove existing helper if it exists
  if (boxHelper && boxHelper.parent === scene) {
    scene.remove(boxHelper)
    disposeObject(boxHelper)
  }

  // Create new BoxHelper
  const newBoxHelper = new THREE.BoxHelper(object, color)

  // Configure material for visibility
  if (newBoxHelper.material) {
    newBoxHelper.material.depthTest = false
    newBoxHelper.material.depthWrite = false
  }

  scene.add(newBoxHelper)
  return newBoxHelper
}

/**
 * Singleton Raycaster – reuse the same instance for all raycast queries.
 */
let _raycaster: Nullable<THREE.Raycaster> = null
export function getRaycaster() {
  if (!_raycaster) _raycaster = new THREE.Raycaster()
  return _raycaster
}

/**
 * Get raycaster intersects with objects (uses singleton raycaster)
 * @param {THREE.Vector2} mouse - Normalized mouse coordinates
 * @param {THREE.Camera} camera - Camera
 * @param {Array<THREE.Object3D>} objects - Objects to raycast against
 * @returns {Array} Intersects array
 */
export function getRaycastIntersects(mouse, camera, objects) {
  const raycaster = getRaycaster()
  raycaster.setFromCamera(mouse, camera)
  return raycaster.intersectObjects(objects, true)
}

/**
 * Calculate normalized mouse coordinates from event
 * @param {MouseEvent} event - Mouse event
 * @param {HTMLElement} element - DOM element (renderer canvas)
 * @returns {THREE.Vector2} Normalized mouse coordinates
 */
export function getNormalizedMouseCoords(event, element) {
  const rect = element.getBoundingClientRect()
  return new THREE.Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1,
  )
}

/**
 * Dispose an entire scene – traverses all children and disposes geometries,
 * materials and textures. Call this in component `beforeUnmount`.
 * @param {THREE.Scene} scene
 */
export function disposeSceneResources(scene) {
  if (!scene) return
  scene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose()
    if (obj.material) {
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => {
          if (m.map) m.map.dispose()
          m.dispose()
        })
      } else {
        if (obj.material.map) obj.material.map.dispose()
        obj.material.dispose()
      }
    }
    if (obj.texture) obj.texture.dispose()
  })
  // Remove all children from the scene to break references
  while (scene.children.length) {
    scene.remove(scene.children[0])
  }
}
