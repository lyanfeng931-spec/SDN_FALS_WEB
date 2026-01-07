/*
 * @Author: Sakya Hon hasyou@outlook.com
 * @Date: 2025-11-06 09:47:38
 * @LastEditors: Sakya Hon hasyou@outlook.com
 * @LastEditTime: 2025-11-06 09:48:53
 * @FilePath: /three/src/components/ComponentLights.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// ComponentLights.js
import * as THREE from 'three'

export function createLights(scene) {
  // 1. 环境光 (Ambient Light): 提供基础亮度，确保阴影不会完全死黑
  // 强度适度提高到 0.8
  const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.8)
  scene.add(ambientLight)

  // 2. 主方向光 (Directional Light): 模拟太阳光，提供清晰的阴影和体积感
  // 强度大幅提高到 1.5，以弥补移除其他光源后的亮度损失
  const directionalLight = new THREE.DirectionalLight(0xFFFFFF, 3)
  directionalLight.position.set(10, 15, 10)
  directionalLight.castShadow = true

  // 阴影配置优化 (保持高质量柔和阴影)
  directionalLight.shadow.mapSize.set(2048, 2048)
  directionalLight.shadow.bias = -0.0008
  directionalLight.shadow.radius = 8

  // 调整阴影摄像机范围
  const d = 15
  directionalLight.shadow.camera.left = -d
  directionalLight.shadow.camera.right = d
  directionalLight.shadow.camera.top = d
  directionalLight.shadow.camera.bottom = -d
  directionalLight.shadow.camera.near = 0.1
  directionalLight.shadow.camera.far = 40

  scene.add(directionalLight)
}
