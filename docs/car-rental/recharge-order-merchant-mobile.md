# 充值订单详情 - 商户端移动端对接文档

> 适用范围：管理后台「充值订单」详情页（`src/views/car-rental/order/recharge/detail/index.vue`）。
> 目的：为商户端移动端（App / H5）复刻同一业务提供字段、状态、交互与数据契约说明。
> 当前后台为前端 Mock 数据（`../mock.js`），标注 **TODO** 处为待接入的真实接口/字段，移动端可按本文档契约先开发。

---

## 1. 订单状态（payStatus）

| 枚举值 | 中文文案 | 标签颜色 | 说明 |
|--------|----------|----------|------|
| `UNPAID` | 待支付 | orange | 尚未支付 |
| `PAYING` | 支付中 | blue | 支付处理中 |
| `PAID` | 已支付 | green | 可发起退款、可查看退款记录 |
| `REFUNDING` | 退款中 | purple | 退款处理中，可查看退款记录 |
| `PARTIAL_REFUND` | 部分退款 | gold | 可再次发起退款、可查看退款记录 |
| `FULL_REFUND` | 全部退款 | red | 已全额退款，可查看退款记录 |
| `CANCELLED` | 已取消 | default | 下单后 30 分钟未支付由系统自动取消 |

支付状态在「基本信息」区块标题右侧以彩色标签（`a-tag`）展示，颜色映射见上表。

**分组展示规则**：基本信息 / 用户信息 / 充值明细分组在所有状态下均展示；**支付时间 / 取消时间 / 退款明细分组按状态联动显隐**（见 §4.1、§4.4）；金额类字段无值按 §7 展示 `Rp 0`，其余字段无值展示 `-`。

---

## 2. 支付渠道（payChannel）

| 枚举值 | 展示值 |
|--------|--------|
| `2C2P` | 2C2P |

当前仅 2C2P 一种。未匹配到映射时直接展示原始值，无值展示 `-`。

---

## 3. 订单详情数据契约（order）

| 字段 | 类型 | 说明 | 展示位置 |
|------|------|------|----------|
| `storeId` | number | 门店 ID | — |
| `storeName` | string | 所属门店（详情页「基本信息」已移除该字段展示） | — |
| `orderNo` | string | 订单编号 | 基础信息 |
| `createTime` | string | 创建时间（YYYY-MM-DD HH:mm:ss） | 基础信息（位于「支付渠道」前）|
| `payChannel` | string | 支付渠道枚举 | 基本信息 |
| `payStatus` | string | 支付状态枚举 | 基本信息（区块标题右侧彩色标签） |
| `payTime` | string | 支付时间；仅 `PAID`/`REFUNDING`/`PARTIAL_REFUND`/`FULL_REFUND` 展示，无值展示 `-` | 基本信息 |
| `cancelTime` | string | 取消时间（YYYY-MM-DD HH:mm:ss）；仅 `CANCELLED` 展示，无值展示 `-` | 基本信息（「支付时间」后）|
| `account` | string | 用户账号 | 用户信息 |
| `phone` | string | 手机号 | 用户信息 |
| `email` | string | 邮箱 | 用户信息 |
| `amount` | number | 充值金额 | 充值明细 |
| `giftAmount` | number | 赠送金额；为 0/空时展示 `Rp 0` | 充值明细 |
| `refundAmount` | number | **TODO** 已退充值金额；仅 `PARTIAL_REFUND`/`FULL_REFUND` 展示（退款明细分组），空值按金额规范展示 `Rp 0` | 退款明细 |
| `refundGiftAmount` | number | **TODO** 已退赠送金额；仅 `PARTIAL_REFUND`/`FULL_REFUND` 展示（退款明细分组），为 0/空时展示 `Rp 0` | 退款明细 |

空值回退规则：文本类字段无值展示 `-`；金额类字段无值按 §7 规范展示。

---

## 4. 页面区块

> 页面顶部标题为「订单详情」（原「充值订单详情」）。

### 4.1 基本信息
字段顺序（每项一列）：
`订单编号` → `创建时间` → `支付渠道` → [ `支付时间` ] → [ `取消时间` ]

> 原「所属门店」「支付状态」两项已从基本信息移除展示；支付状态改以区块标题右侧彩色标签呈现（见 §1）。
> `[ ]` 表示按状态联动显隐的字段。

- **创建时间**固定在「支付渠道」之前。
- **支付时间**仅 `PAID`/`REFUNDING`/`PARTIAL_REFUND`/`FULL_REFUND` 状态展示，无值展示 `-`（未支付/支付中/已取消不展示）。
- **取消时间**仅 `CANCELLED` 状态展示，无值展示 `-`（取消由客服手动取消或系统按下单 30 分钟未支付自动取消触发）。

### 4.2 用户信息
`账号` → `手机号` → `邮箱`（无值展示 `-`）。

- **整卡跳转**：点击「用户信息」卡片（或其中字段文字）跳转至对应「用户详情」页，用户匹配优先级为 `account → phone → email`。
- **复制**：`账号`、`邮箱` 右侧提供复制图标（点击复制，`toast` 提示「账号已复制」等）；`手机号` 另含复制图标。
- **拨打**：`手机号` 右侧提供电话图标，点击直接拨号（`tel:{phone}`）。
- 复制 / 拨打图标点击事件已 `stop` 冒泡，不会触发整卡跳转。

### 4.3 充值明细
`充值金额`（`Rp {amount}`）→ `赠送金额`（`Rp {giftAmount||0}`，空/0 展示 `Rp 0`）。

### 4.4 退款明细（仅产生退款展示）
仅 `PARTIAL_REFUND` / `FULL_REFUND` 状态展示该分组（未产生退款 / 退款中不展示）：
`充值金额`（`Rp {refundAmount}`，空值展示 `Rp 0`）→ `赠送金额`（`Rp {refundGiftAmount||0}`，空/0 展示 `Rp 0`）。

