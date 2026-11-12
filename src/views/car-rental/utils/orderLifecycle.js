/**
 * 订单生命周期口径（ADR 0006 / ADR 0007）
 *
 * 订单列表的 租赁时间 / 租金 / 合计 覆盖「主订单 + 未取消续租单 + 未作废账期」，
 * 与订单详情费用明细（fee-detail）的聚合口径保持一致；押金仅主订单持有（ADR 0005）。
 * 已取消的续租单、买断后作废的账期保留展示但不计费、不计入租赁时间。
 */
import dayjs from '@/utils/dayjs'

// 未取消的续租单
export const getActiveRenewals = (record) =>
  (record?.renewSubOrders || []).filter((r) => !r.cancelRenew)

// 是否以租代购订单
export const isRentToOwnOrder = (record) => record?.businessMode === 'rentToOwn'

// 有效账期（买断后剩余账期作废，不再计费）
export const getInstallmentBills = (record) =>
  (record?.installmentBills || []).filter((b) => !b.cancelled)

// 账期租金合计
export const getInstallmentRent = (record) =>
  getInstallmentBills(record).reduce((sum, b) => sum + (Number(b.rentAmount) || 0), 0)

// 期租金（主订单租金即第 1 期租金）
export const getPeriodRent = (record) =>
  Number(record?.periodRent ?? record?.rentFee) || 0

// 租赁时间区间：主订单起 ~ 最后一个未取消续租单 / 有效账期止
export const getLeasePeriod = (record) => {
  const start = record?.rentStart || '-'
  const renews = getActiveRenewals(record)
  const bills = getInstallmentBills(record)
  let end = record?.rentEnd || '-'
  if (bills.length) end = bills[bills.length - 1].endTime || end
  if (renews.length) {
    end = renews[renews.length - 1].newRentEnd || end
  }
  return { start, end }
}

export const getLeaseRange = (record) => {
  const { start, end } = getLeasePeriod(record)
  return `${start} ~ ${end}`
}

// 生命周期租金 = 主订单租金 + Σ 未取消续租单租金 + Σ 有效账期租金
export const getLifecycleRentFee = (record) =>
  (Number(record?.rentFee) || 0) +
  getActiveRenewals(record).reduce((sum, r) => sum + (Number(r.renewRentFee) || 0), 0) +
  getInstallmentRent(record)

// 押金：仅主订单持有，续租单不叠加
export const getLifecycleDeposit = (record) => Number(record?.deposit) || 0

// 生命周期合计 = 生命周期租金 + 押金
export const getLifecycleTotal = (record) =>
  getLifecycleRentFee(record) + getLifecycleDeposit(record)

// 主订单是否已支付：无支付时间（'-'）视为未支付
export const isMainPaid = (record) => !!record?.payTime && record.payTime !== '-'

// 生命周期已支付租金 = 主订单已支付租金 + Σ 已支付续租单租金 + Σ 已支付账期租金
export const getLifecyclePaidRent = (record) => {
  const mainPaid = isMainPaid(record) ? Number(record?.rentFee) || 0 : 0
  const renewPaid = getActiveRenewals(record)
    .filter((r) => (r.subPayStatus || '') === '已支付')
    .reduce((sum, r) => sum + (Number(r.renewRentFee) || 0), 0)
  const billPaid = getInstallmentBills(record)
    .filter((b) => b.payStatus === '已支付')
    .reduce((sum, b) => sum + (Number(b.rentAmount) || 0), 0)
  return mainPaid + renewPaid + billPaid
}

// 生命周期已支付押金：押金仅主订单，未支付则为 0
export const getLifecyclePaidDeposit = (record) =>
  isMainPaid(record) ? Number(record?.deposit) || 0 : 0

// 生命周期已支付合计
export const getLifecyclePaidTotal = (record) =>
  getLifecyclePaidRent(record) + getLifecyclePaidDeposit(record)

// 原型 mock：为以租代购订单一次性生成第 2..N 期账期（主订单为第 1 期）
// 账期 2、3 已支付，第 4 期逾期，其余待支付
export const attachMockInstallmentBills = (record, totalPeriods = 12) => {
  record.businessMode = 'rentToOwn'
  record.totalPeriods = totalPeriods
  record.periodRent = Number(record.rentFee) || 0
  // 以租代购不具备续租能力：即使 mock 带了续租子单也清空
  record.renewSubOrders = []
  const start = dayjs(record.rentStart || '2026-08-22 09:00:00')
  const end = dayjs(record.rentEnd || '')
  const periodDays = end.isValid() && end.diff(start, 'day') > 0 ? end.diff(start, 'day') : 30
  const fmt = 'YYYY-MM-DD HH:mm:ss'
  const bills = []
  for (let periodNo = 2; periodNo <= totalPeriods; periodNo += 1) {
    const billStart = start.add((periodNo - 1) * periodDays, 'day')
    const billEnd = billStart.add(periodDays, 'day')
    const paid = periodNo <= 3
    const overdue = periodNo === 4
    bills.push({
      billNo: `${record.orderNo}-B${String(periodNo).padStart(2, '0')}`,
      periodNo,
      periodCount: totalPeriods,
      startTime: billStart.format(fmt),
      endTime: billEnd.format(fmt),
      dueDate: billStart.format(fmt),
      rentAmount: record.periodRent,
      payStatus: paid ? '已支付' : '待支付',
      overdueStatus: overdue ? '逾期' : '正常',
      overdueDays: overdue ? 5 : 0,
      payTime: paid ? billStart.format(fmt) : '-',
      // 以租代购账期默认钱包渠道（按期扣款）
      payChannel: 'WALLET',
      cancelled: false,
    })
  }
  record.installmentBills = bills
  return record
}


