# 租车订单退款记录 - 商户端移动端对接文档

> 适用范围：租车业务**车辆租赁 / 电池租赁 / 车电套餐**订单详情中的「退款记录」（对应后台 `order/detail`、`order/battery/detail`、`order/package/detail`）。
> 目的：为商户端移动端（App / H5）复刻同一退款记录展示提供字段、列、状态、渠道明细与数据契约说明。
> 本文以**车辆订单详情**（`src/views/car-rental/order/detail/index.vue`）当前实现为基准；电池/套餐详情仍有差异，差异与对齐清单见 §8。
> 当前后台为前端 Mock 数据，标注 **TODO** 处为待接入的真实接口/字段。

---

## 1. 退款记录是什么

退款记录 = 订单（主单或续租单）在**支付完成后**由后台发起的资金退回动作的留痕。一条退款记录对应一次退款申请，含「退租金 / 退押金」两类金额，且各自按**原收款渠道**（2C2P / 钱包 / 线下）拆分明细（`items`）。

与充值订单退款记录（见 `docs/car-rental/recharge-order-merchant-mobile.md` §8）不同：
- 充值订单是「充值金额 / 赠送金额」双金额；
- 租车订单是「租金 / 押金」双金额，且记录**带渠道明细**（`items`）。

---

## 2. 入口与可见条件

### 2.1 入口位置
订单详情页的「费用明细 / 订单列表」中，**每一行（主订单行或续租单行）**的操作列提供：
- **退款**：发起一次退款（弹窗见 §5）。
- **退款记录**：查看**该行**的退款记录（弹窗见 §4）。

点击「退款记录」后只展示**当前行**（主单或续租单）自己的 `refundRecords`，不跨行混排。

### 2.2 按钮可见条件（按行的支付状态文案）
| 按钮 | 可见条件（行 payStatusText） |
|------|------------------------------|
| 退款 | `已支付`、`部分退款` |
| 退款记录 | `已支付`、`部分退款`、`退款中`、`全部退款` |

> 移动端可见条件建议与之一致：只有该行存在“已支付后资金变动”才提供退款/退款记录入口；无值（未支付/待支付）时不展示。

---

## 3. 退款记录数据契约（refund record）

一条退款记录（对应 `refundRecords[]` 中一项）：

| 字段 | 类型 | 必填 | 说明 | 备注 |
|------|------|------|------|------|
| `refundNo` | string | 是 | 退款单号（如 `TK202608260001`），行唯一 key | 移动端列表 key |
| `refundTime` | string | 是 | 记录时间（YYYY-MM-DD HH:mm:ss）。**当前后台仅此一个时间字段**，提交时取当前时间 | 移动端若需“申请/完成”两段时间，需与后台确认是否拆分 |
| `operator` | string | 是 | 操作人账号（后台提交固定 `op_admin`） | |
| `reason` | string | 否 | 退款原因，可为空串 | 空展示 `-` |
| `rentAmount` | number | 是 | 本次退**租金**总额（各渠道合计） | 金额展示规则见 §7 |
| `depositAmount` | number | 是 | 本次退**押金**总额（各渠道合计） | 同上 |
| `refundSource` | string | 否 | 退款来源；当前 mock 为空串（**TODO** 后端返回如「后台发起」） | 空展示 `-` |
| `refundStatus` | string | 是 | 退款状态枚举，见 §6 | |
| `items` | array | 是 | 渠道明细（本次退款按渠道拆分行），见 §3.1 | |

> 字段命名约定：**退款原因字段名为 `reason`**（不是 `refundReason`）。车辆详情已统一为 `reason`；电池/套餐当前列定义误用 `refundReason`，见 §8 待对齐项。

### 3.1 渠道明细 items[]（原路退回）

每个 item 表示“某一分区（租金/押金）经某渠道退了多少钱”，**不支持跨渠道**：

| 字段 | 类型 | 说明 |
|------|------|------|
| `part` | string | 分区：`rent`（租金）/ `deposit`（押金） |
| `method` | string | 原收款渠道：`2C2P` / `WALLET` / `OFFLINE`（展示文案见 §7） |
| `amount` | number | 该渠道退款金额 |

同一条记录的约束：`rentAmount = Σ items[part=rent].amount`，`depositAmount = Σ items[part=deposit].amount`。

### 3.2 示例

```json
{
  "refundNo": "TK202608260001",
  "refundTime": "2026-08-26 10:00:00",
  "operator": "op_admin",
  "reason": "押金线下部分退回",
  "rentAmount": 0,
  "depositAmount": 80000,
  "refundSource": "",
  "refundStatus": "SUCCESS",
  "items": [
    { "part": "deposit", "method": "2C2P", "amount": 10000 },
    { "part": "deposit", "method": "OFFLINE", "amount": 70000 }
  ]
}
```

---

## 4. 退款记录弹窗

- 弹窗标题：`退款记录`
- 列表数据：当前行的 `refundRecords`，**按 `refundTime` 倒序**（最新在前）
- 行 key：`refundNo`
- 后台无合计行（纯列表）；移动端可视需要决定是否提供合计，字段口径同 §3（租金合计 / 押金合计，亦可按渠道聚合）

### 4.1 列顺序与渲染

