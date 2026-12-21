import dayjs from '@/utils/dayjs'

// 定价（价格条目）工具：见 docs/car-rental/price-entry-model-spec.md 与 ADR 0009
// 新结构：
//   record.pricing = { lease: { entries: [Entry] }, rentToOwn: { entries: [Entry] } }
//   Entry = { id, basePeriod, duration, composition, price, items[], deposit, enabled,
//             sort, totalPeriods?, totalPrice?, downPayment?, finalPayment?, payDayOffset?, deletedAt? }
// 旧结构（保留一个版本只读，读取时在内存中迁移）：
//   record.rentalPeriod = ['hour','day','week','month']
//   record.pricing[key] = { mode, deposit, days?, price, items[] }；以租代购在 pricing.rto.periods[key]

export const PERIOD_KEYS = ['hour', 'day', 'week', 'month']

// 以租代购不支持时租（按期扣款，最小单位日租）
export const RTO_PERIOD_KEYS = PERIOD_KEYS.filter((key) => key !== 'hour')

export const PERIOD_LABELS = {
  hour: '时租',
  day: '日租',
  week: '周租',
  month: '月租',
}

// 业务模式（顶层 Tab）：租赁 / 以租代购，两者价格独立
export const BUSINESS_MODES = ['lease', 'rentToOwn']

export const BUSINESS_MODE_LABELS = {
  lease: '租赁',
  rentToOwn: '以租代购',
}

// 价格构成：固定金额（旧「统一价」）/ 按项累加（旧「费用明细」）
export const ENTRY_COMPOSITIONS = ['fixed', 'itemized']

export const ENTRY_COMPOSITION_LABELS = {
  fixed: '固定金额',
  itemized: '按项累加',
}

// 各基础周期的每期时长：时租固定 1 小时、日租固定 1 天，周/月可自定义天数
export const isDurationConfigurable = (basePeriod) => basePeriod === 'week' || basePeriod === 'month'

export const ENTRY_DURATION_UNIT = {
  hour: '小时',
  day: '天',
  week: '天',
  month: '天',
}

export const MAX_ENTRIES_PER_MODE = 50

const RTO_KEY = 'rto'

let seq = 0

export const createId = (prefix) => `${prefix}_${Date.now()}_${++seq}`

export const createItemId = () => createId('item')

export const createEntryId = () => createId('entry')

export const formatPrice = (price) => {
  if (price == null || isNaN(price)) return '-'
  return `Rp ${Number(price).toFixed(2)}`
}

export const cloneData = (data) => (data == null ? null : JSON.parse(JSON.stringify(data)))

// 进行中订单数（原型占位：按记录 id 取固定数，后续接入真实统计）
export const getSyncOrderCount = (id) => 3 + (((Number(id) || 1) * 7) % 20)

// 明细项是否参与列表展示（历史数据无该字段时默认参与）；编辑始终展示全部明细
export const isItemVisible = (item) => item?.visible !== false

const defaultDuration = (basePeriod) => (basePeriod === 'hour' ? 1 : 1)

// 新建价格条目：周/月默认 7 / 30 天，其余固定 1
export const createEntry = (basePeriod = 'day', businessMode = 'lease') => {
  const isRto = businessMode === 'rentToOwn'
  const days = basePeriod === 'week' ? 7 : basePeriod === 'month' ? 30 : defaultDuration(basePeriod)
  return {
    id: createEntryId(),
    name: '',
    basePeriod,
    duration: days,
    composition: 'fixed',
    price: null,
    items: [{ id: createItemId(), name: '基础租金', amount: null, visible: true }],
    deposit: null,
    enabled: true,
    sort: 0,
    ...(isRto
      ? {
          totalPeriods: null,
          totalPrice: null,
          downPayment: null,
          downPaymentComposition: 'fixed',
          downPaymentItems: [{ id: createItemId(), name: '首付款', amount: null, visible: true }],
          finalPayment: 0,
          payDayOffset: 0,
        }
      : {}),
  }
}

// 条目租金：固定租金取 price，按项累加取 Σitems（明细全量求和，visible 只影响展示）
export const getEntryRent = (entry) => {
  if (!entry) return null
  if (entry.composition === 'fixed') {
    return entry.price == null || entry.price === '' ? null : Number(entry.price)
  }
  const items = entry.items || []
  if (!items.length) return null
  return items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
}

