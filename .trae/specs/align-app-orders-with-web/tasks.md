# Tasks

> 实施仓库：`E:\test\prototype-app-yadea-rental`。

- [x] Task 1: 商户端订单列表筛选
  - [x] SubTask 1.1: 商品信息、设备编号输入筛选
  - [x] SubTask 1.2: 所属门店胶囊多选与过滤 / chip / 重置
  - [x] SubTask 1.3: 与名称 / 商品类型 / 状态 / 方案 / 渠道 / 租期组合过滤
- [x] Task 2: 商户端订单卡片信息
  - [x] SubTask 2.1: 商品类型标签
  - [x] SubTask 2.2: 租金 / 押金 / 合计
  - [x] SubTask 2.3: 续租单数、RTO 进度与逾期标签
- [x] Task 3: 商户端账期明细
  - [x] SubTask 3.1: RTO 正序、租赁倒序
  - [x] SubTask 3.2: 未支付渠道 `-`，支付状态在渠道之前
  - [x] SubTask 3.3: 修改付款日（仅未结束 RTO，平移未支付账期，不回退逾期）
- [x] Task 4: 用户端订单
  - [x] SubTask 4.1: 资金卡新增「应收总额」
  - [x] SubTask 4.2: 账期明细页新增账期进度汇总、正序、未支付渠道 `-`、无续租入口
  - [x] SubTask 4.3: 账期明细页新增资金汇总卡（租金 / 押金 / 尾款 / 合计，`rent-user` 五语 `common.rto.financeSummary`）——已实现并实机复验
- [x] Task 5: 验证（档位 ①）
  - [x] SubTask 5.1: Playwright 商户筛选 / 卡片 / 账期 / 付款日 / 控制台 0 错误
  - [x] SubTask 5.2: 用户端资金汇总卡复验

# Task Dependencies
- Task 3 依赖 Task 1 / 2 的列表入口与数据；Task 5 依赖全部前序任务。
