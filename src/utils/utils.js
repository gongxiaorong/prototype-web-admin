// 币种映射
export const currencyMap = {
  CNY: '人民币-CNY',
  THB: '泰铢-THB',
  IDR: '印尼盾-IDR',
  USD: '美元-USD',
  EUR: '欧元-EUR',
}

// 支付方式映射
export const payTypeMap = {
  wechat: '微信支付',
  alipay: '支付宝',
  credit_card: '信用卡',
}

// 订单状态颜色映射
export const statusColorMap = {
  CREATED: 'blue',
  WAIT_PAY: 'orange',
  SUCCESS: 'green',
  FAIL: 'red',
  CLOSED: 'default',
}

// 订单状态文本映射
export const statusTextMap = {
  CREATED: '已创建',
  WAIT_PAY: '待支付',
  SUCCESS: '支付成功',
  FAIL: '支付失败',
  CLOSED: '已关闭',
}

// 通知状态文本映射
export const notifyStatusMap = {
  INIT: '未通知',
  SUCCESS: '通知成功',
  FAIL: '通知失败',
  RETRY: '重试中',
}

// 通知状态颜色映射
export const notifyStatusColorMap = {
  INIT: 'default',
  SUCCESS: 'green',
  FAIL: 'red',
  RETRY: 'orange',
}

// 退款状态文本映射
export const refundStatusMap = {
  CREATED: '已创建',
  PENDING: '待退款',
  SUCCESS: '退款成功',
  FAIL: '退款失败',
  CLOSED: '已关闭',
}

// 退款状态颜色映射
export const refundStatusColorMap = {
  CREATED: 'blue',
  PENDING: 'orange',
  SUCCESS: 'green',
  FAIL: 'red',
  CLOSED: 'default',
}

// 交易类型映射
export const transactionTypeMap = {
  PAY: '支付',
  REFUND: '退款',
}

// 渠道状态映射
export const channelStatusMap = {
  SUCCESS: '成功',
  FAIL: '失败',
}

// 渠道状态颜色映射
export const channelStatusColorMap = {
  SUCCESS: 'green',
  FAIL: 'red',
}

// 对账状态映射
export const reconcileStatusMap = {
  UNDO: '未对账',
  SUCCESS: '对账成功',
  FAIL: '对账失败',
}

// 对账状态颜色映射
export const reconcileStatusColorMap = {
  UNDO: 'blue',
  SUCCESS: 'green',
  FAIL: 'red',
}

// 渠道映射
export const channelMap = {
  '2C2P': '2C2P',
}

// 解析状态映射
export const parseStatusMap = {
  INIT: '待解析',
  PARSING: '解析中',
  SUCCESS: '解析成功',
  FAIL: '解析失败',
}

// 解析状态颜色映射
export const parseStatusColorMap = {
  INIT: 'blue',
  PARSING: 'orange',
  SUCCESS: 'green',
  FAIL: 'red',
}

// 对账批次状态映射
export const reconStatusMap = {
  PROCESSING: '对账中',
  SUCCESS: '对账完成',
  FAIL: '对账失败',
}

// 对账批次状态颜色映射
export const reconStatusColorMap = {
  PROCESSING: 'orange',
  SUCCESS: 'green',
  FAIL: 'red',
}

// 业务模式文本映射：租赁 / 以租代购
export const businessModeTextMap = {
  lease: '租赁',
  rentToOwn: '以租代购',
}

// 业务模式颜色映射
export const businessModeColorMap = {
  lease: 'green',
  rentToOwn: 'gold',
}

// 订单商品类型映射：与租赁商品页的商品类型枚举/文案/配色保持一致（ADR 0011）
export const productTypeTextMap = {
  vehicle: '仅车辆',
  battery: '仅电池',
  package: '车辆（含电池）',
}

// 商品类型颜色映射
export const productTypeColorMap = {
  vehicle: 'blue',
  battery: 'green',
  package: 'orange',
}

// ============ 订单状态（租赁 / 以租代购两套状态机） ============
// 两套状态机共用枚举值，文案与可选范围按业务模式区分：
// - 租赁：已创建 → 待绑定 → 租赁中 → 即将到期 → 已到期 → 超期锁单 → 已完成 / 已取消
// - 以租代购：已创建 → 待绑定 → 租赁中 → 已逾期 → 逾期锁单 → 已完成 / 已终止 / 已取消
// 「即将到期」仅保留在租赁侧（以租代购无归还语义，历史 TO_RETURN 归入 IN_USE）。

// 租赁订单状态文本映射
export const leaseOrderStatusTextMap = {
  CREATED: '已创建',
  READY: '待绑定',
  IN_USE: '租赁中',
  TO_RETURN: '即将到期',
  OVERDUE: '已到期',
  BREACH: '超期锁单',
  COMPLETED: '已完成',
  CANCELLED: '已取消',
}

