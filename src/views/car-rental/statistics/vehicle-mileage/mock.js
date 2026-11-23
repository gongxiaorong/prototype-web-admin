/**
 * 车辆里程统计 mock 数据与聚合查询
 *
 * 口径约定：
 * - 每辆车按自然日一条里程记录：当日里程 = 当日结束读数 − 当日起始读数
 * - 读数（起始 / 结束）为车辆累计里程，跨日单调递增；无上报日不推进累计读数
 * - 无上报日里程与读数显示为空（不记 0），用于区分「当天没骑」与「当天没数据」
 * - 区间总里程 = 区间内有上报日的当日里程之和；日均里程 = 区间总里程 ÷ 区间自然日数
 * - 里程精度为米（km 保留 3 位小数），读数与里程均按米级生成
 * - 数据覆盖 2024-01-01 至今，使用固定随机种子，保证每次刷新数值一致
 */
import dayjs from '@/utils/dayjs'
import { MODEL_OPTIONS, STORE_OPTIONS } from './constants'

// 固定种子随机数，保证 mock 数据稳定
const mulberry32 = (seed) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

// 米 → 千米换算：1000m = 1km，保留 3 位小数（即精确到米）
const metersToKm = (meters) => Math.round(meters) / 1000

// 千米聚合值按米级精度取整，避免浮点误差
const roundKm = (km) => Math.round(km * 1000) / 1000

const DATA_START = '2024-01-01'

// 车辆档案：3 家门店 × 10 辆，覆盖 4 个车型
const buildVehicles = () => {
  const random = mulberry32(20261123)
  const vehicles = []
  let seq = 0
  STORE_OPTIONS.forEach((storeName, storeIndex) => {
    for (let i = 0; i < 10; i++) {
      seq += 1
      const suffix = String(Math.floor(random() * 1e12)).padStart(12, '0')
      vehicles.push({
        id: seq,
        vin: `L${storeIndex + 1}${String(seq).padStart(3, '0')}${suffix}`,
        modelName: MODEL_OPTIONS[Math.floor(random() * MODEL_OPTIONS.length)],
        storeName,
      })
    }
  })
  return vehicles
}

const vehicles = buildVehicles()

// 每辆车每日里程记录：key = 车辆 id，value = Map<'YYYY-MM-DD', 记录>
const buildRecords = () => {
  const random = mulberry32(20261124)
  const start = dayjs(DATA_START).startOf('day')
  const today = dayjs().startOf('day')
  const days = today.diff(start, 'day') + 1
  const recordMap = new Map()

  vehicles.forEach((vehicle) => {
    const daily = new Map()
    // 累计里程读数以「米」为单位存储（整数），展示时换算为 km
    let odometerMeters = Math.floor(300000 + random() * 1500000)
    for (let i = 0; i < days; i++) {
      const date = start.add(i, 'day').format('YYYY-MM-DD')
      // 约 8% 的「车 × 日」无上报
      if (random() < 0.08) {
        daily.set(date, {
          date,
          mileageMeters: null,
          startMeters: null,
          endMeters: null,
          reportStatus: 'missing',
        })
        continue
      }
      // 当日里程（米）：0.5–60km 的整数米，不会出现 0km
      const mileageMeters = 500 + Math.floor(random() * 59500)
      const startMeters = odometerMeters
      odometerMeters += mileageMeters
      daily.set(date, {
        date,
        mileageMeters,
        startMeters,
        endMeters: odometerMeters,
        reportStatus: 'reported',
      })
    }
    recordMap.set(vehicle.id, daily)
  })

  return recordMap
}

