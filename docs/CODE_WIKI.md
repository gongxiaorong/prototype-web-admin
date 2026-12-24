# 项目 Code Wiki 文档

> 本文件描述当前仓库的实际代码结构与模块组织，随代码演进维护。业务术语与领域共识见仓库根 `CONTEXT.md`，定价链路见 `docs/1.6.0/web/pricing-overview.md`，页面规范见 `AGENTS.md`。

## 1. 项目概述

### 1.1 项目简介

本项目是一个基于 **Vue 3** 的企业级多系统管理后台（仓库名 `pay`），采用「系统门户 + 多业务系统」的组织方式。业务系统清单维护在 `src/config/systems.js`，由门户首页卡片墙与布局内「切换系统」下拉共同消费。

| 系统                  | 根路由                 | 功能定位                                                                  |
| --------------------- | ---------------------- | ------------------------------------------------------------------------- |
| **支付系统**          | `/payment`             | 支付订单、退款订单、交易流水、对账、渠道/币种/时区配置、权限管理          |
| **换电系统-新增**     | `/battery-swap`        | 两轮车换电业务，含平台 / 品牌 / 加盟商三级运营                            |
| **租车系统-平台端**   | `/car-rental-platform` | 平台侧资产中心（型号管理：车型 / 电池型号模板；设备管理：车辆 / 电池） |
| **租车系统-运营平台** | `/car-rental`          | 首页、数据统计、型号管理、设备管理、用户管理、商品管理（含定价）、订单管理、门店管理、运营配置 |
| **APP 发布管理**      | `/app-center`          | 客户端应用列表与版本发布管理                                              |

`/`（`src/views/system-portal/index.vue`）为系统门户首页，展示上述系统卡片墙；`/login` 为登录页（`src/views/payment/login/`）。

### 1.2 技术栈

| 分类       | 技术                  | 版本     |
| ---------- | --------------------- | -------- |
| 前端框架   | Vue                   | ^3.5.29  |
| 路由管理   | Vue Router            | ^5.0.3   |
| 状态管理   | Pinia                 | ^3.0.4   |
| UI 组件库  | Ant Design Vue        | ^4.2.3   |
| 布局组件   | antdv-pro-layout      | ^4.2.1   |
| 图标库     | @ant-design/icons-vue | ^7.0.1   |
| 日期处理   | dayjs                 | ^1.11.20 |
| 构建工具   | Vite                  | beta     |
| CSS 框架   | WindiCSS              | ^3.5.6   |
| 代码检查   | OXLint / ESLint       | -        |
| 代码格式化 | oxfmt                 | -        |

### 1.3 项目架构

```mermaid
graph TD
    A[项目根目录] --> B[src/]
    B --> C[layouts/]
    B --> D[router/]
    B --> E[config/]
    B --> F[stores/]
    B --> G[utils/]
    B --> H[views/]
    C --> C1[BasicLayout.vue]
    C --> C2[BlankLayout.vue]
    C --> C3[RightContent.vue]
    C --> C4[TimezoneSwitchModal.vue]
    E --> E1[systems.js 系统清单]
    E --> E2[timezones.js 时区单源]
    F --> F1[config.js 时区/语言]
    H --> H1[system-portal/ 门户]
    H --> H2[payment/ 支付系统]
    H --> H3[battery-swap/ 换电系统-新增]
    H --> H4[car-rental/ 租车-运营]
    H --> H5[app-center/ APP发布]
```

---

## 2. 目录结构

