# 文档索引

> 最后整理：2026-11-19

## 阅读顺序

1. [CONTEXT.md](../CONTEXT.md) — 租车业务术语与资金口径（**单一事实来源**，冲突时以此为准）
2. [price-entry-model-spec.md](car-rental/price-entry-model-spec.md) — 现行定价模型（定版 v1.2，Web 已实施）
3. [rto-mobile-handoff.md](car-rental/rto-mobile-handoff.md) — 移动端跨端交接（业务模型、资金口径、订单卡片规范）
4. [adr/](car-rental/adr/) — 架构决策记录（按编号顺序阅读）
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
| [rto-mobile-handoff.md](car-rental/rto-mobile-handoff.md) | 移动端跨端对齐：业务模型、术语、资金口径、平台端改动、订单卡片规范与验收清单（合并原 mobile-order-card-spec） | 生效 |
| [price-entry-model-spec.md](car-rental/price-entry-model-spec.md) | **现行定价模型（定版 v1.2）**：价格条目（定价卡片）列表、唯一性、选卡计价、续租回落、软删、迁移、Web 页面规格（每排 4 张，卡片即全部信息，无详情弹窗） | 已定版，Web 已实施 |
| [b-app-pricing-spec.md](car-rental/b-app-pricing-spec.md) | **商户 App 定价规范（v1.5）**：精简卡片（长按拖拽排序）+ 单卡片详情、新增/编辑、付款日、字段校验契约、接口契约、UI/UX 规范、实施提示词 | 已落地 |
| [c-app-pricing-spec.md](car-rental/c-app-pricing-spec.md) | **消费者 App 选卡规范（定版 v1.0）**：选卡即选租期、起价展示、明细口径、空态、验收与实施提示词 | 已定版，待实施 |
| [rto-full-flow-review.md](car-rental/rto-full-flow-review.md) | 以租代购全流程只读复查清单（定价 → 订单 → 配置 → 下单），§1 已按价格条目模型更新 | 待执行 |
| [order-actions-matrix.md](car-rental/order-actions-matrix.md) | 两端订单操作矩阵：状态集、操作 × 状态显隐、二次确认与文案 | 已确认，待实施 |
| [revenue-statistics-prd.md](car-rental/revenue-statistics-prd.md) | 平台端营收统计 PRD（MVP 定版）：指标口径、筛选、图表、分组汇总 | 已落地 |
| [recharge-order-merchant-mobile.md](car-rental/recharge-order-merchant-mobile.md) | 充值订单详情：商户端移动端对接 | 生效 |
| [rental-order-refund-record-mobile.md](car-rental/rental-order-refund-record-mobile.md) | 租车订单退款记录：字段、列、渠道明细与数据契约（商户端移动端对接） | 生效 |
| [rental-extensions-adr.md](car-rental/rental-extensions-adr.md) | 续租 / 改价组合支付 / 钱包分期的历史 ADR 合集 | 部分废弃（「分期」已被自动续租取代） |
| [migration/rto-legacy-pricing-migration.md](car-rental/migration/rto-legacy-pricing-migration.md) | 旧版定价迁移为以租代购（920 期）方案 | 已执行完毕（归档） |

### 架构决策（`docs/car-rental/adr/`）

| 编号 | 主题 | 状态 |
|------|------|------|
| [0000](car-rental/adr/0000-pricechange-payment-reallocation.md) | 改价 = 价格 + 支付方式重分配（历史草案） | 已被 0001 / 0004 取代 |
| [0001](car-rental/adr/0001-payment-split-independent-rent-deposit.md) | 支付拆分按租金 / 押金独立分配 | 已定案 |
| [0002](car-rental/adr/0002-pricechange-paysplit-frontend-echo.md) | 改价 / 支付拆分的前端回显方式 | 已定案 |
| [0003](car-rental/adr/0003-refund-channel-origin.md) | 退款按原渠道退回 + 独立退款记录 | 已定案（决策 6 由 0005 修订） |
| [0004](car-rental/adr/0004-order-pricechange-paysplit-merge.md) | 改价与支付拆分合并为「改价」 | 已定案 |
| [0005](car-rental/adr/0005-end-order-deposit-only-refund.md) | 结束订单仅可退押金 | 已定案 |
| [0006](car-rental/adr/0006-order-list-lifecycle-metrics.md) | 订单列表金额与租期采用生命周期口径 | 已落地 |
| [0007](car-rental/adr/0007-rent-to-own-business-mode.md) | 以租代购作为方案级业务模式 | 已落地（部分决策见文末修订记录） |
| [0008](car-rental/adr/0008-lease-and-rto-structures-separated.md) | 纯租赁与以租代购的资金结构分离 | 已落地 |
| [0009](car-rental/adr/0009-price-entry-model.md) | 定价改为价格条目（卡片）模型：唯一性、固定租期选卡、续租取价、软删、迁移 | 已定案（已落地） |
| [0010](car-rental/adr/0010-list-readonly-actions-in-detail.md) | 订单列表只读，操作全部收敛到详情页（C 端 / B 端） | 已接受，待实施 |
| [0011](car-rental/adr/0011-campaign-static-mock-linkage.md) | 营销活动与订单 / 钱包采用静态 mock 呼应，不做动态写入联动 | 已接受（原型范围） |

## 维护约定

- **术语 / 口径改动**：先更新 `CONTEXT.md`，再同步 handoff 与 ADR 的「修订记录」，避免多处各写一套。
- **架构决策**：在 `docs/car-rental/adr/` 新增编号文件，不直接改写历史决策；被推翻的决策标注「已被 XXXX 取代」。
- **跨端改动**：平台端与移动端约定统一写在 `rto-mobile-handoff.md`，并同步移动端仓库。
- **分工边界**：本仓库只做 Web 端代码改动；移动端 App 不在此仓库改代码，只输出规范与实施提示词（见 `b-app-pricing-spec.md` §13）。
- **文档冲突**：以 `CONTEXT.md` 为准；发现过期描述直接修正或标注状态。
