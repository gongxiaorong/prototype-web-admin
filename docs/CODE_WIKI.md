# Code Wiki - 支付管理与换电系统

## 一、项目概述

### 1.1 项目简介

本项目是一个基于 Vue 3 的企业级管理后台系统，整合了**支付管理系统**和**两轮车换电系统**两大业务模块。系统采用三级架构设计（平台端→品牌端→加盟商端），实现了权限、数据、财务、设备四大隔离。

### 1.2 技术栈

| 类别 | 技术 | 版本 |
|------|------|------|
| 框架 | Vue | ^3.5.29 |
| 路由 | Vue Router | ^5.0.3 |
| UI组件库 | Ant Design Vue | ^3.2.20 |
| 布局组件 | @ant-design-vue/pro-layout | ^3.2.5 |
| 图标 | @ant-design/icons-vue | ^6.1.0 |
| 构建工具 | Vite | beta |
| CSS方案 | WindiCSS | ^3.5.6 |
| 包管理器 | pnpm | - |

### 1.3 项目结构

```
pay/
├── docs/                          # 文档目录
│   └── 两轮车换电系统 三级架构PRD（产品需求文档）.md
├── public/                        # 静态资源
│   └── favicon.ico
├── src/                           # 源代码目录
│   ├── assets/                    # 静态资源
│   │   ├── base.css
│   │   ├── logo.svg
│   │   └── main.css
│   ├── layouts/                   # 布局组件
│   │   ├── BasicLayout.vue        # 基础布局（含侧边栏、顶栏）
│   │   ├── BlankLayout.vue        # 空白布局
│   │   ├── RightContent.vue       # 顶部右侧内容区
│   │   └── TimezoneSwitchModal.vue# 时区切换弹窗
│   ├── router/                    # 路由配置
│   │   └── index.js
│   ├── utils/                     # 工具函数
│   │   └── utils.js
│   ├── views/                     # 页面视图
│   │   ├── battery-swap/          # 换电系统模块
│   │   │   ├── brand/             # 品牌端
│   │   │   ├── franchise/         # 加盟商端
│   │   │   └── platform/          # 平台端
│   │   └── payment/               # 支付系统模块
│   │       ├── application/       # 应用管理
│   │       ├── auth/              # 权限管理
│   │       ├── login/             # 登录页
│   │       ├── order/             # 交易管理
│   │       ├── reconciliation/    # 对账管理
│   │       └── system/            # 系统管理
│   ├── App.vue                    # 根组件
│   └── main.js                    # 应用入口
├── .editorconfig                  # 编辑器配置
├── .gitignore                     # Git忽略配置
├── eslint.config.js               # ESLint配置
├── index.html                     # HTML入口
├── jsconfig.json                  # JS配置
├── package.json                   # 项目依赖配置
├── pnpm-lock.yaml                 # 依赖锁定文件
├── pnpm-workspace.yaml            # pnpm工作区配置
├── vite.config.js                 # Vite配置
└── windi.config.js                # WindiCSS配置
```

---

## 二、系统架构

### 2.1 整体架构图

```mermaid
graph TB
    subgraph Frontend["前端应用"]
        App[App.vue<br/>根组件]
        Router[Vue Router<br/>路由管理]
        
        subgraph Layouts["布局层"]
            BasicLayout[BasicLayout<br/>基础布局]
            BlankLayout[BlankLayout<br/>空白布局]
        end
        
        subgraph PaymentSystem["支付系统"]
            PaymentApp[应用管理]
            PaymentOrder[交易管理]
            PaymentRecon[对账管理]
            PaymentSystem2[系统管理]
            PaymentAuth[权限管理]
        end
        
        subgraph BatterySwapSystem["换电系统"]
            Platform[平台端]
            Brand[品牌端]
            Franchise[加盟商端]
        end
    end
    
    App --> Router
    Router --> BasicLayout
    Router --> BlankLayout
    BasicLayout --> PaymentSystem
    BasicLayout --> BatterySwapSystem
```

### 2.2 路由架构

系统采用嵌套路由设计，主要分为两大业务模块：