```
├── docs/                       # 文档（索引见 docs/README.md）
│   ├── README.md               # 文档索引
│   ├── CODE_WIKI.md            # 本文档（全局结构）
│   ├── 1.6.0/                  # 当前版本（运营平台 / 管理平台）
│   │   ├── pr-axure-annotations.md # 版本 Axure 标注
│   │   ├── web/                # Web 端需求、定价链路、订单流程与单功能 PRD
│   │   ├── app/                # 移动端总纲、商户 App / 用户 App 端册与 mockup
│   │   └── axure/              # Axure 标注（车辆保险 + 移动端）
│   └── adr/                    # 架构决策记录（跨版本）
├── public/                     # 静态资源
├── src/
│   ├── assets/                 # 全局样式
│   ├── config/                 # 系统/时区/语言等配置（单一数据源）
│   │   ├── systems.js          # 业务系统清单（门户卡片墙 + 系统切换）
│   │   ├── timezones.js        # 时区定义（真源）
│   │   └── index.js            # 兼容导出 + locale 列表
│   ├── layouts/
│   │   ├── BasicLayout.vue     # 主布局（pro-layout + 系统菜单）
│   │   ├── BlankLayout.vue     # 空白布局（嵌套路由壳）
│   │   ├── RightContent.vue    # 顶栏右侧（系统切换/时区/退出）
│   │   └── TimezoneSwitchModal.vue
│   ├── router/
│   │   └── index.js            # 路由定义（多系统挂在 /system 壳下）
│   ├── stores/                 # Pinia stores
│   │   ├── config.js           # 时区/语言（localStorage 持久化）
│   │   ├── appClient.js        # APP 客户端（应用 + 平台子项）
│   │   └── appVersion.js       # APP 版本（草稿/已发布/已下线）
│   ├── utils/
│   │   └── utils.js            # 枚举映射与通用工具
│   ├── views/                  # 页面视图（按系统划分）
│   │   ├── system-portal/      # 系统门户首页
│   │   ├── payment/            # 支付系统
│   │   ├── battery-swap/       # 换电系统-新增
│   │   ├── car-rental/         # 租车系统（运营/平台侧）
│   │   ├── app-center/         # APP 发布管理
│   │   └── car-rental-old/     # 旧版遗留（未挂路由，勿新增引用）
│   ├── App.vue                 # 根组件（a-config-provider 动态语言）
│   └── main.js                 # 入口
├── AGENTS.md                   # AI 编码规范
├── CONTEXT.md                  # 领域术语
├── package.json
├── vite.config.js
└── windi.config.js
```

---

## 3. 核心模块详解

### 3.1 系统门户与路由壳

- **系统门户**（`src/views/system-portal/index.vue`）：从 `@/config/systems` 渲染系统卡片墙，点击进入对应系统根路由。
- **路由壳**（`src/router/index.js`）：所有业务系统作为 `/system`（`BasicLayout`）的 children 挂载，各自 `redirect` 到默认子页。
- **BasicLayout.vue** 手动构造菜单：因 `getMenuData` 只取 `path === '/'` 的 children、且 `clearMenuItem` 会丢弃无 `name` 的 `/system` 节点，故从 `router.getRoutes()` 抽出 `/system` 的 children 套一层带 `name` 的虚拟根再交给 `getMenuData` 生成菜单数据。

### 3.2 支付系统 (payment)

| 子模块   | 路径（views/payment/）                                                                  | 功能说明                               |
| -------- | --------------------------------------------------------------------------------------- | -------------------------------------- |
| 登录     | `login/`                                                                                | 登录页                                 |
| 应用管理 | `application/project`、`application/config`                                             | 项目管理、应用管理                     |
| 交易管理 | `order/pay`、`order/refund`、`order/flow`                                               | 支付订单、退款订单、交易流水           |
| 对账管理 | `reconciliation/batch`、`reconciliation/file`、`reconciliation/diff`                    | 对账批次、对账文件、对账差异           |
| 系统管理 | `system/channel`、`system/merchant`、`system/currency-config`、`system/timezone-config` | 交易渠道、渠道商户、币种规则、时区规则 |
| 权限管理 | `auth/account`、`auth/role`、`auth/menu`                                                | 账号、角色、菜单                       |

### 3.3 换电系统-新增 (battery-swap)

采用**平台 - 品牌 - 加盟商**三级架构，对应 `views/battery-swap/platform|brand|franchise`：

