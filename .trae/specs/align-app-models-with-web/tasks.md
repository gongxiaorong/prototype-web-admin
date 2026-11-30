# Tasks

> 实施仓库：`E:\test\prototype-app-yadea-rental`；状态：全部完成并实机验证（2026-11-29）。

- [x] Task 1: 型号 mock 数据补齐（`thumbImg` / 介绍 / 电压 / 容量 / `createTime`）
- [x] Task 2: 车型 / 电池型号列表卡片
  - [x] SubTask 2.1: 主图 56×56 + 缩略图 40×40
  - [x] SubTask 2.2: 车辆数量 / 电压容量 / 排序 / 更新时间
  - [x] SubTask 2.3: 详情 / 编辑两个等分按钮，未新增创建 / 删除
- [x] Task 3: 车型详情页（名称 / 介绍 / 主图 / 缩略图 / 数量 / 排序 / 更新时间）
- [x] Task 4: 电池型号详情页（名称 / 介绍 / 主图 / 缩略图 / 电压 / 容量 / 数量 / 排序 / 创建 / 更新时间）
- [x] Task 5: 图片全屏预览复用（标题由 `imgPreviewTitle` 驱动），两个详情均无操作记录
- [x] Task 6: 验证（档位 ①）
  - [x] SubTask 6.1: `node --check`、五语校验、Playwright 列表与详情走查，控制台 0 错误
- [x] Task 7: 层级与交互调整
  - [x] SubTask 7.1: 「我的」原「产品管理」分组重命名为「型号管理」，组内直接放车型管理 / 电池型号管理（撤销中间页）
  - [x] SubTask 7.2: 型号卡片整卡进入详情，移除「详情」按钮，编辑按钮 `@click.stop`
  - [x] SubTask 7.3: 商户端表单底部按钮统一为白色底条（型号排序、商品新增/编辑、账号新增/编辑、职位新增、客服编辑、充值配置、商品排序页）
  - [x] SubTask 7.4: Playwright 验证菜单层级、卡片点击、编辑不误触、白底保存条，控制台 0 错误

# Task Dependencies
- Task 3 / 4 依赖 Task 1 / 2；Task 6 依赖全部前序任务。
