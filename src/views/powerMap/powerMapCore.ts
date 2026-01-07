/**
 * @description: Three.js 核心场景管理模块。负责初始化场景、相机、渲染器、控制器、光照、地面等。
 * @dependency: three.js, OrbitControls, CSS3DRenderer
 */
import {
  AmbientLight,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  Line,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { CSS3DRenderer } from 'three/examples/jsm/renderers/CSS3DRenderer.js'

export interface PowerMapCore {
  renderer: WebGLRenderer
  cssRenderer: CSS3DRenderer
  scene: Scene
  camera: PerspectiveCamera
  controls: OrbitControls
  container?: HTMLElement | null
}

/**
 * @description 生成网格纹理的辅助函数
 * @param bg - 背景颜色
 * @param lc - 线条颜色
 * @param size - 网格单元大小
 * @returns 返回创建的纹理对象
 */
const generateGridTexture = (bg: string, lc: string, size: number): CanvasTexture | null => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size * 16
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return null
  }

  ctx.fillStyle = bg
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = lc
  ctx.lineWidth = 2
  const offset = ctx.lineWidth % 2 === 0 ? 0 : 0.5
  ctx.strokeRect(offset, offset, canvas.width - ctx.lineWidth, canvas.height - ctx.lineWidth)

  const texture = new CanvasTexture(canvas)
  texture.needsUpdate = true
  texture.wrapS = texture.wrapT = RepeatWrapping
  return texture
}

/**
 * @description 初始化 Three.js 核心组件
 * @param container - 用于挂载渲染器的 DOM 容器
 * @returns 返回一个包含所有核心 Three.js 对象和控制函数的对象
 */
const initCore = (container: HTMLElement): PowerMapCore => {
  const width = container.clientWidth
  const height = container.clientHeight

  // 创建场景
  const scene = new Scene()
  scene.background = new Color(0x0A264C)
  scene.position.x -= 400 // 调整场景整体位置
  scene.position.y += 100

  // 创建透视相机
  const camera = new PerspectiveCamera(45, width / height, 1, 3000)
  const fovRad = (45 * Math.PI) / 180
  camera.position.set(200, 400, height / 3 / (2 * Math.tan(fovRad / 2)) + 250)
  camera.lookAt(0, 0, 0)

  // 初始化 WebGL 渲染器 (用于渲染 3D 模型)
  const renderer = new WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(width, height)
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.domElement.style.position = 'absolute'
  renderer.domElement.style.top = '0'
  renderer.domElement.style.zIndex = '1' // 3D 层在下
  container.appendChild(renderer.domElement)

  // 初始化 CSS3D 渲染器 (用于渲染 Vue 组件等 HTML 元素)
  const cssRenderer = new CSS3DRenderer()
  cssRenderer.setSize(width, height)
  cssRenderer.domElement.style.position = 'absolute'
  cssRenderer.domElement.style.top = '0'
  cssRenderer.domElement.style.zIndex = '2' // HTML 层在上，可交互
  container.appendChild(cssRenderer.domElement)

  // 初始化轨道控制器，注意需要作用在 CSS 渲染器的 DOM 元素上以捕获事件
  const controls = new OrbitControls(camera, cssRenderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.05

  // 添加光照
  scene.add(new AmbientLight(0xF5F7FA, 0.7)) // 环境光
  const dirLight = new DirectionalLight(0xF5F7FA, 0.6) // 平行光
  dirLight.position.set(100, 200, 200)
  scene.add(dirLight)

  // 创建地面网格平面
  const texture = generateGridTexture('#cccbc8', '#00668c', 15)
  if (texture) {
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.repeat.set(1400 / 15, 800 / 15)
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
    const plane = new Mesh(
      new PlaneGeometry(1400, 800),
      new MeshBasicMaterial({ map: texture, side: DoubleSide }),
    )
    plane.position.set(350, 0, 0)
    plane.rotation.x = -Math.PI / 2 // 将平面放平
    scene.add(plane)
  }

  // 返回所有创建的核心对象
  return { scene, camera, renderer, cssRenderer, controls }
}

/**
 * @description: 处理窗口大小变更
 * @param core - 包含核心 Three.js 对象的集合
 */
const handleResize = (core: PowerMapCore) => {
  const { camera, renderer, cssRenderer, container } = core
  if (!container || !renderer || !camera) return

  const width = container.clientWidth
  const height = container.clientHeight

  if (width > 0 && height > 0) {
    renderer.setSize(width, height)
    cssRenderer.setSize(width, height)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
}

/**
 * @description 销毁资源，释放内存
 * @param core - 包含核心 Three.js 对象的集合
 */
const disposeCore = (core: PowerMapCore) => {
  const { renderer, cssRenderer, scene } = core
  renderer.setAnimationLoop(null)
  renderer.dispose()

  if (cssRenderer && cssRenderer.domElement.parentNode) {
    cssRenderer.domElement.parentNode.removeChild(cssRenderer.domElement)
  }

  // 遍历并销毁场景中所有对象的几何体和材质
  scene.traverse((object) => {
    if (object instanceof Mesh || object instanceof Line) {
      const geometry = object.geometry
      if (geometry) geometry.dispose()

      const material = object.material

      if (Array.isArray(material)) {
        material.forEach((mat) => {
          if ('map' in mat && mat.map) mat.map.dispose()
          mat.dispose()
        })
      } else {
        if ('map' in material && material.map) material.map.dispose()
        material.dispose()
      }
    }
  })

  while (scene.children.length > 0) {
    scene.remove(scene.children[0])
  }
}

export { disposeCore, handleResize, initCore }
