# APP 商户端 / 用户端对标 Web 运营平台（商品 / 型号 / 定价 / 订单）Spec

> **已按模块拆分（2026-11-29），本文件仅作历史记录，执行请以下四份 spec 为准：**
> `align-app-goods-with-web`、`align-app-models-with-web`、`align-app-pricing-with-web`、`align-app-orders-with-web`。

## Why
APP 原型（`E:\test\prototype-app-yadea-rental`，`index.html` 商户端 + 用户端）与 Web 运营平台（`e:\test\prototype-web-admin`，`/car-rental`）在同一批业务对象上已出现口径分叉：商品没有「商品类型」与详情页、车型 / 电池型号没有主图缩略图与详情页、定价卡片信息不完整、订单列表筛选与详情区块落后于 Web。两端各自演进会让同一份数据在不同端呈现不同结论。

## What Changes
- **阶段一 · 商品与型号**：商品补齐「商品类型」、列表筛选与卡片信息、上下架动作、商品详情页；车型 / 电池型号补齐主图 / 缩略图展示与详情页。
- **阶段二 · 定价**：以 `price-entry-model-spec.md` 为唯一模型与校验口径，逐项核对 APP 定价卡片 / 详情 / 编辑页并补齐差异；保留 APP 独立详情页与独立编辑页的交互形态。
- **阶段三 · 订单**：商户端订单列表筛选、卡片字段、详情区块、资金与账期、操作矩阵对齐 Web；用户端订单按同一状态机与资金口径对齐展示。
- **BREAKING** 商品数据新增 `goodsType`（`package` / `vehicle` / `battery`），用户端商品类型筛选改读该字段；缺失时回退现有「按车型 / 电池是否为空」派生逻辑。
- 全部新增文案同步 `locales/rent-merchant` 与 `locales/rent-user` 五语，并重跑 `i18n_bundle.mjs` / `i18n_check.mjs`。
- **明确不引入**：Web 平台端（`/car-rental-platform`）的品牌 / 代理商 / 模板库字段；商品 / 型号 / 订单的「操作记录」区块；商品「所属门店」字段（APP 商品归属登录商户，门店维度由定价 `shopIds` 承担）。

## Impact
- Affected specs：`docs/app/b-app-spec.md`、`docs/app/c-app-spec.md`、`docs/app/mobile-overview.md`、`docs/web/price-entry-model-spec.md`（仅补端差异说明，不改模型）。
- Affected code（APP，`index.html`）：
  - 商品：列表 `L6551-L6583`、新增 `L6873-L6900`、编辑 `L6641-L6685`、数据 `fpk` / `pkgOf` / `profilePackages`（`L8665`、`L13503-L13600`）。
  - 型号：车型列表 `L6490-L6521`、电池型号列表 `L6523-L6549`、数据 `profileModels` / `profileBattModels`（`L8654-L8664`）。
  - 定价：`pricing-board`（`L8768` 起）、定价详情 `L6687-L6710`、定价编辑 `L6722-L6825`、校验 `validatePricing`（`L13447-L13484`）。
  - 订单：商户端列表 `L4773-L4807`、详情 `L5121-L5279`、资金明细 `L5521-L5588`、更多操作 `L5762-L5768`；用户端订单列表 / 详情（`#root-user` 订单区段）。
- Affected code（Web 基准，只读）：
  - `src/views/car-rental/goods/list/index.vue`、`goods/detail/index.vue`
  - `src/views/car-rental/operation-vehicle/model-list/index.vue`、`model-detail/index.vue`
  - `src/views/car-rental/battery/model/list/index.vue`、`battery/model/detail/index.vue`
  - `src/views/car-rental/components/PriceSchemeEditor.vue`、`PriceEntryForm.vue`
  - `src/views/car-rental/order/**`（`OrderListPage.vue`、`detail-header`、`fee-detail`、`installment-table`、`pay-split`、`price-change`、`refund-record`）

## ADDED Requirements

### Requirement: 商品类型
系统 SHALL 为每个商品维护唯一商品类型：`package`（车辆（含电池））、`vehicle`（仅车辆）、`battery`（仅电池），默认 `package`。

#### Scenario: 新增商品选择类型
- **WHEN** 商户在新增商品页选择「仅车辆」并保存
- **THEN** 商品记录 `goodsType = 'vehicle'`，商品列表卡片显示「仅车辆」标签

