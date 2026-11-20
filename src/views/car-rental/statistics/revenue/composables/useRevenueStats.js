import { reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import dayjs from '@/utils/dayjs'
import { queryRevenueStats } from '../mock'

export const QUICK_OPTIONS = [
  { value: 'today', label: '今天' },
  { value: 'last7', label: '近7天' },
  { value: 'last30', label: '近30天' },
  { value: 'month', label: '本月' },
  { value: 'year', label: '本年' },
]

// 统计周期：仅控制营收趋势图分桶，不做跨度限制
export const GRANULARITY_OPTIONS = [
  { value: 'day', label: '按天' },
  { value: 'month', label: '按月' },
  { value: 'year', label: '按年' },
]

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
      return [now.subtract(29, 'day').startOf('day'), now.endOf('day')]
  }
}

const getSpanDays = (range) => {
  const [start, end] = range || []
  if (!start || !end) return 30
  const days = Math.ceil((end.valueOf() - start.valueOf()) / 86400000)
  return Math.max(1, days)
}

// 查询跨度上限：与「按月」上限一致（约 3 年），避免长周期全量扫描
export const MAX_RANGE_DAYS = 1100

// 超出上限时收敛到最近 1100 天，并提示用户
const clampRange = (range) => {
  if (getSpanDays(range) <= MAX_RANGE_DAYS) return range
  const end = range[1]
  message.warning(`查询跨度最多 ${MAX_RANGE_DAYS} 天（约 3 年），已自动调整为最近 ${MAX_RANGE_DAYS} 天`)
  return [end.subtract(MAX_RANGE_DAYS - 1, 'day').startOf('day'), end.endOf('day')]
}

const emptySummary = () => ({
  rentReceived: 0,
  rentRefund: 0,
  rentNet: 0,
  depositReceived: 0,
  depositRefund: 0,
  depositNet: 0,
  paymentCount: 0,
  renewalCount: 0,
  installmentCount: 0,
})

const createEmptyStats = () => ({
  summary: emptySummary(),
  trend: [],
  groups: { store: [], product: [], channel: [], business: [] },
})

export const useRevenueStats = () => {
  const queryParams = reactive({
    quick: 'last30',
    range: resolveQuickRange('last30'),
    stores: [],
    productTypes: [],
    businessTypes: [],
    // 资金口径：platform 平台收款 / offline 线下 / gift 赠送（空数组 = 全部）
    fundSources: [],
    granularity: 'day',
  })

  const stats = ref(createEmptyStats())
  const loading = ref(false)
  const dimension = ref('store')
  // 营收占比与分组汇总各自独立控制，不联动
  const shareDimension = ref('store')

  const fetchData = async () => {
    loading.value = true
    try {
      stats.value = await queryRevenueStats({
        range: queryParams.range,
        stores: queryParams.stores,
        productTypes: queryParams.productTypes,
        businessTypes: queryParams.businessTypes,
        fundSources: queryParams.fundSources,
        granularity: queryParams.granularity,
      })
    } finally {
      loading.value = false
    }
  }

  // 时间快捷项、日期区间变化后立即查询；其余筛选项由页面搜索按钮触发
  const handleQuickChange = () => {
    queryParams.range = resolveQuickRange(queryParams.quick)
    fetchData()
  }

  const handleRangeChange = (value) => {
    queryParams.quick = 'custom'
    queryParams.range = clampRange(value)
    fetchData()
  }

  const handleReset = () => {
    queryParams.quick = 'last30'
    queryParams.range = resolveQuickRange('last30')
    queryParams.stores = []
    queryParams.productTypes = []
    queryParams.businessTypes = []
    queryParams.fundSources = []
    queryParams.granularity = 'day'
    dimension.value = 'store'
    shareDimension.value = 'store'
    fetchData()
  }

  return {
    queryParams,
    stats,
    loading,
    dimension,
    shareDimension,
    fetchData,
    handleQuickChange,
    handleRangeChange,
    handleReset,
  }
}
