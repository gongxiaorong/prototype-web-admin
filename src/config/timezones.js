/**
 * 时区规则配置（唯一真源）
 *
 * 数据见 ./timezones.json（以中国 & 东南亚业务时区为主）。
 * - 字段：code / name / dateCutHour / sort / status（UTC 偏移由 code 派生，不落库）
 * - 切换时区下拉仅消费 status=ENABLE 且按 utcOffset 数值升序的项（见 enabledTimezones）
 * - 同偏移内按 code 字母序兜底，保证顺序稳定
 * - 显示文案不写死中文描述，统一由 code + UTC 偏移派生，便于 i18n
 */
import timezoneConfigs from './timezones.json'

export { timezoneConfigs }

// UTC 偏移量转分钟，用于数值排序（如 '+08:00' -> 480, '-05:30' -> -330）
export const utcOffsetToMinutes = (offset) => {
  const m = /^([+-])(\d{2}):(\d{2})$/.exec(offset || '')
  if (!m) return 0
  const sign = m[1] === '-' ? -1 : 1
  return sign * (Number(m[2]) * 60 + Number(m[3]))
}

// 根据 IANA 时区编码推导当前 UTC 偏移，如 'Asia/Shanghai' -> '+08:00'
// 偏移量不落库，统一由编码派生（DST 时区取当前偏移）
export const getUtcOffset = (code) => {
  try {
    const name = new Intl.DateTimeFormat('en-US', {
      timeZone: code,
      timeZoneName: 'shortOffset',
    })
      .formatToParts(new Date())
      .find((p) => p.type === 'timeZoneName')?.value
    const m = /GMT([+-]?\d{1,2})(?::(\d{2}))?/.exec(name || '')
    if (!m) return ''
    const sign = m[1].startsWith('-') ? '-' : '+'
    const hh = m[1].replace(/^[+-]/, '').padStart(2, '0')
    const mm = m[2] || '00'
    return `${sign}${hh}:${mm}`
  } catch {
    return ''
  }
}

// 切换时区下拉消费：仅启用 + 按 UTC 偏移数值升序（同偏移按 code 字母序）
export const enabledTimezones = timezoneConfigs
  .filter((t) => t.status === 'ENABLE')
  .sort(
    (a, b) =>
      utcOffsetToMinutes(getUtcOffset(a.code)) - utcOffsetToMinutes(getUtcOffset(b.code)) ||
      a.code.localeCompare(b.code)
  )
  .map((t) => ({
    value: t.code,
    label: `${t.code} (UTC${getUtcOffset(t.code)})`,
  }))
