# APP 订单对标 Web（商户端 + 用户端）Spec

> 由 `align-app-rental-with-web` 拆分（2026-11-29）。状态：**主体已完成并通过实机验证**；剩余「用户端账期页资金汇总卡」实机复验。

## Why
APP 双端订单的筛选维度、卡片信息、账期排序与资金展示与 Web 订单模块存在差异，且两端口径需要统一。

## What Changes
- 商户端列表筛选补齐商品信息、设备编号、所属门店；保留名称 / 用户搜索、商品类型、状态、租赁方案、支付渠道 / 状态、租期。
- 商户端订单卡片补商品类型标签、租金 / 押金 / 合计、续租单数、RTO 进度与逾期标签。
- 商户端账期明细：RTO 按第 1 期→第 N 期→尾款正序；未支付账期渠道显示 `-`；支付状态在渠道之前；新增「修改付款日」入口（仅未结束 RTO），只平移未支付账期应缴日，不回退逾期。
- 用户端订单：资金卡补「应收总额」；账期明细页补资金汇总卡与账期进度汇总；账期正序；未支付渠道 `-`；RTO 不出现续租入口。

## Impact
- Affected code：`index.html` 商户订单列表 / 详情 / 账期明细、用户端订单详情 / 账期明细、`order-card`、`mcRtoFeeRows` / `rtoFeeRowsOf`；`locales/rent-merchant`、`locales/rent-user`。
- Affected specs：`docs/app/b-app-spec.md`、`docs/app/c-app-spec.md`、`docs/app/mobile-overview.md`。

## ADDED Requirements

### Requirement: 商户端订单筛选与卡片
系统 SHALL 提供与 Web 订单列表一致的筛选维度，并在卡片展示门店、订单号、用户、商品类型、商品、租赁方案、租期、续租单数、状态、租金 / 押金 / 合计、创建时间；RTO 追加账期进度与逾期。

#### Scenario: 组合筛选
- **WHEN** 商户选择状态「租赁中」+ 所属门店 + 输入设备编号
- **THEN** 列表仅展示同时满足条件的订单，筛选计数与重置正确

#### Scenario: 卡片金额与续租
- **WHEN** 租赁订单含 1 张续租子单
- **THEN** 卡片展示租金 / 押金 / 合计，并显示「含续租 1 单」

### Requirement: 商户端账期明细
系统 SHALL 按正序展示 RTO 账期，未支付账期支付渠道显示 `-`，并提供修改付款日入口。

#### Scenario: 修改付款日
- **WHEN** 商户在未结束的 RTO 订单修改付款日偏移
- **THEN** 未支付账期的应缴日按偏移平移，已产生的逾期标记与金额不回退

### Requirement: 用户端订单
系统 SHALL 在用户端展示与商户端一致的账期口径与资金口径。

#### Scenario: 账期明细页
- **WHEN** 用户打开 RTO 账期明细
- **THEN** 依次可见资金汇总、账期进度汇总、按第 1 期→第 N 期→尾款排列的账期卡片；未支付渠道为 `-`，无续租入口

## MODIFIED Requirements

### Requirement: 订单卡片信息
由「门店 / 单号 / 商品 / 状态 / 方案 / 实收」扩展为包含商品类型、租金 / 押金 / 合计、续租单数、RTO 进度与逾期标签。

### Requirement: 账期卡片顺序
由统一倒序改为：RTO 正序（尾款最后）、租赁主订单在前续租单由新到旧。

## REMOVED Requirements

### Requirement: 未支付账期显示渠道
**Reason**：未支付时不存在实际收款渠道，展示渠道会误导对账。
**Migration**：`payCode==='pending'` 时渠道统一显示 `-`。
