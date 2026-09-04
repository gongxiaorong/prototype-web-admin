// 时区列表重构为单一真源（见 ./timezones.js），此处仅做兼容导出
import { timezoneConfigs, enabledTimezones, getUtcOffset } from './timezones'

// 全量（含禁用），兼容 stores/config 的 currentTimezoneLabel 查找
// UTC 偏移量不落库，统一由 code 派生
export const timezoneList = timezoneConfigs.map((t) => ({
  value: t.code,
  label: `${t.code} (UTC${getUtcOffset(t.code)})`,
}))

// 切换时区下拉消费（仅启用 + 排序）
export { enabledTimezones }

export const localeList = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'zh-TW', label: '繁体中文' },
  { value: 'en-US', label: 'English' },
]

export const DEFAULT_TIMEZONE = 'Asia/Shanghai'
export const DEFAULT_LOCALE = 'zh-CN'