// 以租代购订单状态文本映射
export const rtoOrderStatusTextMap = {
  CREATED: '已创建',
  READY: '待绑定',
  IN_USE: '租赁中',
  OVERDUE: '已逾期',
  BREACH: '逾期锁单',
  BUYOUT: '已完成',
  COMPLETED: '已终止',
  CANCELLED: '已取消',
}

// 租赁订单状态颜色映射
export const leaseOrderStatusColorMap = {
  CREATED: 'default',
  READY: 'blue',
  IN_USE: 'cyan',
  TO_RETURN: 'purple',
  OVERDUE: 'red',
  BREACH: 'volcano',
  COMPLETED: 'green',
  CANCELLED: 'default',
}

// 以租代购订单状态颜色映射
export const rtoOrderStatusColorMap = {
  CREATED: 'default',
  READY: 'blue',
  IN_USE: 'cyan',
  OVERDUE: 'red',
  BREACH: 'volcano',
  BUYOUT: 'gold',
  COMPLETED: 'default',
  CANCELLED: 'default',
}

// 租赁订单状态排序权重（用于筛选下拉 / 列表排序）
export const leaseOrderStatusOrder = {
  CREATED: 1,
  READY: 2,
  IN_USE: 3,
  TO_RETURN: 4,
  OVERDUE: 5,
  BREACH: 6,
  COMPLETED: 7,
  CANCELLED: 8,
}

// 以租代购订单状态排序权重
export const rtoOrderStatusOrder = {
  CREATED: 1,
  READY: 2,
  IN_USE: 3,
  OVERDUE: 4,
  BREACH: 5,
  BUYOUT: 6,
  COMPLETED: 7,
  CANCELLED: 8,
}

// 按业务模式取状态文本 / 颜色 / 排序权重
export const getOrderStatusTextMap = (businessMode) =>
  businessMode === 'rentToOwn' ? rtoOrderStatusTextMap : leaseOrderStatusTextMap

export const getOrderStatusColorMap = (businessMode) =>
  businessMode === 'rentToOwn' ? rtoOrderStatusColorMap : leaseOrderStatusColorMap

export const getOrderStatusOrderMap = (businessMode) =>
  businessMode === 'rentToOwn' ? rtoOrderStatusOrder : leaseOrderStatusOrder

// 以租代购无「即将到期」，历史 TO_RETURN 归入 IN_USE
const normalizeOrderStatus = (status, businessMode) =>
  status === 'TO_RETURN' && businessMode === 'rentToOwn' ? 'IN_USE' : status

export const getOrderStatusText = (status, businessMode) =>
  getOrderStatusTextMap(businessMode)[normalizeOrderStatus(status, businessMode)] || status

export const getOrderStatusColor = (status, businessMode) =>
  getOrderStatusColorMap(businessMode)[normalizeOrderStatus(status, businessMode)] || 'default'


// 账期履约状态颜色映射（正常 / 逾期）
export const performanceStatusColorMap = {
  正常: 'green',
  逾期: 'red',
}

// 对账差异类型映射
export const diffTypeMap = {
  PLATFORM_HAS_CHANNEL_NO: '平台有单渠道无',
  CHANNEL_HAS_PLATFORM_NO: '渠道有单平台无',
  AMOUNT_DIFF: '金额不一致',
  STATUS_DIFF: '状态不一致',
  CURRENCY_DIFF: '币种不一致',
}

// 对账差异类型颜色映射
export const diffTypeColorMap = {
  PLATFORM_HAS_CHANNEL_NO: 'blue',
  CHANNEL_HAS_PLATFORM_NO: 'orange',
  AMOUNT_DIFF: 'red',
  STATUS_DIFF: 'purple',
  CURRENCY_DIFF: 'green',
}

// 对账差异处理状态映射
export const handleStatusMap = {
  UNHANDLED: '未处理',
  HANDLING: '处理中',
  HANDLED: '已处理',
  REJECTED: '已驳回',
}

// 对账差异处理状态颜色映射
export const handleStatusColorMap = {
  UNHANDLED: 'blue',
  HANDLING: 'orange',
  HANDLED: 'green',
  REJECTED: 'red',
}

// 菜单类型映射
export const menuTypeMap = {
  DIR: '目录',
  MENU: '菜单',
}

// 菜单状态映射
export const menuStatusMap = {
  ENABLE: '启用',
  DISABLE: '禁用',
}

// 菜单可见性映射
export const menuVisibleMap = {
  SHOW: '显示',
  HIDE: '隐藏',
}

// 菜单缓存映射
export const menuCacheMap = {
  YES: '是',
  NO: '否',
}

