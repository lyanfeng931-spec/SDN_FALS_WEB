// materialUtils.js
// Material creation utilities for Three.js components with singleton caching and texture reuse.
import * as THREE from 'three'

/* --------------------------------------------------------------------------
 *  Material singletons – shared across the whole app.
 *  They are created lazily on first request to avoid unnecessary allocation.
 * -------------------------------------------------------------------------- */
let _solidMetalMaterial: Nullable<THREE.MeshStandardMaterial> = null
let _meshMaterialBase: Nullable<THREE.MeshStandardMaterial> = null // base material without texture (transparent 0.1)
let _handleMaterialBase: Nullable<THREE.MeshStandardMaterial> = null // bright handle material (shared for base & panel)

/**
 * Return a shared solid‑metal material used for cabinet frames, rails, etc.
 * The same instance is reused everywhere – no visual difference because the
 * material has no per‑object mutable state.
 */
export function getSolidMetalMaterial() {
  if (!_solidMetalMaterial) {
    _solidMetalMaterial = new THREE.MeshStandardMaterial({
      color: 0xAAAAAA,
      metalness: 0.9,
      roughness: 0.3,
      side: THREE.DoubleSide,
    })
  }
  return _solidMetalMaterial
}

/**
 * Return a mesh material for doors. If a texture is supplied we attach it as an
 * `alphaMap`; otherwise we reuse a cached transparent material.
 *
 * The function **does not** create a new material on every call – it either
 * returns the cached base material or a fresh clone when a texture is needed.
 */
export function getMeshMaterial(meshTexture = null) {
  // Base material (no texture) – shared singleton
  if (!meshTexture) {
    if (!_meshMaterialBase) {
      _meshMaterialBase = new THREE.MeshStandardMaterial({
        color: 0xAAAAAA,
        metalness: 0.9,
        roughness: 0.3,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.1,
      })
    }
    return _meshMaterialBase
  }

  // When a texture is required we create a *new* material because the texture
  // reference is unique.  This material is lightweight and will be disposed by
  // the component that created it (e.g., when the cabinet is destroyed).
  const doorMatProps = {
    color: 0xAAAAAA,
    metalness: 0.9,
    roughness: 0.3,
    side: THREE.DoubleSide,
    alphaMap: meshTexture,
    transparent: true,
    alphaTest: 0.01,
    opacity: 1,
  }
  return new THREE.MeshStandardMaterial(doorMatProps)
}

/**
 * Return a shared material for door handles (both base frame and panel).
 * The visual appearance is identical, so a single instance is sufficient.
 */
export function getHandleMaterial(_type = 'base') {
  if (!_handleMaterialBase) {
    _handleMaterialBase = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      metalness: 1.0,
      roughness: 0.05,
      side: THREE.DoubleSide,
    })
  }
  return _handleMaterialBase
}

/* --------------------------------------------------------------------------
 *  Canvas texture cache – avoid creating identical textures repeatedly.
 * -------------------------------------------------------------------------- */
const _canvasTextureCache = new Map() // key: `${text}|${fontSize}|${font}|${color}`

/**
 * Create (or reuse) a canvas texture from text.
 * The cache key includes the text content, font size, font family and colour.
 */
export function createCanvasTexture(text, fontSize, font, color) {
  const cacheKey = `${text}|${fontSize}|${font}|${color}`
  if (_canvasTextureCache.has(cacheKey)) {
    return _canvasTextureCache.get(cacheKey)
  }

  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')

  if (!context) {
    console.error('Failed to get 2D context for canvas texture')
    return null
  }

  const RESOLUTION_SCALE = 4 // texture resolution multiplier
  const EFFECTIVE_FONT_SIZE = fontSize * RESOLUTION_SCALE

  // temporary font for measuring
  const tempFontString = `normal 400 ${EFFECTIVE_FONT_SIZE}px "${font}", sans-serif`
  context.font = tempFontString

  const textMetrics = context.measureText(text)
  const textWidth = textMetrics.width
  const verticalPadding = EFFECTIVE_FONT_SIZE * 0.25
  const canvasWidth = textWidth + verticalPadding
  const canvasHeight = EFFECTIVE_FONT_SIZE + verticalPadding

  canvas.width = canvasWidth
  canvas.height = canvasHeight

  const finalFontString = `normal 400 ${EFFECTIVE_FONT_SIZE}px "${font}", sans-serif`
  context.font = finalFontString
  context.fillStyle = color
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(text, canvasWidth / 2, canvasHeight / 2)

  const texture = new THREE.CanvasTexture(canvas)
  texture.minFilter = THREE.LinearFilter // 🚀 [高清优化] 防止远处模糊
  texture.needsUpdate = true

  _canvasTextureCache.set(cacheKey, texture)
  return texture
}
