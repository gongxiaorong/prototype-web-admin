# APP 定价对标 Web（price-entry-model）Spec

> 由 `align-app-rental-with-web` 拆分（2026-11-29）。状态：**已完成并通过实机验证**。

## Why
APP 定价的卡片 / 详情 / 编辑页与 Web 共享模型存在展示项与字段顺序差异，付款日缺少自动收敛。

## What Changes
- 编辑页字段顺序调整为：定价名称 → 启用状态 → 租赁方案 → 每期天数 → 租金模式 → 租金 / 明细 → 押金；以租代购追加总期数 / 尾款 / 付款日。
- 定价详情补「租金模式」行。
- 付款日收敛：切换方案、修改每期天数、保存校验时统一收敛到 `0 ~ 2×每期天数`。
- 保留 APP 交互形态：卡片精简 + 独立详情页 + 独立编辑页 + 长按拖拽排序。

## Impact
- Affected code：`index.html` `pricing-board`、定价详情 `priceDetail`、定价编辑 `priceEntry`、`validatePriceDraft` / `priceDraftPeriod` / `priceClampPayDay`。
- Affected specs：`docs/app/b-app-spec.md`、`docs/web/price-entry-model-spec.md`（仅端差异说明）。

## ADDED Requirements

### Requirement: 定价详情信息完整
系统 SHALL 在定价详情展示租赁方案、租金模式、租金、押金、启用状态；以租代购追加总期数、尾款、付款日。本版本不提供「可用门店」概念。

#### Scenario: 以租代购详情
- **WHEN** 商户打开以租代购定价详情
- **THEN** 依次可见租赁方案、租金模式、租金、押金、启用状态、总期数、尾款、付款日

### Requirement: 付款日收敛
系统 SHALL 保证以租代购付款日始终落在 `0 ~ 2×每期天数` 区间。

#### Scenario: 修改每期天数
- **WHEN** 商户把每期天数改为 7，原付款日偏移为 20
- **THEN** 付款日偏移自动收敛为 14，保存时再次兜底

## MODIFIED Requirements

### Requirement: 定价编辑字段顺序
由「名称 → 方案 → 时长 → 方式 → 租金 → 明细 → 押金 → 门店 → RTO → 启用」调整为启用前置、RTO 追加在门店之后。

### Requirement: 定价校验
沿用 `price-entry-model-spec.md` §4：时长 1–365、押金 ≥ 0、固定租金必填、明细 ≥ 1、总期数 1–10000、每模式 ≤ 50、允许同方案重复。

## REMOVED Requirements

### Requirement: 启用状态置于表单末尾
**Reason**：与 Web 表单顺序不一致，启用状态属于基础信息。
**Migration**：启用状态字段整体移动到「定价名称」之后，开关逻辑不变。
