/**
 * 订单生命周期口径（见 CONTEXT.md「订单资金 / 以租代购」）
 *
 * 订单列表的 租赁时间 / 租金 / 合计 覆盖「主订单 + 未取消续租单 + 未作废账期」，
 * 与订单详情费用明细（fee-detail）的聚合口径保持一致；押金仅主订单持有。
 * 已取消的续租单、终止分期后作废的账期保留展示但不计费、不计入租赁时间；
 * 买断为一次性付清剩余款项，剩余账期全部转为已支付（不作废）。
 */
import dayjs from '@/utils/dayjs'

// 未取消的续租单
export const getActiveRenewals = (record) =>
  (record?.renewSubOrders || []).filter((r) => !r.cancelRenew)

// 是否以租代购订单
export const isRentToOwnOrder = (record) => record?.businessMode === 'rentToOwn'

// 有效账期（终止分期后剩余账期作废，不再计费）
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

// 尾款仅在定价方案配置 > 0 时生成；=0 时订单没有尾款应收项（不出尾款行、不计入应收与买断价）
export const hasRtoFinalPayment = (record) => (Number(record?.finalPayment) || 0) > 0

// 生命周期合计 = 生命周期租金 + 押金 + 尾款（尾款绑定后才出账；不并入任何一期应缴，终止作废不计）
export const getLifecycleTotal = (record) => {
  const billed = (record?.installmentBills || []).length > 0
  const finalPayment =
    billed && record?.finalPaymentStatus !== '已取消' && hasRtoFinalPayment(record)
      ? Number(record?.finalPayment) || 0
      : 0
  return getLifecycleRentFee(record) + getLifecycleDeposit(record) + finalPayment
}

// 主订单是否已支付：无支付时间（'-'）视为未支付
export const isMainPaid = (record) => !!record?.payTime && record.payTime !== '-'

// 已支付状态集合（退款不改变「已支付」事实，退款额另在资金汇总体现）
const PAID_STATUSES = ['已支付', '部分退款', '退款中', '全部退款']

// 生命周期已支付租金 = 主订单已支付租金 + Σ 已支付续租单租金 + Σ 已支付账期租金（不含尾款）
export const getLifecyclePaidRent = (record) => {
  const mainPaid = isMainPaid(record) ? Number(record?.rentFee) || 0 : 0
  const renewPaid = getActiveRenewals(record)
    .filter((r) => (r.subPayStatus || '') === '已支付')
    .reduce((sum, r) => sum + (Number(r.renewRentFee) || 0), 0)
  const billPaid = getInstallmentBills(record)
    .filter((b) => PAID_STATUSES.includes(b.payStatus))
    .reduce((sum, b) => sum + (Number(b.rentAmount) || 0), 0)
  return mainPaid + renewPaid + billPaid
}

// 已支付尾款（尾款独立应收项，不计入租金列）
export const getLifecyclePaidFinal = (record) =>
  record?.finalPaymentStatus === '已取消' || !hasRtoFinalPayment(record)
    ? 0
    : PAID_STATUSES.includes(record?.finalPaymentStatus)
      ? Number(record?.finalPayment) || 0
      : 0

// 生命周期已支付押金：押金仅主订单，未支付则为 0
export const getLifecyclePaidDeposit = (record) =>
  isMainPaid(record) ? Number(record?.deposit) || 0 : 0

// 生命周期已支付合计 = 租金 + 押金 + 尾款
export const getLifecyclePaidTotal = (record) =>
  getLifecyclePaidRent(record) + getLifecyclePaidDeposit(record) + getLifecyclePaidFinal(record)

