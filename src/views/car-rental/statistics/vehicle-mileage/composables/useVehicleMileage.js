import { reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import dayjs from '@/utils/dayjs'
import { queryVehicleMileage } from '../mock'

export const resolveQuickRange = (key) => {
  const now = dayjs()
  switch (key) {
    case 'today':
      return [now.startOf('day'), now.endOf('day')]
    case 'last7':
      return [now.subtract(6, 'day').startOf('day'), now.endOf('day')]
    case 'last30':
      return [now.subtract(29, 'day').startOf('day'), now.endOf('day')]
    case 'month':
      return [now.startOf('month'), now.endOf('day')]
    case 'year':
      return [now.startOf('year'), now.endOf('day')]
    default:
      return [now.subtract(6, 'day').startOf('day'), now.endOf('day')]
  }
}

const getSpanDays = (range) => {
  const [start, end] = range || []
  if (!start || !end) return 7
  return Math.max(1, Math.ceil((end.valueOf() - start.valueOf()) / 86400000))
}

// 查询跨度上限，避免长周期全量扫描
export const MAX_RANGE_DAYS = 1100

const createEmptyStats = () => ({
  list: [],
  trend: [],
  summary: { totalMileage: 0, dailyAvg: 0, vehicleCount: 0 },
})

export const useVehicleMileage = () => {
  const queryParams = reactive({
    quick: 'last7',
    range: resolveQuickRange('last7'),
    stores: [],
    models: [],
    vin: '',
    granularity: 'day',
  })

  // 最近一次合法的日期区间，跨度超限时用于回退
  let lastValidRange = queryParams.range

  const stats = ref(createEmptyStats())
  const loading = ref(false)

  const fetchData = async () => {
    loading.value = true
    try {
      stats.value = await queryVehicleMileage({
        range: queryParams.range,
        stores: queryParams.stores,
        models: queryParams.models,
        vin: queryParams.vin,
        granularity: queryParams.granularity,
      })
    } finally {
      loading.value = false
    }
  }

  // 时间快捷项、日期区间、统计周期变化后立即查询；其余筛选项由搜索按钮触发
  const handleQuickChange = () => {
    queryParams.range = resolveQuickRange(queryParams.quick)
    lastValidRange = queryParams.range
    fetchData()
  }

  // 日期区间变化：跨度超限直接阻断，不改区间也不发起查询
  const handleRangeChange = (value) => {
    if (getSpanDays(value) > MAX_RANGE_DAYS) {
      message.error(`查询跨度最多 ${MAX_RANGE_DAYS} 天（约 3 年），请缩小日期范围`)
      queryParams.range = lastValidRange
      return
    }
    lastValidRange = value
    queryParams.quick = 'custom'
    queryParams.range = value
    fetchData()
  }

  const handleReset = () => {
    queryParams.quick = 'last7'
    queryParams.range = resolveQuickRange('last7')
    lastValidRange = queryParams.range
    queryParams.stores = []
    queryParams.models = []
    queryParams.vin = ''
    queryParams.granularity = 'day'
    fetchData()
  }

  return {
    queryParams,
    stats,
    loading,
    fetchData,
    handleQuickChange,
    handleRangeChange,
    handleReset,
  }
}
