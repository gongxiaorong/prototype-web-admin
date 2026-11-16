<template>
  <a-card
    class="price-compare"
    :tab-list="tabList"
    :active-tab-key="tab"
    :bordered="false"
    @tab-change="(key) => (tab = key)"
  >
    <a-table
      :columns="columns"
      :data-source="rows"
      :pagination="false"
      size="small"
      row-key="key"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'label'">
          {{ record.label }}
        </template>
        <template v-else-if="column.key === 'before' || column.key === 'after'">
          <div v-if="record[column.key]" class="compare-cell">
            <div>启用状态：{{ record[column.key].enabled ? '开启' : '关闭' }}</div>
            <div v-if="record[column.key].mode">
              计费方式：{{ PRICING_MODE_LABELS[record[column.key].mode] }}
            </div>
            <div v-if="record[column.key].totalPeriods != null">
              总期数：{{ record[column.key].totalPeriods }} 期
            </div>
            <div>租金：{{ formatPrice(record[column.key].rent ?? 0) }}</div>
            <div v-if="record[column.key].items.length" class="compare-items">
              <div v-for="item in record[column.key].items" :key="item.id" class="compare-item">
                {{ item.name }}：{{ formatPrice(item.amount) }}
              </div>
            </div>
            <div>押金：{{ formatPrice(record[column.key].deposit ?? 0) }}</div>
          </div>
          <span v-else>-</span>
        </template>
      </template>
    </a-table>
  </a-card>
</template>

<script setup>
import { ref, computed } from 'vue'
import {
  PERIOD_KEYS,
  RTO_PERIOD_KEYS,
  PERIOD_LABELS,
  PRICING_MODE_LABELS,
  formatPrice,
} from '../utils/pricing'

const props = defineProps({
  before: { type: Object, default: null },
  after: { type: Object, default: null },
})

const columns = [
  { title: '租赁周期', dataIndex: 'label', key: 'label', width: 120 },
  { title: '变更前', key: 'before' },
  { title: '变更后', key: 'after' },
]

const tabList = [
  { key: 'lease', tab: '租赁' },
  { key: 'rentToOwn', tab: '以租代购' },
]

// 单个方案快照：整体快照缺失返回 null；关闭的方案同样展示启用状态与残留数据
// 租赁取 pricing[key]，以租代购取 pricing.rto.periods[key]（含总期数）
const buildCell = (snapshot, key, isRto) => {
  if (!snapshot) return null
  const enabled = !!snapshot.rentalPeriod?.includes(key)
  const period = isRto ? snapshot.pricing?.rto?.periods?.[key] : snapshot.pricing?.[key]
  const mode = period?.mode === 'unified' ? 'unified' : period ? 'detail' : null
  const items = mode === 'detail' ? period?.items || [] : []
  return {
    enabled,
    mode,
    totalPeriods: isRto ? (period?.totalPeriods ?? null) : null,
    rent:
      mode === 'unified'
        ? (period?.price ?? null)
        : items.length
          ? items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
          : null,
    deposit: period?.deposit ?? null,
    items,
  }
}

const buildRows = (isRto) =>
  (isRto ? RTO_PERIOD_KEYS : PERIOD_KEYS).map((key) => ({
    key,
    label: PERIOD_LABELS[key],
    before: buildCell(props.before, key, isRto),
    after: buildCell(props.after, key, isRto),
  })).filter((row) => row.before || row.after)

const leaseRows = computed(() => buildRows(false))
const rtoRows = computed(() => buildRows(true))

// 默认展示有变更内容的业务模式
const tab = ref(leaseRows.value.length ? 'lease' : 'rentToOwn')
const rows = computed(() => (tab.value === 'lease' ? leaseRows.value : rtoRows.value))
</script>

<style scoped>
.price-compare :deep(.ant-card-head) {
  padding: 0;
  min-height: 40px;
}
.price-compare :deep(.ant-card-body) {
  padding: 12px 0 0;
}
.compare-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.compare-items {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 2px 0 2px 12px;
}
.compare-item {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
  white-space: nowrap;
}
</style>