// 原型 mock：为以租代购订单一次性生成第 2..N 期账期（主订单为第 1 期）
// 期长度按租赁方案推导（日租=天、周租=7 天、月租=30 天，可取方案基准天数），总期数取定价方案配置
export const attachMockInstallmentBills = (record, totalPeriods = 12) => {
  record.businessMode = 'rentToOwn'
  record.totalPeriods = Number(totalPeriods) || 12
  record.periodRent = Number(record.rentFee) || 0
  // 以租代购不具备续租能力：即使 mock 带了续租子单也清空
  record.renewSubOrders = []
  const start = dayjs(record.rentStart || '2026-08-22 09:00:00')
  const end = dayjs(record.rentEnd || '')
  const fmt = 'YYYY-MM-DD HH:mm:ss'
  // 以租代购不支持时租，单期时长按天计算（日租 1 天，周租 / 月租取方案天数）
  let step = 1
  if (record.rentType === 'weekly') {
    step = end.isValid() && end.diff(start, 'day') > 0 ? end.diff(start, 'day') : 7
  } else if (record.rentType === 'monthly') {
    step = end.isValid() && end.diff(start, 'day') > 0 ? end.diff(start, 'day') : 30
  }
  const bills = []
  for (let periodNo = 2; periodNo <= record.totalPeriods; periodNo += 1) {
    const billStart = start.add((periodNo - 1) * step, 'day')
    const billEnd = billStart.add(step, 'day')
    const paid = periodNo <= 3
    const overdue = periodNo === 4
    bills.push({
      billNo: `${record.orderNo}-B${String(periodNo).padStart(2, '0')}`,
      periodNo,
      periodCount: totalPeriods,
      startTime: billStart.format(fmt),
      endTime: billEnd.format(fmt),
      // 应缴日 = 期初 + 付款日偏移（下单时从定价方案的「付款日」带入）
      dueDate: billStart.add(Number(record.payDayOffset) || 0, 'day').format(fmt),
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

// —— 以租代购（RTO）付款日口径 ——
// 付款日在下单时从定价方案带入并锁定在订单上，按相对期初的天数存储（0 = 期初当天）
export const getRtoPayDayDays = (record) => {
  const bill = (record?.installmentBills || []).find((b) => !b.cancelled)
  const start = dayjs(bill?.startTime || record?.rentStart || '')
  const end = dayjs(bill?.endTime || record?.rentEnd || '')
  const days = end.isValid() && start.isValid() ? end.diff(start, 'day') : 0
  return days > 0 ? days : 1
}

export const getRtoPayDayText = (record) => {
  const offset = Number(record?.payDayOffset) || 0
  const days = getRtoPayDayDays(record)
  if (offset === 0) return '期初当天'
  if (offset === days) return '到期当天'
  if (offset < days) return `到期前${days - offset}天`
  return `到期后${offset - days}天`
}

// 调整付款日后，仅重算「未支付、未取消、且应缴日尚未过去」的账期（已支付 / 已取消 / 已到期账期不变）
export const applyPayDayOffset = (record) => {
  const offset = Number(record?.payDayOffset) || 0
  const today = dayjs().startOf('day')
  ;(record?.installmentBills || []).forEach((b) => {
    if (b.cancelled || b.payStatus !== '待支付') return
    if (b.dueDate && dayjs(b.dueDate).startOf('day').isBefore(today)) return
    b.dueDate = dayjs(b.startTime).add(offset, 'day').format('YYYY-MM-DD HH:mm:ss')
  })
}

// 尾款应缴日 = 最后一期付款日；未配置尾款（=0）或未绑定（无账期）时无应缴日
export const getFinalPaymentDueDate = (record) => {
  if (!hasRtoFinalPayment(record)) return ''
  const bills = getInstallmentBills(record)
  return bills.length ? bills[bills.length - 1].dueDate || '' : ''
}

// 尾款逾期：仅「已配置尾款 + 待支付 + 已过应缴日」成立，返回逾期天数（否则 0）
export const getFinalPaymentOverdueDays = (record) => {
  if (!hasRtoFinalPayment(record)) return 0
  const due = getFinalPaymentDueDate(record)
  if (!due || record?.finalPaymentStatus !== '待支付') return 0
  const days = dayjs().startOf('day').diff(dayjs(due).startOf('day'), 'day')
  return days > 0 ? days : 0
}

// 逾期锁单的自动解锁：逾期账期全部支付后，订单状态回退「租赁中」并解除设备锁定
export const restoreRtoStatusIfCleared = (record) => {
  if (!isRentToOwnOrder(record)) return
  if (!['OVERDUE', 'BREACH'].includes(record.orderStatus)) return
  const hasUnpaidOverdue = getInstallmentBills(record).some(
    (b) =>
      b.payStatus !== '已支付' &&
      (b.overdueStatus === '逾期' || (Number(b.overdueDays) || 0) > 0),
  )
  if (hasUnpaidOverdue) return
  record.orderStatus = 'IN_USE'
  record.deviceLocked = false
}

// —— 以租代购（RTO）列表口径 ——
// 账期进度：已还期数 = 第 1 期主订单（已支付则计 1 期）+ 未作废账期中「已支付」的期数；
// 总期数优先取 totalPeriods，缺失时回落到账期上的 periodCount。
export const getRtoProgress = (record) => {
  const bills = getInstallmentBills(record)
  const total = Number(record?.totalPeriods) || Number(bills[0]?.periodCount) || 0
  const paid = (isMainPaid(record) ? 1 : 0) + bills.filter((b) => b.payStatus === '已支付').length
  return { paid, total }
}

// 本期应缴：第一条「待支付且未作废」的账期（按 periodNo 升序）的期租金与应缴日期；无则返回 null
export const getRtoDueInfo = (record) => {
  const due = getInstallmentBills(record)
    .filter((b) => b.payStatus === '待支付')
    .sort((a, b) => (Number(a.periodNo) || 0) - (Number(b.periodNo) || 0))[0]
  if (!due) return null
  return { rentAmount: Number(due.rentAmount) || 0, dueDate: due.dueDate || '-' }
}

// 逾期应付：未作废、未支付且已逾期的账期租金合计
export const getRtoOverdueAmount = (record) =>
  getInstallmentBills(record)
    .filter(
      (b) =>
        b.payStatus !== '已支付' &&
        (b.overdueStatus === '逾期' || (Number(b.overdueDays) || 0) > 0),
    )
    .reduce((sum, b) => sum + (Number(b.rentAmount) || 0), 0)

// 逾期：未作废账期中标记逾期（overdueStatus === '逾期' 或 overdueDays > 0）的期数与最长逾期天数；无则返回 null
export const getRtoOverdueInfo = (record) => {
  const overdueBills = getInstallmentBills(record).filter(
    (b) => b.overdueStatus === '逾期' || (Number(b.overdueDays) || 0) > 0,
  )
  if (!overdueBills.length) return null
  return {
    count: overdueBills.length,
    maxDays: Math.max(...overdueBills.map((b) => Number(b.overdueDays) || 0)),
  }
}
