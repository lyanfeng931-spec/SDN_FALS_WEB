<script setup lang="ts">
import { UploadOutlined } from '@ant-design/icons-vue'
import { message, Tooltip } from 'ant-design-vue'
import { onMounted, ref } from 'vue'
import { saveWebFile } from '@/api/econf/econf'
import { editTreeNode } from '@/api/sys/graphtree'
import { ErrorHandle } from '@/common/common'

const props = defineProps<{
  nodeInfo: any
}>()

// 缩放和平移状态
const scale = ref(1)
const translateX = ref(0)
const translateY = ref(0)

// 缩放范围限制
const minScale = 0.1
const maxScale = 5

// SVG图片URL
const imageUrl = ref('')
const isLoading = ref(false)

// 白色背景切换
const whiteBackground = ref(false)

// 拖拽状态
let isDragging = false
let startX = 0
let startY = 0

// 文件输入引用
const fileInput = ref<HTMLInputElement | null>(null)

// 加载需要授权的图片
async function loadImageWithAuth(svgFileName: string) {
  try {
    // 直接访问文件路径
    const response = await fetch(`/eagle/${svgFileName}`, {
      headers: {
        Authorization: localStorage.getItem('token') || '',
      },
    })

    if (!response.ok) {
      throw new Error('加载图片失败')
    }

    const blob = await response.blob()
    return URL.createObjectURL(blob)
  }
  catch (err) {
    console.error('加载图片错误:', err)
    return ''
  }
}

// 组件初始化时加载SVG图片
onMounted(async () => {
  const svgFileName = props.nodeInfo?.TreeNodeDisplayTypeData?.SvgFileName
  if (svgFileName) {
    imageUrl.value = await loadImageWithAuth(svgFileName)
  }
})

// 缩放操作
function zoomIn() {
  scale.value = Math.min(scale.value * 1.2, maxScale)
}

function zoomOut() {
  scale.value = Math.max(scale.value / 1.2, minScale)
}

function resetZoom() {
  scale.value = 1
  translateX.value = 0
  translateY.value = 0
}

// 鼠标拖拽平移
function handleMouseDown(e: MouseEvent) {
  isDragging = true
  startX = e.clientX - translateX.value
  startY = e.clientY - translateY.value
}

function handleMouseMove(e: MouseEvent) {
  if (!isDragging) return
  translateX.value = e.clientX - startX
  translateY.value = e.clientY - startY
}

function handleMouseUp() {
  isDragging = false
}

// 滚轮缩放
function handleWheel(e: WheelEvent) {
  e.preventDefault()
  const delta = e.deltaY > 0 ? 0.9 : 1.1
  scale.value = Math.max(minScale, Math.min(maxScale, scale.value * delta))
}

// 触发文件选择
function triggerFileSelect() {
  fileInput.value?.click()
}