let cachedRecords = null
const getRecords = () => {
  if (!cachedRecords) cachedRecords = buildRecords()
  return cachedRecords
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const resolveRange = (range) => {
  const now = dayjs()
  const start = range?.[0] || now.subtract(6, 'day').startOf('day')
  const end = range?.[1] || now.endOf('day')
  return { start, end }
}

const countRangeDays = (start, end) =>
  Math.max(1, end.startOf('day').diff(start.startOf('day'), 'day') + 1)

// 汇总单辆车在区间内的里程（内部按米累加，最后换算为 km）
const summarizeVehicle = (vehicle, daily, start, end) => {
  const startDate = start.startOf('day')
  const endDate = end.startOf('day')
  let totalMeters = 0
  let reportedDays = 0
  let missingDays = 0
  let cursor = startDate
  while (cursor.valueOf() <= endDate.valueOf()) {
    const record = daily.get(cursor.format('YYYY-MM-DD'))
    if (record?.reportStatus === 'reported') {
      reportedDays += 1
      totalMeters += record.mileageMeters || 0
    } else {
      missingDays += 1
    }
    cursor = cursor.add(1, 'day')
  }
  const rangeDays = countRangeDays(start, end)
  const totalMileage = metersToKm(totalMeters)
  return {
    ...vehicle,
    totalMileage,
    dailyAvg: roundKm(totalMileage / rangeDays),
    reportedDays,
    missingDays,
  }
}

const buildBuckets = (start, end, granularity) => {
  const unit = granularity === 'year' ? 'year' : granularity === 'month' ? 'month' : 'day'
  const format =
    granularity === 'year' ? 'YYYY' : granularity === 'month' ? 'YYYY-MM' : 'YYYY-MM-DD'
  const label =
    granularity === 'year'
      ? 'YYYY'
      : granularity === 'month'
        ? 'YYYY-MM'
        : 'YYYY-MM-DD'
  const buckets = []
  let cursor = start.startOf(unit)
  const last = end.startOf(unit)
  while (cursor.valueOf() <= last.valueOf()) {
    buckets.push({ key: cursor.format(format), label: cursor.format(label), totalMileage: 0 })
    cursor = cursor.add(1, unit)
  }
  return buckets
}

const matchVehicle = (vehicle, { stores = [], models = [], vin = '' }) => {
  if (stores.length && !stores.includes(vehicle.storeName)) return false
  if (models.length && !models.includes(vehicle.modelName)) return false
  const kw = vin.trim().toLowerCase()
  if (kw && !vehicle.vin.toLowerCase().includes(kw)) return false
  return true
}

/**
 * 查询车辆里程统计（模拟接口）
 * @param {Object} params
 * @param {Array} params.range 时间范围 [dayjs, dayjs]
 * @param {Array} params.stores 门店（空数组 = 全部）
 * @param {Array} params.models 车型（空数组 = 全部）
 * @param {string} params.vin 车架号模糊搜索
 * @param {'day'|'month'|'year'} params.granularity 统计周期
 */
export async function queryVehicleMileage({
  range,
  stores = [],
  models = [],
  vin = '',
  granularity = 'day',
} = {}) {
  await delay(180)

  const { start, end } = resolveRange(range)
  const records = getRecords()
  const bucketFormat =
    granularity === 'year' ? 'YYYY' : granularity === 'month' ? 'YYYY-MM' : 'YYYY-MM-DD'

  const buckets = buildBuckets(start, end, granularity)
  const bucketMap = new Map(buckets.map((bucket) => [bucket.key, bucket]))
  // 分桶按米累加，最后统一换算，避免逐次四舍五入累积误差
  const bucketMeters = new Map(buckets.map((bucket) => [bucket.key, 0]))

  const list = []
  const startDate = start.startOf('day')
  const endDate = end.startOf('day')

  vehicles.forEach((vehicle) => {
    if (!matchVehicle(vehicle, { stores, models, vin })) return
    const daily = records.get(vehicle.id)
    const row = summarizeVehicle(vehicle, daily, start, end)
    if (!row.reportedDays) return
    list.push(row)

    // 趋势分桶：按当前筛选车辆累加当日里程（米）
    let cursor = startDate
    while (cursor.valueOf() <= endDate.valueOf()) {
      const record = daily.get(cursor.format('YYYY-MM-DD'))
      const bucketKey = cursor.format(bucketFormat)
      if (bucketMap.has(bucketKey) && record?.reportStatus === 'reported') {
        bucketMeters.set(bucketKey, bucketMeters.get(bucketKey) + (record.mileageMeters || 0))
      }
      cursor = cursor.add(1, 'day')
    }
  })

  buckets.forEach((bucket) => {
    bucket.totalMileage = metersToKm(bucketMeters.get(bucket.key) || 0)
  })

  list.sort((a, b) => b.totalMileage - a.totalMileage)

  const totalMileage = roundKm(list.reduce((sum, item) => sum + item.totalMileage, 0))

  return {
    list,
    trend: buckets,
    summary: {
      totalMileage,
      dailyAvg: roundKm(totalMileage / countRangeDays(start, end)),
      vehicleCount: list.length,
    },
  }
}

/**
 * 查询单辆车逐日里程（详情弹窗，模拟接口）
 * @param {Object} params
 * @param {number} params.vehicleId 车辆 id
 * @param {Array} params.range 时间范围 [dayjs, dayjs]
 */
export async function queryVehicleMileageDetail({ vehicleId, range } = {}) {
  await delay(150)

  const vehicle = vehicles.find((item) => item.id === Number(vehicleId))
  if (!vehicle) return { vehicle: null, days: [] }

  const { start, end } = resolveRange(range)
  const daily = getRecords().get(vehicle.id)
  const days = []
  let cursor = start.startOf('day')
  const endDate = end.startOf('day')
  while (cursor.valueOf() <= endDate.valueOf()) {
    const date = cursor.format('YYYY-MM-DD')
    const record = daily.get(date)
    days.push({
      date,
      // 展示用（km）：1000m = 1km
      mileage: record?.mileageMeters == null ? null : metersToKm(record.mileageMeters),
      startReading: record?.startMeters == null ? null : metersToKm(record.startMeters),
      endReading: record?.endMeters == null ? null : metersToKm(record.endMeters),
      // 原始米值，供需要精确口径的场景使用
      mileageMeters: record?.mileageMeters ?? null,
      startMeters: record?.startMeters ?? null,
      endMeters: record?.endMeters ?? null,
      reportStatus: record?.reportStatus || 'missing',
    })
    cursor = cursor.add(1, 'day')
  }

  return {
    vehicle,
    days: days.reverse(),
  }
}
