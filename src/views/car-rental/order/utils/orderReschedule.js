/**
 * 以租代购订单「账期重排」口径（见 docs/adr/0014-rto-reschedule.md）
 *
 * - 订单未终态（非已终止 / 已取消 / 已完成买断）时可重排。
 * - 已创建（CREATED，完全未支付）：整单重构，表单同定价新增 / 编辑。
 * - 待绑定及之后：只重排未付租金，押金不再计入，尾款单独回填且可编辑。
 * - 已支付账期保留；未支付旧账期作废（含逾期标记）；新方案重新编号并标记重排批次。
 */
import dayjs from '@/utils/dayjs'
import { getRtoPayDayDays, restoreRtoStatusIfCleared } from '../../utils/orderLifecycle.js'

// 终态：已完成（买断）/ 已终止 / 已取消，不可重排
export const RTO_TERMINAL_STATUSES = ['BUYOUT', 'COMPLETED', 'CANCELLED']

export const isRtoReschedulable = (record) =>
  record?.businessMode === 'rentToOwn' && !RTO_TERMINAL_STATUSES.includes(record?.orderStatus)

// 是否整单重构：已创建且完全未支付
export const isFullRebuild = (record) =>
  record?.orderStatus === 'CREATED' && !(record?.payTime && record.payTime !== '-')

// 未支付账期（未作废、未支付）
const getUnpaidBills = (record) =>
  (record?.installmentBills || []).filter((b) => !b.cancelled && b.payStatus !== '已支付')

// 剩余未付租金：已创建时订单尚未出账，按「首期租金 × 期数」估算；其余取未支付账期租金
export const getOutstandingRent = (record) => {
  if (!record) return 0
  if (isFullRebuild(record)) {
    return (Number(record.rentFee) || 0) * (Number(record.totalPeriods) || 0)
  }
  return getUnpaidBills(record).reduce((sum, b) => sum + (Number(b.rentAmount) || 0), 0)
}

// 参与重排的总价：已创建 = 未付租金 + 押金 + 尾款；其余 = 未付租金（不含尾款）
export const getOutstandingTotal = (record) => {
  if (!record) return 0
  if (isFullRebuild(record)) {
    return (
      getOutstandingRent(record) +
      (Number(record.deposit) || 0) +
      (Number(record.finalPayment) || 0)
    )
  }
  return getOutstandingRent(record)
}

// 订单当前期长（每期天数）：优先按首个有效账期推算，未出账时按租期区间推算
export const getCurrentPeriodDays = (record) => getRtoPayDayDays(record)

// 每期天数 / 租赁方案换算
export const RENT_TYPE_BY_PERIOD = { day: 'daily', week: 'weekly', month: 'monthly' }
export const PERIOD_KEY_BY_RENT_TYPE = { daily: 'day', weekly: 'week', monthly: 'month' }

const round2 = (n) => Number((Number(n) || 0).toFixed(2))

// 期数与每期租金互算（总价固定时反算期数；改期数时均摊）
export const splitAmounts = (principal, periods) => {
  const count = Math.max(1, Number(periods) || 1)
  const total = Math.max(0, Number(principal) || 0)
  const base = Math.floor((total / count) * 100) / 100
  const last = round2(total - base * (count - 1))
  return { base, last, amountOf: (k) => (k === count ? last : base) }
}

// 指定每期租金时按租金拆（尾期兜底）；租金缺失或无法覆盖时回落到均摊
export const resolveAmounts = (principal, periods, rent) => {
  const count = Math.max(1, Number(periods) || 1)
  const total = Math.max(0, Number(principal) || 0)
  let base = Math.max(0, Number(rent) || 0)
  if (!(base > 0) || base * (count - 1) >= total) {
    base = Math.floor((total / count) * 100) / 100
  }
  const last = round2(total - base * (count - 1))
  return { base, last, amountOf: (k) => (k === count ? last : base) }
}

export const periodsFromRent = (principal, rent) => {
  const total = Math.max(0, Number(principal) || 0)
  const unit = Number(rent) || 0
  if (unit <= 0) return 1
  return Math.max(1, Math.ceil((total - 1e-9) / unit))
}

/**
 * 应用账期重排。
 * plan: { periodKey, duration, periods, rent, totalPrice, deposit, finalPayment, offset, composition, items }
 */
