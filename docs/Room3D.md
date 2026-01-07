# 机房3D图 (Machine Room 3D Diagram)

## 概述

**机房3D图** 是监控系统的核心可视化组件，提供沉浸式的 3D 环境来展示机房布局、机柜状态、环境设备（空调、传感器）以及告警信息。用户可以在 3D 场景中漫游，并点击机柜进入机柜详情视图 (Rack View)。

## 架构设计

3D 核心逻辑封装在 `RoomMapContainer` 组件中，采用 **适配器模式** 切换 2D/3D 视图。

### 组件层级

```mermaid
graph TD
    Container[RoomMapContainer.vue] -->|Switch Mode| Wrapper[Room3DMap.vue]
    Wrapper -->|Global View| ThreeRoom[ThreeRoom.vue]
    Wrapper -->|Detail View| ThreeRack[ThreeRack.vue]

    ThreeRoom -->|Import| ModelUtils[model.ts (Geometry Generators)]
    ThreeRoom -->|Render| Canvas[HTMLCanvasElement (Three.js)]

    ThreeRack -->|Render| RackCanvas[HTMLCanvasElement]
```

- **RoomMapContainer**: 负责全屏切换 (`Teleport`) 和 2D/3D 模式状态管理。
- **Room3DMap**: 协调“全局机房视图”和“局部机柜视图”的切换。
- **ThreeRoom**: 核心 3D 场景，负责整个机房的渲染。
- **ThreeRack**: 单个机柜的内部细节渲染（U 位管理）。

## 技术实现 (ThreeRoom.vue)

### 1. 场景初始化 (`initThree`)
- **引擎**: `Three.js` + `OrbitControls` (轨道控制器)。
- **渲染器配置**: 启用 `antialias` (抗锯齿), `shadowMap` (阴影), `tonemapping` (色调映射) 以增强真实感。
- **相机**: `PerspectiveCamera`，支持通过 `TWEEN` 动画进行平滑变焦和视角复位。

### 2. 模型构建 (`rebuildScene`)
场景不是加载外部 GLTF 模型，而是基于 JSON 配置动态生成的程序化几何体 (`Procedural Geometry`)。这意味着加载速度极快且完全动态。
- **数据源**: 后端返回的 JSON 布局数据 (`configComponents`)。
- **构建器 (`model.ts`)**:
  - `createCabinet`: 生成机柜模型（包含门、把手、纹理）。
  - `createWallChannelMesh`: 生成墙体。
  - `createFloorGroup`: 生成地板。
  - `createComponentSensor`: 生成温湿度/烟感传感器。

### 3. 交互系统
- **点击/悬停**: 使用 `THREE.Raycaster` 进行射线检测。
- **高亮效果**:
  - 悬停时创建 `BoxHelper` 包围盒。
  - 门把手等部件在悬停时会改变发光材质 (`emissive`)。
- **双击导航**: 双击机柜触发 `showRack` 事件，切换到 `ThreeRack` 组件查看详情。

### 4. 告警可视化 (`animate`)
在 `requestAnimationFrame` 循环中实现了告警呼吸灯效果：
- **原理**: 使用正弦波函数 (`Math.sin`) 动态计算透明度或发光强度。
- **目标**: 遍历 `alarmRacks`、`alarmACs` 等集合，修改对应 Mesh 的 Material 颜色。

```typescript
// 告警闪烁伪代码
const blinkPhase = (Math.sin(time * SPEED) + 1) / 2
material.color.lerpColors(originalColor, alarmColor, blinkPhase)
```

### 5. 性能优化
- **按需渲染**: 仅在控制器移动、告警动画进行或数据更新时才调用 `renderer.render()`。
- **对象池**: 复用 `hoveredHelper` 等对象，减少 GC。
- **ResizeObserver**: 监听容器大小变化自动重置相机比例。

## 目录结构
- `src/views/powercomweb/monitorsystem/components/RoomMapContainer/`
    - `RoomMapContainer.vue` (入口)
    - `Room3DMap.vue` (3D 逻辑包装)
    - `ThreeRoom.vue` (核心场景)
    - `ThreeRack.vue` (机柜详情)
    - `useRoomMap.ts` (数据 Hook)
    - `model.ts` (模型生成工厂)
