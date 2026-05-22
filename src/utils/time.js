/**
 * 全局统一时间工具（绑定全局时区状态）
 * @module utils/time
 */

import dayjs from './dayjs'
import { useConfigStore } from '@/stores/config'

const configStore = useConfigStore()

/**
 * UTC毫秒时间戳 → 本地格式化时间字符串
 * @param {number} timestamp - UTC毫秒时间戳
 * @param {string} [format='YYYY-MM-DD HH:mm:ss'] - 格式化模板
 * @returns {string} 本地化时区时间字符串
 */
export function formatLocalTime(timestamp, format = 'YYYY-MM-DD HH:mm:ss') {
  if (!timestamp || typeof timestamp !== 'number') return ''
  return dayjs(timestamp).tz(configStore.timezone).format(format)
}

/**
 * 前端本地时间 → UTC毫秒时间戳
 * @param {string | Date} localDate - 本地选择的时间对象/时间字符串
 * @returns {number} 标准UTC毫秒时间戳
 */
export function localToUtcTimestamp(localDate) {
  const date = dayjs(localDate)
  if (!date.isValid()) return 0
  return date.valueOf()
}

/**
 * 本地时间区间 → UTC毫秒时间戳区间
 * @param {string | Date} startDate - 本地开始时间
 * @param {string | Date} endDate - 本地结束时间
 * @returns {[number, number]} [startUtcTimestamp, endUtcTimestamp]
 */
export function getUtcTimeRange(startDate, endDate) {
  const start = localToUtcTimestamp(startDate)
  const end = localToUtcTimestamp(endDate)
  return [start, end]
}