---

## 5. 操作按钮可见性

| 按钮 | 显示条件（payStatus） |
|------|------------------------|
| 取消订单 | `UNPAID`（客服/后台手动取消；超时未支付由系统自动取消） |
| 退款 | `PAID`、`PARTIAL_REFUND` |
| 退款记录 | `REFUNDING`、`PARTIAL_REFUND`、`FULL_REFUND` |

取消订单：点击后弹确认框「确定取消该订单？取消后不可恢复」；确认后 `payStatus` 置为 `CANCELLED`，`cancelTime` 记录为当前时间（与超时自动取消共用同一终态，不记录取消原因）。

---

## 6. 退款弹窗（订单退款）

- 弹窗宽度：`600px`（移动端按屏幕自适应即可）。
- 表单字段（均为必填数字输入，币种前缀 `Rp`，支持两位小数，最小值 0）：

| 字段 | key | 备注 |
|------|-----|------|
| 充值金额 | `amount` | 提示「可退 Rp {order.amount}」|
| 赠送金额 | `giftAmount` | 提示「可退 Rp {order.giftAmount}」|

- 提交校验：两项至少填一项，否则提示「请输入退款金额」。
- 确认弹窗文案（**注意合计金额保留两位小数**）：

```
确认执行退款？合计退款 Rp {合计}.00
```

其中 `合计 = amount + giftAmount`（如 `Rp 330000.00`）。**与详情页其它金额展示（不带小数，如 `Rp 300000`）不同，此处合计保留两位小数。**

- 提交成功：关闭弹窗、提示「退款申请已提交」、订单状态置为 `REFUNDING`。

---

## 7. 金额展示规范

- 币种符号通过 `getCurrencySymbol()` 获取，IDR 默认返回 `Rp`（即 `Rp` + 空格 + 金额）。
- 金额类字段（充值金额 / 赠送金额 / 退款明细两字段）无值或为 0 时统一展示 `Rp 0`。
- 退款确认合计金额保留两位小数（`{total}.toFixed(2)`）。
- 其余金额（充值明细、退款明细）不强制小数位，与原值一致展示。

---

## 8. 退款记录（refundList）

### 8.1 表格列顺序（首列申请时间、末列完成时间）

| 顺序 | 列名 | 字段 key | 说明 |
|------|------|----------|------|
| 1 | 申请时间 | `applyTime` | 退款申请时间；**TODO** 后端返回独立申请时间，暂无时回退展示 `refundTime` |
| 2 | 充值金额（IDR） | `rechargeAmount` | 本次退充值金额 |
| 3 | 赠送金额（IDR） | `giftAmount` | 本次退赠送金额 |
| 4 | 操作人 | `operator` | 操作人账号 |
| 5 | 退款来源 | `refundSource` | 如「后台发起」|
| 6 | 退款原因 | `refundReason` | 退款原因 |
| 7 | 退款状态 | `refundStatus` | 退款状态（见 §8.2）|
| 8 | 完成时间 | `refundTime` | 退款完成时间（原「退款时间」重命名，置末列）|

> 表头顺序约定：**第一个为申请时间，原退款时间改名为完成时间并放到最后**。其它订单（租车/电池/套餐）退款记录表已按同一规则对齐。

### 8.2 退款状态（refundStatus，弹窗内演示值）

| 值 | 文案 |
|----|------|
| `REFUNDING` | 退款中 |

> 实际以真实退款接口枚举为准，移动端建议与服务端确认完整枚举（如成功/失败等）。

### 8.3 退款记录单条数据契约（refund record）

| 字段 | 类型 | 说明 |
|------|------|------|
| `applyTime` | string | 申请时间 |
| `refundTime` | string | 完成时间 |
| `rechargeAmount` | number | 本次退充值金额 |
| `giftAmount` | number | 本次退赠送金额 |
| `operator` | string | 操作人 |
| `refundSource` | string | 退款来源 |
| `refundReason` | string | 退款原因 |
| `refundStatus` | string | 退款状态 |

---

## 9. 接口约定（TODO，待后端提供）

移动端可参考以下契约先行开发（字段名以本文档为准）：

1. **充值订单详情**：`GET /recharge/order/detail?orderNo={orderNo}`
   返回 `order`（§3 字段）。其中 `refundAmount` / `refundGiftAmount` 由后端在部分/全额退款时返回。
2. **发起退款**：`POST /recharge/order/refund`
   入参 `{ orderNo, amount, giftAmount }`，返回退款记录（§8.3）。
3. **退款记录列表**：`GET /recharge/order/refund/list?orderNo={orderNo}`
   返回 `refundList`（§8.3 数组），按申请时间倒序。

---

## 10. 备注

- 管理后台当前为 Mock（`src/views/car-rental/order/recharge/mock.js`），各支付状态各一条样例数据（含 `CANCELLED`）；`PARTIAL_REFUND`/`FULL_REFUND` 样例已附 `refundAmount`/`refundGiftAmount` 用于演示退款明细，其余状态两字段为空。
- 详情页「支付时间」「取消时间」与「退款明细」分组按状态联动显隐（支付时间：已支付后；取消时间：`CANCELLED`；退款明细：`PARTIAL_REFUND`/`FULL_REFUND`），空值回退规则见 §7。
- 已取消（`CANCELLED`）：由客服手动取消或下单后 30 分钟未支付由系统自动取消，仅附 `cancelTime`（不记录取消原因）。
- 退款弹窗已移除「全部」快捷按钮，移动端按业务需要决定是否提供「全部退款」入口。
- 退款记录弹窗宽度 `960px`（8 列表格，避免过挤）。
