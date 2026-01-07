<template>
  <div class="capacity-warning-container">
    <div class="diagnostics-card">
      <h4 class="category-title first-title">设备负载率告警</h4>
      <a-collapse v-if="loadRateSuggestions.length > 0" accordion class="diagnostics-collapse">
        <a-collapse-panel
          v-for="s in loadRateSuggestions"
          :key="s.id"
          :class="s.type === 'error' ? 'panel-error' : 'panel-warning'"
        >
          <template #header>{{ s.title }}</template>
          <a-row :gutter="[16, 8]">
            <a-col :span="8"><strong>设备名称:</strong> {{ s.details.deviceName }}</a-col>
            <a-col :span="8"><strong>端口类型:</strong> {{ s.details.portType }}</a-col>
            <a-col :span="8"><strong>端口序号:</strong> {{ s.details.portIndex }}</a-col>
            <a-col :span="8"><strong>额定容量:</strong> {{ s.details.capacity }}</a-col>
            <a-col :span="16">
              <strong>当前负载率:</strong>
              <span :class="s.type === 'error' ? 'text-error' : 'text-warning'">
                {{ s.details.loadRate }}%
              </span>
            </a-col>
            <a-col :span="24"><strong>诊断建议:</strong> {{ s.details.suggestion }}</a-col>
          </a-row>
        </a-collapse-panel>
      </a-collapse>
      <a-alert v-else message="所有设备负载率均在正常范围内。" type="success" show-icon />

      <h4 class="category-title">设备状态告警</h4>
      <a-collapse v-if="deviceStatusSuggestions.length > 0" accordion class="diagnostics-collapse">
        <a-collapse-panel
          v-for="s in deviceStatusSuggestions"
          :key="s.id"
          :class="s.type === 'error' ? 'panel-error' : 'panel-warning'"
        >
          <template #header>{{ s.title }}</template>
          <a-row :gutter="[16, 8]">
            <a-col :span="12"><strong>设备名称:</strong> {{ s.details.deviceName }}</a-col>
            <a-col :span="12">
              <strong>告警状态:</strong>
              <span class="text-warning">{{ s.details.status }}</span>
            </a-col>
            <a-col :span="24"><strong>诊断建议:</strong> {{ s.details.suggestion }}</a-col>
          </a-row>
        </a-collapse-panel>
      </a-collapse>
      <a-alert v-else message="所有设备状态正常。" type="success" show-icon />

      <h4 class="category-title">线缆状态告警</h4>
      <a-collapse v-if="cableStatusSuggestions.length > 0" accordion class="diagnostics-collapse">
        <a-collapse-panel
          v-for="s in cableStatusSuggestions"
          :key="s.id"
          :class="s.type === 'error' ? 'panel-error' : 'panel-warning'"
        >
          <template #header>{{ s.title }}</template>
          <a-row :gutter="[16, 8]">
            <a-col :span="24"
              ><strong>起点设备:</strong> {{ s.details.sourceDevice }} (#{{
                s.details.sourcePort
              }})</a-col
            >
            <a-col :span="24"
              ><strong>终点设备:</strong> {{ s.details.targetDevice }} (#{{
                s.details.targetPort
              }})</a-col
            >
            <a-col :span="8">
              <strong>告警状态:</strong>
              <span :class="s.type === 'error' ? 'text-error' : 'text-warning'">{{
                s.details.statusText
              }}</span>
            </a-col>
            <a-col v-if="s.details.statusText === '过载'" :span="16">
              <strong>当前/额定电流:</strong>
              <span class="text-warning">{{ s.details.current }}A</span> / {{ s.details.ampacity }}A
            </a-col>
            <a-col v-if="s.details.statusText === '过载'" :span="24"
              ><strong>线缆规格:</strong> {{ s.details.spec }}</a-col
            >
            <a-col :span="24"><strong>诊断建议:</strong> {{ s.details.suggestion }}</a-col>
          </a-row>
        </a-collapse-panel>
      </a-collapse>
      <a-alert v-else message="所有线缆状态正常。" type="success" show-icon />
    </div>
  </div>
</template>

<script setup>
  // 该组件现在只负责接收从父组件计算好的告警数组并进行展示。
  // 它自身不再包含任何数据请求、状态更新或诊断逻辑。
  const props = defineProps({
    loadRateSuggestions: {
      type: Array,
      required: true,
    },
    deviceStatusSuggestions: {
      type: Array,
      required: true,
    },
    cableStatusSuggestions: {
      type: Array,
      required: true,
    },
  });
</script>

<style scoped>
  .capacity-warning-container {
    height: 100%;
    overflow-y: auto;
    padding: 16px;
    box-sizing: border-box;
  }
  .diagnostics-card {
    width: 100%;
    background: transparent;
    border: none;
  }
  :deep(.diagnostics-card .ant-card-body) {
    padding: 0;
  }
  .category-title {
    font-size: 16px;
    font-weight: 600;
    color: #fff;
    margin-bottom: 12px;
    margin-top: 20px;
    padding-left: 10px;
    border-left: 3px solid #fff;
  }
  .category-title.first-title {
    margin-top: 0;
  }
  .diagnostics-collapse {
    background-color: transparent;
    border: none;
  }
  :deep(.diagnostics-collapse .ant-collapse-item) {
    border: 1px solid #d9d9d9;
    border-radius: 8px !important;
    margin-bottom: 12px;
    overflow: hidden;
  }
  :deep(.diagnostics-collapse .ant-collapse-header) {
    font-weight: 600;
    align-items: center;
  }
  :deep(.diagnostics-collapse .ant-collapse-content) {
    border-top: 1px solid #d9d9d9;
  }
  :deep(.diagnostics-collapse .ant-collapse-content-box) {
    padding: 12px 16px;
    background-color: #fafafa;
  }
  /* 【修改2】根据告警级别改变 Header 颜色，并将文字颜色设为黑色 */
  :deep(.panel-warning .ant-collapse-header) {
    background-color: #fffbe6;
    color: #1f1f1f !important;
  }
  :deep(.panel-error .ant-collapse-header) {
    background-color: #fff1f0;
    color: #1f1f1f !important;
  }
  .text-error {
    color: #cf1322;
    font-weight: bold;
  }
  .text-warning {
    color: #d46b08;
    font-weight: bold;
  }
</style>
