# 系统启动与登录流程详解

本文档详细介绍了 PowerComWeb 前端项目的启动逻辑、登录接口调用链、以及登录后的组件加载过程。

## 1. 系统启动流程 (main.ts)
入口文件：`src/main.ts`

```mermaid
graph TD
    A[main.ts bootstrap()] --> B[setupStore(app)]
    B --> C[initAppConfigStore()]
    C --> D{Parallel Init}
    D --> E[initStores()]
    D --> F[setupI18n(app)]
    D --> G[wait Promise.all]
    G --> H[setupRouter(app)]
    H --> I[setupRouterGuard(router)]
    I --> J[installWebSocketInstance]
    J --> K[app.mount('#app')]
```

### 关键步骤说明
1.  **Pinia 初始化 (`setupStore`)**: 挂载全局状态管理实例。
2.  **加载配置 (`initAppConfigStore`)**: 读取 `localStorage` 中的主题、布局配置，并同步到 `appStore`。
3.  **并行初始化**:
    - `initStores()`: 初始化核心 Store (如 SystemStore)。
    - `setupI18n()`: 加载语言包 (支持异步加载)。
4.  **路由注册 (`setupRouter`)**: 挂载 Vue Router。
5.  **路由守卫 (`setupRouterGuard`)**: 注入全局路由守卫 (是权限控制的核心)。

---

## 2. 登录流程详解

### 核心代码
- **Store**: `src/store/modules/user.ts`
- **Component**: `src/views/sys/login/Login.vue`

### 调用链路

```mermaid
sequenceDiagram
    participant View as Login.vue
    participant Store as UserStore (Pinia)
    participant API as loginApi (API)
    participant Cache as LocalStorage
    participant Router as VueRouter

    View->>Store: login({username, password})
    Store->>API: loginApi(params)
    API-->>Store: 返回 Token & UserInfo & GroupID
    Store->>Cache: setItem(Token, UserPass, UserName, GroupID, DataSetID)
    Store->>Store: setToken(), setLoginUserInfo()
    Store->>Store: afterLoginAction()
    Store->>Router: replace(UserInfo.homePath || FirstMenuNode)
```

### 登录后逻辑 (afterLoginAction)
1.  **权限检查**:
    - 调用 `permissionStore.buildRoutesAction()`。
    - 根据用户角色/权限生成**动态路由表**。
    - 使用 `router.addRoute` 动态挂载路由。
2.  **重定向**:
    - 跳转至 `TreeMenuRouteStore` 中的第一个菜单节点 (通常是首页)。

---

## 3. 路由守卫 (Permission Guard)

位置：`src/router/guard/permissionGuard.ts`

- **白名单检查**: 登录页 (`/login`) 直接放行。
- **Token 检查**:
  - 无 Token: 如果目标页面不在白名单，强制重定向至 `/login`。
  - 有 Token:
    - 访问 `/login`: 自动跳回首页。
    - 访问其他页面:
      - 检查是否已生成动态路由 (`permissionStore.isDynamicAddedRoute`)。
      - 若未生成，等待路由生成 (`buildRoutesAction`) 后再次跳转 (`next({ ...to, replace: true })`)。

---

## 4. 主布局结构 (登录后)

登录成功后，进入 `/` 或其他业务路由，加载主布局：`src/layouts/default/index.vue`。

### 组件层级图

```mermaid
graph TD
    A[DefaultLayout (index.vue)] --> B[LayoutFeatures]
    B --> |功能| LockScreen(锁屏监听)
    A --> C{FullHeader?}
    C -- Yes --> D[LayoutHeader (Fixed)]
    A --> E[Ant-Layout-Sider]
    E --> |Sidebar| LayoutSideBar
    A --> F[Ant-Layout-Main]
    F --> G[LayoutMultipleHeader]
    G --> |Tabs| MultipleTabs
    F --> H[LayoutContent]
    H --> |RouterView| PageComponent(业务页面)
    F --> I[LayoutFooter]
```

### 核心子组件
1.  **LayoutSideBar**: 左侧/混合模式菜单栏。
2.  **LayoutMultipleHeader**: 顶部区域，包含面包屑、用户下拉、多页签 (Tabs) 等。
3.  **LayoutContent**: 承载 `<router-view>`，渲染具体的业务页面 (如 `RoomMapContainer`)。
