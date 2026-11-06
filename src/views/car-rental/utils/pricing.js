import dayjs from '@/utils/dayjs'

// 定价方案工具：方案租金汇总、押金展示、明细计数、版本快照等
// 数据结构：
// record.rentalPeriod = ['hour', 'day', 'week', 'month']  开放的租期方案
// record.pricing[key] = { mode, deposit, days?, price, items: [{ id, name, amount }] }
//   mode = 'unified' | 'detail'  每个租期方案可单独选择计费方式
//   unified：租金取 price；detail：租金 = Σitems（两种数据都保留，切换不丢数据）
// record.versions = [{ id, time, rentalPeriod, pricing }]  保存自动生成的版本快照（只读）

export const PERIOD_KEYS = ['hour', 'day', 'week', 'month']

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

// 明细项是否参与列表汇总（历史数据无该字段时默认参与）；详情与编辑始终展示全部明细
export const isItemVisible = (item) => item?.visible !== false

// 新方案默认结构：默认费用明细，押金与统一价待填，并预置一条"基础租金"明细行
export const createPeriod = (key) => ({
  mode: 'detail',
  deposit: null,
  ...(key === 'week' ? { days: 7 } : key === 'month' ? { days: 30 } : {}),
  price: null,
  items: [{ id: createItemId(), name: '基础租金', amount: null, visible: true }],
  progressEnabled: false,
  totalPeriods: null,
})

// 补齐开放方案缺失的明细结构（编辑回显/数据迁移兜底）
export const normalizePricing = (record) => {
  const pricing = cloneData(record?.pricing) || {}
  const fallbackMode = record?.pricingMode === 'unified' ? 'unified' : 'detail'
  for (const key of record?.rentalPeriod || []) {
    if (!pricing[key]) {
      pricing[key] = createPeriod(key)
    } else {
      if (!pricing[key].mode) pricing[key].mode = fallbackMode
      // 租期进度默认关闭，总期数允许为空
      if (pricing[key].progressEnabled === undefined) pricing[key].progressEnabled = false
      if (pricing[key].totalPeriods === undefined) pricing[key].totalPeriods = null
      // 列表汇总默认开启
      for (const item of pricing[key].items || []) {
        if (item.visible === undefined) item.visible = true
      }
    }
  }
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

// 保存时生成新版本快照（含当时的租赁方案与全部方案数据）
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
