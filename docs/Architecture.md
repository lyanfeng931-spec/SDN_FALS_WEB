# 架构详解

## 目录结构

```
src/
├── api/            # API 接口定义
├── assets/         # 静态资源
├── components/     # 公共组件
├── design/         # 样式文件
├── directives/     # 自定义指令
├── hooks/          # 组合式函数 (Composables)
├── layouts/        # 布局组件
├── logics/         # 业务逻辑
├── router/         # 路由配置
├── store/          # Pinia 状态管理
├── utils/          # 工具函数
└── views/          # 页面视图
    └── powercomweb/ # 核心业务模块
```

## 核心概念

### 路由与权限 (Router)
- **模式**: Hash 模式 (`createWebHashHistory`).
- **动态路由**: 核心路由逻辑定义在 `src/router/routes` 中，使用 `basicRoutes` 作为白名单基础。
- **权限控制**:
  - 通过 `treeMenuRoute.ts` 和 `permission.ts` 处理动态菜单路由。
  - 提供了 `resetRouter` 方法用于重置非白名单路由。

### 状态管理 (Pinia)
项目使用 Pinia 进行全局状态管理，模块化设计：
- **核心模块**:
  - `user`: 用户登录信息与权限 (user.ts)
  - `app`: 全局应用配置 (app.ts)
  - `amconfigStore`: 核心告警配置 (amconfigStore.ts)
  - `treeMenuRoute`: 动态菜单树数据 (treeMenuRoute.ts)
- **初始化**: 在 `initStores` 方法中并行初始化核心 Store (如 systemStore)。
