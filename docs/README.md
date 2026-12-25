# 文档索引

> 最后整理：2026-12-24

## 目录结构

```
docs/
├── README.md                 本文档（文档索引）
├── CODE_WIKI.md              代码结构与模块导览
├── 1.6.0/                    当前版本（租车运营平台 / 管理平台）
│   ├── pr-axure-annotations.md   版本 Axure 标注（全局口径 + 元件 + 验收）
│   ├── web/                  Web 端需求、定价链路、订单流程与单功能 PRD
│   ├── app/                  移动端（商户 App / 用户 App）规范 + 原型图与 mockup
│   └── axure/                Axure 标注（车辆保险 + 移动端）
├── adr/                      架构决策记录（跨版本保留）
├── vehicle-insurance-update-flow.md  车辆保险与车辆档案双向更新流程
└── 钧保电动车投保接口文档（企业版）V1.1.docx  第三方接口文档
```

## 阅读顺序

1. [CONTEXT.md](../CONTEXT.md) — 租车业务术语与资金口径（**单一事实来源**，冲突时以此为准）
2. [1.6.0/pr-axure-annotations.md](1.6.0/pr-axure-annotations.md) — **当前版本 Axure 标注**（全局口径、元件清单、元件标注、验收要点）
3. [1.6.0/web/prd-rental-org-pricing.md](1.6.0/web/prd-rental-org-pricing.md) — 本期需求总册（背景、术语、拆分总览、共性规则、上线风险）
   - [1.6.0/web/prd-01-agent-owns-master-data.md](1.6.0/web/prd-01-agent-owns-master-data.md) — REQ-01 门店配置权限剥离，运营商统一管控
   - [1.6.0/web/prd-02-model-template-library.md](1.6.0/web/prd-02-model-template-library.md) — REQ-02 车型模板库
   - [1.6.0/web/prd-03-rto-and-pricing.md](1.6.0/web/prd-03-rto-and-pricing.md) — REQ-03 以租代购与定价
4. [1.6.0/web/pricing-overview.md](1.6.0/web/pricing-overview.md) — **定价与下单链路总览**（文档地图、术语、定价详情定义、端差异）
   - [1.6.0/web/prd-03a-pricing.md](1.6.0/web/prd-03a-pricing.md) — 定价流程说明
   - [1.6.0/web/prd-03b-rto-order.md](1.6.0/web/prd-03b-rto-order.md) — 以租代购订单流程说明
5. [1.6.0/web/price-entry-model-spec.md](1.6.0/web/price-entry-model-spec.md) — 定价共享模型（定版 v1.21，含 Web 页面规格）
6. [1.6.0/web/order-flow.md](1.6.0/web/order-flow.md) — 订单业务说明（下单流程、租赁状态与三种订单合并、以租代购全流程、配置与消息关联）
7. [1.6.0/app/mobile-overview.md](1.6.0/app/mobile-overview.md) — **移动端总纲**（组织口径、状态枚举、资金口径、订单卡片、操作矩阵、词表）
8. [1.6.0/app/b-app-spec.md](1.6.0/app/b-app-spec.md) / [1.6.0/app/c-app-spec.md](1.6.0/app/c-app-spec.md) — 商户 App / 用户 App 端册
9. [CODE_WIKI.md](CODE_WIKI.md) — 代码结构与模块导览

## 文档清单

### 根目录

| 文档 | 内容 | 状态 |
|------|------|------|
| [README.md](../README.md) | 项目启动与开发命令 | 生效 |
| [AGENTS.md](../AGENTS.md) | 前端编码与页面规范（列表页 / 弹窗） | 生效 |
| [CONTEXT.md](../CONTEXT.md) | 业务术语、状态机、资金口径、消息推送、已废弃术语 | 生效（主口径） |
| [GLOSSARY.md](../GLOSSARY.md) | 定价、以租代购订单与车辆保险术语速查 | 生效 |
| [CODE_WIKI.md](CODE_WIKI.md) | 代码结构与模块导览 | 生效 |

### 1.6.0 版本（`docs/1.6.0/`）

| 文档 | 内容 | 状态 |
|------|------|------|
| [pr-axure-annotations.md](1.6.0/pr-axure-annotations.md) | **1.6.0 租车运营平台 / 管理平台 Axure 标注**：全局口径、27 个元件（型号管理、商品与定价、设备管理、车辆保险、订单管理、用户与门店、运营配置、数据统计、管理平台）与验收要点 | 生效（当前版本） |

### Web 端（`docs/1.6.0/web/`）

