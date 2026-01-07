import * as THREE from 'three'
import { Text } from 'troika-three-text'

// 🎨 画布配置
// const CANVAS_WIDTH = 512
// const CANVAS_HEIGHT = 128
// const FONT_SIZE = 40
const BORDER_WIDTH = 4
const BORDER_RADIUS = 20

// 🛠️ 创建背景纹理 (仅背景和圆点，不含文字)
function createSensorBackgroundTexture(type, data: any = {}) {
  // 获取设备像素比（高清屏适配）
  const dpr = 4.0 // 🚀 [高清优化] 强制使用高倍率 (4.0) 以确保清晰度

  // 1. 预测算内容大小（逻辑尺寸）
  const tempCtx = document.createElement('canvas').getContext('2d')
  if (!tempCtx) {
    throw new Error('无法创建2D绘图上下文')
  }
  const FONT_SIZE = 48
  const DOT_RADIUS = 18
  const PADDING_X = 30
  const PADDING_Y = 25
  const LINE_HEIGHT = 60
  const DOT_SPACING = 15

  tempCtx.font = `bold ${FONT_SIZE}px Arial, sans-serif`

  let contentWidth = 0
  let contentHeight = 0

  // 预估文字宽度以确定背景大小
  if (type === 'TempHumidity') {
    // 两行布局
    const temp = data.temperature !== undefined ? data.temperature : '--'
    const hum = data.humidity !== undefined ? data.humidity : '--'
    const tempText = `温度: ${temp}℃`
    const humText = `湿度: ${hum}%`

    const tempWidth
      = tempCtx.measureText(tempText).width + DOT_SPACING + DOT_RADIUS * 2
    const humWidth
      = tempCtx.measureText(humText).width + DOT_SPACING + DOT_RADIUS * 2

    contentWidth = Math.max(tempWidth, humWidth)
    contentHeight = LINE_HEIGHT * 2
  } else if (type === 'Smoke') {
    const text = '烟雾'
    contentWidth
      = tempCtx.measureText(text).width + DOT_SPACING + DOT_RADIUS * 2
    contentHeight = LINE_HEIGHT
  } else if (type === 'Water') {
    const text = '水浸'
    contentWidth
      = tempCtx.measureText(text).width + DOT_SPACING + DOT_RADIUS * 2
    contentHeight = LINE_HEIGHT
  }

  // 2. 创建画布（逻辑尺寸）
  const logicWidth = Math.ceil(contentWidth + PADDING_X * 2)
  const logicHeight = Math.ceil(contentHeight + PADDING_Y * 2)

  // 3. 应用 DPR 缩放（物理像素）
  const canvas = document.createElement('canvas')
  canvas.width = logicWidth * dpr
  canvas.height = logicHeight * dpr
  canvas.style.width = `${logicWidth}px`
  canvas.style.height = `${logicHeight}px`

  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('无法创建2D绘图上下文')
  }

  // 4. 缩放绘图上下文以适配 DPR
  context.scale(dpr, dpr)

  // 5. 绘制背景
  let isAlarm = false
  if (type === 'TempHumidity') {
    if (data.tempStatus === 'alarm' || data.humStatus === 'alarm') {
      isAlarm = true
    }
  } else if (type === 'Smoke' || type === 'Water') {
    if (data.status === 'alarm') {
      isAlarm = true
    }
  }

  context.fillStyle = isAlarm ? 'rgba(139, 0, 0, 0.95)' : 'rgba(0, 0, 0, 0.95)'
  context.beginPath()
  context.roundRect(0, 0, logicWidth, logicHeight, BORDER_RADIUS)
  context.fill()

  // 6. 绘制边框
  context.strokeStyle = '#ffffff'
  context.lineWidth = BORDER_WIDTH
  context.stroke()

  // 绘制圆点函数
  const drawDot = (x, y, color) => {
    context.beginPath()
    context.arc(x, y, DOT_RADIUS, 0, Math.PI * 2)
    context.fillStyle = color
    context.fill()
  }

  const startX = PADDING_X
  const startY = PADDING_Y

  // 仅绘制圆点，文字交给 Troika Text
  if (type === 'TempHumidity') {
    // 第一行：温度圆点
    const temp = data.temperature !== undefined ? data.temperature : '--'
    const tempText = `温度: ${temp}℃`
    const tempY = startY + LINE_HEIGHT / 2
    const tempTextWidth = tempCtx.measureText(tempText).width
    const tempDotX = startX + tempTextWidth + DOT_SPACING + DOT_RADIUS
    const tempColor = data.tempStatus === 'alarm' ? '#ff4d4f' : '#52c41a'
    drawDot(tempDotX, tempY, tempColor)

    // 第二行：湿度圆点
    const hum = data.humidity !== undefined ? data.humidity : '--'
    const humText = `湿度: ${hum}%`
    const humY = startY + LINE_HEIGHT + LINE_HEIGHT / 2
    const humTextWidth = tempCtx.measureText(humText).width
    const humDotX = startX + humTextWidth + DOT_SPACING + DOT_RADIUS
    const humColor = data.humStatus === 'alarm' ? '#ff4d4f' : '#52c41a'
    drawDot(humDotX, humY, humColor)
  } else if (type === 'Smoke') {
    const text = '烟雾'
    const y = startY + LINE_HEIGHT / 2
    const textWidth = tempCtx.measureText(text).width
    const dotX = startX + textWidth + DOT_SPACING + DOT_RADIUS
    const color = data.status === 'alarm' ? '#ff4d4f' : '#52c41a'
    drawDot(dotX, y, color)
  } else if (type === 'Water') {
    const text = '水浸'
    const y = startY + LINE_HEIGHT / 2
    const textWidth = tempCtx.measureText(text).width
    const dotX = startX + textWidth + DOT_SPACING + DOT_RADIUS
    const color = data.status === 'alarm' ? '#ff4d4f' : '#52c41a'
    drawDot(dotX, y, color)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.minFilter = THREE.LinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.needsUpdate = true

  // 返回纹理和布局信息
  texture.userData = {
    aspectRatio: logicWidth / logicHeight,
    width: logicWidth,
    height: logicHeight,
    paddingX: PADDING_X,
    paddingY: PADDING_Y,
    lineHeight: LINE_HEIGHT,
  }

  return texture
}

