<template>
  <a-modal
    :open="open"
    title="里程明细"
    width="720px"
    :footer="null"
    :style="{ top: '12px' }"
    @cancel="emit('update:open', false)"
  >
    <a-space direction="vertical" size="small" style="width: 100%">
      <a-descriptions title="车辆信息">
        <a-descriptions-item label="车架号">{{ vehicle?.vin || '-' }}</a-descriptions-item>
        <a-descriptions-item label="车型">{{ vehicle?.modelName || '-' }}</a-descriptions-item>
        <a-descriptions-item label="门店">{{ vehicle?.storeName || '-' }}</a-descriptions-item>
      </a-descriptions>

      <div>
        <div class="section-title">每日里程</div>
        <a-table
          :columns="columns"
          :data-source="days"
          :loading="loading"
          :pagination="pagination"
          size="small"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'mileage'">
              {{ formatKm(record.mileage) }}
            </template>
          </template>
        </a-table>
      </div>

      <div>
        <div class="section-head">
          <div class="section-title">里程趋势</div>
          <a-radio-group
            v-model:value="granularity"
            button-style="solid"
            class="dim-tabs"
            size="small"
          >
            <a-radio-button
              v-for="item in GRANULARITY_OPTIONS"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </a-radio-button>
          </a-radio-group>
        </div>
        <a-range-picker
          v-model:value="range"
          class="detail-range"
          :allow-clear="false"
          @change="handleRangeChange"
        />
        <a-spin :spinning="loading">
          <chart-box :option="chartOption" height="140px" />
        </a-spin>
      </div>
    </a-space>
  </a-modal>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import dayjs from '@/utils/dayjs'
import { message } from 'ant-design-vue'
import ChartBox from '../../revenue/components/chart-box.vue'
import { GRANULARITY_OPTIONS, formatKm } from '../constants'
import { MAX_RANGE_DAYS } from '../composables/useVehicleMileage'
import { queryVehicleMileageDetail } from '../mock'
import { buildVehicleMileageOption } from '../composables/chartOptions'

const props = defineProps({
  open: { type: Boolean, default: false },
  vehicle: { type: Object, default: null },
  defaultRange: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:open'])

const columns = [
  {
    title: '日期',
    dataIndex: 'date',
    key: 'date',
    width: 120,
    // 默认按日期倒序（最新在上）；点击顺序固定为 降序 → 升序 → 取消
    defaultSortOrder: 'descend',
    sortDirections: ['descend', 'ascend'],
    sorter: (a, b) => String(a.date).localeCompare(String(b.date)),
  },
  { title: '当日里程', dataIndex: 'mileage', key: 'mileage', width: 110 },
]

const pagination = ref({
  current: 1,
  pageSize: 5,
  total: 0,
  position: ['bottomCenter'],
  // 表格为 small 尺寸，分页强制 default，保持与列表页分页样式一致
  size: 'default',
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['5', '10', '20', '50'],
  showTotal: (total) => `共 ${total} 条`,
  // 页码变化时同步回分页对象，避免 current 固定导致翻页失效
  onChange: (page, pageSize) => {
    pagination.value.current = page
    pagination.value.pageSize = pageSize
  },
})

const range = ref([])
const days = ref([])
const loading = ref(false)
// 弹窗内趋势图统计周期，默认按天
const granularity = ref('day')

const chartOption = computed(() => buildVehicleMileageOption(days.value, granularity.value))

// 最近一次合法的日期区间，跨度超限时用于回退
let lastValidRange = []

// 弹窗内日期区间变化：跨度超限直接阻断，不改区间也不发起查询
const handleRangeChange = (value) => {
  const [start, end] = value || []
  const span = Math.max(1, Math.ceil((end?.valueOf() - start?.valueOf()) / 86400000))
  if (span > MAX_RANGE_DAYS) {
    message.error(`查询跨度最多 ${MAX_RANGE_DAYS} 天（约 3 年），请缩小日期范围`)
    range.value = lastValidRange
    return
  }
  lastValidRange = value
  fetchDetail()
}

const fetchDetail = async () => {
  if (!props.vehicle) return
  loading.value = true
  try {
    const res = await queryVehicleMileageDetail({
      vehicleId: props.vehicle.id,
      range: range.value,
    })
    days.value = res.days
    pagination.value.total = res.days.length
    pagination.value.current = 1
  } finally {
    loading.value = false
  }
}

// 打开弹窗时继承列表当前区间，统计周期重置为按天
watch(
  () => props.open,
  (visible) => {
    if (!visible) return
    granularity.value = 'day'
    range.value = props.defaultRange?.length
      ? [dayjs(props.defaultRange[0]), dayjs(props.defaultRange[1])]
      : [dayjs().subtract(6, 'day').startOf('day'), dayjs().endOf('day')]
    lastValidRange = range.value
    fetchDetail()
  },
)
</script>

<style scoped>
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.section-title {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.88);
}
.section-head .section-title {
  margin-bottom: 0;
}
.detail-range {
  width: 240px;
  margin-bottom: 8px;
}
</style>
