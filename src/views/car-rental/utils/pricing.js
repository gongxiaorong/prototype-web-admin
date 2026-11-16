import dayjs from '@/utils/dayjs'

// 定价方案工具：方案租金汇总、押金展示、明细计数、版本快照等
// 数据结构：
// record.rentalPeriod = ['hour', 'day', 'week', 'month']  开放的租期方案
// record.pricing[key] = { mode, deposit, days?, price, items: [{ id, name, amount }] }
//   mode = 'unified' | 'detail'  每个租期方案可单独选择计费方式
//   unified：租金取 price；detail：租金 = Σitems（两种数据都保留，切换不丢数据）
// record.pricing.rto = { enabled, periods: { [key]: { mode, deposit, days?, price, items, totalPeriods } } }
//   以租代购独立定价：与租赁价格分开配置；periods 内的方案同理，totalPeriods 为期数 N（必填）
// record.versions = [{ id, time, rentalPeriod, pricing }]  保存自动生成的版本快照（只读）

export const PERIOD_KEYS = ['hour', 'day', 'week', 'month']

// 以租代购不支持时租（按期扣款，最小单位日租）
export const RTO_PERIOD_KEYS = PERIOD_KEYS.filter((key) => key !== 'hour')

export const PERIOD_LABELS = {
  hour: '时租',
  day: '日租',
  week: '周租',
  month: '月租',
}

export const PRICING_MODES = ['unified', 'detail']

export const PRICING_MODE_LABELS = {
  unified: '统一价',
  detail: '费用明细',
}

// 业务模式（顶层 Tab）：租赁 / 以租代购，两者可同时支持且价格独立
export const BUSINESS_MODES = ['lease', 'rentToOwn']

export const BUSINESS_MODE_LABELS = {
  lease: '租赁',
  rentToOwn: '以租代购',
}

export const RTO_KEY = 'rto'

let itemSeq = 0

export const createItemId = () => `item_${Date.now()}_${++itemSeq}`

export const formatPrice = (price) => {
  if (price == null || isNaN(price)) return '-'
  return `Rp ${Number(price).toFixed(2)}`
}

export const cloneData = (data) => (data == null ? null : JSON.parse(JSON.stringify(data)))

// 进行中订单数（原型占位：按记录 id 取固定数，后续接入真实统计）
export const getSyncOrderCount = (id) => 3 + (((Number(id) || 1) * 7) % 20)

// 方案计费方式兜底：优先取方案自身配置，历史数据回落到记录级 pricingMode
export const getPeriodMode = (record, key) => {
  const mode = record?.pricing?.[key]?.mode
  if (mode === 'unified' || mode === 'detail') return mode
  return record?.pricingMode === 'unified' ? 'unified' : 'detail'
}

// 明细项是否参与列表展示（历史数据无该字段时默认参与）；详情与编辑始终展示全部明细
export const isItemVisible = (item) => item?.visible !== false

const buildPeriod = (key, extra) => ({
  mode: 'detail',
  deposit: null,
  ...(key === 'week' ? { days: 7 } : key === 'month' ? { days: 30 } : {}),
  price: null,
  items: [{ id: createItemId(), name: '基础租金', amount: null, visible: true }],
  ...extra,
})

// 租赁周期默认结构（不需要配置期数）
export const createPeriod = (key) => buildPeriod(key, {})

// 以租代购方案默认结构（需配置期数 N、尾款、付款日）
// payDayOffset：付款日相对期初的天数，0 = 期初当天（先付后用）
export const createRtoPeriod = (key) =>
  buildPeriod(key, { totalPeriods: null, finalPayment: null, payDayOffset: 0 })

// 以租代购配置容器默认结构（开放方案即默认支持，无需额外开关）
export const createRtoConfig = () => ({ periods: {} })

