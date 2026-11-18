/**
 * 营收统计 mock 数据与聚合查询
 *
 * 口径约定：
 * - 营收只算租金，押金单独统计（押金净额 = 押金实收 - 押金退还）
 * - 按资金发生时间归集：支付计入实收、退款计入退款
 * - 支付单数 = 区间内支付事件数（同一订单同一时点的租金 + 押金合并为 1 单），非业务订单数
 * - 数据覆盖 2024-01-01 至今，使用固定随机种子，保证每次刷新数值一致
 */
import dayjs from '@/utils/dayjs'
import { BUSINESS_TYPE_LABELS, CHANNEL_LABELS, PRODUCT_TYPE_LABELS } from './constants'

// 订单号前缀
const ORDER_PREFIX = { vehicle: 'YD', battery: 'BAT', package: 'PKG' }

// 租金基准（印尼盾）
const RENT_BASE = { vehicle: 150000, battery: 20000, package: 100000 }
// 押金标准（印尼盾）
const DEPOSIT_AMOUNT = { vehicle: 300000, battery: 100000, package: 90000 }

// 固定种子随机数，保证 mock 数据稳定
const mulberry32 = (seed) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

// 按权重取值：items = [[value, weight], ...]
const pick = (random, items) => {
  const total = items.reduce((sum, [, weight]) => sum + weight, 0)
  let hit = random() * total
  for (const [value, weight] of items) {
    hit -= weight
    if (hit <= 0) return value
  }
  return items[items.length - 1][0]
}

const roundTo = (value, step = 1000) => Math.round(value / step) * step

// 生成资金流水：每笔支付 / 退款都是一条独立事件
const buildEvents = () => {
  const random = mulberry32(20261117)
  const events = []
  const now = dayjs()
  const start = dayjs('2024-01-01').startOf('day')
  const days = now.startOf('day').diff(start, 'day') + 1
  let seq = 0

  // subType：MAIN 主订单首期 / RENEWAL 续租单 / INSTALLMENT 以租代购期单
  const pushEvent = (
    order,
    time,
    direction,
    amountType,
    amount,
    subType = 'MAIN',
    subSeq = 0,
    pool = '',
  ) => {
    if (time.valueOf() > now.valueOf() || amount <= 0) return
    events.push({
      orderNo: order.orderNo,
      subType,
      subSeq,
      pool,
      time: time.valueOf(),
      storeName: order.storeName,
      productType: order.productType,
      businessType: order.businessType,
      channel: order.channel,
      direction,
      amountType,
      amount,
    })
  }

  for (let dayIndex = 0; dayIndex < days; dayIndex++) {
    const day = start.add(dayIndex, 'day')
    const count = 6 + Math.floor(random() * 9)
    for (let i = 0; i < count; i++) {
      const productType = pick(random, [
        ['vehicle', 45],
        ['battery', 30],
        ['package', 25],
      ])
      const businessType = pick(random, [
        ['lease', 72],
        ['rentToOwn', 28],
      ])
      const storeName = pick(random, [
        ['旗舰店', 40],
        ['体验店', 35],
        ['直营店', 25],
      ])
      const channel = pick(random, [
        ['2C2P', 45],
        ['WALLET', 30],
        ['OFFLINE', 25],
      ])
      // 钱包双池：充值余额 / 赠送余额（约 30% 的钱包扣款来自赠送池）
      const walletPool =
        channel === 'WALLET' ? (random() < 0.3 ? 'GIFT' : 'CASH') : ''
      const rentAmount = roundTo(RENT_BASE[productType] * (0.7 + random() * 0.9))
      const depositAmount = DEPOSIT_AMOUNT[productType]
      const hasDeposit = random() < 0.85

      const payTime = day
        .hour(8 + Math.floor(random() * 12))
        .minute(Math.floor(random() * 60))
        .second(0)
      const order = {
        orderNo: `${ORDER_PREFIX[productType]}${day.format('YYYYMMDD')}${String(++seq).padStart(5, '0')}`,
        storeName,
        productType,
        businessType,
        channel,
      }

      pushEvent(order, payTime, 'PAY', 'RENT', rentAmount, 'MAIN', 0, walletPool)
      if (hasDeposit)
        pushEvent(order, payTime, 'PAY', 'DEPOSIT', depositAmount, 'MAIN', 0, walletPool)

      // 租金退款：约 6% 的订单发生部分或全部退款
      if (random() < 0.06) {
        const refundTime = payTime.add(1 + Math.floor(random() * 20), 'day')
        pushEvent(order, refundTime, 'REFUND', 'RENT', roundTo(rentAmount * (0.3 + random() * 0.7)))
      }

      // 押金退还：约 65% 的已收押金订单在 7~45 天后原路退回
      if (hasDeposit && random() < 0.65) {
        const refundTime = payTime.add(7 + Math.floor(random() * 39), 'day')
        pushEvent(order, refundTime, 'REFUND', 'DEPOSIT', depositAmount)
      }

      // 续租单：仅租赁业务，约 18% 的主订单在 15~60 天后发生 1~2 次续租支付
      if (businessType === 'lease' && random() < 0.18) {
        const renewCount = 1 + Math.floor(random() * 2)
        let renewTime = payTime
        for (let r = 1; r <= renewCount; r++) {
          renewTime = renewTime.add(15 + Math.floor(random() * 16), 'day')
          pushEvent(
            order,
            renewTime,
            'PAY',
            'RENT',
            roundTo(rentAmount * (0.6 + random() * 0.5)),
            'RENEWAL',
            r,
            walletPool,
          )
        }
      }

      // 以租代购期单：首期即主订单，后续期单每 30 天扣一期
      if (businessType === 'rentToOwn') {
        const periodCount = 6 + Math.floor(random() * 7)
        let periodTime = payTime
        for (let p = 2; p <= periodCount; p++) {
          periodTime = periodTime.add(30, 'day')
          pushEvent(order, periodTime, 'PAY', 'RENT', rentAmount, 'INSTALLMENT', p, walletPool)
        }
      }
    }
  }

  return events
}