| 文档 | 内容 | 状态 |
|------|------|------|
| [prd-rental-org-pricing.md](1.6.0/web/prd-rental-org-pricing.md) | **本期需求总册（v2.0）**：需求背景、目标、术语表、需求拆分总览（REQ-01 / 02 / 03）、跨子需求共性规则、上线与风险、附录 | 生效（需求入口） |
| [prd-01-agent-owns-master-data.md](1.6.0/web/prd-01-agent-owns-master-data.md) | **REQ-01 门店配置权限剥离，运营商统一管控（v1.0）**：归属与唯一键、运营端去门店 / 去品牌、运营配置改运营商维度、充值订单、用户、设备资产保留门店、验收 | 生效（1.7.0 实施） |
| [prd-02-model-template-library.md](1.6.0/web/prd-02-model-template-library.md) | **REQ-02 车型模板库（v1.2）**：预填机制与字段边界、平台端模板维护、运营端从模板库选择、运营端型号列表与删除入口显隐、验收 | 生效，Web 已实现 |
| [prd-03-rto-and-pricing.md](1.6.0/web/prd-03-rto-and-pricing.md) | **REQ-03 以租代购与定价（v1.0）**：价格条目模型、RTO 定价与订单口径、校验（无唯一性）、门店范围 `shopIds`、Web 页面规格、生命周期、续租取价、`displayOrder`、迁移、验收 | 生效，Web 已实现 |
| [pricing-overview.md](1.6.0/web/pricing-overview.md) | **定价与下单链路总览（v1.3）**：文档地图、统一术语（含「商品」）、定价详情三端定义、端差异对照、版本矩阵、维护约定 | 生效（定价链路入口） |
| [price-entry-model-spec.md](1.6.0/web/price-entry-model-spec.md) | **定价共享模型（定版 v1.21）**：价格条目列表、校验、计价、`displayOrder` 陈列排序、续租取价、生命周期、迁移 + Web 定价页规格 | 已定版，Web 已实施 |
| [prd-03a-pricing.md](1.6.0/web/prd-03a-pricing.md) | 定价流程说明：定价挂商品、双模式价格卡、配置与选卡主流程 | 生效 |
| [prd-03b-rto-order.md](1.6.0/web/prd-03b-rto-order.md) | 以租代购订单流程说明：下单、账期、逾期锁单、重排、买断与终止主流程 | 生效 |
| [order-flow.md](1.6.0/web/order-flow.md) | **订单业务说明**：两个业务模式对照、通用下单流程、租赁状态与三种订单合并、以租代购全流程、账期与逾期、终态、资金口径、订单配置与消息推送关联、边界 | 生效 |
| [revenue-statistics-prd.md](1.6.0/web/revenue-statistics-prd.md) | 平台端营收统计 PRD（MVP 定版）：指标口径、筛选、图表、分组汇总 | 已落地 |
| [vehicle-mileage-prd.md](1.6.0/web/vehicle-mileage-prd.md) | 平台端车辆里程 PRD（Axure 标注版）：筛选、里程明细、里程趋势、明细弹窗 | 已落地 |

### 移动端（`docs/1.6.0/app/`）

| 文档 | 内容 | 状态 |
|------|------|------|
| [mobile-overview.md](1.6.0/app/mobile-overview.md) | **移动端总纲（v1.0）**：组织与归属口径、业务模式与状态枚举、资金口径、订单卡片规范、订单操作矩阵、金额 / 日期格式、定价门店范围、续租口径、统一词表、权限点 | 生效（移动端入口） |
| [b-app-spec.md](1.6.0/app/b-app-spec.md) | **商户 App 规范（v1.1）**：定价页、定价详情、新增 / 编辑（含可用门店）、商品排序页、订单、充值订单、资产、UI/UX、验收清单、迭代批次与提示词 | 定价已落地 |
| [c-app-spec.md](1.6.0/app/c-app-spec.md) | **用户 App 规范（v1.1）**：商品列表 SKU 行、选卡 + 期数（1–100）、费用明细、下单竞态、续租选卡层、订单、实施提示词、迭代批次 | 定版，待实施 |
| [b-app-model-template-spec.md](1.6.0/app/b-app-model-template-spec.md) | 商户 App 车型 / 电池型号（对齐运营平台）需求说明：模板库选择与型号管理 | 生效 |

### Axure 标注（`docs/1.6.0/axure/`）

| 文档 | 内容 |
|------|------|
| [vehicle-insurance-axure-annotations.md](1.6.0/axure/vehicle-insurance-axure-annotations.md) | **运营端车辆保险 Axure 标注**：列表页（筛选 / 表格 / 状态标签 / 操作列）、新增投保弹窗、详情页（四块信息 + 更新记录）、发起更新弹窗、字段口径与接口映射、校验与验收要点 |
| [app-order-axure-annotations.md](1.6.0/axure/app-order-axure-annotations.md) | 移动端（商户端 + 用户端）APP 订单链路标注：订单列表 / 卡片 / 筛选、订单详情、账期明细 / 订单明细与账单卡、退款记录、改价记录、用车人详情 / 用户资料、全局规则 |
| [app-store-plan-axure-annotations.md](1.6.0/axure/app-store-plan-axure-annotations.md) | 用户端（APP）下单流程 · 选择门店 / 选择方案 / 订单确认 Axure 标注 |
| [merchant-app-goods-pricing-axure-annotations.md](1.6.0/axure/merchant-app-goods-pricing-axure-annotations.md) | 商户端 APP 商品与定价链路标注：型号管理、租赁商品列表 / 卡片 / 筛选 / 上下架确认、商品详情 / 新增 / 编辑 / 排序、定价列表 / 卡片 / 详情 / 删除确认、定价新增编辑、全局规则 |
| [merchant-app-model-template-axure-annotations.md](1.6.0/axure/merchant-app-model-template-axure-annotations.md) | 商户 App 车型 / 电池型号模板库 Axure 标注 |
| [merchant-app-order-message-config-axure-annotations.md](1.6.0/axure/merchant-app-order-message-config-axure-annotations.md) | 商户端 APP 订单配置与消息推送标注：订单配置入口、租赁配置、以租代购配置、消息推送入口与配置、保存与放弃确认、权限与多语言规则 |