| 层级       | 主要功能                                                                                                                                                                                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **平台层** | 数据概览/运营大屏、品牌、加盟商、设备（注册/换电柜/电池/维护）、营销（广告/公告）、用户、订单（列表/异常/结算/投诉）、财务（提现/流水/发票/押金）、风控合规（模板/告警/审计）、数据报表、基础配置（城市/设备字典）、账号 |
| **品牌层** | 数据概览、设备（导入/监控/维护/调度/换电柜/电池）、营销（广告/公告）、用户、加盟商、换电站、交易（订单/投诉/异常）、财务、账号                                                                                           |
| **加盟层** | 数据概览、设备（换电柜/电池）、用户、换电站、套餐、交易                                                                                                                                                                  |

### 3.4 租车系统 (car-rental)

视图位于 `views/car-rental/`，按平台端与运营端拆分两套路由：

- **平台端**（`/car-rental-platform`，`views/car-rental/platform-vehicle|platform-battery`）：
  - 资产中心 → 型号管理：车型管理（`platform-vehicle/model-list`，模板维护）、电池型号管理（`platform-battery/model-list`，模板维护）
  - 资产中心 → 设备管理：车辆列表（`platform-vehicle/vehicle-list`）、电池列表（`platform-battery/battery-list`，只读）
- **运营平台**（`/car-rental`）：
  - 首页（`platform-placeholder` 占位）
  - 数据统计（`statistics/`）：营收统计、车辆里程
  - 型号管理（`operation-vehicle/model-list`、`battery/model/list`）：车型管理、电池型号管理；支持「从模板库选择」预填
  - 设备管理（`operation-vehicle/vehicle-list`、`battery/list`、`charging/list`）：车辆、电池、充电桩列表
  - 保险管理（`insurance/vehicle/list` + `insurance/vehicle/detail`，mock 与弹窗在 `insurance/`）：车辆保险列表、详情、新增投保与更新（批改）
  - 用户管理（`user/list` + `user/detail` 钱包弹窗）
  - 商品管理（`goods/`）：商品列表 + 商品详情（定价入口 `components/PriceSchemeEditor`）
  - 订单管理（`order/`）：租赁订单、以租代购、充电订单、充值订单，各含列表 + 详情（复用 `order/detail-tabs`、`order/fee-detail` 等公共组件）
  - 门店管理（`store/config`）：门店列表
  - 运营配置（`config/operation|recharge|notice|service`）：订单配置（含自动续租 `renewConfigStore`）、充值配置、消息推送、客服配置
  - 系统管理 / 日志管理：`platform-placeholder` 占位
  - **营销活动**（`marketing/`）：菜单与路由整组注释，属后续版本

> 说明：`views/car-rental/{installment,strategy}` 目录为早期遗留骨架，对应路由已被注释；`views/car-rental-old/` 为更早版本，均未挂路由。保险模块已按 `insurance/vehicle/` 重建并挂载路由，旧 `insurance/list` 已删除。
> 定价模型与三端差异见 `pricing-overview.md` / `price-entry-model-spec.md`；需求口径见 `prd-rental-org-pricing.md` 及三个子册。

### 3.5 APP 发布管理 (app-center)

视图位于 `views/app-center/system/`：

- 客户端列表（`client/index.vue`）：树形展示应用 + Android/iOS 平台子项，操作含编辑、版本管理、新增版本。
- 版本管理（`system/version/components/`）：草稿/已发布/已下线，含静默/建议/强制更新策略与语义化版本比较（`stores/appVersion.js`）。

### 3.6 换电系统-新增与租车系统的公共约定

- 页面多采用「列表 + 详情弹窗/详情页」，布局/弹窗规范见 `AGENTS.md`。
- 详情页资金/退款等业务在当前为前端 Mock 数据，标注 `TODO` 处为待接接口。

---

## 4. 关键组件与类

### 4.1 布局组件

#### BasicLayout.vue

**位置**: `src/layouts/BasicLayout.vue`

**功能**: 系统主布局，基于 `antdv-pro-layout` 的 `pro-layout` 组件，含侧边栏菜单、顶栏右侧（系统切换/时区/退出）、面包屑、路由过渡。

**核心特性**:

- 菜单由路由配置（`/system` 壳的 children）自动生成（见 §3.1）。
- 顶部右侧通过 `RightContent` 提供「切换系统」下拉与「切换时区」入口。
- 当前系统标题/系统列表来自 `@/config/systems`。

