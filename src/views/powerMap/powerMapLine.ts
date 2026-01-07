import type {
  Vector3,
} from 'three'
import {
  AdditiveBlending,
  CanvasTexture,
  CurvePath,
  Group,
  LineCurve3,
  Mesh,
  MeshBasicMaterial,
  Sprite,
  SpriteMaterial,
  TubeGeometry,
} from 'three'
import { Line2 } from 'three/examples/jsm/lines/Line2.js'
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { reactive } from 'vue'

export interface AddLineOptions {
  parent?: Group
  path: Vector3[]
  color: number
  resolution: { x: number, y: number }
  clickableObjects?: Array<any>
  linewidth?: number
}

const addLine = (options: AddLineOptions) => {
  const { parent, path, color, resolution, clickableObjects, linewidth } = options
  const geom = new LineGeometry()
  geom.setPositions(path.flatMap(p => [p.x, p.y, p.z]))

  const mat = new LineMaterial({
    color,
    linewidth: linewidth || 2,
    dashed: false,
    alphaToCoverage: true,
  })
  mat.resolution.set(resolution.x, resolution.y)

  const line = new Line2(geom, mat)
  line.computeLineDistances()

  if (parent) {
    parent.add(line)
  }
  if (clickableObjects) {
    clickableObjects.push(line)
  }
  return line
}

// 【修改点】：修改 CABLE_COLORS，增加状态 2 的定义
const CABLE_COLORS = {
  0: 0x52C41A, // 0: 正常 (绿色)
  1: 0xF5222D, // 1: 停电 (红色)
  2: 0xF5222D, // 2: 过载 (红色)
  [-1]: 0x808080, // -1: 无效 (灰色)
}
// const HIGHLIGHT_COLOR = 0x6C85F7

/**
 * @description 创建停电 "X" 标志的纹理
 * @returns 返回创建的 CanvasTexture 对象
 */
