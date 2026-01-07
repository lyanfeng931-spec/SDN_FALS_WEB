import * as TWEEN from '@tweenjs/tween.js'
// sceneSerializationUtils.js
// Scene configuration serialization and camera management utilities
import * as THREE from 'three'

/**
 * Serialize components array to JSON format
 * @param {Array} components - Components array
 * @returns {Array} Serialized components
 */
export function serializeComponents(components) {
  return components
    .map((comp) => {
      if (comp.type === 'Floor') {
        return {
          id: comp.id,
          type: comp.type,
          props: comp.props,
        }
      }
      if (!comp.mesh) return null

      const position = {
        x: comp.mesh.position.x,
        y: comp.mesh.position.y,
        z: comp.mesh.position.z,
      }

      // Adjust Y position for certain component types
      if (
        comp.type === 'Rack'
        || comp.type === 'LeftDoor'
        || comp.type === 'RightDoor'
        || comp.type === 'Wall'
      ) {
        position.y -= 1.0
      }

      return {
        id: comp.id,
        type: comp.type,
        position,
        rotation: {
          x: comp.mesh.rotation.x,
          y: comp.mesh.rotation.y,
          z: comp.mesh.rotation.z,
        },
        props: comp.props,
      }
    })
    .filter(c => c !== null)
}

/**
 * Get current camera settings
 * @param {THREE.Camera} camera - Camera
 * @param {OrbitControls} controls - OrbitControls
 * @returns {object | null} Camera settings
 */
export function getCurrentCameraSettings(camera, controls) {
  if (!camera || !controls) {
    return null
  }
  return {
    position: camera.position.clone(),
    target: controls.target.clone(),
    zoom: camera.zoom,
  }
}

/**
 * Apply camera settings with animation
 * @param {THREE.Camera} camera - Camera
 * @param {OrbitControls} controls - OrbitControls
 * @param {object} settings - Camera settings
 * @param {TWEEN.Group} tweenGroup - TWEEN group
 */
export function applyCameraSettings(camera, controls, settings, tweenGroup) {
  if (!settings || !controls || !camera) return

  const { distance, polarAngle, azimuthalAngle, position, target } = settings

  let targetPos, targetTarget

  if (
    distance !== undefined
    && polarAngle !== undefined
    && azimuthalAngle !== undefined
  ) {
    // Calculate target position based on spherical coordinates
    const spherical = new THREE.Spherical(
      distance,
      polarAngle,
      azimuthalAngle,
    )

    const offset = new THREE.Vector3().setFromSpherical(spherical)

    // Calculate new camera position (assuming target is 0,0,0)
    targetPos = offset.clone()
    targetTarget = new THREE.Vector3(0, 0, 0)
  } else if (position && target) {
    targetPos = position.clone()
    targetTarget = target.clone()
  } else {
    return // No valid settings
  }

  // Animate camera position and target
  const startPos = camera.position.clone()
  const startTarget = controls.target.clone()

  new TWEEN.Tween(startPos, tweenGroup)
    .to(targetPos, 1500) // Longer duration for initial load smoothness
    .easing(TWEEN.Easing.Cubic.Out)
    .onUpdate(() => {
      camera.position.copy(startPos)
    })
    .start()

  new TWEEN.Tween(startTarget, tweenGroup)
    .to(targetTarget, 1500)
    .easing(TWEEN.Easing.Cubic.Out)
    .onUpdate(() => {
      controls.target.copy(startTarget)
      controls.update()
    })
    .start()
}