### 原型资源（`docs/1.6.0/app/assets/`）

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

### 车辆保险（`docs/`）

| 文档 | 内容 | 状态 |
|------|------|------|
| [vehicle-insurance-update-flow.md](vehicle-insurance-update-flow.md) | 车辆编辑与车辆保险「发起更新」的双向同步规则与流程图 | 生效 |
| [钧保电动车投保接口文档（企业版）V1.1.docx](钧保电动车投保接口文档（企业版）V1.1.docx) | 钧保电动车投保 / 批改 / 查询接口文档（外部输入） | 参考 |

### 架构决策（`docs/adr/`）

| 编号 | 主题 | 状态 |
|------|------|------|
| [0009](adr/0009-price-entry-model.md) | 定价改为价格条目（卡片）模型：校验、固定租期选卡、续租取价、软删、迁移（v1.16 取消唯一性校验） | 已定案（已落地） |
| [0010](adr/0010-product-template-library.md) | 设备型号模板库：平台端维护车型 / 电池型号模板，运营端仅做表单预填 | 已定案（已落地） |
| [0011](adr/0011-goods-as-pricing-host.md) | 商品（原「套餐」）成为唯一定价承载实体；车型 / 电池型号退化为纯基础数据 | 已定案（已落地） |
| [0012](adr/0012-shop-as-site-agent-owns-goods.md) | 门店降级为站点；车型 / 商品 / 定价 / 充值档位上移运营商；门店范围下沉到价格条目；钱包不再区分门店 | 已定案（已落地，2026-11-25 修订） |
| [0013](adr/0013-split-notification-config-by-audience.md) | 消息推送按受众端（用户端 / 商户端）拆分配置，两端独立保存；商户端独有「租用设备」分组 | 已定案（待实施） |
| [0014](adr/0014-rto-reschedule.md) | 以租代购订单支持账期重排 | 已定案（已落地） |
| [0015](adr/0015-vehicle-insurance-module.md) | 车辆保险管理模块：列表 + 详情 + 投保 / 批改（更新），字段映射与 mock 口径 | 已定案（已落地） |

> 0001–0008 已随迭代清理；相关结论已并入 `CONTEXT.md` 与各端规范。

## 维护约定

- **版本归档**：版本相关文档统一收进 `docs/<版本号>/`（`web/`、`app/`、`axure/` 与版本 Axure 标注）；跨版本共用的架构决策保留在 `docs/adr/`，第三方接口文档与流程说明放 `docs/` 根。旧迭代过程稿（会话交接、迭代 PR、旧版标注）随版本整理移除。
- **需求口径**：本期需求按子需求拆分维护——总册 `1.6.0/web/prd-rental-org-pricing.md` 只放背景、术语、拆分总览与共性规则；功能需求与验收写进 `1.6.0/web/prd-01 / prd-02 / prd-03`。需求范围变化先改对应子册，再同步总册 §4 与 ADR。
- **定价链路**：入口固定为 `1.6.0/web/pricing-overview.md`；模型改动先改 `1.6.0/web/price-entry-model-spec.md`，再同步三端页面章节与总览 §4 对照表。
- **术语 / 口径改动**：先更新 `CONTEXT.md`（术语速查同步 `GLOSSARY.md`），再同步 ADR 的「修订记录」与 `1.6.0/app/mobile-overview.md`，避免多处各写一套。
- **架构决策**：新增决策时在 `docs/adr/` 建编号文件；被推翻的决策直接清理，结论并入 `CONTEXT.md` 与端规范。
- **跨端改动**：平台端与移动端共用约定（状态枚举、资金口径、订单卡片、操作矩阵、词表）统一写在 `1.6.0/app/mobile-overview.md`；商户端 / 用户端各自页面写进 `1.6.0/app/b-app-spec.md` / `1.6.0/app/c-app-spec.md`。
- **Axure 标注**：按元件分节，可直接粘贴到 Axure 元件说明字段；版本标注以「全局口径 + 元件清单 + 元件标注 + 验收要点」组织。
- **分工边界**：本仓库只做 Web 端代码改动；移动端 App 不在此仓库改代码，只输出规范与实施提示词（见 `1.6.0/app/c-app-spec.md`）。
- **文档冲突**：以 `CONTEXT.md` 为准；发现过期描述直接修正或标注状态。
