<template>
  <a-spin :spinning="loading" tip="加载中">
    <div class="page-container p-5 revenue-statistics">
      <a-card title="营收统计" class="mb-4">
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
              <a-form-item label="统计周期">
                <a-radio-group v-model:value="queryParams.granularity">
                  <template v-for="item in GRANULARITY_OPTIONS" :key="item.value">
                    <a-tooltip
                      :title="availableGranularities.includes(item.value) ? '' : item.disabledTip"
                    >
                      <a-radio-button
                        :value="item.value"
                        :disabled="!availableGranularities.includes(item.value)"
                      >
                        {{ item.label }}
                      </a-radio-button>
                    </a-tooltip>
                  </template>
                </a-radio-group>
              </a-form-item>
            </a-col>
            <a-col :xs="24" :sm="12" :lg="6">
              <a-form-item label="门店">
                <a-select
                  v-model:value="queryParams.stores"
                  mode="multiple"
                  allow-clear
                  placeholder="全部"
                  :options="storeOptions"
                  :max-tag-count="1"
                />
              </a-form-item>
            </a-col>
            <a-col :xs="24" :sm="12" :lg="6">
              <a-form-item label="产品类型">
                <a-select
                  v-model:value="queryParams.productTypes"
                  mode="multiple"
                  allow-clear
                  placeholder="全部"
                  :options="PRODUCT_TYPE_OPTIONS"
                />
              </a-form-item>
            </a-col>
            <a-col :xs="24" :sm="12" :lg="6">
              <a-form-item label="业务类型">
                <a-select
                  v-model:value="queryParams.businessTypes"
                  mode="multiple"
                  allow-clear
                  placeholder="全部"
                  :options="BUSINESS_TYPE_OPTIONS"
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

      <div>
        <a-card v-for="group in metricGroups" :key="group.title" :title="group.title" class="mb-4">
          <template v-if="group.desc" #extra>
            <span class="chart-extra group-note">{{ group.desc }}</span>
          </template>
          <a-row :gutter="16" class="metric-row">
            <a-col v-for="item in group.items" :key="item.title" :xs="24" :sm="12">
              <a-card size="small" :bordered="false" class="metric-card">
                <div class="metric-title">{{ item.title }}</div>
                <div class="metric-tip">{{ item.tip }}</div>
                <div class="metric-value">
                  {{ item.money ? formatAmount(item.value) : `${item.value.toLocaleString()} 单` }}
                </div>
                <div class="metric-compare">
                  <a-tooltip title="对比上一等长周期">
                    <span class="compare-label">环比</span>
                  </a-tooltip>
                  <span :class="['compare-value', `compare-${item.compare.dir}`]">
                    <template v-if="item.compare.dir !== 'flat'">
                      {{ item.compare.dir === 'up' ? '↑' : '↓' }}
                    </template>
                    {{ item.compare.text }}
                  </span>
                </div>
              </a-card>
            </a-col>
          </a-row>
        </a-card>

        <a-row :gutter="16" class="mb-4">
          <a-col :xs="24" :lg="16">
            <a-card title="营收趋势" class="chart-card">
              <chart-box :option="trendOption" height="320px" />
            </a-card>
          </a-col>
          <a-col :xs="24" :lg="8">
            <a-card title="营收占比" class="chart-card">
              <template #extra>
                <a-radio-group v-model:value="shareDimension" button-style="solid" class="dim-tabs">
                  <a-radio-button
                    v-for="item in DIMENSION_OPTIONS"
                    :key="item.value"
                    :value="item.value"
                  >
                    {{ item.label }}
                  </a-radio-button>
                </a-radio-group>
              </template>
              <chart-box :option="shareOption" height="320px" />
            </a-card>
          </a-col>
        </a-row>

        <a-card title="分组汇总">
          <template #extra>
            <a-radio-group v-model:value="dimension" button-style="solid" class="dim-tabs">
              <a-radio-button
                v-for="item in DIMENSION_OPTIONS"
                :key="item.value"
                :value="item.value"
              >
                {{ item.label }}
              </a-radio-button>
            </a-radio-group>
          </template>
          <a-table
            :columns="tableColumns"
            :data-source="tableRows"
            :pagination="false"
            :scroll="{ x: 1250 }"
            :locale="{ emptyText: '当前筛选条件下暂无数据' }"
            size="middle"
          >
            <template #bodyCell="{ column, record, index }">
              <template v-if="column.key === 'index'">
                <span class="num">{{ index + 1 }}</span>
              </template>
              <template v-else-if="column.key === 'name'">
                <a-tooltip :title="record.name">
                  <span class="name-cell">{{ record.name }}</span>
                </a-tooltip>
              </template>
              <template v-else-if="moneyKeys.includes(column.key)">
                <span class="num">{{ formatAmount(record[column.key]) }}</span>
              </template>
              <template v-else-if="column.key === 'paymentCount'">
                <span class="num">{{ record.paymentCount.toLocaleString() }}</span>
                <span v-if="orderSubText(record)" class="order-renewal">
                  {{ orderSubText(record) }}
                </span>
              </template>
            </template>
            <template #summary>
              <a-table-summary-row>
                <a-table-summary-cell align="center">-</a-table-summary-cell>
                <a-table-summary-cell>合计</a-table-summary-cell>
                <a-table-summary-cell align="right">
                  <span class="num">{{ formatAmount(stats.summary.rentReceived) }}</span>
                </a-table-summary-cell>
                <a-table-summary-cell align="right">
                  <span class="num">{{ formatAmount(stats.summary.rentRefund) }}</span>
                </a-table-summary-cell>
                <a-table-summary-cell align="right">
                  <span class="num">{{ formatAmount(stats.summary.rentNet) }}</span>
                </a-table-summary-cell>
                <a-table-summary-cell align="right">
                  <span class="num">{{ formatAmount(stats.summary.depositReceived) }}</span>
                </a-table-summary-cell>
                <a-table-summary-cell align="right">
                  <span class="num">{{ formatAmount(stats.summary.depositRefund) }}</span>
                </a-table-summary-cell>
                <a-table-summary-cell align="right">
                  <span class="num">{{ formatAmount(stats.summary.depositNet) }}</span>
                </a-table-summary-cell>
                <a-table-summary-cell align="right">
                  <span class="num">{{ stats.summary.paymentCount.toLocaleString() }}</span>
                  <span v-if="orderSubText(stats.summary)" class="order-renewal">
                    {{ orderSubText(stats.summary) }}
                  </span>
                </a-table-summary-cell>
              </a-table-summary-row>
            </template>
          </a-table>
        </a-card>
      </div>
    </div>
  </a-spin>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { formatAmount } from '@/utils/utils'