#### BlankLayout.vue

**位置**: `src/layouts/BlankLayout.vue`

**功能**: 空白布局容器，用于多层嵌套路由（仅含路由视图出口）。

#### RightContent.vue / TimezoneSwitchModal.vue

顶栏用户区（系统切换、修改密码、切换时区、退出登录占位）与时区切换弹窗。

### 4.2 全局状态与配置

| Store / 配置 | 文件                       | 说明                                                                           |
| ------------ | -------------------------- | ------------------------------------------------------------------------------ |
| `config`     | `src/stores/config.js`     | 时区/语言状态（读取 localStorage，缺省回退浏览器与 `Asia/Shanghai` / `zh-CN`） |
| `appClient`  | `src/stores/appClient.js`  | APP 客户端（应用树 + 平台子项），平台下拉/标签取这里                           |
| `appVersion` | `src/stores/appVersion.js` | APP 版本生命周期与语义化版本比较                                               |
| 时区         | `src/config/timezones.js`  | 时区唯一真源（UTC 偏移由 code 派生）                                           |
| 系统清单     | `src/config/systems.js`    | 业务系统列表（门户卡片墙 + 系统切换共用）                                      |

### 4.3 工具函数

**位置**: `src/utils/utils.js`

**功能**: 全局枚举映射与通用工具，供各系统页面复用。

| 类别     | 映射常量                                        | 用途               |
| -------- | ----------------------------------------------- | ------------------ |
| 货币     | `currencyMap`, `getCurrencyText()`              | 货币代码与名称映射 |
| 支付方式 | `payTypeMap`, `getPayTypeText()`                | 支付方式代码映射   |
| 订单状态 | `statusTextMap`, `statusColorMap`               | 订单状态文本及颜色 |
| 退款状态 | `refundStatusMap`, `refundStatusColorMap`       | 退款状态映射       |
| 对账状态 | `reconcileStatusMap`, `reconcileStatusColorMap` | 对账状态映射       |
| 菜单权限 | `menuTypeMap`, `permissionTypeMap`              | 菜单/权限类型映射  |

---

## 5. 路由配置

### 5.1 路由组织

路由以 `/system`（`BasicLayout`）为壳，`children` 平铺各业务系统（支付/换电/租车平台端/租车运营/APP 发布），每系统自身再嵌套到 `BlankLayout` 与叶子页面：

```javascript
{
  path: '/system',
  component: () => import('@/layouts/BasicLayout.vue'),
  children: [
    {
      path: '/payment',            // 支付系统
      name: 'payment',
      component: BlankLayout,
      redirect: () => ({ name: 'payment-application-project' }),
      children: [
        {
          path: '/payment/application',
          name: 'payment-application',
          component: BlankLayout,
          children: [ /* 叶子页面：懒加载 import('@/views/.../index.vue') */ ],
        },
      ],
    },
    // ... /battery-swap /car-rental-platform /car-rental /app-center
  ],
}
```

独立路由：`/`（系统门户）、`/login`。

### 5.2 路由元信息

| 属性         | 类型    | 说明                           |
| ------------ | ------- | ------------------------------ |
| `title`      | string  | 菜单显示名称                   |
| `icon`       | string \| VNode | 菜单图标。字符串走 iconfont；`rentalIcons` / `platformIcons` 常量传 VNode（antd 图标） |
| `flat`       | boolean | 是否平铺显示                   |
| `hideInMenu` | boolean | 详情等隐藏页不展示在菜单       |

### 5.3 路由懒加载

所有页面组件均采用动态导入实现懒加载，如 `() => import('@/views/payment/application/project/list/index.vue')`。

---

## 6. 依赖关系

### 6.1 核心依赖

| 依赖                    | 用途         |
| ----------------------- | ------------ |
| `vue`                   | 前端框架     |
| `vue-router`            | 路由管理     |
| `pinia`                 | 状态管理     |
| `ant-design-vue`        | UI 组件库    |
| `antdv-pro-layout`      | 专业布局组件 |
| `@ant-design/icons-vue` | 图标库       |
| `dayjs`                 | 日期处理     |
| `windicss`              | 原子化 CSS   |