// 📦 创建 Sensor Group (背景 Mesh + Troika Text)
function createSensorGroup(type, data) {
  const group = new THREE.Group()
  group.userData.isSensorGroup = true

  // 1. 创建背景 Mesh
  const texture = createSensorBackgroundTexture(type, data)
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity: 1.0, // 🚀 [修复] 设置完全不透明，由纹理控制透明度
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    alphaTest: 0.01, // 🚀 [修复] 添加 alphaTest 避免透明度问题
  })

  const aspectRatio = texture.userData.aspectRatio
  const baseHeight = type === 'TempHumidity' ? 0.6 : 0.35
  const width = baseHeight * aspectRatio

  const bgGeometry = new THREE.PlaneGeometry(width, baseHeight)
  const bgMesh = new THREE.Mesh(bgGeometry, material)
  bgMesh.name = 'SensorBackground'
  group.add(bgMesh)

  // 2. 创建文字对象
  // 计算文字缩放比例: 3D高度 / Canvas逻辑高度
  const scaleY = baseHeight / texture.userData.height
  const fontSize = 48 * scaleY // 48是Canvas中的字号
  const startX = -width / 2 + texture.userData.paddingX * scaleY
  const startY = baseHeight / 2 - texture.userData.paddingY * scaleY // 从顶部开始
  const lineHeight = texture.userData.lineHeight * scaleY

  // 🚀 [修复] 垂直居中修正系数
  const VERTICAL_FIX = fontSize * 0.1

  if (type === 'TempHumidity') {
    // 温度文字
    const tempText = new Text()
    tempText.text = `温度: ${
      data.temperature !== undefined ? data.temperature : '--'
    }℃`
    tempText.fontSize = fontSize
    tempText.color = 0xFFFFFF
    // 🚀 [修复] 调整Y坐标计算，确保与圆点对齐
    // Canvas中文字基线是middle，圆点也是居中绘制
    // Troika Text anchorY="middle"
    // 第一行中心Y: startY - lineHeight/2
    tempText.position.set(startX, startY - lineHeight / 2 + VERTICAL_FIX, 0.01)
    tempText.anchorX = 'left'
    tempText.anchorY = 'middle'
    tempText.name = 'TempText'
    group.add(tempText)

    // 湿度文字
    const humText = new Text()
    humText.text = `湿度: ${
      data.humidity !== undefined ? data.humidity : '--'
    }%`
    humText.fontSize = fontSize
    humText.color = 0xFFFFFF
    // 第二行中心Y: startY - lineHeight * 1.5
    humText.position.set(
      startX,
      startY - lineHeight * 1.5 + VERTICAL_FIX,
      0.01,
    )
    humText.anchorX = 'left'
    humText.anchorY = 'middle'
    humText.name = 'HumText'
    group.add(humText)

    // 同步
    tempText.sync()
    humText.sync()

    // 🚀 [修复] 通知场景重绘
    tempText.addEventListener('synccomplete', () => {
      window.dispatchEvent(new CustomEvent('scene-needs-render'))
    })
    humText.addEventListener('synccomplete', () => {
      window.dispatchEvent(new CustomEvent('scene-needs-render'))
    })
  } else {
    // 烟雾/水浸文字
    const label = type === 'Smoke' ? '烟雾' : '水浸'
    const textObj = new Text()
    textObj.text = label
    textObj.fontSize = fontSize
    textObj.color = 0xFFFFFF
    // 单行中心Y: startY - lineHeight/2
    textObj.position.set(startX, startY - lineHeight / 2 + VERTICAL_FIX, 0.01)
    textObj.anchorX = 'left'
    textObj.anchorY = 'middle'
    textObj.name = 'StatusText'
    group.add(textObj)

    textObj.sync()

    // 🚀 [修复] 通知场景重绘
    textObj.addEventListener('synccomplete', () => {
      window.dispatchEvent(new CustomEvent('scene-needs-render'))
    })
  }

  // 🚀 [移除] 不在这里设置 onBeforeRender，改为在 wrapperGroup 上设置

  return group
}