```mermaid
graph LR
    Root["/"] --> Login["/login<br/>登录页"]
    Root --> Payment["/payment<br/>支付系统"]
    Root --> BatterySwap["/battery-swap<br/>换电系统"]
    
    Payment --> AppMgmt["/payment/application<br/>应用管理"]
    Payment --> OrderMgmt["/payment/order<br/>交易管理"]
    Payment --> ReconMgmt["/payment/reconciliation<br/>对账管理"]
    Payment --> SysMgmt["/payment/system<br/>系统管理"]
    Payment --> AuthMgmt["/payment/auth<br/>权限管理"]
    
    BatterySwap --> Platform["/battery-swap/platform<br/>平台端"]
    BatterySwap --> Brand["/battery-swap/brand<br/>品牌端"]
    BatterySwap --> Franchise["/battery-swap/franchise<br/>加盟商端"]
```

### 2.3 三级架构设计

换电系统采用三级架构，实现数据、权限、财务、设备四大隔离：

```mermaid
graph TB
    subgraph Platform["平台端 - 全局管控"]
        P1[品牌管理]
        P2[全局配置]
        P3[设备资产]
        P4[风控审计]
    end
    
    subgraph Brand["品牌端 - 自主运营"]
        B1[加盟商管理]
        B2[定价套餐]
        B3[设备站点]
        B4[营销活动]
    end
    
    subgraph Franchise["加盟商端 - 线下落地"]
        F1[门店管理]
        F2[设备运维]
        F3[用户服务]
        F4[财务对账]
    end
    
    Platform --> Brand
    Brand --> Franchise
```

---

## 三、核心模块详解

### 3.1 支付系统模块

#### 3.1.1 模块结构

| 模块 | 路径 | 功能描述 |
|------|------|----------|
| 应用管理 | `/payment/application` | 项目管理、应用配置、渠道配置 |
| 交易管理 | `/payment/order` | 支付订单、退款订单、交易流水 |
| 对账管理 | `/payment/reconciliation` | 对账批次、对账文件、对账差异 |
| 系统管理 | `/payment/system` | 渠道配置、商户配置、货币规则、时区规则 |
| 权限管理 | `/payment/auth` | 账号管理、角色管理、菜单管理 |

#### 3.1.2 应用管理

