# 业务指南

## 核心模块：机房监控 (RoomMap)

`RoomMapContainer` 是本项目最核心的组件之一，负责展示机房平面图及3D视图。

### 功能特性
- **双模切换**: 支持 2D (Room2DMap) 和 3D (Room3DMap) 视图切换。
- **全屏扩展**: 点击右上角按钮可将地图扩展至父容器全屏 (使用 Teleport 实现)。
- **动态样式**: 扩展模式下会自动计算父容器 (`#machine-room-page` 或 `.room-picture`) 的坐标和尺寸，实现平滑过渡效果。

### 代码结构
- **状态管理**:
  - `showMode`: 控制 '2d' / '3d' 显示。
  - `isExpanded`: 控制是否处于扩展/全屏模式。
  - `expandedStyle`: 响应式对象，存储扩展时的定位样式。
- **核心方法**:
  - `expandMap()`: 计算目标容器 `getBoundingClientRect`，设置 `expandedStyle` 并激活 Teleport。
  - `shrinkMap()`: 还原 `isExpanded` 状态。
