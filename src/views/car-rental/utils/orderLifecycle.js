/**
 * 订单生命周期口径（ADR 0006）
 *
 * 订单列表的 租赁时间 / 租金 / 合计 覆盖「主订单 + 未取消续租单」，
 * 与订单详情费用明细（fee-detail）的聚合口径保持一致；押金仅主订单持有（ADR 0005）。
 * 已取消的续租单保留展示但不计费、不计入租赁时间。
 */

// 未取消的续租单
export const getActiveRenewals = (record) =>
  (record?.renewSubOrders || []).filter((r) => !r.cancelRenew)

// 租赁时间区间：主订单起 ~ 最后一个未取消续租单止（无续租单时取主订单止）
export const getLeasePeriod = (record) => {
  const start = record?.rentStart || '-'
  const renews = getActiveRenewals(record)
  const end = renews.length
    ? renews[renews.length - 1].newRentEnd || record?.rentEnd || '-'
    : record?.rentEnd || '-'
  return { start, end }
}

export const getLeaseRange = (record) => {
  const { start, end } = getLeasePeriod(record)
  return `${start} ~ ${end}`
}

// 生命周期租金 = 主订单租金 + Σ 未取消续租单租金
export const getLifecycleRentFee = (record) =>
  (Number(record?.rentFee) || 0) +
  getActiveRenewals(record).reduce((sum, r) => sum + (Number(r.renewRentFee) || 0), 0)

// 押金：仅主订单持有，续租单不叠加
export const getLifecycleDeposit = (record) => Number(record?.deposit) || 0

// 生命周期合计 = 生命周期租金 + 押金
export const getLifecycleTotal = (record) =>
  getLifecycleRentFee(record) + getLifecycleDeposit(record)

// 主订单是否已支付：无支付时间（'-'）视为未支付
export const isMainPaid = (record) => !!record?.payTime && record.payTime !== '-'

// 生命周期已支付租金 = 主订单已支付租金 + Σ 已支付的未取消续租单租金
export const getLifecyclePaidRent = (record) => {
  const mainPaid = isMainPaid(record) ? Number(record?.rentFee) || 0 : 0
  const renewPaid = getActiveRenewals(record)
    .filter((r) => (r.subPayStatus || '') === '已支付')
    .reduce((sum, r) => sum + (Number(r.renewRentFee) || 0), 0)
  return mainPaid + renewPaid
}

// 生命周期已支付押金：押金仅主订单，未支付则为 0
export const getLifecyclePaidDeposit = (record) =>
  isMainPaid(record) ? Number(record?.deposit) || 0 : 0

// 生命周期已支付合计
export const getLifecyclePaidTotal = (record) =>
  getLifecyclePaidRent(record) + getLifecyclePaidDeposit(record)


