# Tasks

- [x] Task 1: 更新 package.json 依赖版本
  - [x] SubTask 1.1: 移除 `@ant-design-vue/pro-layout`，添加 `antdv-pro-layout@^4.2.1`
  - [x] SubTask 1.2: 将 `ant-design-vue` 从 `^3.2.20` 升级至 `^4.2.3`
  - [x] SubTask 1.3: 将 `@ant-design/icons-vue` 升级至 `^7.0.0`（兼容 ant-design-vue 4.x）
  - [x] SubTask 1.4: 执行 `pnpm install` 安装新依赖

- [x] Task 2: 适配 ant-design-vue 4.x 样式导入
  - [x] SubTask 2.1: 修改 `src/main.js` 中 `ant-design-vue/dist/antd.css` → `ant-design-vue/dist/reset.css`
  - [x] SubTask 2.2: 确认 `src/App.vue` 中 locale 导入路径在 v4 中是否变化

- [x] Task 3: 适配 antdv-pro-layout 导入与注册
  - [x] SubTask 3.1: 修改 `src/main.js` 中 CSS 导入：`@ant-design-vue/pro-layout/dist/style.css` → `antdv-pro-layout/dist/style.css`
  - [x] SubTask 3.2: 修改 `src/main.js` 中组件导入：`@ant-design-vue/pro-layout` → `antdv-pro-layout`
  - [x] SubTask 3.3: 在 main.js 中新增 `PageContainer` 插件注册：`app.use(ProLayout).use(PageContainer)`

- [x] Task 4: 适配 BasicLayout.vue 的 ProLayout API 变更
  - [x] SubTask 4.1: 修改 `getMenuData`、`clearMenuItem` 的导入路径为 `antdv-pro-layout`
  - [x] SubTask 4.2: 将 `layout: 'left'` 改为 `layout: 'side'`
  - [x] SubTask 4.3: 将 `navTheme: 'dark'` 拆分为 `theme` 和 `menuTheme` 属性
  - [x] SubTask 4.4: 将 `#rightContentRender` 插槽改为 `#headerContentRightRender`

- [x] Task 5: 全局替换 Modal 组件 `:visible` 为 `:open`
  - [x] SubTask 5.1: 批量替换所有 `.vue` 文件中 `a-modal` 的 `:visible` 为 `:open`
  - [x] SubTask 5.2: 批量替换所有 `.vue` 文件中 `v-model:visible` 为 `v-model:open`

- [x] Task 6: 更新 vite.config.js 配置
  - [x] SubTask 6.1: 更新 `optimizeDeps.include` 中的包名（如需要）

- [x] Task 7: 验证构建与运行
  - [x] SubTask 7.1: 执行 `pnpm run build` 确认构建成功
  - [x] SubTask 7.2: 执行 `pnpm run dev` 确认开发服务器正常启动

# Task Dependencies

- Task 2, 3, 4, 5, 6 依赖 Task 1（需要先安装新依赖）
- Task 4 依赖 Task 3（需要先完成导入路径变更）
- Task 7 依赖 Task 1-6 全部完成
