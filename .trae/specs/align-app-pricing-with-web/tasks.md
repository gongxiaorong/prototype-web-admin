# Tasks

> 实施仓库：`E:\test\prototype-app-yadea-rental`；状态：全部完成并实机验证（2026-11-29）。

- [x] Task 1: 编辑页字段顺序调整（启用状态前置，RTO 字段顺序对齐）
- [x] Task 2: 定价详情新增「租金模式」行
- [x] Task 3: 付款日收敛
  - [x] SubTask 3.1: `priceDraftPeriod` 切换方案后收敛
  - [x] SubTask 3.2: 每期天数输入 `@input` 调用 `priceClampPayDay`
  - [x] SubTask 3.3: `validatePriceDraft` RTO 分支保存前兜底
- [x] Task 4: 商品详情页「定价」入口复用 `pkgPrice`
- [x] Task 5: 验证（档位 ①）
  - [x] SubTask 5.1: `node --check`、i18n 校验、Playwright 走查字段顺序 / 校验拦截 / 付款日 20→14 / 保存 / 详情六字段，控制台 0 错误

# Task Dependencies
- Task 3 依赖 Task 1 的字段顺序；Task 5 依赖全部前序任务。
