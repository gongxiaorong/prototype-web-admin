# 替换 ProLayout 库并升级 ant-design-vue 至 4.x

## Why

当前项目使用 `@ant-design-vue/pro-layout@^3.2.5` + `ant-design-vue@^3.2.20`，该组合已停止维护。需要替换为社区活跃维护的 `antdv-pro-layout@^4.2.1` 并同步升级 `ant-design-vue` 至 4.x，以获得更好的兼容性、安全补丁和新特性支持。

## What Changes

- **BREAKING** 将 `@ant-design-vue/pro-layout` 替换为 `antdv-pro-layout@^4.2.1`
- **BREAKING** 将 `ant-design-vue` 从 `^3.2.20` 升级至 `^4.x`
- 升级 `@ant-design/icons-vue` 至与 ant-design-vue 4.x 兼容版本
- 修改所有 CSS 导入路径适配新库
- 修改 ProLayout 组件注册方式（新增 PageContainer 插件注册）
- 修改 ProLayout 属性名适配新 API（layout/navTheme 等）
- 修改插槽名称适配新 API（rightContentRender → headerContentRightRender）
- 将所有 Modal 组件的 `:visible` 属性替换为 `:open`（ant-design-vue 4.x breaking change）
- 更新 vite.config.js 的 optimizeDeps 配置

## Impact

- Affected specs: 布局系统、弹窗交互
- Affected code:
  - `package.json` - 依赖版本变更
  - `src/main.js` - CSS 导入路径、插件注册
  - `src/App.vue` - locale 导入路径（需确认 v4 路径是否变化）
  - `src/layouts/BasicLayout.vue` - ProLayout 导入、属性、插槽
  - `vite.config.js` - optimizeDeps 配置
  - 所有使用 `a-modal` 的 `.vue` 文件（约 20+ 个文件）- `:visible` → `:open`

## ADDED Requirements

### Requirement: antdv-pro-layout 样式导入
系统 SHALL 使用 `antdv-pro-layout/dist/style.css` 替代 `@ant-design-vue/pro-layout/dist/style.css`

### Requirement: ant-design-vue 4.x 样式导入
系统 SHALL 使用 `ant-design-vue/dist/reset.css` 替代 `ant-design-vue/dist/antd.css`

### Requirement: PageContainer 插件注册
系统 SHALL 在 main.js 中同时注册 `ProLayout` 和 `PageContainer` 插件

## MODIFIED Requirements

### Requirement: ProLayout 组件属性
- `layout: 'left'` SHALL 改为 `layout: 'side'`
- `navTheme: 'dark'` SHALL 改为 `theme` + `menuTheme` 分离控制
- `disable-content-margin` SHALL 改为 `disableMargin`（如新 API 支持）

### Requirement: ProLayout 插槽
- `#rightContentRender` SHALL 改为 `#headerContentRightRender`

### Requirement: Modal 组件可见性控制
- 所有 `a-modal` 的 `:visible` 属性 SHALL 替换为 `:open`
- 所有 `v-model:visible` SHALL 替换为 `v-model:open`

## REMOVED Requirements

### Requirement: @ant-design-vue/pro-layout
**Reason**: 该包已被 antdv-pro-layout 替代，不再维护
**Migration**: 全部替换为 antdv-pro-layout，API 基本兼容，仅需调整属性名和插槽名