let cachedEvents = null
const getEvents = () => {
  if (!cachedEvents) cachedEvents = buildEvents()
  return cachedEvents
}

const emptySummary = () => ({
  rentReceived: 0,
  rentRefund: 0,
  rentNet: 0,
  giftDeduct: 0,
  rentReal: 0,
  depositReceived: 0,
  depositRefund: 0,
  depositNet: 0,
  depositGiftDeduct: 0,
  depositReal: 0,
  paymentCount: 0,
  renewalCount: 0,
  installmentCount: 0,
})

// 支付单数：同一订单同一时点的一次扣款（租金 + 押金合并）算 1 单
const paymentKey = (event) => `${event.orderNo}|${event.subType}|${event.subSeq}|${event.time}`

const summarize = (list) => {
  const summary = emptySummary()
  const payments = new Set()
  const renewals = new Set()
  const installments = new Set()
  list.forEach((event) => {
    if (event.direction === 'PAY') {
      if (event.amountType === 'RENT') summary.rentReceived += event.amount
      else summary.depositReceived += event.amount
      const key = paymentKey(event)
      payments.add(key)
      if (event.subType === 'RENEWAL') renewals.add(key)
      else if (event.subType === 'INSTALLMENT') installments.add(key)
    } else if (event.amountType === 'RENT') {
      summary.rentRefund += event.amount
    } else {
      summary.depositRefund += event.amount
    }
    // 钱包赠送池：以赠送余额支付的租金 / 押金分别计入对应赠送抵扣（口径 C10）
    if (event.direction === 'PAY' && event.pool === 'GIFT') {
      if (event.amountType === 'RENT') summary.giftDeduct += event.amount
      else summary.depositGiftDeduct += event.amount
    }
  })
  summary.rentNet = summary.rentReceived - summary.rentRefund
  summary.rentReal = summary.rentNet - summary.giftDeduct
  summary.depositNet = summary.depositReceived - summary.depositRefund
  summary.depositReal = summary.depositNet - summary.depositGiftDeduct
  summary.paymentCount = payments.size
  summary.renewalCount = renewals.size
  summary.installmentCount = installments.size
  return summary
}

const groupBy = (list, keyOf, labelOf = (key) => key) => {
  const map = new Map()
  list.forEach((event) => {
    const key = keyOf(event)
    if (!map.has(key)) {
      map.set(key, {
        name: labelOf(key),
        rentReceived: 0,
        rentRefund: 0,
        rentNet: 0,
        giftDeduct: 0,
        depositReceived: 0,
        depositRefund: 0,
        depositNet: 0,
        depositGiftDeduct: 0,
        depositReal: 0,
        paymentCount: 0,
        renewalCount: 0,
        installmentCount: 0,
        payments: new Set(),
        renewals: new Set(),
        installments: new Set(),
      })
    }
    const row = map.get(key)
    if (event.direction === 'PAY') {
      if (event.amountType === 'RENT') row.rentReceived += event.amount
      else row.depositReceived += event.amount
      const payKey = paymentKey(event)
      row.payments.add(payKey)
      if (event.subType === 'RENEWAL') row.renewals.add(payKey)
      else if (event.subType === 'INSTALLMENT') row.installments.add(payKey)
    } else if (event.amountType === 'RENT') {
      row.rentRefund += event.amount
    } else {
      row.depositRefund += event.amount
    }
    // 钱包赠送池：以赠送余额支付的租金 / 押金分别计入对应赠送抵扣（口径 C10）
    if (event.direction === 'PAY' && event.pool === 'GIFT') {
      if (event.amountType === 'RENT') row.giftDeduct += event.amount
      else row.depositGiftDeduct += event.amount
    }
  })

  return [...map.values()]
    .map(({ payments, renewals, installments, ...row }) => ({
      ...row,
      paymentCount: payments.size,
      renewalCount: renewals.size,
      installmentCount: installments.size,
      rentNet: row.rentReceived - row.rentRefund,
      rentReal: row.rentNet - row.giftDeduct,
      depositNet: row.depositReceived - row.depositRefund,
      depositReal: row.depositNet - row.depositGiftDeduct,
    }))
    .sort((a, b) => b.rentReceived - a.rentReceived)
}

