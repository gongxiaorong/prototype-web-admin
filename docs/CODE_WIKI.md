# 项目 Code Wiki 文档

## 1. 项目概述

### 1.1 项目简介

本项目是一个基于 **Vue 3** 的企业级管理后台系统，包含两大核心业务模块：

| 模块 | 名称 | 功能定位 |
|------|------|----------|
| **支付系统** | payment | 处理支付订单、退款、对账等支付相关业务 |
| **换电系统** | battery-swap | 两轮车换电业务管理，含平台、品牌、加盟商三级架构 |

### 1.2 技术栈

| 分类 | 技术 | 版本 |
|------|------|------|
| 前端框架 | Vue | ^3.5.29 |
| 路由管理 | Vue Router | ^5.0.3 |
| UI组件库 | Ant Design Vue | ^3.2.20 |
| 布局组件 | @ant-design-vue/pro-layout | ^3.2.5 |
| 构建工具 | Vite | beta |
| CSS框架 | WindiCSS | ^3.5.6 |
| 代码检查 | ESLint / OXLint | - |

### 1.3 项目架构

```mermaid
graph TD
    A[项目根目录] --> B[src/]
    B --> C[layouts/]
    B --> D[router/]
    B --> E[utils/]
    B --> F[views/]
    F --> G[payment/]
    F --> H[battery-swap/]
    G --> G1[application/]
    G --> G2[order/]
    G --> G3[reconciliation/]
    G --> G4[system/]
    G --> G5[auth/]
    H --> H1[platform/]
    H --> H2[brand/]
    H --> H3[franchise/]
```

---

## 2. 目录结构

```
├── docs/                    # 文档目录
│   └── CODE_WIKI.md         # 代码Wiki文档
├── public/                  # 静态资源
│   └── favicon.ico          # 网站图标
├── src/                     # 源代码
│   ├── assets/              # 静态资源文件
│   │   ├── base.css         # 基础样式
│   │   ├── logo.svg         # Logo
│   │   └── main.css         # 主样式
│   ├── layouts/             # 布局组件
│   │   ├── BasicLayout.vue  # 基础布局（含侧边栏）
│   │   ├── BlankLayout.vue  # 空白布局
│   │   ├── RightContent.vue # 右侧内容区
│   │   └── TimezoneSwitchModal.vue # 时区切换弹窗
│   ├── router/              # 路由配置
│   │   └── index.js         # 路由定义
│   ├── utils/               # 工具函数
│   │   └── utils.js         # 通用工具方法
│   ├── views/               # 页面视图
│   │   ├── battery-swap/    # 换电系统模块
│   │   └── payment/         # 支付系统模块
│   ├── App.vue              # 根组件
│   └── main.js              # 入口文件
├── .editorconfig            # 编辑器配置
├── .gitignore               # Git忽略文件
├── package.json             # 项目依赖配置
├── vite.config.js           # Vite构建配置
└── windi.config.js          # WindiCSS配置
```

---

## 3. 核心模块详解

### 3.1 支付系统 (payment)

#### 3.1.1 模块架构

| 子模块 | 路径 | 功能说明 |
|--------|------|----------|
| 应用管理 | `views/payment/application/` | 项目管理、应用配置 |
| 交易管理 | `views/payment/order/` | 支付订单、退款订单、交易流水 |
| 对账管理 | `views/payment/reconciliation/` | 对账批次、文件、差异处理 |
| 系统管理 | `views/payment/system/` | 渠道、商户、货币、时区配置 |
| 权限管理 | `views/payment/auth/` | 账号、角色、菜单管理 |

#### 3.1.2 路由结构

```mermaid
graph LR
    payment --> application
    payment --> order
    payment --> reconciliation
    payment --> system
    payment --> auth
    
    application --> project
    application --> config
    
    order --> pay
    order --> refund
    order --> flow
    
    reconciliation --> batch
    reconciliation --> file
    reconciliation --> diff
    
    system --> channel
    system --> merchant
    system --> currency-config
    system --> timezone-config
    
    auth --> account
    auth --> role
    auth --> menu
```

### 3.2 换电系统 (battery-swap)

#### 3.2.1 三级架构

换电系统采用**平台-品牌-加盟商**三级架构设计：

