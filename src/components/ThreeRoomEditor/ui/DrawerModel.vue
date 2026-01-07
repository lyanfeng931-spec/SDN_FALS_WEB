<!-- DrawerModel.vue (fixed) -->
<template>
  <a-drawer
    placement="left"
    :visible="visible"
    :closable="false"
    @close="onClose"
    @afterOpenChange="onAfterOpenChange"
    :mask="false"
    :width="250"
    :zIndex="19"
    wrap-class-name="drawer-no-mask"
  >
    <template #title> <DatabaseFilled /> 模型库 </template>
    <div class="component-grid">
      <div
        class="grid-item"
        :class="{ selected: selectedComponent === 'Wall' }"
        @click="$emit('selectComponent', 'Wall')"
        draggable="true"
        @dragstart="(e) => onDragStart(e, 'Wall')"
      >
        <div class="item-title-wrapper">
          <div class="item-title">墙</div>
        </div>
        <img
          v-if="previewImages.Wall"
          :src="previewImages.Wall"
          class="preview-image"
          alt="墙预览"
        />
      </div>
      <div
        class="grid-item"
        :class="{ selected: selectedComponent === 'LeftDoor' }"
        @click="$emit('selectComponent', 'LeftDoor')"
        draggable="true"
        @dragstart="(e) => onDragStart(e, 'LeftDoor')"
      >
        <div class="item-title-wrapper">
          <div class="item-title">左开门</div>
        </div>
        <img
          v-if="previewImages.LeftDoor"
          :src="previewImages.LeftDoor"
          class="preview-image"
          alt="左开门预览"
        />
      </div>
      <div
        class="grid-item"
        :class="{ selected: selectedComponent === 'RightDoor' }"
        @click="$emit('selectComponent', 'RightDoor')"
        draggable="true"
        @dragstart="(e) => onDragStart(e, 'RightDoor')"
      >
        <div class="item-title-wrapper">
          <div class="item-title">右开门</div>
        </div>
        <img
          v-if="previewImages.RightDoor"
          :src="previewImages.RightDoor"
          class="preview-image"
          alt="右开门预览"
        />
      </div>
      <div
        class="grid-item"
        :class="{ selected: selectedComponent === 'DoubleDoor' }"
        @click="$emit('selectComponent', 'DoubleDoor')"
        draggable="true"
        @dragstart="(e) => onDragStart(e, 'DoubleDoor')"
      >
        <div class="item-title-wrapper">
          <div class="item-title">双门</div>
        </div>
        <img
          v-if="previewImages.DoubleDoor"
          :src="previewImages.DoubleDoor"
          class="preview-image"
          alt="双门预览"
        />
      </div>
      <div
        class="grid-item"
        :class="{ selected: selectedComponent === 'Rack' }"
        @click="$emit('selectComponent', 'Rack')"
        draggable="true"
        @dragstart="(e) => onDragStart(e, 'Rack')"
      >
        <div class="item-title-wrapper">
          <div class="item-title">机柜</div>
        </div>
        <img
          v-if="previewImages.Rack"
          :src="previewImages.Rack"
          class="preview-image"
          alt="机柜预览"
        />
      </div>
      <div
        class="grid-item"
        :class="{ selected: selectedComponent === 'AirConditioner' }"
        @click="$emit('selectComponent', 'AirConditioner')"
        draggable="true"
        @dragstart="(e) => onDragStart(e, 'AirConditioner')"
      >
        <div class="item-title-wrapper">
          <div class="item-title">精密空调</div>
        </div>
        <img
          v-if="previewImages.AirConditioner"
          :src="previewImages.AirConditioner"
          class="preview-image"
          alt="精密空调预览"
        />
      </div>
      <div
        class="grid-item"
        :class="{ selected: selectedComponent === 'BatteryGroup' }"
        @click="$emit('selectComponent', 'BatteryGroup')"
        draggable="true"
        @dragstart="(e) => onDragStart(e, 'BatteryGroup')"
      >
        <div class="item-title-wrapper">
          <div class="item-title">蓄电组</div>
        </div>
        <img
          v-if="previewImages.BatteryGroup"
          :src="previewImages.BatteryGroup"
          class="preview-image"
          alt="蓄电组预览"
        />
      </div>
      <div
        class="grid-item"
        :class="{ selected: selectedComponent === 'TextLabel' }"
        @click="$emit('selectComponent', 'TextLabel')"
        draggable="true"
        @dragstart="(e) => onDragStart(e, 'TextLabel')"
      >
        <div class="item-title-wrapper">
          <div class="item-title">文字标签</div>
        </div>
        <img
          v-if="previewImages.TextLabel"
          :src="previewImages.TextLabel"
          class="preview-image"
          alt="文字标签预览"
        />
      </div>
      <div
        class="grid-item"
        :class="{ selected: selectedComponent === 'Window' }"
        @click="$emit('selectComponent', 'Window')"
        draggable="true"
        @dragstart="(e) => onDragStart(e, 'Window')"
      >
        <div class="item-title-wrapper">
          <div class="item-title">窗户</div>
        </div>
        <img
          v-if="previewImages.Window"
          :src="previewImages.Window"
          class="preview-image"
          alt="窗户预览"
        />
      </div>
      <div
        class="grid-item"
        :class="{ selected: selectedComponent === 'Staircase' }"
        @click="$emit('selectComponent', 'Staircase')"
        draggable="true"
        @dragstart="(e) => onDragStart(e, 'Staircase')"
      >
        <div class="item-title-wrapper">
          <div class="item-title">楼梯口</div>
        </div>
        <img
          v-if="previewImages.Staircase"
          :src="previewImages.Staircase"
          class="preview-image"
          alt="楼梯口预览"
        />
      </div>
      <div
        class="grid-item"
        :class="{ selected: selectedComponent === 'TempHumiditySensor' }"
        @click="$emit('selectComponent', 'TempHumiditySensor')"
        draggable="true"
        @dragstart="(e) => onDragStart(e, 'TempHumiditySensor')"
      >
        <div class="item-title-wrapper">
          <div class="item-title">温湿度</div>
        </div>
        <img
          v-if="previewImages.TempHumiditySensor"
          :src="previewImages.TempHumiditySensor"
          class="preview-image"
          alt="温湿度预览"
        />
      </div>
      <div
        class="grid-item"
        :class="{ selected: selectedComponent === 'SmokeSensor' }"
        @click="$emit('selectComponent', 'SmokeSensor')"
        draggable="true"
        @dragstart="(e) => onDragStart(e, 'SmokeSensor')"
      >
        <div class="item-title-wrapper">
          <div class="item-title">烟雾</div>
        </div>
        <img
          v-if="previewImages.SmokeSensor"
          :src="previewImages.SmokeSensor"
          class="preview-image"
          alt="烟雾预览"
        />
      </div>
      <div
        class="grid-item"
        :class="{ selected: selectedComponent === 'WaterSensor' }"
        @click="$emit('selectComponent', 'WaterSensor')"
        draggable="true"
        @dragstart="(e) => onDragStart(e, 'WaterSensor')"
      >
        <div class="item-title-wrapper">
          <div class="item-title">水浸</div>
        </div>
        <img
          v-if="previewImages.WaterSensor"
          :src="previewImages.WaterSensor"
          class="preview-image"
          alt="水浸预览"
        />
      </div>
    </div>
  </a-drawer>
