<template>
  <a-spin :spinning="loading" tip="加载中">
    <div class="page-list p-5 vehicle-mileage">
      <a-card title="车辆里程" class="mb-4">
        <template #extra>
          <div class="range-row">
            <a-radio-group
              v-model:value="queryParams.quick"
              button-style="solid"
              @change="handleQuickChange"
            >
              <a-radio-button v-for="item in QUICK_OPTIONS" :key="item.value" :value="item.value">
                {{ item.label }}
              </a-radio-button>
            </a-radio-group>
            <a-range-picker
              v-model:value="queryParams.range"
              class="range-picker"
              :allow-clear="false"
              @change="handleRangeChange"
            />
          </div>
        </template>

        <a-form>
          <a-row :gutter="16">
            <a-col :xs="24" :sm="12" :lg="6">
              <a-form-item label="门店">
                <a-select
                  v-model:value="queryParams.stores"
                  mode="multiple"
                  allow-clear
                  placeholder="全部"
                  :options="storeOptions"
                />
              </a-form-item>
            </a-col>
            <a-col :xs="24" :sm="12" :lg="6">
              <a-form-item label="车型">
                <a-select
                  v-model:value="queryParams.models"
                  mode="multiple"
                  allow-clear
                  placeholder="全部"
                  :options="modelOptions"
                />
              </a-form-item>
            </a-col>
            <a-col :xs="24" :sm="12" :lg="6">
              <a-form-item label="车架号">
                <a-input
                  v-model:value="queryParams.vin"
                  allow-clear
                  placeholder="请输入车架号"
                />
              </a-form-item>
            </a-col>
          </a-row>
          <a-row justify="end">
            <a-col>
              <a-space>
                <a-button type="primary" @click="fetchData">查询</a-button>
                <a-button @click="handleReset">重置</a-button>
              </a-space>
            </a-col>
          </a-row>
        </a-form>
      </a-card>

      <a-card title="里程明细" class="mb-4">
        <a-table
          :columns="columns"
          :data-source="stats.list"
          :pagination="pagination"
          :scroll="{ x: 1060 }"
          :locale="{ emptyText: '当前筛选条件下暂无数据' }"
        >
          <template #bodyCell="{ column, record, index }">
            <template v-if="column.key === 'index'">
              <span class="num">{{ (pagination.current - 1) * pagination.pageSize + index + 1 }}</span>
            </template>
            <template v-else-if="column.key === 'totalMileage'">
              <span class="num">{{ formatKm(record.totalMileage) }}</span>
            </template>
            <template v-else-if="column.key === 'dailyAvg'">
              <span class="num">{{ formatKm(record.dailyAvg) }}</span>
            </template>
            <template v-else-if="column.key === 'reportedDays'">
              <span class="num">{{ record.reportedDays }} 天</span>
            </template>
            <template v-else-if="column.key === 'action'">
              <a @click="openDetail(record)">详情</a>
            </template>
          </template>
          <template #summary>
            <a-table-summary-row>
              <a-table-summary-cell align="center">-</a-table-summary-cell>
              <a-table-summary-cell>
                合计（{{ stats.summary.vehicleCount }} 辆）
              </a-table-summary-cell>
              <a-table-summary-cell />
              <a-table-summary-cell />
              <a-table-summary-cell align="right">
                <span class="num">{{ formatKm(stats.summary.totalMileage) }}</span>
              </a-table-summary-cell>
              <a-table-summary-cell align="right">
                <span class="num">{{ formatKm(stats.summary.dailyAvg) }}</span>
              </a-table-summary-cell>
              <a-table-summary-cell />
              <a-table-summary-cell />
            </a-table-summary-row>
          </template>
        </a-table>
      </a-card>

      <a-card title="里程趋势">
        <template #extra>
          <a-radio-group
            v-model:value="queryParams.granularity"
            button-style="solid"
            class="dim-tabs"
            @change="fetchData"
          >
            <a-radio-button v-for="item in GRANULARITY_OPTIONS" :key="item.value" :value="item.value">
              {{ item.label }}
            </a-radio-button>
          </a-radio-group>
        </template>
        <chart-box :option="trendOption" height="320px" />
      </a-card>

      <vehicle-mileage-detail
        v-model:open="detailOpen"
        :vehicle="currentVehicle"
        :default-range="queryParams.range"
      />
    </div>
  </a-spin>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import ChartBox from '../../revenue/components/chart-box.vue'
import VehicleMileageDetail from '../components/vehicle-mileage-detail.vue'
import { GRANULARITY_OPTIONS, MODEL_OPTIONS, QUICK_OPTIONS, STORE_OPTIONS, formatKm } from '../constants'
import { useVehicleMileage } from '../composables/useVehicleMileage'
import { buildMileageTrendOption } from '../composables/chartOptions'

const storeOptions = STORE_OPTIONS.map((name) => ({ label: name, value: name }))
const modelOptions = MODEL_OPTIONS.map((name) => ({ label: name, value: name }))

const { queryParams, stats, loading, fetchData, handleQuickChange, handleRangeChange, handleReset } =
  useVehicleMileage()

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
  // 页码变化时同步回分页对象，避免 current 固定导致翻页失效
  onChange: (page, pageSize) => {
    pagination.value.current = page
    pagination.value.pageSize = pageSize
  },
})

const columns = [
  { title: '序号', key: 'index', width: 70, align: 'center' },
  { title: '车架号', dataIndex: 'vin', key: 'vin', width: 200 },
  { title: '车型', dataIndex: 'modelName', key: 'modelName', width: 160 },
  { title: '门店', dataIndex: 'storeName', key: 'storeName', width: 120 },
  {
    title: '区间总里程',
    dataIndex: 'totalMileage',
    key: 'totalMileage',
    width: 130,
    align: 'right',
    // 默认按区间总里程倒序；点击顺序固定为 降序 → 升序 → 取消，避免首次点击变回「未排序」
    defaultSortOrder: 'descend',
    sortDirections: ['descend', 'ascend'],
    sorter: (a, b) => a.totalMileage - b.totalMileage,
  },
  { title: '日均里程', dataIndex: 'dailyAvg', key: 'dailyAvg', width: 120, align: 'right' },
  { title: '有数据天数', dataIndex: 'reportedDays', key: 'reportedDays', width: 120, align: 'right' },
  { title: '操作', key: 'action', width: 100, fixed: 'right' },
]

const trendOption = computed(() => buildMileageTrendOption(stats.value.trend))

const detailOpen = ref(false)
const currentVehicle = ref(null)

const openDetail = (record) => {
  currentVehicle.value = record
  detailOpen.value = true
}

// 列表数据变化时同步分页总数，并回到第一页
watch(
  () => stats.value.list,
  (list) => {
    pagination.value.total = list.length
    pagination.value.current = 1
  },
)

onMounted(fetchData)
</script>

<style scoped>
.range-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: flex-end;
}
.range-picker {
  width: 240px;
}
.dim-tabs :deep(.ant-radio-button-wrapper) {
  padding-inline: 8px;
}
.num {
  font-variant-numeric: tabular-nums;
}
.vehicle-mileage :deep(.ant-table-summary td) {
  background: #fafafa;
  font-weight: 600;
}
@media (max-width: 768px) {
  .vehicle-mileage :deep(.ant-card-head-wrapper) {
    flex-wrap: wrap;
    padding-bottom: 8px;
  }
  .vehicle-mileage :deep(.ant-card-extra) {
    width: 100%;
    margin-left: 0;
    padding-top: 8px;
  }
  .range-row {
    justify-content: flex-start;
  }
  .range-picker {
    width: 100%;
  }
}
</style>