// 条目首付：固定金额取 downPayment，按项累加取 Σ首付明细（visible 只影响展示）
export const getEntryDownPayment = (entry) => {
  if (!entry) return 0
  if (entry.downPaymentComposition !== 'itemized') return Number(entry.downPayment) || 0
  return (entry.downPaymentItems || []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
}

export const entryDurationText = (entry) =>
  `${Number(entry?.duration) || 0}${ENTRY_DURATION_UNIT[entry?.basePeriod] || '天'}`

// 定价名称后缀：时长为 1 时省略数字（/小时、/天）
export const entryPriceSuffix = (entry) => {
  const duration = Number(entry?.duration) || 0
  const unit = ENTRY_DURATION_UNIT[entry?.basePeriod] || '天'
  return duration === 1 ? unit : `${duration}${unit}`
}

// 时长描述（用于详情/费用明细）：时租「X 小时」、日租「X 天」、周租「1 周 · X 天」、月租「1 月 · X 天」
export const entryPeriodText = (entry) => {
  const duration = Number(entry?.duration) || 0
  const unit = ENTRY_DURATION_UNIT[entry?.basePeriod] || '天'
  if (entry?.basePeriod === 'week') return `1 周 · ${duration} 天`
  if (entry?.basePeriod === 'month') return `1 月 · ${duration} 天`
  return `${duration} ${unit}`
}

// 自动名称：Rp 320000.00/天（时长为 1 时不重复写 1）；期数由卡片/表格的「期数」单独展示，避免重复
export const getEntryName = (entry) => {
  const rent = getEntryRent(entry)
  return `${rent == null ? '-' : formatPrice(rent)}/${entryPriceSuffix(entry)}`
}

// 自定义名称（可选）：运营用于区分同价不同卡；用户端不展示
export const hasEntryName = (entry) => !!String(entry?.name || '').trim()

// 卡片/列表标题：有自定义名称则优先，否则用自动名称
export const getEntryDisplayName = (entry) =>
  hasEntryName(entry) ? String(entry.name).trim() : getEntryName(entry)

// 付款日文案：期初当天 / 到期前X天 / 到期当天 / 到期后X天
export const payDayText = (offset, days) => {
  const n = Number(offset) || 0
  const d = Math.max(1, Number(days) || 1)
  if (n === 0) return '期初当天'
  if (n < d) return `到期前${d - n}天`
  if (n === d) return '到期当天'
  return `到期后${n - d}天`
}

const legacyModeToComposition = (mode) => (mode === 'unified' ? 'fixed' : 'itemized')

const itemsWithVisible = (items) =>
  (items || []).map((item) => ({ ...item, visible: item.visible !== false }))

// 旧结构 → 条目列表（未开启但存有配置的周期生成停用卡）
export const entriesFromLegacy = (record) => {
  const src = record?.pricing || {}
  const openPeriods = record?.rentalPeriod || []
  const lease = []
  const rentToOwn = []
  PERIOD_KEYS.forEach((key) => {
    const period = src[key]
    const enabled = openPeriods.includes(key)
    if (!period && !enabled) return
    const conf = period || {}
    lease.push({
      id: createEntryId(),
      basePeriod: key,
      duration: key === 'hour' || key === 'day' ? 1 : Number(conf.days) || (key === 'week' ? 7 : 30),
      composition: legacyModeToComposition(conf.mode),
      price: conf.price ?? null,
      items: itemsWithVisible(conf.items),
      deposit: conf.deposit ?? null,
      enabled,
      sort: lease.length,
    })
  })
  RTO_PERIOD_KEYS.forEach((key) => {
    const period = src[RTO_KEY]?.periods?.[key]
    const enabled = openPeriods.includes(key)
    if (!period && !enabled) return
    const conf = period || {}
    rentToOwn.push({
      id: createEntryId(),
      basePeriod: key,
      duration: key === 'day' ? 1 : Number(conf.days) || (key === 'week' ? 7 : 30),
      composition: legacyModeToComposition(conf.mode),
      price: conf.price ?? null,
      items: itemsWithVisible(conf.items),
      deposit: conf.deposit ?? null,
      enabled,
      sort: rentToOwn.length,
      totalPeriods: conf.totalPeriods ?? null,
      totalPrice: conf.totalPrice == null || conf.totalPrice === '' ? null : Number(conf.totalPrice),
      downPayment: conf.downPayment == null || conf.downPayment === '' ? null : Number(conf.downPayment),
      downPaymentComposition: conf.downPaymentComposition === 'itemized' ? 'itemized' : 'fixed',
      downPaymentItems: itemsWithVisible(conf.downPaymentItems),
      finalPayment: conf.finalPayment == null ? 0 : Number(conf.finalPayment),
      payDayOffset: Number(conf.payDayOffset) || 0,
    })
  })
  return { lease, rentToOwn }
}

// 归一化：已是条目结构直接补齐字段；旧结构走迁移
export const normalizeEntry = (entry) => ({
  ...entry,
  name: typeof entry.name === 'string' ? entry.name : '',
  duration: Number(entry.duration) || defaultDuration(entry.basePeriod),
  composition: ENTRY_COMPOSITIONS.includes(entry.composition) ? entry.composition : 'itemized',
  items: itemsWithVisible(entry.items),
  enabled: entry.enabled !== false,
  totalPrice: entry.totalPrice == null || entry.totalPrice === '' ? null : Number(entry.totalPrice),
  downPayment: entry.downPayment == null || entry.downPayment === '' ? null : Number(entry.downPayment),
  downPaymentComposition: entry.downPaymentComposition === 'itemized' ? 'itemized' : 'fixed',
  downPaymentItems: itemsWithVisible(entry.downPaymentItems),
  finalPayment: entry.finalPayment == null ? 0 : Number(entry.finalPayment),
  payDayOffset: Number(entry.payDayOffset) || 0,
})

// 读取任意形态的 pricing，统一得到 { lease: { entries }, rentToOwn: { entries } }
export const normalizeEntryGroups = (pricing, rentalPeriod) => {
  const src = pricing || {}
  if (Array.isArray(src.lease?.entries) || Array.isArray(src.rentToOwn?.entries)) {
    return {
      lease: { entries: (src.lease?.entries || []).map(normalizeEntry) },
      rentToOwn: { entries: (src.rentToOwn?.entries || []).map(normalizeEntry) },
    }
  }
  const migrated = entriesFromLegacy({ pricing: src, rentalPeriod })
  return { lease: { entries: migrated.lease }, rentToOwn: { entries: migrated.rentToOwn } }
}

// 取某个业务模式的条目列表
export const entriesOfGroup = (groups, mode) => groups?.[mode]?.entries || []

// 宿主页面入口：把记录中的定价归一化为条目结构
export const normalizePricing = (record) => normalizeEntryGroups(record?.pricing, record?.rentalPeriod)

// 条目校验：返回 [{ entryId, field, message }]
export const validateEntries = (groups) => {
  const errors = []
  BUSINESS_MODES.forEach((mode) => {
    const entries = entriesOfGroup(groups, mode)
    if (entries.length > MAX_ENTRIES_PER_MODE) {
      errors.push({ entryId: null, field: 'limit', message: `每个模式最多 ${MAX_ENTRIES_PER_MODE} 条价格` })
    }
    entries.forEach((entry) => {
      const push = (field, message) => errors.push({ entryId: entry.id, field, message })
      const duration = Number(entry.duration)
      if (isDurationConfigurable(entry.basePeriod)) {
        if (!Number.isInteger(duration) || duration < 1 || duration > 365) {
          push('duration', '每期天数需为 1–365 的整数')
        }
      }
      if (entry.deposit != null && entry.deposit !== '' && Number(entry.deposit) < 0) {
        push('deposit', '押金不能小于 0')
      }
      // 租金：按项累加时租金 = 明细合计（不可手输），固定金额才需手填
      const rentPrice = getEntryRent(entry)
      if (
        entry.composition === 'fixed' &&
        (rentPrice == null || !Number.isFinite(rentPrice) || rentPrice < 0)
      ) {
        push('price', '租金必填且不小于 0')
      }
      // 按项累加：明细即每期租金的拆分
      if (entry.composition === 'itemized') {
        const items = entry.items || []
        if (!items.length) push('items', '请至少添加一条租金明细')
        items.forEach((item, index) => {
          if (!String(item.name || '').trim()) push(`item-${index}-name`, '明细名称不能为空')
          if (item.amount == null || item.amount === '' || Number(item.amount) < 0) {
            push(`item-${index}-amount`, '明细金额必填且不小于 0')
          }
        })
      }
      if (mode === 'rentToOwn') {
        const periods = Number(entry.totalPeriods)
        const periodsValid = Number.isInteger(periods) && periods >= 1 && periods <= 10000
        if (!periodsValid) {
          push('totalPeriods', '期数需为 1 ~ 10000 的整数')
        }
        const days = Number(entry.duration) || 1
        if (Number(entry.payDayOffset) > days * 2) push('payDayOffset', '付款日不能超出下一期期末')
        // 总价只读（= 首付 + 每期租金 × 期数 + 尾款），不再校验必填；首付按项累加时取明细合计
        const totalPrice =
          entry.totalPrice == null || entry.totalPrice === '' ? null : Number(entry.totalPrice)
        const downPayment = getEntryDownPayment(entry)
        if (!Number.isFinite(downPayment) || downPayment < 0) {
          push('downPayment', '首付不能小于 0')
        } else if (totalPrice != null && downPayment > totalPrice) {
          push('downPayment', '首付不能大于总价')
        }
        // 首付按项累加：明细即首付的拆分（首付明细非必填）
        if (entry.downPaymentComposition === 'itemized') {
          const downItems = entry.downPaymentItems || []
          downItems.forEach((item, index) => {
            if (!String(item.name || '').trim()) {
              push(`down-item-${index}-name`, '首付明细名称不能为空')
            }
            if (item.amount == null || item.amount === '' || Number(item.amount) < 0) {
              push(`down-item-${index}-amount`, '首付明细金额必填且不小于 0')
            }
          })
        }
      }
    })
  })
  return errors
}

// 按 enabled 派生出旧字段 rentalPeriod，兼容旧读取方与版本快照
export const enabledPeriodsOf = (groups) => {
  const lease = entriesOfGroup(groups, 'lease')
  return PERIOD_KEYS.filter((key) => lease.some((entry) => entry.basePeriod === key && entry.enabled))
}

// 保存时生成版本快照（快照内保存条目结构，同时带派生的 rentalPeriod 供旧代码读取）
export const appendVersion = (versions, record) => {
  const next = Array.isArray(versions) ? versions : []
  const groups = normalizeEntryGroups(record?.pricing, record?.rentalPeriod)
  return [
    ...next,
    {
      id: (next.length ? next[next.length - 1].id : 0) + 1,
      time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      rentalPeriod: enabledPeriodsOf(groups),
      pricing: cloneData(groups),
    },
  ]
}

// 原型 mock：把旧结构定价展开为「每个周期都含固定租金 / 按项累加两种价格」的条目结构
const MOCK_PERIOD_DAYS = { hour: 1, day: 1, week: 7, month: 30 }

// 原型 mock：以租代购按周期模拟不同付款日，便于卡片回显「期初当天 / 到期前 X 天」等文案
const MOCK_RTO_PAY_OFFSET = { day: 0, week: 4, month: 15 }

export const attachMockDualPricing = (record) => {
  const openPeriods = record?.rentalPeriod || []
  const lease = []
  const rentToOwn = []

  const pushPair = (target, { key, conf, suffix = '', deposit, extra = {} }) => {
    const items = (conf.items || []).map((item) => ({ ...item, id: `${item.id}${suffix}` }))
    const itemSum = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
    const duration = Number(conf.days) || MOCK_PERIOD_DAYS[key] || 1
    const base = {
      basePeriod: key,
      duration,
      deposit: deposit ?? conf.deposit ?? null,
      enabled: openPeriods.includes(key),
      ...extra,
    }
    const sort = target.length
    target.push(
      {
        ...base,
        id: `${record.id}-${key}${suffix}-fixed`,
        composition: 'fixed',
        price: conf.price ?? itemSum,
        items: [],
        sort,
      },
      {
        ...base,
        id: `${record.id}-${key}${suffix}-itemized`,
        composition: 'itemized',
        price: null,
        items,
        sort: sort + 1,
      },
    )
  }

  PERIOD_KEYS.forEach((key) => {
    const conf = record?.pricing?.[key]
    if (conf) pushPair(lease, { key, conf })
  })
  RTO_PERIOD_KEYS.forEach((key) => {
    const conf = record?.pricing?.[key]
    if (!conf) return
    // 原型 mock：总价 = 每期租金 × 12 期，首付按 1 期租金
    const rent =
      Number(conf.price) || (conf.items || []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
    pushPair(rentToOwn, {
      key,
      conf,
      suffix: '-rto',
      deposit: conf.deposit == null ? null : Number((Number(conf.deposit) * 1.5).toFixed(2)),
      extra: {
        totalPeriods: 12,
        totalPrice: rent * 12,
        downPayment: rent,
        downPaymentComposition: 'fixed',
        downPaymentItems: [],
        finalPayment: 0,
        payDayOffset: MOCK_RTO_PAY_OFFSET[key] ?? 0,
      },
    })
  })

  record.pricing = { lease: { entries: lease }, rentToOwn: { entries: rentToOwn } }
  return record
}