// 文件选择处理
async function handleFileSelect(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file) return

  // 验证文件类型
  const fileExt = file.name.split('.').pop()?.toLowerCase()
  if (fileExt !== 'svg') {
    message.error('当前仅支持SVG格式,请使用Visio导出为SVG后上传')
    return
  }

  try {
    isLoading.value = true

    // 构建文件名 - 不添加时间戳,服务器会自动覆盖同名文件
    const svgFileName = `pwsvg/visio/${file.name}`

    // 读取文件内容
    const fileContent = await file.text()

    // 使用API上传文件 (PUT方法)
    await saveWebFile(svgFileName, fileContent)

    // 更新TreeNode数据
    const updatedNode = {
      ...props.nodeInfo,
      TreeNodeDisplayTypeData: {
        ...props.nodeInfo.TreeNodeDisplayTypeData,
        SvgFileName: svgFileName,
      },
    }

    await editTreeNode(updatedNode)

    // 刷新显示 - 使用授权加载
    imageUrl.value = await loadImageWithAuth(svgFileName)
    message.success('SVG图片上传成功')

    // 清空input以允许重复上传同一文件
    if (target) target.value = ''
  }
  catch (err) {
    ErrorHandle(err)
    message.error('上传失败,请重试')
    console.error('Upload error:', err)
  }
  finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="visio-panel">
    <!-- SVG显示容器 -->
    <div
      class="svg-container"
      :style="{
        cursor: isDragging ? 'grabbing' : 'grab',
        backgroundColor: whiteBackground ? '#ffffff' : '#0a264c',
      }"
      @mousedown="handleMouseDown"
      @mousemove="handleMouseMove"
      @mouseup="handleMouseUp"
      @mouseleave="handleMouseUp"
      @wheel="handleWheel"
    >
      <!-- SVG图片 -->
      <div
        v-if="imageUrl"
        class="svg-wrapper"
        :style="{
          transform: `translate(${translateX}px, ${translateY}px) scale(${scale})`,
        }"
      >
        <img :src="imageUrl" alt="Visio图" class="svg-image">
      </div>

      <!-- 空状态提示 -->
      <div v-else class="empty-state">
        <p>暂无Visio图</p>
        <p class="hint">请点击右上角上传SVG文件</p>
      </div>

      <!-- 加载状态 -->
      <div v-if="isLoading" class="loading-overlay">
        <a-spin size="large" />
        <p class="loading-text">正在上传...</p>
      </div>
    </div>

    <!-- 右上角上传按钮和背景切换 -->
    <div class="top-bar">
      <a-button type="primary" @click="whiteBackground = !whiteBackground">
        {{ whiteBackground ? '深色背景' : '白色背景' }}
      </a-button>
      <input
        ref="fileInput"
        type="file"
        accept=".svg"
        style="display: none"
        @change="handleFileSelect"
      >
      <a-button type="primary" @click="triggerFileSelect">
        <UploadOutlined />
        上传SVG
      </a-button>
    </div>

    <!-- 底部中间缩放控制 -->
    <div class="control-bar">
      <button @click="zoomIn">
        <Tooltip title="放大">
          <img src="@/assets/images/放大.svg" alt="放大">
        </Tooltip>
      </button>
      <button @click="zoomOut">
        <Tooltip title="缩小">
          <img src="@/assets/images/缩小.svg" alt="缩小">
        </Tooltip>
      </button>
      <button @click="resetZoom">
        <Tooltip title="还原">
          <img src="@/assets/images/复原.svg" alt="还原">
        </Tooltip>
      </button>
    </div>
  </div>
</template>

<style scoped>
.visio-panel {
  position: relative;
  width: 100%;
  height: 100%;
}

.svg-container {
  width: 100%;
  height: 100%;
  background-color: #0a264c;
  overflow: hidden;
  position: relative;
  user-select: none;
}

.svg-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  transform-origin: center center;
  transition: transform 0.1s ease-out;
  display: flex;
  align-items: center;
  justify-content: center;
}

.svg-image {
  display: block;
  max-width: 100%;
  max-height: 100%;
  pointer-events: none;
}

/* 空状态 */
.empty-state {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: rgba(255, 255, 255, 0.6);
}

.empty-state p {
  margin: 0;
  font-size: 16px;
}

.empty-state .hint {
  margin-top: 8px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.4);
}

/* 加载状态 */
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(10, 38, 76, 0.95);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-text {
  margin-top: 16px;
  color: #ffffff;
  font-size: 14px;
}

/* 右上角工具栏 */
.top-bar {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 底部中间控制栏 */
.control-bar {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  display: flex;
  gap: 10px;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
  padding: 5px;
}

.control-bar button {
  background: none;
  border: none;
  color: white;
  font-size: 18px;
  padding: 5px 10px;
  cursor: pointer;
  transition:
    color 0.2s,
    background-color 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.control-bar button:hover {
  background-color: rgba(0, 0, 0, 0.3);
  color: #1890ff;
}

.control-bar img {
  width: 20px;
  height: 20px;
  display: block;
}
</style>