import ChartBox from '../components/chart-box.vue'
import {
  BUSINESS_TYPE_OPTIONS,
  DIMENSION_OPTIONS,
  PRODUCT_TYPE_OPTIONS,
  STORE_OPTIONS,
} from '../constants'
import { GRANULARITY_OPTIONS, QUICK_OPTIONS, useRevenueStats } from '../composables/useRevenueStats'
import { buildShareOption, buildTrendOption } from '../composables/chartOptions'

const storeOptions = STORE_OPTIONS.map((name) => ({ label: name, value: name }))

const moneyKeys = [
  'rentReceived',
  'rentRefund',
  'rentNet',
  'depositReceived',
  'depositRefund',
  'depositNet',
]

const {
  queryParams,
  stats,
  loading,
  dimension,
  shareDimension,
  availableGranularities,
  fetchData,
  handleQuickChange,
  handleRangeChange,
  handleReset,
} = useRevenueStats()

const dimensionLabel = computed(
  () => DIMENSION_OPTIONS.find((item) => item.value === dimension.value)?.label || '分组',
)

const calcCompare = (current, previous) => {
  if (!previous) return { dir: 'flat', text: '-' }
  const percent = ((current - previous) / Math.abs(previous)) * 100
  if (Math.abs(percent) < 0.05) return { dir: 'flat', text: '0%' }
  return {
    dir: percent > 0 ? 'up' : 'down',
    text: `${Math.abs(percent).toFixed(1)}%`,
  }
}

// 支付单数：同一订单同时点的扣款（含租金 + 押金）算 1 单
const orderSubText = (summary) => {
  const parts = []
  if (summary.renewalCount) parts.push(`含续租 ${summary.renewalCount} 单`)
  if (summary.installmentCount) parts.push(`含期单 ${summary.installmentCount} 单`)
  return parts.join(' · ')
}

const metricGroups = computed(() => {
  const current = stats.value.summary
  const previous = stats.value.previous
  return [
    {
      title: '租金营收',
      desc: '营收不含押金；按支付 / 退款发生时间统计',
      items: [
        {
          title: '实收租金',
          value: current.rentReceived,
          money: true,
          compare: calcCompare(current.rentReceived, previous.rentReceived),
        },
        {
          title: '租金退款',
          value: current.rentRefund,
          money: true,
          compare: calcCompare(current.rentRefund, previous.rentRefund),
        },
        {
          title: '净营收',
          value: current.rentNet,
          money: true,
          tip: '净营收 = 实收租金 − 租金退款',
          compare: calcCompare(current.rentNet, previous.rentNet),
        },
        {
          title: '赠送抵扣',
          value: current.giftDeduct,
          money: true,
          tip: '以赠送余额支付的租金',
          compare: calcCompare(current.giftDeduct, previous.giftDeduct),
        },
        {
          title: '实际收款',
          value: current.rentReal,
          money: true,
          tip: '实际收款 = 净营收 − 赠送抵扣',
          compare: calcCompare(current.rentReal, previous.rentReal),
        },
        {
          title: '支付单数',
          value: current.paymentCount,
          money: false,
          tip: orderSubText(current),
          compare: calcCompare(current.paymentCount, previous.paymentCount),
        },
      ],
    },
    {
      title: '押金',
      items: [
        {
          title: '实收押金',
          value: current.depositReceived,
          money: true,
          compare: calcCompare(current.depositReceived, previous.depositReceived),
        },
        {
          title: '押金退款',
          value: current.depositRefund,
          money: true,
          compare: calcCompare(current.depositRefund, previous.depositRefund),
        },
        {
          title: '押金净额',
          value: current.depositNet,
          money: true,
          tip: '押金净额 = 实收押金 − 押金退款',
          compare: calcCompare(current.depositNet, previous.depositNet),
        },
        {
          title: '押金赠送抵扣',
          value: current.depositGiftDeduct,
          money: true,
          tip: '以赠送余额支付的押金',
          compare: calcCompare(current.depositGiftDeduct, previous.depositGiftDeduct),
        },
        {
          title: '押金实际收款',
          value: current.depositReal,
          money: true,
          tip: '押金实际收款 = 押金净额 − 押金赠送抵扣',
          compare: calcCompare(current.depositReal, previous.depositReal),
        },
      ],
    },
  ]
})

