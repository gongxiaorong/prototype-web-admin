# Tasks

> 实施仓库：`E:\test\prototype-app-yadea-rental`；状态：全部完成并实机验证（2026-11-29）。

- [x] Task 1: 商品数据模型新增 `goodsType`
  - [x] SubTask 1.1: `fpk` / `pkgOf` / `openPackageAdd` / `submitPackageAdd` / `savePackageInfo` 读写 `goodsType`
  - [x] SubTask 1.2: `profilePackages` mock 覆盖 package / vehicle / battery
  - [x] SubTask 1.3: 用户端 `cProductNames` 优先按 `goodsType` 过滤并保留派生回退
  - [x] SubTask 1.4: 五语商品类型文案 + `i18n_bundle.mjs` / `i18n_check.mjs`
- [x] Task 2: 商品新增 / 编辑页
  - [x] SubTask 2.1: 字段顺序对齐 Web（名称 → 类型 → 状态 → 车型 → 电池 → 主图 → 封面 → 简介）
  - [x] SubTask 2.2: 类型切换清空并隐藏不适用关联字段
  - [x] SubTask 2.3: 名称 / 类型 / 主图 / 简介校验
- [x] Task 3: 商品列表
  - [x] SubTask 3.1: 筛选弹窗（类型 / 状态 / 车型 / 电池 + 名称搜索）
  - [x] SubTask 3.2: 卡片类型 / 状态标签、模型摘要、封面缩略图
  - [x] SubTask 3.3: 卡片整卡点击进详情；操作仅保留编辑 / 定价 / 上架下架（`@click.stop`，不再有详情按钮）
- [x] Task 4: 商品详情页
  - [x] SubTask 4.1: 单卡 KV 信息 + 定价 / 编辑入口
  - [x] SubTask 4.2: 图片全屏预览
  - [x] SubTask 4.3: 不实现操作记录
- [x] Task 5: 验证（档位 ①）
  - [x] SubTask 5.1: `node --check`、i18n 校验、Playwright 列表筛选 / 类型联动 / 详情与预览，控制台 0 错误

# Task Dependencies
- Task 2 / 3 / 4 依赖 Task 1；Task 5 依赖 Task 1–4。
