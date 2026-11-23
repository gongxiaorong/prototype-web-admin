/**
 * 车辆里程统计的展示选项与文案
 * 与数据层（mock.js）分离，后续接真实接口时只需替换 mock
 */

export const STORE_OPTIONS = ['旗舰店', '体验店', '直营店']

export const MODEL_OPTIONS = [
  '电动两轮-标准版',
  '电动两轮-高配版',
  '电动两轮-长续航版',
  '电动三轮-货运版',
]

export const QUICK_OPTIONS = [
  { value: 'today', label: '今天' },
  { value: 'last7', label: '近7天' },
  { value: 'last30', label: '近30天' },
  { value: 'month', label: '本月' },
  { value: 'year', label: '本年' },
]

// 统计周期：控制里程趋势图分桶
export const GRANULARITY_OPTIONS = [
  { value: 'day', label: '按天' },
  { value: 'month', label: '按月' },
  { value: 'year', label: '按年' },
]

/**
 * 里程展示格式化
 * 数据按米存储：≥1000m 换算为 km（最多 2 位小数，1000m 显示为 1 km）；
 * 0 < 里程 < 1000m 时直接以米展示（整数米，如 500m 显示为 500 m）；0 显示 0 km
 * @param {number|null|undefined} value 里程值（km）
 * @returns {string} 如 '278.73 km'、'41.5 km'、'1 km'、'856 m'、'0 km'；空值返回 '-'
 */
export const formatKm = (value) => {
  if (value === null || value === undefined || value === '') return '-'
  const num = Number(value)
  if (Number.isNaN(num)) return '-'
  // 不足 1km（且大于 0）用米展示，避免出现 0.5 km 这类小数
  if (num > 0 && num < 1) return `${Math.round(num * 1000)} m`
  return `${Number(num.toFixed(2))} km`
}

/**
 * 米 → 千米展示格式化
 * @param {number|null|undefined} meters 里程值（米）
 * @returns {string} 如 '1000m' → '1 km'、'41500m' → '41.5 km'；空值返回 '-'
 */
export const formatMeters = (meters) => {
  if (meters === null || meters === undefined || meters === '') return '-'
  const num = Number(meters)
  if (Number.isNaN(num)) return '-'
  return formatKm(num / 1000)
}
