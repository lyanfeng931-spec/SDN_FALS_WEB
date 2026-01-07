import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

export default withMermaid({
  title: 'PowerComWeb 文档',
  description: 'PowerComWeb 前端项目维护与开发指南',
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '快速开始', link: '/GetStarted' },
      { text: '架构详解', link: '/Architecture' },
      { text: '业务指南', link: '/BusinessGuide' },
      { text: 'API 参考', link: '/api/' },
    ],

    sidebar: [
      {
        text: '开发指南',
        items: [
          { text: '快速开始', link: '/GetStarted' },
          { text: '启动与登录', link: '/StartupAndLogin' },
          { text: '架构详解', link: '/Architecture' },
          { text: '动态路由逻辑', link: '/DynamicRouting' },
          { text: '组件关系图', link: '/ComponentRelations' },
          { text: '电源一张图', link: '/PowerDiagram' },
          { text: '机房3D图', link: '/Room3D' },
          { text: '业务指南', link: '/BusinessGuide' },
        ],
      },
      {
        text: 'API 文档',
        items: [
          { text: '组件与工具', link: '/api/' },
        ],
      },
    ],

    socialLinks: [
      // 如果有内部 Git 仓库链接可以放这里
    ],
  },
  vite: {
    optimizeDeps: {
      exclude: ['vitepress-plugin-mermaid', 'mermaid'],
    },
    resolve: {
      alias: {
        mermaid: 'mermaid/dist/mermaid.esm.mjs',
      },
    },
  },
})