| 顺序 | 列名 | 字段 key | 渲染说明 |
|------|------|----------|----------|
| 1 | 退款时间 | `refundTime` | 原样展示 |
| 2 | 租金（IDR） | `rentAmount` | 总额加粗；下方逐渠道明细小字：`渠道文案 Rp金额`（来自 `items[part=rent]`），无明细时仅总额 |
| 3 | 押金（IDR） | `depositAmount` | 同上，取 `items[part=deposit]` |
| 4 | 操作人 | `operator` | 原样 |
| 5 | 退款来源 | `refundSource` | 空 → `-` |
| 6 | 退款原因 | `reason` | 空 → `-` |
| 7 | 退款状态 | `refundStatus` | 按 §6 文案映射 |

> 渠道明细是**“单元格内小字行”**呈现（每条明细一行：渠道名 + 金额），而非独立展开行/子表。移动端推荐同构：租金/押金单元格 = 加粗总额 + 灰字渠道明细。

---

## 5. 发起退款（弹窗 + 二次确认）——供移动端对齐交互

1. **弹窗标题**：主订单退款 `订单退款`；续租单退款 `续租单退款`；结束订单 `结束订单`。
2. **输入区**：分「租金」「押金」两区（结束订单仅押金区，见 ADR 0005）；每区按原收款渠道逐渠道输入可退金额，输入上限 = 该渠道可退额度。
3. **可退额度**：各渠道可退上限 `= 该渠道实收 − 该渠道累计已退（仅 SUCCESS 记录）`；零额度渠道不展示。
4. **校验**：任一分区某渠道输入超过可退额度 → 拦截并提示；提交时若两区金额都为空 → `请填写退款金额`。
5. **二次确认**：点击确定后弹 `Modal.confirm`：
   - 独立退款：`确认执行退款？合计退款 Rp {合计}`（合计 = 租金 + 押金，保留两位小数）；
   - 结束订单：`确认结束订单？`（押金 > 0 时附加 `合计退款 Rp X`）。
6. **提交成功**：生成一条退款记录 `{ refundNo, refundTime=当前时间, operator='op_admin', reason, rentAmount, depositAmount, refundSource:'', refundStatus:'REFUNDING', items }`，并把该行支付状态置为 `退款中`；独立退款提示 `退款申请已提交…`，结束订单提示 `订单已结束…`。
7. **模拟异步完成**（当前原型）：约 2.5s 后该记录 `refundStatus → SUCCESS`，按累计已退与应付比较自动切为 `部分退款 / 全部退款`，提示 `退款成功`。

> 移动端注意：真实后端应在提交后异步更新 `refundStatus`，前端不要自行定时翻转；展示以接口返回为准。

---

## 6. 退款状态（refundStatus）文案

| 值 | 文案（当前后台映射） |
|----|----------------------|
| `PROCESSING` | 退款中 |
| `REFUNDING` | 退款中 |
| `SUCCESS` | 退款成功 |
| `FAILED` | 退款失败 |
| （未知） | `-` |

> 当前后台退款记录演示值只出现 `REFUNDING`（提交后）与 `SUCCESS`（完成后）。`PROCESSING / FAILED` 为映射预留；真实枚举以后端为准。

---

## 7. 展示与金额规范

- 币种符号：`getCurrencySymbol()`，IDR 展示 `Rp`。
- 金额：与后台一致**不强制小数位**时按原值；退款二次确认/合计类文案保留两位小数（`toFixed(2)`）。
- 渠道文案：`2C2P`、`WALLET=钱包`、`OFFLINE=线下支付`。
- 空值回退：文本类（操作人/来源/原因）空 → `-`；金额无值按 `Rp 0`（后台渲染对 0/空均显示 0）。
- 排序：按 `refundTime` 降序。

---

## 8. 车辆 / 电池 / 套餐三个订单详情一致性

三个订单详情（`order/detail`、`order/battery/detail`、`order/package/detail`）的退款记录已统一为本文档描述的实现：

| 项 | 统一后的实现 |
|----|--------------|
| 退款原因列字段 | `reason`（三处一致） |
| 租金/押金列渲染 | 总额加粗 + 渠道明细小字（`items[part]`） |
| 退款状态列 | 文案映射（退款中/退款成功/退款失败） |
| 合计行 | 无（弹窗为纯列表） |

> 移动端只需按本文档实现一套退款记录界面，三种订单通用。

---

## 9. 接口约定（TODO，待后端提供）

移动端可参考以下契约先行开发（字段名以 §3 为准）：

1. **退款记录列表**：`GET /rental/order/refund/list?orderNo={orderNo}&subOrderNo={subOrderNo?}`
   返回当前行（主单/续租单）的 `refundRecords[]`（§3 数组），按 `refundTime` 倒序。
2. **发起退款**：`POST /rental/order/refund`
   入参 `{ orderNo, subOrderNo?, rentSplit: [{method, amount}], depositSplit: [{method, amount}], reason }`（结束订单仅 `depositSplit`），返回新退款记录。
3. 退款来源 `refundSource` 与「申请时间 / 完成时间」拆分等字段，移动端建议与服务端确认后再定稿。

---

## 10. 备注

- 管理后台当前为 Mock（详情页内置 mock 数组），标注 **TODO** 处为待接真实接口。
- 本文档只描述「退款记录」的展示与数据契约；退款状态机（部分退款/全部退款如何流转）与订单状态流转以后端为准。
- 充值订单（钱包充值）的退款记录为另一套字段（充值金额/赠送金额），见 `docs/car-rental/recharge-order-merchant-mobile.md`。
