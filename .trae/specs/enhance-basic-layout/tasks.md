# Tasks

- [x] Task 1: BasicLayout 添加 Logo 品牌标识
  - [x] SubTask 1.1: 在 proConfig 中添加 `logo` 属性，使用 antdv-pro-layout 提供的默认 Logo 或 SVG 图标
  - [x] SubTask 1.2: 验证侧边栏头部正确显示 Logo 和标题

- [x] Task 2: BasicLayout 添加 GlobalFooter 全局页脚
  - [x] SubTask 2.1: 从 `antdv-pro-layout` 导入 `GlobalFooter` 组件
  - [x] SubTask 2.2: 在 BasicLayout 模板中添加 `#footerRender` 插槽，使用 GlobalFooter 组件
  - [x] SubTask 2.3: 配置假数据：copyright 文本、links 数组

- [x] Task 3: BasicLayout 添加面包屑导航
  - [x] SubTask 3.1: 在 BasicLayout 模板中添加 `#breadcrumbRender` 插槽
  - [x] SubTask 3.2: 实现面包屑渲染逻辑，基于路由 matched 生成面包屑项

- [x] Task 4: 典型页面使用 PageContainer 组件
  - [x] SubTask 4.1: 选择一个典型列表页面（如 `src/views/payment/order/pay/list/index.vue`）
  - [x] SubTask 4.2: 使用 `PageContainer` 组件包裹页面内容，配置 title 和假数据

- [x] Task 5: BasicLayout 添加菜单底部版本信息
  - [x] SubTask 5.1: 在 BasicLayout 模板中添加 `#menuFooterRender` 插槽
  - [x] SubTask 5.2: 显示应用版本号（假数据：v1.0.0）

- [x] Task 6: 验证构建
  - [x] SubTask 6.1: 执行 `pnpm run build` 确认构建成功

# Task Dependencies

- Task 1-5 之间无依赖，可并行执行
- Task 6 依赖 Task 1-5 全部完成
