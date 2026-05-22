/**
 * Day.js 全局配置（已加载 UTC 和时区插件）
 * @module utils/dayjs
 */

import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'

dayjs.extend(utc)
dayjs.extend(timezone)

export default dayjs