export const applyReschedule = (record, plan) => {
  if (!record || !isRtoReschedulable(record)) return null
  const now = dayjs()
  const fmt = 'YYYY-MM-DD HH:mm:ss'
  const rebuild = isFullRebuild(record)
  const beforeOutstanding = getOutstandingTotal(record)
  const beforePeriods =
    record.orderStatus === 'CREATED'
      ? Number(record.totalPeriods) || 0
      : getUnpaidBills(record).length
  const beforeRent = Number(record.periodRent ?? record.rentFee) || 0

  const duration = Math.max(1, Number(plan.duration) || 1)
  const offset = Math.max(0, Number(plan.offset) || 0)
  const periods = Math.max(1, Number(plan.periods) || 1)
  const finalPayment = Math.max(0, Number(plan.finalPayment) || 0)
  const deposit = rebuild ? Math.max(0, Number(plan.deposit) || 0) : Number(record.deposit) || 0
  // 首付：仅整单重构有，计入总价但不含押金与尾款
  const downPayment = rebuild ? Math.max(0, Number(plan.downPayment) || 0) : 0
  // 分期本金：整单重构 = 总价 − 首付（总价不含押金 / 尾款）；后续分支总价即未付租金
  const principal = rebuild
    ? Math.max(0, (Number(plan.totalPrice) || 0) - downPayment)
    : Math.max(0, Number(plan.totalPrice) || 0)
  const { base, amountOf } = resolveAmounts(principal, periods, plan.rent)
  const downItems =
    rebuild && plan.downPaymentComposition === 'itemized'
      ? (plan.downPaymentItems || [])
          .filter((item) => String(item.name || '').trim())
          .map((item) => ({
            id: item.id,
            name: String(item.name).trim(),
            amount: Number(item.amount) || 0,
            visible: item.visible !== false,
          }))
      : []
  const items =
    plan.composition === 'itemized'
      ? (plan.items || [])
          .filter((item) => String(item.name || '').trim())
          .map((item) => ({
            id: item.id,
            name: String(item.name).trim(),
            amount: Number(item.amount) || 0,
            visible: item.visible !== false,
          }))
      : []

  // 1) 作废未支付旧账期（保留已支付历史）；逾期标记随作废清除
  ;(record.installmentBills || []).forEach((b) => {
    if (b.cancelled || b.payStatus === '已支付') return
    b.cancelled = true
    b.payStatus = '已取消'
    b.overdueStatus = '正常'
    b.overdueDays = 0
    b.payTime = '-'
  })

  const start = now.startOf('day')
  // 有首付时首付占一个账期，第 1 期在其之后开始
  const planStart = rebuild && downPayment > 0 ? start.add(duration, 'day') : start
  const batch = now.format('YYYYMMDDHHmmss')
  const rentType = RENT_TYPE_BY_PERIOD[plan.periodKey] || 'daily'
  const periodKey = plan.periodKey || PERIOD_KEY_BY_RENT_TYPE[record.rentType] || 'day'
  const periodLabel = { day: '日租', week: '周租', month: '月租' }[periodKey] || '日租'

  // 2) 生成新账期：整单重构时订单本体为第 1 期，账期从第 2 期起
  const newBills = []
  const firstNo = rebuild ? 2 : 1
  const billCount = rebuild ? periods - 1 : periods
  for (let i = 0; i < billCount; i += 1) {
    const periodNo = firstNo + i
    const billStart = planStart.add((periodNo - 1) * duration, 'day')
    newBills.push({
      billNo: `${record.orderNo}-R${batch}${String(periodNo).padStart(2, '0')}`,
      periodNo,
      periodCount: periods,
      startTime: billStart.format(fmt),
      endTime: billStart.add(duration, 'day').format(fmt),
      dueDate: billStart.add(offset, 'day').format(fmt),
      rentAmount: amountOf(periodNo),
      payStatus: '待支付',
      overdueStatus: '正常',
      overdueDays: 0,
      payTime: '-',
      payChannel: 'WALLET',
      cancelled: false,
      createTime: now.format(fmt),
      rescheduleBatch: batch,
      pricingSnapshot: items.length
        ? {
            periodKey,
            periodLabel,
            mode: 'detail',
            rent: amountOf(periodNo),
            deposit: 0,
            items,
          }
        : null,
    })
  }

  if (rebuild) {
    // 整单重构：订单本体作为新方案第 1 期
    record.rentFee = amountOf(1)
    record.periodRent = amountOf(1)
    record.deposit = deposit
    record.finalPayment = finalPayment
    record.totalPeriods = periods
    record.payDayOffset = offset
    record.rentType = rentType
    record.rentCount = duration
    record.downPayment = downPayment
    record.downPaymentComposition = plan.downPaymentComposition === 'itemized' ? 'itemized' : 'fixed'
    record.downPaymentItems = downItems
    record.rentStart = planStart.format(fmt)
    record.rentEnd = planStart.add(duration, 'day').format(fmt)
    record.pricingSnapshot = {
      periodKey,
      periodLabel,
      mode: items.length ? 'detail' : 'unified',
      rent: record.rentFee,
      deposit,
      items,
    }
    record.installmentBills = newBills
    record.finalPaymentStatus = '待支付'
  } else {
    const paidCount =
      (record.payTime && record.payTime !== '-' ? 1 : 0) +
      (record.installmentBills || []).filter((b) => b.payStatus === '已支付').length
    record.totalPeriods = paidCount + periods
    record.payDayOffset = offset
    record.rentType = rentType
    record.rentCount = duration
    record.finalPayment = finalPayment
    record.installmentBills = [...(record.installmentBills || []), ...newBills]
    // 旧未付账期作废后，逾期锁单按「无逾期未付」自动回到租赁中
    restoreRtoStatusIfCleared(record)
  }

  // 3) 重排留痕
  record.rescheduleRecords = [
    ...(record.rescheduleRecords || []),
    {
      id: `RS${batch}`,
      time: now.format(fmt),
      operator: 'op_admin',
      beforeOutstanding: round2(beforeOutstanding),
      beforePeriods,
      beforeRent: round2(beforeRent),
      newPeriods: periods,
      newRent: base,
      newFinal: round2(finalPayment),
      mode: rebuild ? 'rebuild' : 'remaining',
    },
  ]

  return { base, periods }
}