#### Scenario: 切换类型清空不适用关联
- **WHEN** 商品已选车型与电池，商户把类型从「车辆（含电池）」切换为「仅车辆」
- **THEN** 已选电池被清空，「适用电池」字段不再展示 / 不可选；反向切换为「仅电池」时同样清空车型

#### Scenario: 用户端类型筛选以商品类型为准
- **WHEN** 用户端按「车电套餐」筛选商品
- **THEN** 仅 `goodsType = 'package'` 的商品进入列表；`goodsType` 缺失的历史数据按现有「有车型且有电池」规则回退

### Requirement: 商品列表对齐
系统 SHALL 让商户端商品列表具备与 Web 商品列表一致的可筛选维度与卡片信息。

#### Scenario: 组合筛选
- **WHEN** 商户在筛选弹窗选择商品类型「仅电池」、状态「上架」并搜索名称关键字
- **THEN** 列表仅展示同时满足三个条件的商品，筛选按钮显示已选条件数

#### Scenario: 卡片信息
- **WHEN** 商品同时有主图与封面
- **THEN** 列表卡片缩略图展示封面；卡片同时展示商品类型标签、适用车型 / 电池摘要（超过 2 项显示「共 N 款」）、状态、更新时间

#### Scenario: 上下架
- **WHEN** 商户在列表卡片点击「下架」
- **THEN** 商品状态变为下架、卡片状态标签同步，用户端不再展示该商品

### Requirement: 商品详情页
系统 SHALL 提供商品详情页，展示商品只读信息并提供定价 / 编辑入口。

#### Scenario: 查看商品详情
- **WHEN** 商户在商品列表点击「详情」
- **THEN** 进入商品详情页，展示商品名称、商品类型、商品简介、状态、商品主图、商品封面、适用车型、适用电池、创建时间、更新时间；主图 / 封面可点击全屏预览

#### Scenario: 不在详情页展示操作记录
- **WHEN** 商户查看商品详情
- **THEN** 页面不出现「操作记录」区块

### Requirement: 型号列表与详情
系统 SHALL 让车型 / 电池型号列表补齐主图 / 缩略图展示，并提供只读详情页。

#### Scenario: 车型列表卡片
- **WHEN** 商户查看车型列表
- **THEN** 每张卡片展示车型主图、缩略图、车型名称、车辆数量、排序、更新时间，并提供详情入口

#### Scenario: 电池型号详情
- **WHEN** 商户在电池型号列表点击「详情」
- **THEN** 进入详情页，展示型号名称、电池介绍、电池主图、缩略图、电压、容量、电池数量、排序、创建时间、更新时间；顶部「编辑」仅维护排序

### Requirement: 定价信息与校验对齐
系统 SHALL 让 APP 定价与 `price-entry-model-spec.md` 的字段、校验、卡片信息保持一致（展示形态按 APP 规范）。

#### Scenario: 定价卡片信息完整
- **WHEN** 商户查看定价列表卡片与定价详情
- **THEN** 可见自定义名称（优先）/自动定价名称、租金模式、租赁方案（周 / 月附每期天数）、租金（常驻于押金上方）、押金、可用门店、启用状态；以租代购追加总期数、尾款、付款日

#### Scenario: 校验口径一致
- **WHEN** 商户保存周租且每期天数为 0、或按项累加但明细为空、或以租代购未填总期数
- **THEN** 保存被拦截，错误提示定位到对应字段，规则与 Web 一致（时长 1–365、明细 ≥ 1、总期数 ≥ 1、付款日 0 ~ 2×每期天数）

#### Scenario: 商品详情页进入定价
- **WHEN** 商户在商品详情页点击「定价」
- **THEN** 进入该商品的定价页，数据与列表页「定价」入口一致

### Requirement: 商户端订单列表对齐
系统 SHALL 让商户端订单列表的筛选维度与卡片信息与 Web 订单列表一致，并保持租赁订单 / 以租代购订单两个独立入口。

#### Scenario: 订单筛选
- **WHEN** 商户在订单筛选弹窗选择订单状态「租赁中」「已到期」、商品类型「车辆」并输入订单编号
- **THEN** 列表仅展示同时满足条件的订单，筛选计数与重置行为正确

#### Scenario: 订单卡片字段
- **WHEN** 商户查看租赁订单卡片
- **THEN** 卡片展示门店、订单编号、用户信息、商品类型、商品信息（车辆 / 电池显示型号 + 编号；套餐显示套餐名 + 车型 / 电池型号 + 车架号 / 电池编号）、租赁方案、租期、续租记录、订单状态、租金 / 押金 / 合计、创建时间