| 层级 | 路径 | 职责说明 |
|------|------|----------|
| **平台层** | `views/battery-swap/platform/` | 全局数据概览、品牌管理、加盟商管理、城市管理、设备总览 |
| **品牌层** | `views/battery-swap/brand/` | 品牌级数据概览、加盟商管理、换电站管理、设备管理 |
| **加盟层** | `views/battery-swap/franchise/` | 加盟商级数据概览、换电站管理、套餐管理、订单管理、用户管理 |

#### 3.2.2 功能矩阵

| 功能 | 平台层 | 品牌层 | 加盟层 |
|------|:-----:|:-----:|:-----:|
| 数据概览 | ✅ | ✅ | ✅ |
| 品牌管理 | ✅ | - | - |
| 加盟商管理 | ✅ | ✅ | - |
| 城市管理 | ✅ | - | - |
| 换电站管理 | - | ✅ | ✅ |
| 换电柜管理 | ✅ | ✅ | ✅ |
| 电池管理 | ✅ | ✅ | ✅ |
| 套餐管理 | - | - | ✅ |
| 订单管理 | - | - | ✅ |
| 用户管理 | ✅ | - | ✅ |
| 设备字典配置 | ✅ | - | - |

---

## 4. 关键组件与类

### 4.1 布局组件

#### BasicLayout.vue

**位置**: `src/layouts/BasicLayout.vue`

**功能**: 系统主布局组件，包含侧边栏菜单、顶部导航栏、路由视图

**核心特性**:
- 集成 `@ant-design-vue/pro-layout` 实现专业管理后台布局
- 响应式侧边栏折叠/展开
- 动态菜单数据生成（从路由配置自动提取）
- 路由切换动画效果

**关键代码逻辑**:

```javascript
// 从路由配置自动生成菜单
const { menuData } = getMenuData(clearMenuItem(router.getRoutes()))

// 监听路由变化，同步菜单选中状态
watch(router.currentRoute, () => {
  const matched = router.currentRoute.value.matched.concat()
  state.selectedKeys = matched.filter(r => r.name !== 'index').map(r => r.path)
  state.openKeys = matched.filter(r => r.path !== router.currentRoute.value.path).map(r => r.path)
}, { immediate: true })
```

#### BlankLayout.vue

**位置**: `src/layouts/BlankLayout.vue`

**功能**: 空白布局容器，用于嵌套路由场景，仅包含路由视图出口

### 4.2 工具函数

#### utils.js

**位置**: `src/utils/utils.js`

**功能**: 全局工具函数和常量映射集合

**核心模块**:

| 类别 | 映射常量 | 用途 |
|------|----------|------|
| 货币 | `currencyMap`, `getCurrencyText()` | 货币代码与中文名称映射 |
| 支付方式 | `payTypeMap`, `getPayTypeText()` | 支付方式代码映射 |
| 订单状态 | `statusTextMap`, `statusColorMap` | 订单状态文本及颜色 |
| 退款状态 | `refundStatusMap`, `refundStatusColorMap` | 退款状态映射 |
| 对账状态 | `reconcileStatusMap`, `reconcileStatusColorMap` | 对账状态映射 |
| 菜单权限 | `menuTypeMap`, `permissionTypeMap` | 菜单和权限类型映射 |

**常用方法示例**:

```javascript
// 获取货币显示文本
getCurrencyText('CNY')  // → '人民币-CNY'

// 获取金额格式化显示
getAmountText(100, 'CNY')  // → '¥ 100'
getAmountText(500, 'THB')  // → '500 ฿'

// 获取状态文本和颜色
getStatusText('SUCCESS')      // → '支付成功'
getStatusColor('WAIT_PAY')    // → 'orange'
```

---

## 5. 路由配置

### 5.1 路由结构

路由配置采用**多层嵌套**设计，支持三级菜单展示：

```javascript
{
  path: '/payment',
  name: 'payment',
  component: BlankLayout,
  children: [
    {
      path: '/payment/application',
      name: 'payment-application',
      component: BlankLayout,
      children: [
        {
          path: '/payment/application/project',
          name: 'payment-application-project',
          component: () => import('@/views/payment/application/project/list/index.vue')
        }
      ]
    }
  ]
}
```

### 5.2 路由元信息

每个路由可配置以下元信息：

| 属性 | 类型 | 说明 |
|------|------|------|
| `title` | string | 菜单显示名称 |
| `icon` | string | 菜单图标（iconfont） |
| `flat` | boolean | 是否在侧边栏平铺显示 |

