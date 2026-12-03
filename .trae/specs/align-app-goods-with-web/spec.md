# APP 商品模块对标 Web（goods）Spec

> 由 `align-app-rental-with-web` 拆分（2026-11-29）。状态：**已完成并通过实机验证**。

## Why
APP 商户端商品缺少显式的「商品类型」、列表筛选与详情页，与 Web 运营平台 `/car-rental` 商品模块口径不一致。

## What Changes
- 商品新增 `goodsType`（`package` 车辆（含电池） / `vehicle` 仅车辆 / `battery` 仅电池，默认 `package`）。
- 商品列表补齐筛选（名称 / 类型 / 状态 / 适用车型 / 适用电池）、卡片信息（类型与状态标签、模型摘要、封面缩略图）与上架 / 下架动作；卡片整卡点击进入详情，不再放「查看详情」按钮。
- 新增商品详情页（只读信息 + 定价 / 编辑入口，不含操作记录）。
- 商品新增 / 编辑页底部保存按钮统一为白色底条（与定价编辑页一致）。
- 商户端「我的」新增「商品管理」分组，组内入口命名为「租赁商品」，商品列表页标题同步为「租赁商品」。
- 用户端商品类型筛选优先读 `goodsType`，缺失回退按车型 / 电池派生。

## Impact
- Affected code：`E:\test\prototype-app-yadea-rental\index.html` 商品列表 / 新增 / 编辑 / 详情、`profilePackages` / `fpk` / `pkgOf`、用户端 `cProductNames`；`locales/rent-merchant`。
- Affected specs：`docs/app/b-app-spec.md`、`docs/app/c-app-spec.md`。

## ADDED Requirements

### Requirement: 商品类型
系统 SHALL 为每个商品维护唯一商品类型，并在新增 / 编辑页以胶囊组承载。

#### Scenario: 切换类型联动
- **WHEN** 商户把已选车型与电池的商品从「车辆（含电池）」切换为「仅车辆」
- **THEN** 已选电池清空且「适用电池」字段隐藏；切换为「仅电池」时同样清空车型

#### Scenario: 用户端筛选
- **WHEN** 用户端按「车电套餐」筛选
- **THEN** 仅 `goodsType='package'` 的商品进入列表；缺失字段的历史数据按「有车型且有电池」回退

### Requirement: 商品列表
系统 SHALL 提供名称、商品类型、状态、适用车型、适用电池五个筛选维度，并在卡片展示类型 / 状态标签、模型摘要与封面缩略图。

#### Scenario: 组合筛选
- **WHEN** 商户选择「仅车辆」类型 + 「上架」状态
- **THEN** 列表仅剩同时满足条件的商品，筛选按钮显示已选分组数

#### Scenario: 上下架
- **WHEN** 商户点击卡片「下架」
- **THEN** 商品状态变更为下架并提示，用户端不再展示

### Requirement: 商品详情页
系统 SHALL 提供商品详情页，展示名称 / 类型 / 简介 / 状态 / 主图 / 封面 / 适用车型 / 适用电池 / 创建时间 / 更新时间，并提供定价、编辑入口。

#### Scenario: 详情不含操作记录
- **WHEN** 商户打开商品详情
- **THEN** 页面无「操作记录」区块；主图 / 封面点击可全屏预览

## MODIFIED Requirements

### Requirement: 商品数据模型
商品记录扩展 `goodsType`；新增、编辑、列表、详情、定价入口与用户端筛选统一读取该字段。

## REMOVED Requirements

### Requirement: 仅编辑页可感知商品类型
**Reason**：类型是列表、详情与用户端筛选的主维度。
**Migration**：历史商品补 `goodsType`；缺失时按车型 / 电池是否为空派生，首次编辑保存后固化。