const buildBuckets = (start, end, granularity) => {
  const unit = granularity === 'year' ? 'year' : granularity === 'month' ? 'month' : 'day'
  const format =
    granularity === 'year' ? 'YYYY' : granularity === 'month' ? 'YYYY-MM' : 'YYYY-MM-DD'
  const label = granularity === 'year' ? 'YYYY' : granularity === 'month' ? 'YYYY-MM' : 'MM-DD'
  const buckets = []
  let cursor = start.startOf(unit)
  const last = end.startOf(unit)
  while (cursor.valueOf() <= last.valueOf()) {
    buckets.push({
      key: cursor.format(format),
      label: cursor.format(label),
      fullLabel: cursor.format(format),
      rentReceived: 0,
      rentRefund: 0,
    })
    cursor = cursor.add(1, unit)
  }
  return buckets
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * 查询营收统计数据（模拟接口）
 * @param {Object} params
 * @param {Array} params.range 时间范围 [dayjs, dayjs]
 * @param {Array} params.stores 门店（空数组 = 全部）
 * @param {Array} params.productTypes 产品类型（空数组 = 全部）
 * @param {Array} params.businessTypes 业务类型（空数组 = 全部）
 * @param {'day'|'month'|'year'} params.granularity 统计周期
 */
export async function queryRevenueStats({
  range,
  stores = [],
  productTypes = [],
  businessTypes = [],
  granularity = 'day',
} = {}) {
  await delay(180)

  const now = dayjs()
  const start = range?.[0] || now.subtract(29, 'day').startOf('day')
  const end = range?.[1] || now.endOf('day')
  const startMs = start.valueOf()
  const endMs = end.valueOf()
  const span = endMs - startMs

  const matchFilters = (event) =>
    (!stores.length || stores.includes(event.storeName)) &&
    (!productTypes.length || productTypes.includes(event.productType)) &&
    (!businessTypes.length || businessTypes.includes(event.businessType))

  const events = getEvents()

  const currentEvents = []
  const previousEvents = []
  events.forEach((event) => {
    if (!matchFilters(event)) return
    if (event.time >= startMs && event.time <= endMs) currentEvents.push(event)
    else if (event.time >= startMs - span - 1 && event.time < startMs) previousEvents.push(event)
  })

  const summary = summarize(currentEvents)
  const previous = summarize(previousEvents)

  const buckets = buildBuckets(start, end, granularity)
  const bucketMap = new Map(buckets.map((bucket) => [bucket.key, bucket]))
  const bucketFormat =
    granularity === 'year' ? 'YYYY' : granularity === 'month' ? 'YYYY-MM' : 'YYYY-MM-DD'
  currentEvents.forEach((event) => {
    const bucket = bucketMap.get(dayjs(event.time).format(bucketFormat))
    if (!bucket) return
    if (event.direction === 'PAY' && event.amountType === 'RENT')
      bucket.rentReceived += event.amount
    if (event.direction === 'REFUND' && event.amountType === 'RENT')
      bucket.rentRefund += event.amount
  })

  return {
    summary,
    previous,
    trend: buckets,
    groups: {
      store: groupBy(currentEvents, (event) => event.storeName),
      product: groupBy(
        currentEvents,
        (event) => event.productType,
        (key) => PRODUCT_TYPE_LABELS[key] || key,
      ),
      channel: groupBy(
        currentEvents,
        (event) => event.channel,
        (key) => CHANNEL_LABELS[key] || key,
      ),
      business: groupBy(
        currentEvents,
        (event) => event.businessType,
        (key) => BUSINESS_TYPE_LABELS[key] || key,
      ),
    },
  }
}
