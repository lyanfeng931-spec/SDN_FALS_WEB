# 动态路由与菜单生成逻辑 (Dynamic Routing)

## 概述

本项目采用 **混合路由模式**，结合了前端静态路由配置与后端动态数据驱动。核心逻辑位于 `src/store/modules/permission.ts` 和 `src/store/modules/treeMenuRoute.ts`。

## 路由生成流程

系统启动或登录后，`PermissionStore` 会触发 `buildRoutesAction`，该动作负责构建最终的路由表。

```mermaid
sequenceDiagram
    participant App
    participant PermissionStore
    participant TreeMenuRouteStore
    participant Router
    participant Menu

    App->>PermissionStore: buildRoutesAction()
    PermissionStore->>PermissionStore: 过滤前端静态异步路由 (asyncRoutes)
    
    rect rgb(240, 248, 255)
    note right of PermissionStore: 动态树形菜单获取
    PermissionStore->>TreeMenuRouteStore: getTreeMenuList() (配置管理树)
    TreeMenuRouteStore-->>PermissionStore: 返回树形结构数据
    PermissionStore->>AmcfgStore: getAmcTreeMenuList() (其他业务树)
    end
    
    PermissionStore->>PermissionStore: transformObjToRoute (树节点转路由对象)
    note right of PermissionStore: 将树节点挂载到<br/>Datacfg/Monitorsystem 等父路由下
    
    PermissionStore->>Router: 生成最终路由表 (routes)
    PermissionStore->>Menu: transformRouteToMenu (生成侧边栏菜单)
    PermissionStore->>App: 完成初始化
```

## 核心机制详解

### 1. 静态路由过滤
前端在 `src/router/routes` 中定义了基础的异步路由 (`asyncRoutes`)。`buildRoutesAction` 首先根据用户的角色 (`Role`) 对这些路由进行过滤。

### 2. 动态树形菜单转路由 (`treeMenuRoute.ts`)
监控系统的核心导航树（如机房、站点树）是完全动态的。
- **数据源**: `getAllTreeNodes` 接口。
- **转换逻辑**:
  - `getTreeMenuList` 获取原始树数据。
  - 递归遍历树节点，为每个节点生成路由配置：
    - `path`: `/monitorsystem/N{TreeNodeID}S`
    - `component`: 指向 `src/views/powercomweb/monitorsystem/index.vue`
    - `meta`: 包含 `title` 和计算出的 `icon`。

```typescript
// 示例：节点转路由逻辑 (伪代码)
Object.assign(node, {
  path: `/monitorsystem/N${TreeNodeID}S`,
  component: '/powercomweb/monitorsystem/index',
  children: node.ChildTreeNodeExInfos || [],
  meta: {
    title: node.TreeNodeName,
    icon: this.ManageTreeNodeImage(node.TreeNodeType, node) // 根据类型(机房/电池等)决定图标
  }
})
```

### 3. 运行时动态修改
系统支持在前端直接编辑树结构（添加/删除/修改节点），并即时更新路由，无需刷新页面。
- **关键方法**: `EditMenageTreeRouteMenu`
- **操作**:
  - **Add**: 查找父级菜单，插入新子项；同时 `router.addRoute` 注册新路由。
  - **Edit/Del**: 更新菜单属性或从路由表中移除。

## 菜单展示逻辑

侧边栏菜单 (`src/layouts/default/menu`) 并不直接读取 Router，而是读取 `PermissionStore` 中的 `backMenuList` / `frontMenuList`。

1. **Menu数据源**: `PermissionStore.getBackMenuList`。
2. **渲染组件**: `SimpleMenu` (垂直模式) 或 `BasicMenu` (水平模式)。
3. **递归渲染**: 菜单组件会递归渲染 `children`，支持无限层级。

## 图标逻辑
图标并不是写死的，而是由 `ManageTreeNodeImage` 函数根据节点类型 (`TreeNodeType`) 或额外数据 (`ExtraData`) 动态判断：
- 根节点 -> `globe`
- 站点 -> `folder`
- 机房 -> `站点` SVG
- 设备 -> 根据 `DeviceType` (电源/电池/空调等) 返回对应 SVG 图标。

这确保了左侧导航树能直观地反映资源类型。