</template>

<script>
import * as THREE from "three";
import { PlusCircleOutlined, DatabaseFilled } from "@ant-design/icons-vue";
import { createWallPreviewMesh } from "../model/WallModel";
import { createRackPreviewMesh } from "../model/RackModel";
import { createLeftDoorPreviewMesh } from "../model/LeftDoorModel";
import { createRightDoorPreviewMesh } from "../model/RightDoorModel";
import { createDoubleDoorPreviewMesh } from "../model/DoubleDoorModel";
import { createAirConditionerPreviewMesh } from "../model/AirConditionerModel";
import { createBatteryGroupPreviewMesh } from "../model/BatteryGroupModel";
import { createTextLabelPreviewMesh } from "../model/TextLabelModel";
import { createWindowPreviewMesh } from "../model/WindowModel";
import { createStaircasePreviewMesh } from "../model/StaircaseModel";
import { createSensorPreviewMesh } from "../model/SensorsModel";

export default {
  name: "DrawerModel",
  components: {
    PlusCircleOutlined,
    DatabaseFilled,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    selectedComponent: {
      type: String,
      default: null,
    },
  },
  emits: [
    "update:visible",
    "afterOpenChange",
    "selectComponent",
    "addComponent",
  ],
  data() {
    return {
      previewImages: {}, // 存储预览图片的 base64 数据
    };
  },
  mounted() {
    // 组件挂载后立即生成所有预览图
    this.generateAllPreviews();
  },
  methods: {
    onClose() {
      this.$emit("update:visible", false);
    },
    onAfterOpenChange(visible) {
      this.$emit("afterOpenChange", visible);
    },

    // 生成所有组件的预览图（只在挂载时执行一次）
    generateAllPreviews() {
      const components = [
        { type: "Wall", factory: createWallPreviewMesh },
        { type: "Rack", factory: createRackPreviewMesh },
        { type: "LeftDoor", factory: createLeftDoorPreviewMesh },
        { type: "RightDoor", factory: createRightDoorPreviewMesh },
        { type: "DoubleDoor", factory: createDoubleDoorPreviewMesh },
        { type: "AirConditioner", factory: createAirConditionerPreviewMesh },
        { type: "BatteryGroup", factory: createBatteryGroupPreviewMesh },
        { type: "TextLabel", factory: createTextLabelPreviewMesh },
        { type: "Window", factory: createWindowPreviewMesh },
        { type: "Staircase", factory: createStaircasePreviewMesh },
        {
          type: "TempHumiditySensor",
          factory: () => createSensorPreviewMesh("TempHumidity"),
        },
        {
          type: "SmokeSensor",
          factory: () => createSensorPreviewMesh("Smoke"),
        },
        {
          type: "WaterSensor",
          factory: () => createSensorPreviewMesh("Water"),
        },
      ];

      // 创建临时渲染器（离屏）
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = 200;
      tempCanvas.height = 200;
      const renderer = new THREE.WebGLRenderer({
        canvas: tempCanvas,
        antialias: true,
        alpha: true,
      });
      renderer.setSize(200, 200);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xf5f5f5);

      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
      camera.position.set(0, 1, 3);
      camera.lookAt(0, 0, 0);

      const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
      scene.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
      directionalLight.position.set(1, 1, 1);
      scene.add(directionalLight);

      // 为每个组件生成预览图
      components.forEach(({ type, factory }) => {
        // 清空场景中的模型
        const toRemove = [];
        scene.children.forEach((child) => {
          if (child !== ambientLight && child !== directionalLight) {
            toRemove.push(child);
          }
        });
        toRemove.forEach((obj) => scene.remove(obj));

        // 添加新模型
        const mesh = factory();
        if (mesh) {
          scene.add(mesh);
          renderer.render(scene, camera);

          // 转换为 base64 图片
          this.previewImages[type] = tempCanvas.toDataURL("image/png");
        }
      });

      // 立即销毁临时渲染器，释放 WebGL Context
      renderer.dispose();
      tempCanvas.remove();
    },

    onDragStart(event, type) {
      event.dataTransfer.setData("componentType", type);
      event.dataTransfer.effectAllowed = "copy";
    },
  },
};
</script>

<style scoped>
.component-grid {
  display: grid;
  grid-template-columns: repeat(2, 0.5fr);
  gap: 10px;
  padding: 5px;
}

.grid-item {
  border: 1px solid #ddd;
  padding: 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.grid-item:hover {
  border-color: #1890ff;
  box-shadow: 0 0 5px rgba(24, 144, 255, 0.3);
}

.grid-item.selected {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
  background-color: #e6f7ff;
}

.item-title-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  white-space: nowrap;
  overflow: hidden;
  margin-bottom: 5px;
}

.item-title {
  font-weight: bold;
  font-size: 14px;
}

.preview-image {
  width: 100%;
  height: 80px;
  object-fit: contain;
  background-color: #f5f5f5;
  border-radius: 4px;
  display: block;
}

.drawer-no-mask :deep(.ant-drawer-mask) {
  display: none;
}

.drawer-no-mask :deep(.ant-drawer-wrapper-body) {
  z-index: 15;
}
</style>