const trendOption = computed(() => buildTrendOption(stats.value.trend))

// 占比图独立维度控制，不与分组汇总联动
const shareOption = computed(() => buildShareOption(stats.value.groups[shareDimension.value] || []))

const tableRows = computed(() => stats.value.groups[dimension.value] || [])

const tableColumns = computed(() => [
  { title: '序号', key: 'index', width: 70, align: 'center' },
  { title: dimensionLabel.value, dataIndex: 'name', key: 'name', width: 160 },
  { title: '实收租金', dataIndex: 'rentReceived', key: 'rentReceived', align: 'right', width: 150 },
  { title: '租金退款', dataIndex: 'rentRefund', key: 'rentRefund', align: 'right', width: 150 },
  { title: '净营收', dataIndex: 'rentNet', key: 'rentNet', align: 'right', width: 150 },
  {
    title: '实收押金',
    dataIndex: 'depositReceived',
    key: 'depositReceived',
    align: 'right',
    width: 150,
  },
  {
    title: '押金退款',
    dataIndex: 'depositRefund',
    key: 'depositRefund',
    align: 'right',
    width: 150,
  },
  {
    title: '押金净额',
    dataIndex: 'depositNet',
    key: 'depositNet',
    align: 'right',
    width: 150,
  },
  {
    title: '支付单数',
    dataIndex: 'paymentCount',
    key: 'paymentCount',
    align: 'right',
    width: 140,
  },
])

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
.metric-row {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
}
.metric-row > .ant-col {
  display: flex;
  min-width: 0;
}
/* 桌面端同组卡片等宽排一行（张数不固定，用 flex 均分） */
@media (min-width: 992px) {
  .metric-row {
    flex-wrap: nowrap;
  }
  .metric-row > .ant-col {
    flex: 1 1 0;
    max-width: none;
  }
}
.metric-card {
  width: 100%;
  background: #fafafa;
  border-radius: 8px;
  min-height: 106px;
  transition: box-shadow 0.2s;
}
.metric-card :deep(.ant-card-body) {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.metric-card:hover {
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
}
.metric-title {
  font-size: 16px;
  font-weight: 400;
  color: rgba(0, 0, 0, 0.88);
}
.metric-tip {
  margin-top: 2px;
  min-height: 18px;
  font-size: 11px;
  line-height: 16px;
  color: #a6a6a6;
}
.metric-value {
  font-size: 22px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.88);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.metric-compare {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
  font-size: 12px;
}
.compare-label {
  color: #bfbfbf;
}
.compare-up {
  color: #52c41a;
}
.compare-down {
  color: #cf1322;
}
.compare-flat {
  color: #8c8c8c;
}
.chart-card {
  height: 100%;
}
.dim-tabs :deep(.ant-radio-button-wrapper) {
  padding-inline: 8px;
}
.chart-extra {
  font-size: 12px;
  color: #8c8c8c;
}
.group-note {
  display: inline-block;
  max-width: 560px;
  text-align: right;
  line-height: 20px;
}
.num {
  font-variant-numeric: tabular-nums;
}
.name-cell {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: bottom;
}
.order-renewal {
  display: block;
  font-size: 11px;
  line-height: 16px;
  color: #a6a6a6;
}
.revenue-statistics :deep(.ant-table-summary td) {
  background: #fafafa;
  font-weight: 600;
}
@media (max-width: 768px) {
  .revenue-statistics :deep(.ant-card-head-wrapper) {
    flex-wrap: wrap;
    padding-bottom: 8px;
  }
  .revenue-statistics :deep(.ant-card-extra) {
    width: 100%;
    margin-left: 0;
    padding-top: 8px;
  }
  .range-row {
    justify-content: flex-start;
  }
  .group-note {
    max-width: 100%;
    text-align: left;
  }
  .range-picker {
    width: 100%;
  }
  .metric-value {
    font-size: 18px;
  }
}
</style>
