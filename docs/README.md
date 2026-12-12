# 文档索引

> 最后整理：2026-11-27

## 目录结构

```
docs/
├── web/         Web 端（运营平台 / 平台端）需求、定价链路与单功能 PRD
├── app/         移动端（商户 App / 用户 App）规范 + 原型图与 mockup
├── adr/         架构决策记录
└── axure/       Axure 标注与迭代 PR
```

## 阅读顺序

1. [CONTEXT.md](../CONTEXT.md) — 租车业务术语与资金口径（**单一事实来源**，冲突时以此为准）
2. [web/prd-rental-org-pricing.md](web/prd-rental-org-pricing.md) — **本期需求总册**（背景、术语、拆分总览、共性规则、上线风险）
   - [web/prd-01-agent-owns-master-data.md](web/prd-01-agent-owns-master-data.md) — REQ-01 门店配置权限剥离，运营商统一管控
   - [web/prd-02-model-template-library.md](web/prd-02-model-template-library.md) — REQ-02 车型模板库
   - [web/prd-03-rto-and-pricing.md](web/prd-03-rto-and-pricing.md) — REQ-03 以租代购与定价
3. [web/pricing-overview.md](web/pricing-overview.md) — **定价与下单链路总览**（文档地图、术语、定价详情定义、端差异）
   - [web/prd-03a-pricing.md](web/prd-03a-pricing.md) — **定价流程说明**：定价挂商品、双模式价格卡、配置与选卡主流程；细节以 PR 标注为准
   - [web/prd-03b-rto-order.md](web/prd-03b-rto-order.md) — **以租代购订单流程说明**：下单、账期、逾期锁单、重排、买断与终止主流程；细节以 PR 标注为准
4. [web/price-entry-model-spec.md](web/price-entry-model-spec.md) — 定价共享模型（定版 v1.21，含 Web 页面规格）
5. [app/mobile-overview.md](app/mobile-overview.md) — **移动端总纲**（组织口径、状态枚举、资金口径、订单卡片、操作矩阵、词表）
6. [app/b-app-spec.md](app/b-app-spec.md) / [app/c-app-spec.md](app/c-app-spec.md) — 商户 App / 用户 App 端册
7. [axure/pricing-axure-annotations.md](axure/pricing-axure-annotations.md) — 迭代一 Axure 元件标注（运营端 + 管理平台）
8. [web/order-flow.md](web/order-flow.md) — **订单业务说明**（下单流程、租赁状态与三种订单合并、以租代购全流程、配置与消息关联）
9. [CODE_WIKI.md](CODE_WIKI.md) — 代码结构与模块导览

## 文档清单

### 根目录

| 文档 | 内容 | 状态 |
|------|------|------|
| [README.md](../README.md) | 项目启动与开发命令 | 生效 |
| [AGENTS.md](../AGENTS.md) | 前端编码与页面规范（列表页 / 弹窗） | 生效 |
| [CONTEXT.md](../CONTEXT.md) | 业务术语、状态机、资金口径、消息推送、已废弃术语 | 生效（主口径） |
| [CODE_WIKI.md](CODE_WIKI.md) | 代码结构与模块导览 | 生效 |

### Web 端（`docs/web/`）

