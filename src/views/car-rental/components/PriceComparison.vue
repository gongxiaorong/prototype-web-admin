<template>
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
</template>

<script setup>
import { computed } from 'vue'
import {
  PERIOD_KEYS,
  PERIOD_LABELS,
  PRICING_MODE_LABELS,
  formatPrice,
  getPeriodMode,
} from '../utils/pricing'

const props = defineProps({
  before: { type: Object, default: null },
  after: { type: Object, default: null },
})

const columns = [
  { title: '租赁方案', dataIndex: 'label', key: 'label', width: 100 },
  { title: '变更前', key: 'before' },
  { title: '变更后', key: 'after' },
]

// 单个方案快照：整体快照缺失返回 null；关闭的方案同样展示启用状态与残留数据
const buildCell = (snapshot, key) => {
  if (!snapshot) return null
  const enabled = !!snapshot.rentalPeriod?.includes(key)
  const period = snapshot.pricing?.[key] || null
  const mode = period ? getPeriodMode({ pricing: snapshot.pricing }, key) : null
  const items = mode === 'detail' ? period?.items || [] : []
  return {
    enabled,
    mode,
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

const rows = computed(() =>
  PERIOD_KEYS.map((key) => ({
    key,
    label: PERIOD_LABELS[key],
    before: buildCell(props.before, key),
    after: buildCell(props.after, key),
  })).filter((row) => row.before || row.after),
)
</script>

<style scoped>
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