### 6.2 开发依赖

| 依赖                          | 用途             |
| ----------------------------- | ---------------- |
| `vite` + `@vitejs/plugin-vue` | 构建             |
| `vite-plugin-windicss`        | WindiCSS 集成    |
| `unplugin-vue-components`     | 组件自动导入     |
| `vite-plugin-vue-devtools`    | Vue 开发者工具   |
| `oxlint` / `eslint` / `oxfmt` | 代码检查与格式化 |

---

## 7. 项目运行

环境要求：Node ^20.19.0 || >=22.12.0，包管理 `pnpm`。

```bash
pnpm install    # 安装依赖
pnpm dev        # 开发模式，访问 http://localhost:5173
pnpm build      # 构建生产版本
pnpm preview    # 预览生产版本
pnpm lint       # 代码检查（oxlint + eslint）
pnpm format     # 代码格式化（oxfmt src/）
```

---

## 8. 配置文件说明

### 8.1 vite.config.js

- `resolve.alias`：`@` → `src/`
- `server.host: '0.0.0.0'`：允许外部访问
- 插件：`vue`、`vueDevTools`、`WindiCSS`、`unplugin-vue-components`

### 8.2 jsconfig.json

配置路径别名类型提示：`"@/*": ["src/*"]`。

### 8.3 时区 / 语言

- `src/config/timezones.js` 是时区唯一真源；`src/config/index.js` 导出 `timezoneList` / `enabledTimezones` / `localeList` / 默认值（`Asia/Shanghai`、`zh-CN`）。
- `App.vue` 依据 `config` store 的 `locale` 动态切换 ant-design-vue 语言包（zh-CN / zh-TW / en-US）。

---

## 9. 样式管理

### 9.1 样式加载顺序（main.js）

1. `ant-design-vue/dist/reset.css` - Ant Design 重置样式
2. `antdv-pro-layout/dist/style.css` - Pro Layout 样式
3. `virtual:windi.css` - WindiCSS 样式
4. `./assets/main.css` - 自定义全局样式

### 9.2 WindiCSS

通过 `vite-plugin-windicss` 集成，配置见 `windi.config.js`。

---

## 10. 代码规范

- 代码检查：`oxlint`（默认）+ `eslint`（Vue 相关），命令 `pnpm lint`。
- 代码格式化：`oxfmt`，命令 `pnpm format`（格式化 `src/`）。
- 页面/弹窗布局规范、列表页结构见仓库根 `AGENTS.md`。

---

## 11. 扩展说明

### 11.1 新增业务系统

1. 在 `src/router/index.js` 的 `/system` children 下追加系统根路由（`BlankLayout` + redirect）。
2. 在 `src/config/systems.js` 追加系统卡片（门户首页与布局内切换即自动出现）。
3. 在 `src/views/<system>/` 下按模块/功能建立目录（参照 AGENTS.md §三）。

### 11.2 新增页面路由

在对应系统的 children 中加入路由，叶子页使用懒加载；详情等隐藏页加 `hideInMenu: true`。

---

## 附录：文件路径速查

| 文件           | 路径                                              |
| -------------- | ------------------------------------------------- |
| 入口文件       | `src/main.js`                                     |
| 根组件         | `src/App.vue`                                     |
| 路由配置       | `src/router/index.js`                             |
| 业务系统清单   | `src/config/systems.js`                           |
| 时区配置       | `src/config/timezones.js` / `index.js`            |
| 布局组件       | `src/layouts/BasicLayout.vue` / `BlankLayout.vue` |
| 工具函数       | `src/utils/utils.js`                              |
| 全局配置 store | `src/stores/config.js`                            |
| 领域术语       | `CONTEXT.md`                                      |
| 架构决策记录   | `docs/adr/`（0009 定价模型、0010 型号模板库、0011 商品承载定价、0012 门店降级为站点） |
| 页面规范       | `AGENTS.md`                                       |