| 文档 | 内容 | 状态 |
|------|------|------|
| [prd-rental-org-pricing.md](web/prd-rental-org-pricing.md) | **本期需求总册（v2.0）**：需求背景、目标、术语表、需求拆分总览（REQ-01 / 02 / 03）、跨子需求共性规则（归属 / 金额格式 / 非功能 / 移动端口径）、上线与风险、附录 | 生效（需求入口） |
| [prd-01-agent-owns-master-data.md](web/prd-01-agent-owns-master-data.md) | **REQ-01 门店配置权限剥离，运营商统一管控（v1.0）**：归属与唯一键、运营端去门店 / 去品牌、运营配置改运营商维度、充值订单、用户、设备资产保留门店、验收 | 生效，Web 已实现 |
| [prd-02-model-template-library.md](web/prd-02-model-template-library.md) | **REQ-02 车型模板库（v1.2）**：预填机制与字段边界、平台端模板维护（列表 / 弹窗 / 功能配置）、运营端从模板库选择、运营端型号列表与删除入口显隐、验收 | 生效，Web 已实现 |
| [prd-03-rto-and-pricing.md](web/prd-03-rto-and-pricing.md) | **REQ-03 以租代购与定价（v1.0）**：价格条目模型、RTO 定价与订单口径、校验（无唯一性）、门店范围 `shopIds`、Web 页面规格、生命周期、续租取价、`displayOrder`、迁移、验收 | 生效，Web 已实现 |
| [pricing-overview.md](web/pricing-overview.md) | **定价与下单链路总览（v1.3）**：文档地图、统一术语（含「商品」）、定价详情三端定义、端差异对照、版本矩阵、维护约定 | 生效（定价链路入口；门店范围见 prd-03 §4.4） |
| [price-entry-model-spec.md](web/price-entry-model-spec.md) | **定价共享模型（定版 v1.16）**：价格条目列表（含可选自定义名称）、校验（无唯一性、押金非必填）、计价、`displayOrder` 陈列排序、续租取价（手动可换卡 / 自动锁原卡）、生命周期、迁移 + Web 定价页规格 | 已定版，Web 已实施（门店范围见 prd-03 §4.4） |
| [revenue-statistics-prd.md](web/revenue-statistics-prd.md) | 平台端营收统计 PRD（MVP 定版）：指标口径、筛选、图表、分组汇总 | 已落地 |
| [order-flow.md](web/order-flow.md) | **订单业务说明**：两个业务模式对照、通用下单流程、租赁状态与三种订单合并（含历史转换）、以租代购定价与阶段动作、账期与逾期、终态、资金口径、订单配置与消息推送关联、边界 | 生效 |
| [vehicle-mileage-prd.md](web/vehicle-mileage-prd.md) | 平台端车辆里程 PRD（Axure 标注版）：筛选、里程明细、里程趋势、明细弹窗，按功能说明 / 交互逻辑 / 数据来源 / 校验规则 / 异常状态 / UI 六板块组织 | 已落地 |

### 移动端（`docs/app/`）

| 文档 | 内容 | 状态 |
|------|------|------|
| [mobile-overview.md](app/mobile-overview.md) | **移动端总纲（v1.0）**：组织与归属口径、业务模式与状态枚举、资金口径、订单卡片规范、订单操作矩阵、金额 / 日期格式、定价门店范围、续租口径、统一词表、权限点 | 生效（移动端入口） |
| [b-app-spec.md](app/b-app-spec.md) | **商户 App 规范（v1.1）**：定价页（精简卡片 + 长按拖拽）、定价详情、新增 / 编辑（含可用门店）、商品排序页、订单、充值订单、资产、UI/UX、验收清单、迭代批次与提示词 | 定价已落地 |
| [c-app-spec.md](app/c-app-spec.md) | **用户 App 规范（v1.1）**：商品列表 SKU 行、选卡 + 期数（1–100）、费用明细、下单竞态、续租选卡层、订单、实施提示词、迭代批次 | 定版，待实施 |

### 架构决策（`docs/adr/`）

| 编号 | 主题 | 状态 |
|------|------|------|
| [0009](adr/0009-price-entry-model.md) | 定价改为价格条目（卡片）模型：校验、固定租期选卡、续租取价、软删、迁移（v1.16 取消唯一性校验） | 已定案（已落地） |
| [0010](adr/0010-product-template-library.md) | 设备型号模板库：平台端维护车型 / 电池型号模板，运营端仅做表单预填 | 已定案（已落地） |
| [0011](adr/0011-goods-as-pricing-host.md) | 商品（原「套餐」）成为唯一定价承载实体；车型 / 电池型号退化为纯基础数据 | 已定案（已落地） |
| [0012](adr/0012-shop-as-site-agent-owns-goods.md) | 门店降级为站点；车型 / 商品 / 定价 / 充值档位上移运营商；门店范围下沉到价格条目；钱包不再区分门店 | 已定案（已落地，2026-11-25 修订） |
| [0013](adr/0013-split-notification-config-by-audience.md) | 消息推送按受众端（用户端 / 商户端）拆分配置，两端独立保存；商户端独有「租用设备」分组 | 已定案（待实施） |

> 0001–0008 已随迭代清理；相关结论已并入 `CONTEXT.md` 与各端规范。

### Axure 标注与迭代 PR（`docs/axure/`）

