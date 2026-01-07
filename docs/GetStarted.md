# 快速开始

## 环境准备

本项目需要以下环境：
- Node.js >= 18
- pnpm >= 8

## 安装依赖

```bash
pnpm install
```

## 常用命令

### 开发
```bash
# 启动项目
npm run dev

# 启动文档预览
npm run docs:dev
```

### 构建
```bash
# 构建项目
npm run build

# 构建文档
npm run docs:build
```

### 文档
```bash
# 更新 API 文档
npm run docs:api

# 预览已构建的文档
npm run docs:preview
```

## 部署说明
打包产物位于 `dist` 目录。将该目录内容上传至 SVN 或服务器即可。
文档构建产物位于 `docs/.vitepress/dist`。