// 菜单系统预设映射
export const menuSystemMap = {
  YES: '是',
  NO: '否',
}

// 权限类型映射
export const permissionTypeMap = {
  API: 'API-接口权限',
  BUTTON: 'BUTTON-按钮权限',
}

// 权限状态映射
export const permissionStatusMap = {
  ENABLE: '启用',
  DISABLE: '禁用',
}

// 权限系统预设映射
export const permissionSystemMap = {
  YES: '是',
  NO: '否',
}

// ============ 租车系统相关映射 ============

// 车辆保险：受理状态映射（1 待归并 / 2 已归并 / 3 已作废）
export const insuranceAcceptStatusMap = {
  1: '待归并',
  2: '已归并',
  3: '已作废',
}

// 车辆保险：受理状态颜色映射
export const insuranceAcceptStatusColorMap = {
  1: 'blue',
  2: 'green',
  3: 'default',
}

// 车辆保险：保单状态映射（1 待整理 … 6 已终止）
export const insurancePolicyStatusMap = {
  1: '待整理',
  2: '待发送',
  3: '已发送待承保',
  4: '已承保',
  5: '已拒保',
  6: '已终止',
}

// 车辆保险：保单状态颜色映射
export const insurancePolicyStatusColorMap = {
  1: 'default',
  2: 'blue',
  3: 'cyan',
  4: 'green',
  5: 'red',
  6: 'default',
}

// 租车类型映射
export const rentTypeMap = {
  hourly: '时租',
  daily: '日租',
  weekly: '周租',
  monthly: '月租',
}

// 币种符号配置（decimals 与「币种配置」页的小数位数口径一致）
export const currencyConfig = {
  CNY: { symbol: '¥', name: '人民币', code: 'CNY', decimals: 2 },
  IDR: { symbol: 'Rp', name: '印尼盾', code: 'IDR', decimals: 0 },
  USD: { symbol: '$', name: '美元', code: 'USD', decimals: 2 },
  EUR: { symbol: '€', name: '欧元', code: 'EUR', decimals: 2 },
  THB: { symbol: '฿', name: '泰铢', code: 'THB', decimals: 2 },
}

// ============ 获取文本/颜色函数 ============

// 获取币种文本
export const getCurrencyText = (currencyId) => {
  return currencyMap[currencyId] || currencyId
}

// 获取金额文本
export const getAmountText = (amount, currencyId) => {
  if (currencyId === 'CNY') {
    return `¥ ${amount}`
  } else if (currencyId === 'THB') {
    return `฿ ${amount}`
  }
  return amount
}

// 获取支付方式文本
export const getPayTypeText = (payType) => {
  return payTypeMap[payType] || payType
}

// 获取状态颜色
export const getStatusColor = (status) => {
  return statusColorMap[status] || 'default'
}

// 获取状态文本
export const getStatusText = (status) => {
  return statusTextMap[status] || status
}

// 获取通知状态文本
export const getNotifyStatusText = (notifyStatus) => {
  return notifyStatusMap[notifyStatus] || notifyStatus
}

// 获取通知状态颜色
export const getNotifyStatusColor = (notifyStatus) => {
  return notifyStatusColorMap[notifyStatus] || 'default'
}

// 获取退款状态文本
export const getRefundStatusText = (refundStatus) => {
  return refundStatusMap[refundStatus] || refundStatus
}

// 获取退款状态颜色
export const getRefundStatusColor = (refundStatus) => {
  return refundStatusColorMap[refundStatus] || 'default'
}

// 获取交易类型文本
export const getTransactionTypeText = (type) => {
  return transactionTypeMap[type] || type
}

// 获取渠道状态文本
export const getChannelStatusText = (status) => {
  return channelStatusMap[status] || status
}

// 获取渠道状态颜色
export const getChannelStatusColor = (status) => {
  return channelStatusColorMap[status] || 'default'
}

// 获取对账状态文本
export const getReconcileStatusText = (status) => {
  return reconcileStatusMap[status] || status
}

// 获取对账状态颜色
export const getReconcileStatusColor = (status) => {
  return reconcileStatusColorMap[status] || 'default'
}

// 获取渠道文本
export const getChannelText = (channelId) => {
  return channelMap[channelId] || channelId
}

// 获取解析状态文本
export const getParseStatusText = (status) => {
  return parseStatusMap[status] || status
}

// 获取解析状态颜色
export const getParseStatusColor = (status) => {
  return parseStatusColorMap[status] || 'default'
}

// 获取对账批次状态文本
export const getReconStatusText = (status) => {
  return reconStatusMap[status] || status
}

// 获取对账批次状态颜色
export const getReconStatusColor = (status) => {
  return reconStatusColorMap[status] || 'default'
}

