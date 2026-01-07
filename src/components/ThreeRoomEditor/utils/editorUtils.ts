// editorUtils.js
import * as THREE from 'three'

/**
 * Helper to get Box3 excluding hit boxes
 */
function getVisualBox(object) {
  const box = new THREE.Box3()
  box.makeEmpty()
  object.traverse((child) => {
    if (
      child.isMesh
      && !child.userData.isHitBox
      && !child.userData.isMegaHitBox
    ) {
      // Apply world matrix to geometry bounding box
      const geometry = child.geometry
      if (geometry) {
        if (!geometry.boundingBox) geometry.computeBoundingBox()
        const childBox = geometry.boundingBox.clone()
        childBox.applyMatrix4(child.matrixWorld)
        box.union(childBox)
      }
    }
  })
  // If no visual meshes found (shouldn't happen), fallback to object center
  if (box.isEmpty()) {
    box.setFromObject(object)
  }
  return box
}

/**
 * Align selected objects
 * @param {Array} selectedObjects - Array of THREE.Object3D
 * @param {string} alignment - 'alignLeft', 'alignRight', 'alignTop', 'alignBottom', 'alignCenterX', 'alignCenterZ'
 * @param {Array} components - Array of component data objects (to update colliders)
 */
export function alignObjects(selectedObjects, alignment, components) {
  if (selectedObjects.length < 2) return

  // Base object is the first one
  const baseObject = selectedObjects[0]
  const objectsToMove = selectedObjects.slice(1)

  const baseBox = getVisualBox(baseObject)

  objectsToMove.forEach((obj) => {
    const objBox = getVisualBox(obj)
    const comp = components.find(c => c.mesh === obj)
    if (!comp) return

    // 🚀 [锁定检查] 跳过锁定的对象（非基准对象）
    if (comp.props && comp.props.locked) {
      return // 不移动锁定的对象
    }

    const newPosition = obj.position.clone()
    const deltaCenter = obj.position.clone().sub(baseObject.position)
    const objHalfWidth = (objBox.max.x - objBox.min.x) / 2
    const objHalfDepth = (objBox.max.z - objBox.min.z) / 2

    switch (alignment) {
      case 'alignLeft': // x min
        newPosition.x = baseBox.min.x + (obj.position.x - objBox.min.x)
        break
      case 'alignRight': // x max
        newPosition.x = baseBox.max.x - (objBox.max.x - obj.position.x)
        break
      case 'alignTop': // z min
        newPosition.z = baseBox.min.z + (obj.position.z - objBox.min.z)
        break
      case 'alignBottom': // z max
        newPosition.z = baseBox.max.z - (objBox.max.z - obj.position.z)
        break
      case 'alignCenterX': // Snap to adjacent edge X
        if (deltaCenter.x > 0) {
          newPosition.x = baseBox.max.x + objHalfWidth
        } else {
          newPosition.x = baseBox.min.x - objHalfWidth
        }
        break
      case 'alignCenterZ': // Snap to adjacent edge Z
        if (deltaCenter.z > 0) {
          newPosition.z = baseBox.max.z + objHalfDepth
        } else {
          newPosition.z = baseBox.min.z - objHalfDepth
        }
        break
    }

    obj.position.set(newPosition.x, obj.position.y, newPosition.z)
    obj.updateMatrixWorld()

    if (comp.collider) {
      comp.collider.position.copy(newPosition)
      comp.collider.rotation.copy(obj.rotation) // Ensure rotation is synced if needed, though align usually doesn't rotate
      comp.collider.updateMatrixWorld()
    }
  })
}

/**
 * Distribute selected objects with fixed gap
 * @param {Array} selectedObjects
 * @param {string} distributionType - 'distributeHorizontal' or 'distributeVertical'
 * @param {number} gap
 * @param {Array} components
 */
export function distributeObjects(
  selectedObjects,
  distributionType,
  gap,
  components,
) {
  if (selectedObjects.length < 2) return

  const objects = selectedObjects.slice().map((obj) => {
    const box = getVisualBox(obj)
    return {
      obj,
      width: box.max.x - box.min.x,
      depth: box.max.z - box.min.z,
      center: box.getCenter(new THREE.Vector3()),
    }
  })

  if (distributionType === 'distributeHorizontal') {
    // Sort by x
    objects.sort((a, b) => a.center.x - b.center.x)

    const baseObject = selectedObjects[0]
    const baseIndex = objects.findIndex(o => o.obj === baseObject)
    const baseObjInSorted = objects[baseIndex]

    objects.splice(baseIndex, 1)
    objects.unshift(baseObjInSorted)

    let currentXCenter = baseObjInSorted.center.x

    for (let i = 1; i < objects.length; i++) {
      const prev = objects[i - 1]
      const curr = objects[i]

      const newCenter = currentXCenter + prev.width / 2 + gap + curr.width / 2
      const deltaX = newCenter - curr.center.x

      curr.obj.position.x += deltaX
      curr.obj.updateMatrixWorld()

      const comp = components.find(c => c.mesh === curr.obj)
      if (comp && comp.collider) {
        comp.collider.position.x += deltaX
        comp.collider.updateMatrixWorld()
      }

      currentXCenter = newCenter
    }
  } else if (distributionType === 'distributeVertical') {
    // Sort by z
    objects.sort((a, b) => a.center.z - b.center.z)

    const baseObject = selectedObjects[0]
    const baseIndex = objects.findIndex(o => o.obj === baseObject)
    const baseObjInSorted = objects[baseIndex]

    objects.splice(baseIndex, 1)
    objects.unshift(baseObjInSorted)

    let currentZCenter = baseObjInSorted.center.z

    for (let i = 1; i < objects.length; i++) {
      const prev = objects[i - 1]
      const curr = objects[i]

      const newCenter = currentZCenter + prev.depth / 2 + gap + curr.depth / 2
      const deltaZ = newCenter - curr.center.z

      curr.obj.position.z += deltaZ
      curr.obj.updateMatrixWorld()

      const comp = components.find(c => c.mesh === curr.obj)
      if (comp && comp.collider) {
        comp.collider.position.z += deltaZ
        comp.collider.updateMatrixWorld()
      }

      currentZCenter = newCenter
    }
  }
}
