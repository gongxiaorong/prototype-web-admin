# 改价 / 支付拆分的前端回显（Data Echo）方式

租车订单详情的「改价」与「支付拆分」是两个独立弹窗（共用 `price-change/modal.vue` 与 `pay-split/modal.vue`，detail/package/battery 三页复用）。本次仅调整**前端回显数据的方式**，不改业务行为。原实现中支付拆分弹窗重开时只按 `record.payChannel`（单一方式）默认单渠道分配，导致前次已保存的多渠道分配在回显时丢失。

**决策（经 grill 确认）**
1. 两弹窗保持独立，但共享同一份 canonical 订单资金快照：`orderDetail.{ rentFee, deposit, payChannels(=allocation), priceChanges, paySplits }`；所有视图（费用明细、渠道拆分、改价/拆分记录表、弹窗回显）均从该快照派生，不各自另存一份。
2. 支付拆分弹窗重开：**优先回显已保存的多渠道分配**（`record.payChannels || record.allocation`）；无任何保存分配时，才按原 `payChannel` 默认单渠道。
3. 改价弹窗重开：**回显上次改后值（累加）**，基于 `orderDetail` 最新 `rentFee/deposit` 回填，改价链可累加追溯。
4. 改价只动金额、拆分只动配比，二者相互独立；前端校验「渠道分配合计 == 应付合计」（`pay-split/modal.vue` 内 `allocValid` 拦截保存 + 费用明细红字提示），不等时禁止保存。
5. 作用范围：改价/拆分仅作用于**主单**（仅 `CREATED`/待支付主单可操作）；渠道拆分只覆盖主单应付，费用明细合计含续租单属正常，二者本就不等。

**Considered Options**
- 改价与支付拆分合并为一个弹窗（贴合 ADR 0001「改价=价格+支付方式重分配」）：否决——保持现有两个独立入口，仅收敛回显数据源，降低改动面。
- 支付拆分重开始终默认单渠道、重写前次分配：否决——丢失用户已做的分配，回显不正确。
- 改价后自动按比例重算各渠道金额：否决——金额与配比解耦，由用户在拆分弹窗内自行调整并受相等校验约束。

**Consequences / 落地改动**
- `pay-split/modal.vue` 的 `open()` 改为：优先从 `record.payChannels || record.allocation` 回填 `alloc2c2p/allocWallet/allocOffline`，无则回退单渠道；并清空 `reason`。
- 三页父调用的 `handleRowPaySplit(row)` 需向 `open()` 传入 `payChannels: row.payChannels, allocation: row.allocation`（行数据已携带 `allocation = orderDetail.allocation`）。
- 改价弹窗继续基于 `row.rentFee/deposit` 回显（已满足累加回显，无需改动）。
- `ADR 0001` 文案将改价描述为「价格+支付分配复合操作」，与本次「两独立弹窗」的 UI 形态存在张力；以本 ADR 的 UI 落地为准（复合语义由两次独立操作组合达成）。