// 🏭 通用创建函数
export function createComponentSensor(config, type) {
  const wrapperGroup = new THREE.Group() // 外层容器用于定位

  // 初始数据
  const initialData = {
    temperature: 26.4,
    humidity: 44.5,
    tempStatus: 'normal',
    humStatus: 'normal',
    status: 'normal',
    ...config.props,
  }

  // 1. 创建内容组
  const contentGroup = createSensorGroup(type, initialData)
  contentGroup.userData.isSensorContent = true
  wrapperGroup.add(contentGroup)

  // 2. 设置位置
  const { x, y, z } = config.position

  // 3. 应用高度规则 (绝对高度)
  if (type === 'TempHumidity' || type === 'Smoke') {
    wrapperGroup.position.set(x, 3.0, z) // 固定高度 3米
  } else if (type === 'Water') {
    wrapperGroup.position.set(x, 0.15, z) // 水浸略高于地板
  } else {
    wrapperGroup.position.set(x, y, z)
  }

  // 4. 用户数据
  wrapperGroup.userData.id = config.id
  wrapperGroup.userData.componentType = `${type}Sensor`
  wrapperGroup.userData.needsBillboard = true // 🚀 [关键修复] 标记需要 billboard 效果

  // 🚀 [移除] 不使用 onBeforeRender，改为在 animate 中手动更新

  // 5. 更新逻辑
  wrapperGroup.userData.updateData = (newData) => {
    // 更新背景纹理 (颜色/圆点变化)
    const bgMesh: any = contentGroup.getObjectByName('SensorBackground')
    if (bgMesh) {
      const newTexture = createSensorBackgroundTexture(type, newData)
      if (bgMesh.material.map) bgMesh.material.map.dispose()
      bgMesh.material.map = newTexture
      bgMesh.material.needsUpdate = true
    }

    // 更新文字内容
    if (type === 'TempHumidity') {
      const tempText: any = contentGroup.getObjectByName('TempText')
      const humText: any = contentGroup.getObjectByName('HumText')
      if (tempText) {
        tempText.text = `温度: ${
          newData.temperature !== undefined ? newData.temperature : '--'
        }℃`
        tempText.sync()
      }
      if (humText) {
        humText.text = `湿度: ${
          newData.humidity !== undefined ? newData.humidity : '--'
        }%`
        humText.sync()
      }
    } else {
      // 烟雾/水浸文字内容不变，无需更新
    }
  }

  // 6. 添加不可见的碰撞盒以便于选择
  // 获取背景 Mesh 的尺寸
  const bgMesh: any = contentGroup.getObjectByName('SensorBackground')
  if (bgMesh) {
    const width = bgMesh.geometry.parameters.width
    const height = bgMesh.geometry.parameters.height
    const boxGeometry = new THREE.BoxGeometry(width, height, 0.1)
    const boxMaterial = new THREE.MeshBasicMaterial({
      visible: false,
      transparent: true,
      opacity: 0,
    })
    const collisionBox = new THREE.Mesh(boxGeometry, boxMaterial)
    collisionBox.userData.isSensorCollider = true
    // 碰撞盒也需要 Billboard 吗？
    // 如果碰撞盒在 wrapperGroup 中，它不会自动旋转。
    // 应该把它放在 contentGroup 中，随内容一起旋转。
    contentGroup.add(collisionBox)
  }

  return wrapperGroup
}

// 🖼️ 预览 Mesh (用于 Drawer)
export function createSensorPreviewMesh(type) {
  // 预览时不需要复杂的 Troika Text，直接用 Canvas 渲染完整纹理即可 (简单起见)
  // 或者复用 createSensorGroup，但不需要 onBeforeRender
  const data = {
    temperature: 26.4,
    humidity: 44.5,
    tempStatus: 'normal',
    humStatus: 'normal',
    status: 'normal',
  }

  const group = createSensorGroup(type, data)
  // 预览时不需要 billboard 效果

  return group
}