#### Scenario: 以租代购卡片追加账期信息
- **WHEN** 以租代购订单存在逾期
- **THEN** 卡片展示账期进度（已租 X / Y 期）与逾期标签（N 期 / 最长 X 天），无逾期显示「-」

### Requirement: 商户端订单详情对齐
系统 SHALL 让商户端订单详情的区块、字段与操作与 Web 订单详情一致，并按 APP 交互承载。

#### Scenario: 详情区块顺序
- **WHEN** 商户打开订单详情
- **THEN** 依次可见公共头部（订单号、状态、商品、主操作）、基础信息、用户 / 用车人信息、订单资金（资金汇总 + 资金明细）、以租代购账期进度、续租记录

#### Scenario: 操作矩阵
- **WHEN** 商户查看待支付订单且支付渠道为钱包
- **THEN** 显示「确认支付」；在线渠道（2C2P / 微信 / 支付宝）不显示人工确认入口；改价、退款、改价记录、退款记录按状态与权限展示

#### Scenario: 以租代购无续租
- **WHEN** 商户打开以租代购订单详情
- **THEN** 不出现手动续租、自动续租配置与续租记录入口

#### Scenario: 修改付款日
- **WHEN** 订单未结束（非已取消 / 已终止 / 已买断）且为以租代购
- **THEN** 账期进度区块内提供付款日修改入口，保存后仅调整未支付账期的应缴日，不回退已产生逾期

### Requirement: 用户端订单对齐
系统 SHALL 让用户端订单列表与详情使用与 Web 相同的两套状态文案与资金口径。

#### Scenario: 状态文案分叉
- **WHEN** 用户查看租赁订单状态
- **THEN** 使用「待支付 / 待绑定 / 租赁中 / 即将到期 / 已到期 / 超期锁单 / 已完成 / 已取消」；以租代购使用「已创建 / 待绑定 / 租赁中 / 已逾期 / 逾期锁单 / 已买断 / 已终止 / 已取消」

#### Scenario: 费用明细口径
- **WHEN** 用户查看订单费用明细
- **THEN** 资金汇总与资金明细分段展示；租赁按主订单 + 续租子单，以租代购按「第 k / N 期」展示，押金仅第 1 期显示金额

#### Scenario: 以租代购账期
- **WHEN** 用户查看以租代购订单详情
- **THEN** 展示账期进度（期数进度 / 应收 / 已收 / 待收 / 逾期未收 / 逾期 / 付款日）与账期明细，不出现续租入口

## MODIFIED Requirements

### Requirement: 商品数据模型
商品记录由「名称 / 车型 / 电池 / 主图 / 封面 / 状态 / 简介」扩展为包含 `goodsType`；新增、编辑、列表、详情、定价入口与用户端筛选统一读取该字段。

### Requirement: 型号列表
车型 / 电池型号列表由「名称 + 数量 + 更新时间 + 排序编辑」扩展为「主图 / 缩略图 + 名称 + 指标（车辆数量 / 电压容量 / 电池数量）+ 排序 + 更新时间 + 详情 / 排序编辑」。不新增型号创建与删除（Web 运营平台同）。

### Requirement: 定价展示
APP 定价继续保留「卡片精简 + 独立详情页 + 独立编辑页」的移动端形态，但卡片与详情的信息项、字段顺序、校验与删除 / 启用 / 排序规则与 Web 共享模型一致。

### Requirement: 订单详情
订单详情由当前的独立区块堆叠调整为与 Web 一致的公共头部 + 基础信息 + 资金 + 账期 + 续租记录结构；操作入口收敛到公共头部或统一的底部操作区。

## REMOVED Requirements

### Requirement: 商品列表「编辑页才可见商品类型」
**Reason**：类型是商品的展示与筛选主维度，只在编辑页维护会导致列表与用户端口径不可见。
**Migration**：历史商品补 `goodsType`；缺失时按车型 / 电池是否为空回退派生，首次编辑保存后固化。

### Requirement: 订单详情分散的操作入口
**Reason**：改价、退款、确认支付等入口分散在各区块，与 Web 的操作矩阵不一致。
**Migration**：统一收敛到详情公共操作区（顶部主操作 + 更多操作），行为与权限不变。
