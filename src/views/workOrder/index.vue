<script lang="ts" setup>
import { ref } from 'vue'
import { isDevMode } from '@/utils/env'

const devIframeSrc = 'http://10.10.25.30:13000'
const iframeUrl = `${window.location.protocol}//${window.location.hostname}:8889`
const iframeStillLoading = ref(true)

function handleIframeLoad() {
  setTimeout(() => {
    iframeStillLoading.value = false
  }, 1000)
}
</script>

<template>
  <div class="iframe-container">
    <div v-if="iframeStillLoading" class="loading-overlay">
      <div class="spinner" />
      <p>内容加载中...</p>
    </div>

    <iframe
      :src="isDevMode() ? devIframeSrc : iframeUrl"
      frameborder="0"
      class="embedded-iframe"
      :class="{ loaded: !iframeStillLoading }"
      @load="handleIframeLoad"
    />
  </div>
</template>

<style scoped>
.iframe-container {
  position: relative;
  width: 100%;
  height: 100%; /* 根据实际需求设置高度 */
}

/* iFrame 默认样式和加载完成后的显示状态 */
.embedded-iframe {
  width: 100%;
  height: 100%;
  border: none;
  /* 初始隐藏：使用 opacity 而非 display: none，因为它不会干扰 onload 事件 */
  opacity: 0;
  transition: opacity 0.5s ease; /* 添加一个淡入动画 */
}

/* iFrame 加载完成后的显示状态 */
.embedded-iframe.loaded {
  opacity: 1;
}

/* 占位符覆盖层样式 */
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: #0a264c; /* 白屏的替代背景，可以与您网站主色调一致 */
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 10; /* 确保它盖在 iFrame 上方 */
}

/* 简单的加载动画样式（示例） */
.spinner {
  border: 4px solid rgba(0, 0, 0, 0.1);
  border-top: 4px solid #3498db;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
