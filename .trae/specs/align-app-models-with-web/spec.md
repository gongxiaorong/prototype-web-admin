# APP 型号模块对标 Web（车型 / 电池型号）Spec

> 由 `align-app-rental-with-web` 拆分（2026-11-29）。状态：**已完成并通过实机验证**。

## Why
APP 商户端车型 / 电池型号列表只有名称、数量与排序编辑，缺少 Web 运营平台的主图 / 缩略图展示与详情页。

## What Changes
- 车型 / 电池型号列表卡片补主图、缩略图、排序（电池另含电压 / 容量）。
- 新增车型详情页与电池型号详情页（只读 + 排序编辑入口，不含操作记录）。
- 不新增型号创建 / 删除（Web 运营平台同样只维护排序）。
- 商户端「我的」把原「产品管理」分组重命名为「型号管理」，组内直接放车型管理、电池型号管理两个入口（不设中间页）。
- 型号卡片整卡点击进入详情，列表不再放「详情」按钮，「编辑」按钮阻止冒泡；商品与型号表单底部保存按钮统一为白色底条。

## Impact
- Affected code：`index.html` 车型列表 / 电池型号列表 / 两个详情页、`profileModels` / `profileBattModels`、`openModelDetail` / `openBattModelDetail`；`locales/rent-merchant`。
- Affected specs：`docs/app/b-app-spec.md`。

## ADDED Requirements

### Requirement: 型号列表
系统 SHALL 在车型与电池型号列表卡片展示主图与缩略图，并保留数量、排序、更新时间。

#### Scenario: 车型卡片
- **WHEN** 商户查看车型列表
- **THEN** 每张卡片展示车型主图、缩略图、名称、车辆数量、排序、更新时间与「编辑」（点击卡片进详情）

#### Scenario: 卡片进入详情
- **WHEN** 商户点击卡片主体（非编辑按钮）
- **THEN** 进入该车型 / 电池型号详情；点「编辑」仅进入排序编辑页，不触发详情

### Requirement: 型号管理分组
系统 SHALL 在商户端「我的」以「型号管理」分组承载车型管理与电池型号管理两个入口。

#### Scenario: 进入车型管理
- **WHEN** 商户点击「我的 → 型号管理 → 车型管理」
- **THEN** 进入车型列表，返回回到「我的」；分组标题不再显示「产品管理」

#### Scenario: 电池型号卡片
- **WHEN** 商户查看电池型号列表
- **THEN** 卡片额外展示「电压 xV · 容量 xAh」

### Requirement: 型号详情页
系统 SHALL 提供只读详情页，图片可全屏预览，编辑仅维护排序。

#### Scenario: 查看电池型号详情
- **WHEN** 商户点击电池型号「详情」
- **THEN** 展示名称、介绍、主图、缩略图、电压、容量、数量、排序、创建时间、更新时间；顶部「编辑」只改排序

#### Scenario: 不出现操作记录
- **WHEN** 商户查看任一型号详情
- **THEN** 页面无操作记录区块

## MODIFIED Requirements

### Requirement: 型号列表信息
由「名称 + 数量 + 更新时间 + 排序编辑」扩展为「主图 / 缩略图 + 指标 + 排序 + 更新时间 + 整卡进详情 + 排序编辑」。

## REMOVED Requirements

### Requirement: 型号卡片无图占位
**Reason**：与 Web 运营平台列表列不一致，无法体现主图 / 缩略图。
**Migration**：车型 / 电池型号 mock 补 `thumbImg`、介绍、电压 / 容量与创建时间；卡片按布尔值渲染渐变缩略块。
