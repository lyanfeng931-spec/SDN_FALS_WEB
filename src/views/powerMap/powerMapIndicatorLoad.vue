<!--
 * @Author: Sakya Hon hasyou@outlook.com
 * @Date: 2025-07-31 17:30:35
 * @LastEditors: Sakya Hon hasyou@outlook.com
 * @LastEditTime: 2025-08-20 09:58:20
 * @FilePath: /powerVerification/src/components/powerMapPartLoadIndicator.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="name-indicator-panel">
    <span class="device-name">{{ data.name }}</span>
  </div>
</template>

<script>
  import { defineComponent } from 'vue';

  export default defineComponent({
    name: 'PowerMapPartNameIndicator', // 组件名称可以更新以反映其新用途
    props: {
      data: {
        type: Object,
        required: true,
        // 仅保留 name 属性的默认值
        default: () => ({
          name: '默认名称',
        }),
      },
    },
    // setup 函数不再需要任何逻辑，保持为空
    setup() {
      return {};
    },
  });
</script>

<style scoped>
  /* 面板样式 */
  .name-indicator-panel {
    /* 按要求设置：白底，0.7透明度 */
    background-color: rgba(255, 255, 255, 0.9);

    /* 样式微调，使其更美观 */
    padding: 5px 12px; /* 内部留白 */
    border-radius: 6px; /* 圆角 */
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial,
      sans-serif;
    display: flex; /* 使用 flex 布局方便居中 */
    justify-content: center; /* 水平居中 */
    align-items: center; /* 垂直居中 */
    white-space: nowrap; /* 强制不换行，保持单行显示 */
  }

  /* 设备名称文字样式 */
  .device-name {
    /* 按要求设置：黑字 */
    color: #000000;

    /* 字体样式微调 */
    font-size: 24px;
    font-weight: 600; /* 字体稍粗，更清晰 */
  }
</style>