// 获取对账差异类型文本
export const getDiffTypeText = (type) => {
  return diffTypeMap[type] || type
}

// 获取对账差异类型颜色
export const getDiffTypeColor = (type) => {
  return diffTypeColorMap[type] || type
}

// 获取对账差异处理状态文本
export const getHandleStatusText = (status) => {
  return handleStatusMap[status] || status
}

// 获取对账差异处理状态颜色
export const getHandleStatusColor = (status) => {
  return handleStatusColorMap[status] || 'default'
}

// 获取菜单类型文本
export const getMenuTypeText = (type) => {
  return menuTypeMap[type] || type
}

// 获取菜单状态文本
export const getMenuStatusText = (status) => {
  return menuStatusMap[status] || status
}

// 获取菜单可见性文本
export const getMenuVisibleText = (visible) => {
  return menuVisibleMap[visible] || visible
}

// 获取菜单缓存文本
export const getMenuCacheText = (cache) => {
  return menuCacheMap[cache] || cache
}

// 获取菜单系统预设文本
export const getMenuSystemText = (isSystem) => {
  return menuSystemMap[isSystem] || isSystem
}

// 获取权限类型文本
export const getPermissionTypeText = (type) => {
  return permissionTypeMap[type] || type
}

// 获取权限状态文本
export const getPermissionStatusText = (status) => {
  return permissionStatusMap[status] || status
}

// 获取权限系统预设文本
export const getPermissionSystemText = (isSystem) => {
  return permissionSystemMap[isSystem] || isSystem
}

// 商品状态映射
export const packageStatusMap = {
  ENABLE: '上架',
  DISABLE: '下架',
}

// 商品状态颜色映射
export const packageStatusColorMap = {
  ENABLE: 'green',
  DISABLE: 'default',
}

// 获取商品状态文本
export const getPackageStatusText = (status) => {
  return packageStatusMap[status] || status
}

// 获取商品状态颜色
export const getPackageStatusColor = (status) => {
  return packageStatusColorMap[status] || 'default'
}

// ============ 租车系统相关函数 ============

// 获取车辆保险受理状态文本
export const getInsuranceAcceptStatusText = (status) => {
  return insuranceAcceptStatusMap[status] || '-'
}

// 获取车辆保险受理状态颜色
export const getInsuranceAcceptStatusColor = (status) => {
  return insuranceAcceptStatusColorMap[status] || 'default'
}

// 获取车辆保险保单状态文本
export const getInsurancePolicyStatusText = (status) => {
  return insurancePolicyStatusMap[status] || '-'
}

// 获取车辆保险保单状态颜色
export const getInsurancePolicyStatusColor = (status) => {
  return insurancePolicyStatusColorMap[status] || 'default'
}

// 获取租车类型文本
export const getRentTypeText = (type) => {
  return rentTypeMap[type] || type
}

// 获取币种符号
export const getCurrencySymbol = (currencyId = 'IDR') => {
  return currencyConfig[currencyId]?.symbol || '$'
}

// 格式化价格
export const formatPrice = (price, currencyId = 'IDR') => {
  if (price === null || price === undefined || isNaN(price)) {
    return '-'
  }
  const symbol = getCurrencySymbol(currencyId)
  return `${symbol} ${Number(price).toFixed(2)}`
}

// 统一金额格式化：币种符号 + 千分位 + 币种小数位（全站金额展示统一走这里）
export const formatAmount = (amount, currencyId = 'IDR') => {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return '-'
  }
  const { symbol = '$', decimals = 2 } = currencyConfig[currencyId] || {}
  const value = Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
  return `${symbol} ${value}`
}

// 格式化日期时间
export const formatDateTime = (dateStr) => {
  if (!dateStr) return '-'
  try {
    const date = new Date(dateStr)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  } catch {
    return dateStr
  }
}

// 格式化日期
export const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  try {
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
  } catch {
    return dateStr
  }
}

// ============ 营销活动（运营平台） ============

// 活动状态映射
export const campaignStatusMap = {
  DRAFT: '草稿',
  ACTIVE: '进行中',
  PAUSED: '已暂停',
  ENDED: '已结束',
}

// 活动状态颜色映射
export const campaignStatusColorMap = {
  DRAFT: 'default',
  ACTIVE: 'green',
  PAUSED: 'orange',
  ENDED: 'default',
}

// 活动玩法映射
export const campaignTypeMap = {
  FIRST_ORDER: '新客首单优惠',
  INVITE: '邀请有礼',
  COUPON: '优惠券',
  FLASH: '限时折扣',
}

export const getCampaignStatusText = (status) => campaignStatusMap[status] || status
export const getCampaignStatusColor = (status) => campaignStatusColorMap[status] || 'default'
export const getCampaignTypeText = (type) => campaignTypeMap[type] || type