// 补齐开放方案缺失的明细结构（编辑回显/数据迁移兜底）
export const normalizePricing = (record) => {
  const pricing = cloneData(record?.pricing) || {}
  const fallbackMode = record?.pricingMode === 'unified' ? 'unified' : 'detail'
  for (const key of record?.rentalPeriod || []) {
    if (!pricing[key]) {
      pricing[key] = createPeriod(key)
    } else {
      if (!pricing[key].mode) pricing[key].mode = fallbackMode
      // 列表展示默认开启
      for (const item of pricing[key].items || []) {
        if (item.visible === undefined) item.visible = true
      }
    }
  }
  // 以租代购：补齐容器与各开放方案结构（开放方案即默认支持）
  const rto = pricing[RTO_KEY] || createRtoConfig()
  rto.periods = rto.periods || {}
  for (const key of record?.rentalPeriod || []) {
    if (!RTO_PERIOD_KEYS.includes(key)) continue
    if (!rto.periods[key]) {
      rto.periods[key] = createRtoPeriod(key)
    } else {
      if (!rto.periods[key].mode) rto.periods[key].mode = fallbackMode
      if (rto.periods[key].totalPeriods === undefined) rto.periods[key].totalPeriods = null
      if (rto.periods[key].finalPayment === undefined) rto.periods[key].finalPayment = null
      if (rto.periods[key].payDayOffset === undefined) rto.periods[key].payDayOffset = 0
      for (const item of rto.periods[key].items || []) {
        if (item.visible === undefined) item.visible = true
      }
    }
  }
  pricing[RTO_KEY] = rto
  return pricing
}

// 方案租金：统一价取 price，费用明细取 Σitems；方案未开放返回 null
export const getPeriodRent = (record, key) => {
  if (!record?.rentalPeriod?.includes(key)) return null
  const period = record?.pricing?.[key]
  if (!period) return null
  if (getPeriodMode(record, key) === 'unified') return period.price ?? null
  const items = (period.items || []).filter(isItemVisible)
  if (!items.length) return null
  return items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
}

// 以租代购方案租金（与租赁价格独立）
export const getRtoPeriodRent = (record, key) => {
  if (!record?.rentalPeriod?.includes(key) || !RTO_PERIOD_KEYS.includes(key)) return null
  const period = record?.pricing?.[RTO_KEY]?.periods?.[key]
  if (!period) return null
  if (period.mode === 'unified') return period.price ?? null
  const items = (period.items || []).filter(isItemVisible)
  if (!items.length) return null
  return items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
}

// 开放方案中「费用明细」方式的明细总条数（统一价方案不计入）
export const getItemCount = (record) =>
  PERIOD_KEYS.filter(
    (key) =>
      record?.rentalPeriod?.includes(key) && getPeriodMode(record, key) === 'detail',
  ).reduce((count, key) => count + (record?.pricing?.[key]?.items?.length || 0), 0)

// 押金展示：各开放方案一致则显示该值，不一致显示"多档不同"
export const formatDeposit = (record) => {
  const values = PERIOD_KEYS.filter((key) => record?.rentalPeriod?.includes(key)).map(
    (key) => record?.pricing?.[key]?.deposit,
  )
  const unique = [...new Set(values)]
  if (!unique.length || unique[0] == null) return '-'
  if (unique.length > 1) return '多档不同'
  return formatPrice(unique[0])
}

// 原型 mock：按租赁价格派生以租代购价格（押金上浮 50%，期数默认 12 期）
export const attachMockRtoPricing = (record, totalPeriods = 12) => {
  const periods = {}
  for (const key of record?.rentalPeriod || []) {
    if (!RTO_PERIOD_KEYS.includes(key)) continue
    const source = record?.pricing?.[key]
    if (!source) continue
    periods[key] = {
      mode: source.mode || 'detail',
      deposit:
        source.deposit == null ? null : Number((Number(source.deposit) * 1.5).toFixed(2)),
      ...(source.days != null ? { days: source.days } : {}),
      price: source.price ?? null,
      items: (source.items || []).map((item) => ({ ...item, id: `${item.id}-rto` })),
      totalPeriods,
      finalPayment: null,
      payDayOffset: 0,
    }
  }
  record.pricing = { ...(record.pricing || {}), rto: { periods } }
  return record
}

// 保存时生成新版本快照（含当时的租赁周期与全部方案数据）
export const appendVersion = (versions, record) => {
  const next = Array.isArray(versions) ? versions : []
  return [
    ...next,
    {
      id: (next.length ? next[next.length - 1].id : 0) + 1,
      time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      rentalPeriod: [...(record.rentalPeriod || [])],
      pricing: cloneData(record.pricing) || {},
    },
  ]
}
