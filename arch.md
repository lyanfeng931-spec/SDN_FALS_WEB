# 项目架构文档

## 技术栈
- **前端框架**: Vue 3 (Composition API)
- **构建工具**: Vite
- **状态管理**: Pinia
- **路由**: Vue Router (Hash 模式)
- **样式**: Windi CSS
- **测试**: Jest
- **代码规范**: ESLint + Prettier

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

## 核心模块

### 路由与权限
- **路由模式**: Hash 模式 (`createWebHashHistory`)
- **动态路由**: 核心路由逻辑定义在 `src/router/routes` 中，使用 `basicRoutes` 作为白名单基础。
- **权限控制**:
  - 通过 `treeMenuRoute.ts` 和 `permission.ts` 处理动态菜单路由。
  - 提供了 `resetRouter` 方法用于重置非白名单路由。

### 状态管理 (Pinia)
项目使用 Pinia 进行全局状态管理，模块化设计：
- **核心模块**:
  - `user`: 用户登录信息与权限
  - `app`: 全局应用配置
  - `amconfigStore`: 核心告警配置
  - `treeMenuRoute`: 动态菜单树数据
- **初始化**: 在 `initStores` 方法中并行初始化核心 Store。

### 构建与部署
- **开发环境**: 使用 Vite 快速启动开发服务器。
- **生产环境**: 通过 Vite 构建优化后的静态资源。
- **环境变量**: 支持 `.env`、`.env.development` 和 `.env.production` 配置。

## 扩展性
- **插件机制**: 支持通过 Vite 插件扩展构建流程。
- **模块化设计**: 业务逻辑与组件解耦，便于维护和扩展。