| 文档 | 内容 |
|------|------|
| [pricing-axure-annotations.md](axure/pricing-axure-annotations.md) | 迭代一标注（运营端 + 管理平台）：运营端车型管理、电池型号管理、车辆列表、电池列表、商品列表、排序弹窗、定价弹窗、业务模式页签、价格卡片列表、价格卡片（通用 / 租赁 / 以租代购分节）、条目表单抽屉（通用 / 租赁 / 以租代购）、付款日滑块、租金明细表、定价详情抽屉（通用 / 租赁 / 以租代购）、订单管理（租赁订单列表 / 租赁订单详情 / 以租代购订单列表 / 以租代购订单详情 / 充电订单 / 充值订单）；管理平台车型管理、功能配置弹窗、电池型号管理、车辆列表，共 26 个元件（按菜单顺序编号），每个按功能说明 / 交互逻辑 / 数据来源 / 校验规则 / 异常状态 / UI 六板块组织 |
| [pr-01-iteration-1-pricing.md](axure/pr-01-iteration-1-pricing.md) | 迭代一 PR（产品层）：定价改为价格条目、以租代购独立定价、商品成为唯一可售与定价单元、订单去分类、设备管理两页状态与关联用户优化、菜单重组；含移除项、不包含范围与验收要点 |
| [merchant-app-goods-pricing-axure-annotations.md](axure/merchant-app-goods-pricing-axure-annotations.md) | 商户端 APP 商品与定价链路标注：型号管理、租赁商品列表 / 卡片 / 筛选 / 上下架确认、商品详情 / 新增 / 编辑 / 排序、定价列表 / 卡片 / 详情 / 删除确认、定价新增编辑（付款日、租金明细）、全局规则 |
| [app-order-axure-annotations.md](axure/app-order-axure-annotations.md) | 移动端（商户端 + 用户端）APP 订单链路标注：订单列表 / 卡片 / 筛选、订单详情（状态头卡、账期进度、订单资金、用车人、资产、自动续租、自助买断、规则 Tabs、底部操作栏、修改付款日弹层）、账期明细 / 订单明细与账单卡、退款记录、改价记录、用车人详情 / 用户资料、全局规则 |
| [merchant-app-order-message-config-axure-annotations.md](axure/merchant-app-order-message-config-axure-annotations.md) | 商户端 APP 订单配置与消息推送标注：订单配置入口、租赁配置（状态流转 / 续租 / 用车人）、以租代购配置（状态流转 / 账期扣款 / 买断）、消息推送入口、消息推送配置（总开关 / 分组 / 事件 / 渠道）、保存与放弃确认、权限与多语言规则 |

### 原型资源（`docs/app/assets/`）

供移动端参考的 mockup 图片与 HTML 源文件：

| 文件 | 用途 |
| --- | --- |
| `mockup-entity.html/.png` | 商户 App 定价列表与详情卡片 |
| `mockup-payday.html/.png` | 商户 App 付款日滑块 |
| `mockup-error.html/.png` | 商户 App 错误态 |
| `mockup-flow.html/.png` | 商户 App 页面切换 |
| `c-app-pricing-mockup.html/.png` | 用户 App 定价选卡（商品列表 / 租赁详情 / 以租代购详情） |
| `mockup.css` | 上述 mockup 共用样式 |
| `images/bike-*.svg` | 车型示意图（mockup-entity 引用） |

修改样式后重新截图覆盖对应 `.png`，HTML 源文件与图片同目录、内部引用为相对路径，可整体迁移。

## 维护约定

- **需求口径**：本期需求按子需求拆分维护——总册 `web/prd-rental-org-pricing.md` 只放背景、术语、拆分总览与共性规则；功能需求与验收写进 `web/prd-01 / prd-02 / prd-03`。需求范围变化先改对应子册，再同步总册 §4 与 ADR。
- **迭代分支**：三次累积迭代，对应关系见总册 §4.3——`iteration/1-pricing`（REQ-03 定价 + 菜单）→ `iteration/2-pricing-template`（+ REQ-02 模板库）→ `iteration/3-pricing-org`（+ REQ-01 门店剥离，等于 master）。新增需求时先确定归属迭代，再改对应子册的「交付迭代」字段。
- **定价链路**：入口固定为 `web/pricing-overview.md`；模型改动先改 `web/price-entry-model-spec.md`，再同步三端页面章节与总览 §4 对照表。
- **术语 / 口径改动**：先更新 `CONTEXT.md`，再同步 ADR 的「修订记录」与 `app/mobile-overview.md`，避免多处各写一套。
- **架构决策**：新增决策时在 `docs/adr/` 建编号文件；被推翻的决策直接清理，结论并入 `CONTEXT.md` 与端规范。
- **跨端改动**：平台端与移动端共用约定（状态枚举、资金口径、订单卡片、操作矩阵、词表）统一写在 `app/mobile-overview.md`；商户端 / 用户端 各自页面写进 `app/b-app-spec.md` / `app/c-app-spec.md`。
- **Axure 标注**：按元件分节，每节 6 板块（功能说明 / 交互逻辑 / 数据来源 / 校验规则 / 异常状态 / UI），可直接粘贴到 Axure 元件说明字段。
- **分工边界**：本仓库只做 Web 端代码改动；移动端 App 不在此仓库改代码，只输出规范与实施提示词（见 `app/c-app-spec.md`）。
- **文档冲突**：以 `CONTEXT.md` 为准；发现过期描述直接修正或标注状态。
