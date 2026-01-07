import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
/**
 * @description: 3D模型管理模块。负责定义模型资源、预加载、获取模型元数据（如缩放、名称）。
 * @dependency: three.js, GLTFLoader, DRACOLoader
 */
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// 存放预加载后的模型缓存
const cachedModels = {}

/**
 * @description: 定义需要预加载的模型列表
 * @property {string} key - 模型的唯一标识符
 * @property {string} path - 模型的相对路径
 */
const modelsToLoad = [
  { key: 'acrack', path: '/models/acrack_compressed.glb' },
  { key: 'ATS', path: '/models/ATS_compressed.glb' },
  { key: 'acswitch', path: '/models/acswitch_compressed.glb' },
  { key: 'dcswitch', path: '/models/dcswitch_compressed.glb' },
  { key: 'batfuse', path: '/models/batfuse_compressed.glb' },
  { key: 'bat', path: '/models/bat_compressed.glb' },
  { key: 'dc', path: '/models/dc_compressed.glb' },
]

/**
 * @description: 异步预加载所有在 `modelsToLoad` 中定义的 3D 模型
 * @param {Function} onProgress - 可选的进度回调函数 (percent: number) => void
 * @returns {Promise<object>} 返回一个包含所有已加载模型的缓存对象
 */
const preloadModels = async (onProgress?: (percent: number, modelName: string) => void) => {
  // 初始化 Draco 解码器
  const dracoLoader = new DRACOLoader()
  dracoLoader.setDecoderPath('./models/draco/') // 设置解码器库的路径
  const loader = new GLTFLoader().setDRACOLoader(dracoLoader)

  const total = modelsToLoad.length
  let loaded = 0

  // 使用 Promise.all 并行加载所有模型，以提高效率
  await Promise.all(
    modelsToLoad.map(
      model =>
        new Promise((resolve, reject) => {
          loader.load(
            model.path,
            (gltf) => {
              cachedModels[model.key] = gltf.scene // 将加载到的场景存入缓存
              loaded++
              if (onProgress) {
                const percent = Math.floor((loaded / total) * 100)
                onProgress(percent, model.key)
              }
              resolve(null)
            },
            undefined, // onProgress 回调，这里省略
            (error) => {
              console.error(`模型加载失败: ${model.path}`, error)
              reject(error)
            },
          )
        }),
    ),
  )
  return cachedModels // 返回填充好的缓存对象
}

/**
 * @description: 根据模型类型 (modelKey) 获取其在场景中应用的缩放比例
 * @param {string} modelKey - 模型的唯一标识符
 * @returns {number[]} 一个包含 [x, y, z] 缩放值的数组
 */
const getModelScale = (modelKey) => {
  switch (modelKey) {
    case 'acrack':
      return [45, 45, 45]
    case 'ATS':
      return [45, 45, 45]
    case 'acswitch':
      return [20, 12, 20]
    case 'rec':
      return [20, 30, 30]
    case 'dcswitch':
      return [10, 10, 15]
    case 'batfuse':
      return [10, 10, 10]
    case 'bat':
      return [45, 45, 45]
    case 'dc':
      return [80, 40, 40]
    case 'pdu':
      return [12, 14, 12]
    case 'load':
      return [20, 20, 20]
    default:
      return [1, 1, 1] // 默认缩放比例
  }
}

/**
 * @description: 根据模型类型 (modelType) 获取其对应的中文显示名称
 * @param {string} modelType - 模型的唯一标识符
 * @returns {string} 模型的中文名称
 */
const getModelDisplayName = (modelType) => {
  const nameMap = {
    acrack: '交流配电屏',
    ATS: '自动转换开关',
    acswitch: '交流开关',
    rec: '整流模块',
    dcswitch: '直流开关',
    batfuse: '电池熔丝',
    bat: '蓄电池组',
    dc: '直流配电屏',
    pdu: '配电单元',
    load: '负载设备',
  }
  return nameMap[modelType] || modelType // 如果未找到，则返回原始类型名
}

// 导出模块接口
export { getModelDisplayName, getModelScale, preloadModels }
