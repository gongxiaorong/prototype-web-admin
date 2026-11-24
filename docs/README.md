# 文档索引

> 最后整理：2026-11-21

## 阅读顺序

1. [CONTEXT.md](../CONTEXT.md) — 租车业务术语与资金口径（**单一事实来源**，冲突时以此为准）
2. [pricing-overview.md](car-rental/pricing-overview.md) — **定价与下单链路总览**（文档地图、术语、定价详情定义、端差异）
3. [price-entry-model-spec.md](car-rental/price-entry-model-spec.md) — 定价共享模型（定版 v1.14，含 Web 页面规格）
4. [rto-mobile-handoff.md](car-rental/rto-mobile-handoff.md) — 移动端跨端交接（业务模型、资金口径、订单卡片规范）
5. [CODE_WIKI.md](CODE_WIKI.md) — 代码结构与模块导览

## 文档清单

### 根目录

| 文档 | 内容 | 状态 |
|------|------|------|
| [README.md](../README.md) | 项目启动与开发命令 | 生效 |
| [AGENTS.md](../AGENTS.md) | 前端编码与页面规范（列表页 / 弹窗） | 生效 |
| [CONTEXT.md](../CONTEXT.md) | 业务术语、状态机、资金口径、已废弃术语 | 生效（主口径） |

### 租车业务（`docs/car-rental/`）

| 文档 | 内容 | 状态 |
|------|------|------|
| [pricing-overview.md](car-rental/pricing-overview.md) | **定价与下单链路总览（v1.3）**：文档地图、统一术语（含「商品」）、定价详情三端定义、端差异对照、版本矩阵、维护约定 | 生效（定价链路入口） |
| [price-entry-model-spec.md](car-rental/price-entry-model-spec.md) | **定价共享模型（定版 v1.14）**：价格条目列表（含可选自定义名称）、唯一性、校验（押金非必填）、计价、`displayOrder` 陈列排序、续租取价（手动可换卡 / 自动锁原卡）、生命周期、迁移 + Web 定价页规格 | 已定版，Web 已实施 |
| [b-app-pricing-spec.md](car-rental/b-app-pricing-spec.md) | **商户 App 定价规范（v1.12）**：精简卡片（长按拖拽排序）+ 单卡片定价详情、商品排序页（陈列编排）、新增/编辑、付款日、接口契约、UI/UX、实施提示词 | 已落地 |
| [c-app-pricing-spec.md](car-rental/c-app-pricing-spec.md) | **消费者 App 选卡规范（定版 v2.6）**：列表 SKU 行（商品名 + 构成摘要 + 明确价格、无「起」）、选卡 + 期数（1–100）、费用明细、下单竞态、续租口径、实施提示词 | 已定版，待实施 |
| [rto-mobile-handoff.md](car-rental/rto-mobile-handoff.md) | 移动端跨端对齐：业务模型、术语、资金口径、平台端改动、订单卡片规范与验收清单（合并原 mobile-order-card-spec） | 生效 |
| [order-actions-matrix.md](car-rental/order-actions-matrix.md) | 两端订单操作矩阵：状态集、操作 × 状态显隐、二次确认与文案 | 已确认，待实施 |
| [revenue-statistics-prd.md](car-rental/revenue-statistics-prd.md) | 平台端营收统计 PRD（MVP 定版）：指标口径、筛选、图表、分组汇总 | 已落地 |
| [vehicle-mileage-prd.md](car-rental/vehicle-mileage-prd.md) | 平台端车辆里程 PRD（Axure 标注版）：筛选、里程明细、里程趋势、明细弹窗，按功能说明/交互逻辑/数据来源/校验规则/异常状态/UI 六板块组织 | 已落地 |
| [recharge-order-merchant-mobile.md](car-rental/recharge-order-merchant-mobile.md) | 充值订单详情：商户端移动端对接 | 生效 |
| [rental-order-refund-record-mobile.md](car-rental/rental-order-refund-record-mobile.md) | 租车订单退款记录：字段、列、渠道明细与数据契约（商户端移动端对接） | 生效 |

### 架构决策（`docs/car-rental/adr/`）

| 编号 | 主题 | 状态 |
|------|------|------|
| [0009](car-rental/adr/0009-price-entry-model.md) | 定价改为价格条目（卡片）模型：唯一性、固定租期选卡、续租取价、软删、迁移 | 已定案（已落地） |
| [0010](car-rental/adr/0010-product-template-library.md) | 产品模板库：平台端维护车型 / 电池型号模板，运营端仅做表单预填 | 已定案（已落地） |
| [0011](car-rental/adr/0011-goods-as-pricing-host.md) | 商品（原「套餐」）成为唯一定价承载实体；车型 / 电池型号退化为纯基础数据 | 已定案（待实施） |

> 0001–0008 已随迭代清理；相关结论已并入 `CONTEXT.md` 与各端规范。

## 维护约定

- **定价链路**：入口固定为 `pricing-overview.md`；模型改动先改 `price-entry-model-spec.md`，再同步三端页面章节与总览 §4 对照表。
- **术语 / 口径改动**：先更新 `CONTEXT.md`，再同步 handoff 与 ADR 的「修订记录」，避免多处各写一套。
- **架构决策**：新增决策时在 `docs/car-rental/adr/` 建编号文件；被推翻的决策直接清理，结论并入 `CONTEXT.md` 与端规范。
- **跨端改动**：平台端与移动端约定统一写在 `rto-mobile-handoff.md`，并同步移动端仓库。
- **分工边界**：本仓库只做 Web 端代码改动；移动端 App 不在此仓库改代码，只输出规范与实施提示词（见 `b-app-pricing-spec.md` §13）。
- **文档冲突**：以 `CONTEXT.md` 为准；发现过期描述直接修正或标注状态。