const createPowerOffTexture = (): CanvasTexture | null => {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  // 画一个红底圆
  ctx.fillStyle = '#f5222d'
  ctx.beginPath()
  ctx.arc(64, 64, 60, 0, Math.PI * 2)
  ctx.fill()

  // 在圆上画一个白色的 "X"
  ctx.strokeStyle = 'white'
  ctx.lineWidth = 12
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(32, 32)
  ctx.lineTo(96, 96)
  ctx.moveTo(96, 32)
  ctx.lineTo(32, 96)
  ctx.stroke()

  const texture = new CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

export interface ExternalCableOptions {
  id: string
  path: Vector3[]
  flowTexture: CanvasTexture
  specifications?: number
  radius?: number
}

const createExternalCable = (options: ExternalCableOptions) => {
  const HIGHLIGHT_THICKNESS_ADD = 0.5
  const HIGHLIGHT_COLOR = 0x6C85F7
  const LABEL_FONT_SIZE = 200
  const LABEL_SCALE_DIVISOR = 30
  const LABEL_OFFSET_Y = 3.0
  // 【新增点】：定义过载状态下线缆增大的厚度
  const OVERLOAD_THICKNESS_ADD = 1.0

  const { id, path, flowTexture, specifications, radius } = options
  const cableRadius = radius !== undefined ? radius : 0.6

  const cableGroup = new Group()

  const curve: CurvePath<Vector3> = new CurvePath()
  for (let i = 0; i < path.length - 1; i++) {
    const lineSegment = new LineCurve3(path[i], path[i + 1])
    curve.add(lineSegment)
  }

  const geometry = new TubeGeometry(curve, 200, cableRadius, 8, false)
  const material = new MeshBasicMaterial({ color: CABLE_COLORS[0] })
  const baseTube = new Mesh(geometry, material)
  baseTube.name = `cable-${id}`
  cableGroup.add(baseTube)

  const flowGeometry = new TubeGeometry(curve, 200, cableRadius + 0.1, 8, false)

  const uniqueFlowTexture = flowTexture.clone()
  uniqueFlowTexture.repeat.set(1, 1)
  uniqueFlowTexture.needsUpdate = true
  const flowMaterial = new MeshBasicMaterial({
    map: uniqueFlowTexture,
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
  const flowTube = new Mesh(flowGeometry, flowMaterial)
  flowTube.name = `flow-cable-${id}`
  cableGroup.add(flowTube)

  const highlightGeometry = new TubeGeometry(
    curve,
    200,
    cableRadius + HIGHLIGHT_THICKNESS_ADD,
    8,
    false,
  )
  const highlightMaterial = new MeshBasicMaterial({
    color: HIGHLIGHT_COLOR,
    transparent: true,
    opacity: 0.8,
    depthTest: false,
  })
  const highlightTube = new Mesh(highlightGeometry, highlightMaterial)
  highlightTube.name = `highlight-${id}`
  highlightTube.visible = false
  cableGroup.add(highlightTube)

  // 【新增点】：创建代表"过载"状态的加粗管道，默认不显示
  const overloadGeometry = new TubeGeometry(
    curve,
    200,
    cableRadius + OVERLOAD_THICKNESS_ADD,
    8,
    false,
  )
  const overloadMaterial = new MeshBasicMaterial({
    color: CABLE_COLORS[2], // 使用红色
    transparent: true,
    opacity: 0.7,
    depthTest: false,
  })
  const overloadTube = new Mesh(overloadGeometry, overloadMaterial)
  overloadTube.name = `overload-${id}`
  overloadTube.visible = false
  cableGroup.add(overloadTube)

  // 【新增点】：创建代表"停电"状态的 "X" 标志，默认不显示
  const powerOffTexture = createPowerOffTexture()
  const powerOffMaterial = new SpriteMaterial({ map: powerOffTexture, transparent: true })
  const powerOffSprite = new Sprite(powerOffMaterial)
  // 【核心修改点】：为 "X" 图标精灵添加一个唯一的名称
  powerOffSprite.name = `powerOff-${id}`
  powerOffSprite.scale.set(10, 10, 1)
  const middlePointForIcon = curve.getPoint(0.5)
  powerOffSprite.position.copy(middlePointForIcon)
  powerOffSprite.position.y += 8.0 // 向上偏移一点，避免与线缆重叠
  powerOffSprite.visible = false
  cableGroup.add(powerOffSprite)

  let labelSprite: Sprite | undefined
  if (specifications) {
    const labelText = `${specifications} mm²`
    const labelCanvas = document.createElement('canvas')
    const ctx = labelCanvas.getContext('2d')
    if (!ctx) return
    const padding = 15
    ctx.font = `bold ${LABEL_FONT_SIZE}px Arial`
    const textMetrics = ctx.measureText(labelText)
    labelCanvas.width = textMetrics.width + padding * 2
    labelCanvas.height = LABEL_FONT_SIZE + padding * 2
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.fillRect(0, 0, labelCanvas.width, labelCanvas.height)
    ctx.font = `bold ${LABEL_FONT_SIZE}px Arial`
    ctx.fillStyle = 'black'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(labelText, labelCanvas.width / 2, labelCanvas.height / 2)

    const labelTexture = new CanvasTexture(labelCanvas)
    const labelMaterial = new SpriteMaterial({ map: labelTexture, transparent: true })
    labelSprite = new Sprite(labelMaterial)
    labelSprite.scale.set(
      labelCanvas.width / LABEL_SCALE_DIVISOR,
      labelCanvas.height / LABEL_SCALE_DIVISOR,
      1.0,
    )
    labelSprite.name = `label-${id}`
    const middlePoint = curve.getPoint(0.9)
    labelSprite.position.copy(middlePoint)
    labelSprite.position.y += LABEL_OFFSET_Y
    cableGroup.add(labelSprite)
  }

  const cableController = {
    id,
    group: cableGroup,
    flowMaterial: flowTube.material,
    interactiveObjects: [baseTube, labelSprite].filter(Boolean),
    currentState: reactive({ status: -1 }),
    // 【核心修改点】：重写 updateState，使其可以独立处理多种告警状态
    updateState: (newState) => {
      // 从 newState 中解构出所有可能的状态标志
      const { status, hasOverload, hasPowerOff } = newState

      // 1. 根据主状态码 status 设置基础颜色 (这个逻辑不变)
      if (typeof status === 'number') {
        cableController.currentState.status = status
        const color = CABLE_COLORS[status] ?? CABLE_COLORS[-1]
        baseTube.material.color.set(color)
      }

      // 2. 根据 hasPowerOff 标志独立控制 "X" 图标的可见性
      //    即使在过载(status:2)的情况下，只要 hasPowerOff 为 true，"X"图标也会显示
      powerOffSprite.visible = hasPowerOff === true

      // 3. 根据 hasOverload 标志独立控制"过载"加粗效果的可见性
      overloadTube.visible = hasOverload === true
    },
    setHighlighted: (isHighlighted) => {
      highlightTube.visible = isHighlighted
    },
  }

  cableController.interactiveObjects.forEach((obj) => {
    obj!.userData.cableController = cableController
  })

  return cableController
}

export { addLine, CABLE_COLORS, createExternalCable }
