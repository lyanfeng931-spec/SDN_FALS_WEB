import * as THREE from 'three'
import { Text } from 'troika-three-text'

export function createComponentTextLabel(config) {
  const {
    id,
    position = { x: 0, y: 0, z: 0 },
    rotation = { x: 0, y: 0, z: 0 },
    props = {},
  } = config

  const textContent = props.text || 'Text'
  const color = props.color || '#8B4513'
  const fontSizeScale = props.fontSize || 1.0 // Scale factor

  const group = new THREE.Group()
  group.name = 'TextLabelComponent'
  group.userData.componentId = id
  group.userData.componentType = 'TextLabel'

  // 🚀 [高清优化] 使用 Troika Text 替代 Canvas Texture
  const textObj = new Text()
  textObj.text = textContent
  textObj.fontSize = 0.25 * fontSizeScale // 🚀 [调整] 减小基础字号 0.5 -> 0.25
  textObj.color = color
  textObj.anchorX = 'center'
  textObj.anchorY = 'middle'
  textObj.rotation.x = -Math.PI / 2 // 平躺在地板上

  // 🚀 [修复闪烁] 添加微小偏移
  const idHash = id
    ? id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    : 0
  const microOffset = (idHash % 100) * 0.0001
  textObj.position.y = -1.0 + 0.02 + microOffset

  // 同步更新
  textObj.sync()

  // 🚀 [修复] 通知场景重绘
  textObj.addEventListener('synccomplete', () => {
    window.dispatchEvent(new CustomEvent('scene-needs-render'))
  })

  group.add(textObj)

  // 🚀 [增大选择区域] 增大hitBox尺寸
  // 由于 Text 是异步加载的，我们需要估算一个尺寸，或者在 sync 后更新
  // 这里先给一个估算尺寸，或者使用透明平面
  // 简单起见，我们创建一个足够大的透明平面作为 HitBox
  const estimatedWidth = textContent.length * textObj.fontSize * 0.6 // 粗略估算
  const estimatedHeight = textObj.fontSize

  const HIT_BOX_SCALE = 3.0
  const hitBoxGeo = new THREE.PlaneGeometry(
    estimatedWidth * HIT_BOX_SCALE,
    estimatedHeight * HIT_BOX_SCALE,
  )
  const hitBoxMat = new THREE.MeshBasicMaterial({
    visible: false,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0,
  })
  const hitBox = new THREE.Mesh(hitBoxGeo, hitBoxMat)
  hitBox.rotation.x = -Math.PI / 2
  hitBox.position.y = -1.0 + 0.02 + microOffset
  hitBox.userData.isHitBox = true
  group.add(hitBox)

  // 监听 Text 更新以调整 HitBox (可选，如果需要精确 HitBox)
  textObj.addEventListener('synccomplete', () => {
    // 获取实际包围盒
    // const bbox = new THREE.Box3().setFromObject(textObj);
    // ... 可以根据 bbox 更新 hitBox 尺寸
    // 暂时保持估算，性能更好
  })

  group.position.set(position.x, position.y + 1.0, position.z)
  group.rotation.set(rotation.x, rotation.y, rotation.z)

  // Store update function
  group.userData.updateText = (newText) => {
    textObj.text = newText
    textObj.sync()

    // 更新 HitBox 尺寸
    const newWidth = newText.length * textObj.fontSize * 0.6
    hitBox.geometry.dispose()
    hitBox.geometry = new THREE.PlaneGeometry(
      newWidth * HIT_BOX_SCALE,
      estimatedHeight * HIT_BOX_SCALE,
    )
  }

  return group
}

export function createTextLabelPreviewMesh() {
  const group = new THREE.Group()

  const textObj = new Text()
  textObj.text = 'Text'
  textObj.fontSize = 0.5
  textObj.color = '#8B4513'
  textObj.anchorX = 'center'
  textObj.anchorY = 'middle'
  // 预览时直立显示
  textObj.sync()

  group.add(textObj)
  return group
}
