# ADR 0006：订单列表金额与租赁时间采用「订单生命周期」口径

> 状态：Accepted（已落地）。列表侧生命周期口径与 `orderLifecycle.js` helper 已恢复并接入三个订单列表。
> 关联：费用明细侧的合计表格化与已支付口径先行落地（commit `2afd7f5`），见「已落地部分」。
> 历史：本 ADR 曾标记 Deferred（当时回滚），后续迭代已按本方案落地。

## 背景

订单列表（车辆 / 电池 / 套餐）当前的 租赁时间 / 租金 / 合计 仅反映**主订单单期**数据：

- 租赁时间 = `rentStart` 单值，未体现续租延长后的真实租期；
- 租金 / 合计 = 主订单 `rentFee` / `deposit`，未包含续租单费用；
- 电池 / 套餐列表无「合计」列，与车辆列表不对齐。

而费用明细（`fee-detail`，order-fund-panel）已经按「主单 + 续租单」聚合（`feeSummary`：租金 = 主单 + 未取消续租单；押金仅主单持有，续租单无押金）。列表与详情口径不一致，用户在列表看到的金额会低于详情。

本次迭代已在工作区完成验证后**回滚**（列表侧），确认方向可行，留档待后续迭代落地。

## 方案（后续落地内容）

### 1. 表头列口径

| 列 | 目标口径 |
|---|---|
| 租赁时间 | 整个订单生命周期：主订单 `rentStart` ~ 最后一个**未取消**续租单 `newRentEnd`；无续租单时 `~ rentEnd` |
| 租金（IDR） | 主订单 `rentFee` + Σ 未取消续租单 `renewRentFee` |
| 押金（IDR） | 主订单 `deposit`（续租单无押金，不叠加） |
| 合计（IDR） | 生命周期租金 + 押金 |
| 其余列 | 租赁周期 / 支付渠道 / 支付状态 / 支付时间维持现状（单渠道口径） |

### 2. 电池 / 套餐列表补「合计(IDR)」列

与车辆列表对齐：`押金(IDR)` 之后新增 `合计(IDR)` = 生命周期租金 + 押金。

### 3. 筛选区不变

租赁周期 / 支付渠道（单选）/ 支付状态 / 开始时间 / 结束时间 等筛选项维持现状；金额与时间口径变化仅影响展示列，不影响筛选逻辑。

### 4. 与详情页同口径、抽公共工具

口径逻辑与 `fee-detail` 的 `feeSummary` / `leaseTimeRange` 一致，落地时建议抽到公共模块（如 `src/views/car-rental/utils/orderLifecycle.js` 或复用现有 utils），三列表 + 详情共用，避免四处复制：

```js
// 租赁时间：整个订单生命周期（主订单起 ~ 最后未取消续租单止）
export const getLeaseRange = (record) => {
  const start = record.rentStart || '-'
  const renews = (record.renewSubOrders || []).filter((r) => !r.cancelRenew)
  const end = renews.length ? renews[renews.length - 1].newRentEnd || '-' : record.rentEnd || '-'
  return `${start} ~ ${end}`
}

// 租金：整个订单生命周期（主订单 + 未取消续租单）
export const getLifecycleRentFee = (record) =>
  (Number(record.rentFee) || 0) +
  (record.renewSubOrders || [])
    .filter((r) => !r.cancelRenew)
    .reduce((s, r) => s + (Number(r.renewRentFee) || 0), 0)

// 合计：生命周期租金 + 押金
export const getLifecycleTotal = (record) =>
  getLifecycleRentFee(record) + (Number(record.deposit) || 0)
```

列定义挂接方式（已在工作区验证过）：

```js
{
  title: '租赁时间',
  key: 'leaseTime',
  customRender: ({ record }) => getLeaseRange(record),
},
{
  title: '租金（IDR）',
  key: 'rentFee',
  customRender: ({ record }) => getLifecycleRentFee(record).toFixed(2),
},
{
  title: '合计（IDR）',   // 车辆改造现有列；电池/套餐为新增列
  key: 'total',
  customRender: ({ record }) => getLifecycleTotal(record).toFixed(2),
},
```

### 5. 支付合计口径（fee-detail 侧，已落地）

- 支付合计 = **主单 + 续租单的已支付金额**，按渠道聚合：
  - 续租单有 `paymentSplit.rentSplit` 按拆分计入；
  - 否则「已支付」（`subPayStatus === '已支付'`）的续租单按其 `payChannel` 整单计入 `renewRentFee`；
  - 待支付续租单不计入。
- 支付合计 / 退款合计以两个小表格**左右等分**（`a-row` + `:span="12"`）呈现，行 = 渠道，末行总计，无标题插槽。

## Considered Options

- 列表维持单期口径（现状）：**否决**——与详情费用明细口径不一致，续租场景下列表金额失真。
- 列表金额改为生命周期口径：**采纳**——列表是"订单"维度视图，金额/租期应覆盖订单全生命周期；单期明细由详情费用明细承载。
- 押金也做生命周期累加：**否决**——押金仅主订单持有、续租单无押金（与 ADR 0005 数据口径一致），累加会重复计费。

## Consequences / 现状

- **已落地**（commit `2afd7f5`）：`fee-detail` 支付/退款合计表格化 + 左右等分；支付合计计入已支付续租单；订单详情租赁时间区间展示。
- **已落地（后续迭代）**：三个订单列表的 租赁时间 / 租金 / 押金 / 合计 生命周期口径、电池/套餐合计列，统一由 `src/views/car-rental/utils/orderLifecycle.js` 的 `getLeaseRange` / `getLifecycleRentFee` / `getLifecycleTotal` 等 helper 提供。
- **口径提醒**：押金仅主订单持有，生命周期合计不叠加续租单押金；RTO 订单由账期口径单独聚合，不参与续租聚合。
- 当前为前端 mock 原型，字段名（`renewSubOrders[].newRentEnd / renewRentFee / cancelRenew`）以后端接口定稿为准。