### 5.3 路由懒加载

所有页面组件均采用**动态导入**实现懒加载：

```javascript
component: () => import('@/views/payment/application/project/list/index.vue')
```

---

## 6. 依赖关系

### 6.1 核心依赖

| 依赖 | 用途 | 版本 |
|------|------|------|
| `vue` | 前端框架 | ^3.5.29 |
| `vue-router` | 路由管理 | ^5.0.3 |
| `ant-design-vue` | UI组件库 | ^3.2.20 |
| `@ant-design-vue/pro-layout` | 专业布局组件 | ^3.2.5 |
| `@ant-design/icons-vue` | 图标库 | ^6.1.0 |

### 6.2 开发依赖

| 依赖 | 用途 |
|------|------|
| `vite` | 构建工具 |
| `@vitejs/plugin-vue` | Vue插件 |
| `vite-plugin-windicss` | WindiCSS集成 |
| `vite-plugin-vue-devtools` | Vue开发者工具 |
| `eslint` / `oxlint` | 代码检查 |
| `less` | CSS预处理器 |

### 6.3 依赖关系图

```mermaid
graph TD
    A[项目] --> B[vue]
    A --> C[vue-router]
    A --> D[ant-design-vue]
    D --> E[@ant-design/icons-vue]
    A --> F[@ant-design-vue/pro-layout]
    A --> G[windicss]
    
    H[vite] --> I[@vitejs/plugin-vue]
    H --> J[vite-plugin-windicss]
    H --> K[vite-plugin-vue-devtools]
```

---

## 7. 项目运行

### 7.1 环境要求

- **Node.js**: ^20.19.0 || >=22.12.0
- **包管理**: pnpm

### 7.2 安装依赖

```bash
pnpm install
```

### 7.3 开发模式

```bash
pnpm run dev
```

启动后访问 `http://localhost:5173`

### 7.4 构建生产版本

```bash
pnpm run build
```

### 7.5 预览生产版本

```bash
pnpm run preview
```

### 7.6 代码检查与格式化

```bash
# 代码检查
pnpm run lint

# 代码格式化
pnpm run format
```

---

## 8. 配置文件说明

### 8.1 vite.config.js

**主要配置项**:
- `resolve.alias`: 路径别名配置，`@` 指向 `src/`
- `server.host`: 允许外部访问（0.0.0.0）
- `optimizeDeps`: 预构建依赖优化

### 8.2 jsconfig.json

配置路径别名的类型提示：

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

---

## 9. 样式管理

### 9.1 样式加载顺序

1. `ant-design-vue/dist/antd.css` - Ant Design 基础样式
2. `@ant-design-vue/pro-layout/dist/style.css` - Pro Layout 样式
3. `virtual:windi.css` - WindiCSS 样式
4. `./assets/main.css` - 自定义全局样式

### 9.2 WindiCSS

支持原子化CSS，通过 `vite-plugin-windicss` 集成到项目中。

---

## 10. 代码规范

### 10.1 代码检查工具

- **OXLint**: 高性能代码检查
- **ESLint**: Vue代码规范检查

### 10.2 代码格式化

- **oxfmt**: 代码格式化工具

### 10.3 运行命令

```bash
# 自动修复代码问题
pnpm run lint

# 格式化代码
pnpm run format
```

---

## 11. 扩展说明

### 11.1 新增页面路由

如需添加新页面，需在 `src/router/index.js` 中添加路由配置：

```javascript
{
  path: '/payment/new-module',
  name: 'payment-new-module',
  meta: { title: '新模块' },
  component: () => import('@/views/payment/new-module/index.vue')
}
```

### 11.2 新增工具函数

在 `src/utils/utils.js` 中添加新的常量映射或工具方法。

---

## 附录：文件路径速查

| 文件 | 路径 |
|------|------|
| 入口文件 | `src/main.js` |
| 根组件 | `src/App.vue` |
| 路由配置 | `src/router/index.js` |
| 工具函数 | `src/utils/utils.js` |
| 基础布局 | `src/layouts/BasicLayout.vue` |
| 空白布局 | `src/layouts/BlankLayout.vue` |
| 构建配置 | `vite.config.js` |
| 依赖配置 | `package.json` |