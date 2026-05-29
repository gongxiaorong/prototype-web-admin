# 完善 antdv-pro-layout 基础布局功能

## Why

当前 BasicLayout.vue 仅使用了 antdv-pro-layout 的基础属性（title/layout/theme/menuData 等），大量高级功能未启用：PageContainer 页面容器、GlobalFooter 页脚、面包屑导航、Logo 品牌标识、自定义菜单渲染等。需要补充这些功能以提供完整的后台管理布局体验。

## What Changes

- 在 proConfig 中添加 `logo` 属性，配置侧边栏品牌图标
- 在 BasicLayout 中使用 `#footerRender` 插槽集成 `GlobalFooter` 组件，显示版权信息和链接
- 在 BasicLayout 中添加 `#breadcrumbRender` 插槽实现自定义面包屑导航
- 在典型页面中使用 `PageContainer` 组件包裹内容区，提供统一的 PageHeader + 面包屑
- 在 BasicLayout 中添加 `#menuFooterRender` 插槽，显示菜单底部信息
- 数据使用假数据填充

## Impact

- Affected specs: 布局系统
- Affected code:
  - `src/layouts/BasicLayout.vue` - 添加 logo、footerRender、breadcrumbRender、menuFooterRender
  - `src/views/payment/dashboard/index.vue`（如存在）或选一个典型页面 - 使用 PageContainer 包裹

## ADDED Requirements

### Requirement: Logo 品牌标识
系统 SHALL 在侧边栏菜单头部显示 Logo 图标和标题

#### Scenario: 侧边栏显示 Logo
- **WHEN** 用户访问任意页面
- **THEN** 侧边栏顶部显示 Logo 图标和管理系统标题

### Requirement: GlobalFooter 全局页脚
系统 SHALL 在布局底部显示全局页脚，包含版权信息和链接

#### Scenario: 页脚显示版权和链接
- **WHEN** 用户访问任意页面
- **THEN** 页面底部显示版权信息和相关链接

### Requirement: 面包屑导航
系统 SHALL 在内容区顶部显示面包屑导航

#### Scenario: 面包屑显示当前路径
- **WHEN** 用户导航到某个子页面
- **THEN** 内容区顶部显示从首页到当前页面的面包屑路径

### Requirement: PageContainer 页面容器
系统 SHALL 在典型内容页面使用 PageContainer 组件包裹，提供统一的页面头部

#### Scenario: 页面使用 PageContainer
- **WHEN** 用户访问使用 PageContainer 的页面
- **THEN** 页面内容上方显示统一的 PageHeader（含标题、面包屑）

### Requirement: 菜单底部信息
系统 SHALL 在侧边栏菜单底部显示版本号等信息

#### Scenario: 菜单底部显示版本
- **WHEN** 用户展开侧边栏菜单
- **THEN** 菜单底部显示应用版本号

## MODIFIED Requirements

### Requirement: BasicLayout 配置
- proConfig SHALL 增加 `logo` 属性
- BasicLayout 模板 SHALL 增加 `#footerRender`、`#breadcrumbRender`、`#menuFooterRender` 插槽