**项目管理** ([index.vue](file:///c:/Users/22030644/.trae-cn/worktrees/pay/feat-generate-code-wiki-V06IzS/src/views/payment/application/project/list/index.vue))

- 项目列表展示（名称、应用数量、状态、备注、时间）
- 项目新增/编辑功能
- 项目启用/禁用切换

**应用配置** ([index.vue](file:///c:/Users/22030644/.trae-cn/worktrees/pay/feat-generate-code-wiki-V06IzS/src/views/payment/application/config/list/index.vue))

- 应用列表管理
- 密钥查看（公钥/私钥）
- 应用配置弹窗
- 渠道配置弹窗

#### 3.1.3 交易管理

**支付订单列表** ([index.vue](file:///c:/Users/22030644/.trae-cn/worktrees/pay/feat-generate-code-wiki-V06IzS/src/views/payment/order/pay/list/index.vue))

核心字段：

| 字段 | 说明 |
|------|------|
| orderNo | 平台支付订单号 |
| businessOrderNo | 应用支付订单号 |
| originalCurrencyId | 原始货币（CNY/THB） |
| originalAmount | 原始订单金额 |
| settleCurrencyId | 结算货币 |
| payStatus | 订单状态 |
| channelId | 交易渠道（通联支付/2C2P） |

订单状态流转：

```mermaid
stateDiagram-v2
    [*] --> CREATED: 创建订单
    CREATED --> WAIT_PAY: 待支付
    WAIT_PAY --> SUCCESS: 支付成功
    WAIT_PAY --> FAIL: 支付失败
    WAIT_PAY --> CLOSED: 超时关闭
    CREATED --> CLOSED: 用户取消
    SUCCESS --> [*]
    FAIL --> [*]
    CLOSED --> [*]
```

#### 3.1.4 权限管理

**菜单管理** ([index.vue](file:///c:/Users/22030644/.trae-cn/worktrees/pay/feat-generate-code-wiki-V06IzS/src/views/payment/auth/menu/list/index.vue))

- 树形菜单结构
- 菜单类型：目录(DIR)、菜单(MENU)、按钮(BUTTON)
- 菜单状态管理
- 权限配置

### 3.2 换电系统模块

#### 3.2.1 平台端

| 功能模块 | 路径 | 描述 |
|----------|------|------|
| 数据概览 | `/battery-swap/platform/dashboard` | 品牌/加盟商/设备统计、订单趋势、品牌分布、设备状态、城市排行 |
| 品牌管理 | `/battery-swap/platform/brand` | 品牌入驻（多步表单）、品牌信息管理、账号管理 |
| 加盟商管理 | `/battery-swap/platform/franchise` | 加盟商查看（不参与入驻审核）、门店/换电站/设备关联查看 |
| 城市管理 | `/battery-swap/platform/city` | 区域配置管理、国家/省份/城市三级管理 |
| 换电柜管理 | `/battery-swap/platform/cabinet` | 设备台账、设备型号关联、状态监控、批量导入 |
| 电池管理 | `/battery-swap/platform/battery` | 电池资产管理、电量监控、绑定状态、追踪功能 |
| 设备字典 | `/battery-swap/platform/device-dict` | 换电柜/电池/充电器型号规格配置、批量导入导出 |
| 运维工单 | `/battery-swap/platform/work-order` | 工单调度派发、处理状态跟踪、批量派单 |
| 用户总览 | `/battery-swap/platform/user` | 全局用户统计、增长趋势、品牌分布、用户管理 |

#### 3.2.2 品牌端

| 功能模块 | 路径 | 描述 |
|----------|------|------|
| 数据概览 | `/battery-swap/brand/dashboard` | 品牌运营数据 |
| 加盟商管理 | `/battery-swap/brand/franchise` | 自主管理加盟商入驻 |
| 换电站管理 | `/battery-swap/brand/station` | 换电站配置 |
| 换电柜管理 | `/battery-swap/brand/cabinet` | 设备管理 |
| 电池管理 | `/battery-swap/brand/battery` | 电池管理 |
| 监控中心 | `/battery-swap/brand/monitor` | 设备监控 |

#### 3.2.3 加盟商端

| 功能模块 | 路径 | 描述 |
|----------|------|------|
| 数据概览 | `/battery-swap/franchise/dashboard` | 门店运营数据 |
| 换电站管理 | `/battery-swap/franchise/station` | 门店配置 |
| 套餐管理 | `/battery-swap/franchise/package` | 会员套餐配置 |
| 订单管理 | `/battery-swap/franchise/order` | 换电订单管理 |
| 用户管理 | `/battery-swap/franchise/user` | 用户服务管理 |
| 换电柜管理 | `/battery-swap/franchise/cabinet` | 设备运维 |
| 电池管理 | `/battery-swap/franchise/battery` | 电池盘点 |

---

## 四、核心组件说明

### 4.1 布局组件

#### BasicLayout.vue

基础布局组件，基于 `@ant-design-vue/pro-layout` 实现。

**核心功能：**

- 侧边栏菜单（支持折叠）
- 顶部导航栏
- 内容区域（带路由过渡动画）
- 用户信息展示

**关键配置：**

```javascript
const proConfig = ref({
  title: '管理系统',
  layout: 'mix',        // 混合布局模式
  navTheme: 'dark',     // 深色主题
  fixedHeader: true,    // 固定顶栏
  fixSiderbar: true,    // 固定侧边栏
  splitMenus: true,     // 分割菜单
})
```

#### BlankLayout.vue

空白布局组件，用于嵌套路由的中间层级，仅渲染 `<router-view />`。

#### RightContent.vue

顶部右侧内容区组件，包含：

- 用户头像与昵称
- 下拉菜单（修改密码、切换时区、退出登录）
- 时区切换功能

### 4.2 登录组件

**登录页** ([index.vue](file:///c:/Users/22030644/.trae-cn/worktrees/pay/feat-generate-code-wiki-V06IzS/src/views/payment/login/index.vue))

**支持的登录方式：**

1. 密码登录
   - 账号登录
   - 手机号登录（支持国际区号）
   - 邮箱登录

2. 验证码登录
   - 手机号验证码
   - 邮箱验证码

**表单验证规则：**

| 字段 | 验证规则 |
|------|----------|
| 账号 | 必填，3-20字符 |
| 手机号 | 国际手机号格式，8-15位数字 |
| 邮箱 | 标准邮箱格式 |
| 密码 | 必填，6-20字符 |
| 验证码 | 6位数字 |

---

## 五、工具函数

### 5.1 utils.js

**路径：** [src/utils/utils.js](file:///c:/Users/22030644/.trae-cn/worktrees/pay/feat-generate-code-wiki-V06IzS/src/utils/utils.js)

该文件包含业务相关的常量映射和工具函数。

#### 常量映射

| 常量名 | 说明 | 示例值 |
|--------|------|--------|
| `currencyMap` | 货币映射 | `{ CNY: '人民币-CNY', THB: '泰铢-THB' }` |
| `payTypeMap` | 支付方式映射 | `{ wechat: '微信支付', alipay: '支付宝' }` |
| `statusTextMap` | 订单状态文本 | `{ CREATED: '已创建', SUCCESS: '支付成功' }` |
| `statusColorMap` | 订单状态颜色 | `{ CREATED: 'blue', SUCCESS: 'green' }` |
| `notifyStatusMap` | 通知状态 | `{ INIT: '未通知', SUCCESS: '通知成功' }` |
| `refundStatusMap` | 退款状态 | `{ CREATED: '已创建', SUCCESS: '退款成功' }` |
| `channelMap` | 渠道映射 | `{ TL_PAY: '通联支付', '2C2P': '2C2P' }` |
| `menuTypeMap` | 菜单类型 | `{ DIR: '目录', MENU: '菜单' }` |

#### 工具函数

| 函数名 | 参数 | 返回值 | 说明 |
|--------|------|--------|------|
| `getCurrencyText(currencyId)` | 货币ID | 货币文本 | 获取货币显示文本 |
| `getAmountText(amount, currencyId)` | 金额, 货币ID | 格式化金额 | 获取带货币符号的金额 |
| `getStatusColor(status)` | 状态码 | 颜色值 | 获取订单状态颜色 |
| `getStatusText(status)` | 状态码 | 状态文本 | 获取订单状态文本 |
| `getPayTypeText(payType)` | 支付类型 | 支付方式文本 | 获取支付方式显示文本 |
| `getChannelText(channelId)` | 渠道ID | 渠道文本 | 获取渠道显示文本 |

---

## 六、依赖关系

### 6.1 生产依赖

```mermaid
graph LR
    subgraph Core["核心框架"]
        Vue[Vue 3.5.29]
        VueRouter[Vue Router 5.0.3]
    end
    
    subgraph UI["UI组件"]
        AntDV[Ant Design Vue 3.2.20]
        ProLayout["@ant-design-vue/pro-layout 3.2.5"]
        Icons["@ant-design/icons-vue 6.1.0"]
    end
    
    Vue --> AntDV
    Vue --> VueRouter
    AntDV --> ProLayout
    AntDV --> Icons
```

### 6.2 开发依赖

| 依赖 | 版本 | 用途 |
|------|------|------|
| vite | beta | 构建工具 |
| @vitejs/plugin-vue | ^6.0.4 | Vue插件 |
| vite-plugin-windicss | ^1.9.4 | WindiCSS插件 |
| vite-plugin-vue-devtools | ^8.0.6 | Vue DevTools |
| unplugin-vue-components | ^32.0.0 | 组件自动导入 |
| eslint | ^10.0.2 | 代码检查 |
| oxlint | ~1.50.0 | 快速Lint工具 |
| less | ^4.6.3 | CSS预处理器 |

### 6.3 Node.js版本要求

```json
{
  "engines": {
    "node": "^20.19.0 || >=22.12.0"
  }
}
```

---

## 七、项目运行

### 7.1 环境准备

1. 安装 Node.js（版本要求：^20.19.0 或 >=22.12.0）
2. 安装 pnpm 包管理器

```bash
npm install -g pnpm
```

### 7.2 安装依赖

```bash
pnpm install
```

### 7.3 开发模式

```bash
pnpm dev
```

启动后访问 `http://localhost:5173`（默认端口）

### 7.4 构建生产版本

```bash
pnpm build
```

构建产物输出到 `dist/` 目录

### 7.5 预览生产版本

```bash
pnpm preview
```

### 7.6 代码检查与格式化

```bash
# 运行所有Lint检查
pnpm lint

# 格式化代码
pnpm format
```

---

## 八、配置文件说明

### 8.1 Vite配置 (vite.config.js)

```javascript
export default defineConfig({
  plugins: [
    vue(),                    // Vue支持
    vueDevTools(),            // Vue DevTools
    WindiCSS(),               // WindiCSS支持
    Components({              // 组件自动导入
      resolvers: [],
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',          // 允许外部访问
  },
  optimizeDeps: {
    include: ['@ant-design/icons-vue', 'ant-design-vue'],
  },
})
```

### 8.2 路由配置 (src/router/index.js)

**路由结构：**

| 路由名称 | 路径 | 组件 | 说明 |
|----------|------|------|------|
| login | /login | payment/login/index.vue | 登录页 |
| index | / | BasicLayout | 主布局 |
| payment-application-project | /payment/application/project | application/project/list/index.vue | 项目管理 |
| payment-application-config | /payment/application/config | application/config/list/index.vue | 应用管理 |
| payment-order-pay | /payment/order/pay | order/pay/list/index.vue | 支付订单 |
| payment-order-refund | /payment/order/refund | order/refund/list/index.vue | 退款订单 |
| payment-order-flow | /payment/order/flow | order/flow/list/index.vue | 交易流水 |
| payment-reconciliation-batch | /payment/reconciliation/batch | reconciliation/batch/list/index.vue | 对账批次 |
| payment-reconciliation-file | /payment/reconciliation/file | reconciliation/file/list/index.vue | 对账文件 |
| payment-reconciliation-diff | /payment/reconciliation/diff | reconciliation/diff/list/index.vue | 对账差异 |
| payment-system-channel-list | /payment/system/channel | system/channel/list/index.vue | 渠道配置 |
| payment-system-merchant-list | /payment/system/merchant | system/merchant/list/index.vue | 商户配置 |
| payment-system-currency-config | /payment/system/currency-config | system/currency-config/list/index.vue | 货币规则 |
| payment-system-timezone-config | /payment/system/timezone-config | system/timezone-config/list/index.vue | 时区规则 |
| payment-auth-account | /payment/auth/account | auth/account/list/index.vue | 账号管理 |
| payment-auth-role | /payment/auth/role | auth/role/list/index.vue | 角色管理 |
| payment-auth-menu | /payment/auth/menu | auth/menu/list/index.vue | 菜单管理 |

---

## 九、开发规范

### 9.1 目录规范

```
views/
└── [业务模块]/
    └── [功能模块]/
        └── list/
            ├── index.vue          # 主页面
            └── components/        # 子组件
                ├── XxxModal.vue   # 弹窗组件
                └── ...
```

### 9.2 组件命名

- 页面组件：`index.vue`
- 弹窗组件：`XxxModal.vue`
- 布局组件：`XxxLayout.vue`

### 9.3 代码风格

- 使用 Vue 3 Composition API (`<script setup>`)
- 使用 WindiCSS 进行样式编写
- 使用 pnpm 作为包管理器
- 使用 ESLint + oxlint 进行代码检查

---

## 十、扩展阅读

### 10.1 相关文档

- [两轮车换电系统 三级架构PRD](file:///c:/Users/22030644/.trae-cn/worktrees/pay/feat-generate-code-wiki-V06IzS/docs/两轮车换电系统 三级架构PRD（产品需求文档）.md)

### 10.2 技术文档链接

- [Vue 3 官方文档](https://vuejs.org/)
- [Ant Design Vue 文档](https://antdv.com/)
- [Vite 官方文档](https://vitejs.dev/)
- [WindiCSS 文档](https://windicss.org/)
- [Vue Router 文档](https://router.vuejs.org/)

---

*文档生成时间：2026-05-06*
