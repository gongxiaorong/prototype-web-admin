<template>
  <a-card
    class="price-compare"
    :tab-list="tabList"
    :active-tab-key="tab"
    :bordered="false"
    @tab-change="(key) => (tab = key)"
  >
    <a-empty v-if="!rows.length" description="无变更内容（仅启用状态或排序变化）" />
    <a-table
      v-else
      :columns="columns"
      :data-source="rows"
      :pagination="false"
      size="small"
      row-key="key"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'label'">{{ record.label }}</template>
        <template v-else-if="column.key === 'before' || column.key === 'after'">
          <div v-if="record[column.key]" class="compare-cell">
            <div>状态：{{ record[column.key].statusText }}</div>
            <div>定价方式：{{ record[column.key].compositionLabel }}</div>
            <div v-if="record[column.key].totalPeriods != null">
              总期数：{{ record[column.key].totalPeriods }} 期
            </div>
            <div>租金：{{ record[column.key].rentText }}</div>
            <div v-if="record[column.key].items.length" class="compare-items">
              <div v-for="item in record[column.key].items" :key="item.id" class="compare-item">
                {{ item.name }}：{{ formatPrice(item.amount) }}
              </div>
            </div>
            <div>押金：{{ record[column.key].depositText }}</div>
            <div v-if="record[column.key].payDay">付款日：{{ record[column.key].payDay }}</div>
          </div>
          <span v-else>-</span>
        </template>
      </template>
    </a-table>
  </a-card>
</template>

<script setup>
import { computed, ref } from 'vue'
import {
  ENTRY_COMPOSITION_LABELS,
  PERIOD_LABELS,
  entryDurationText,
  entryUniqueKey,
  formatPrice,
  getEntryRent,
  isItemVisible,
  normalizeEntryGroups,
  payDayText,
} from '../utils/pricing'

const props = defineProps({
  before: { type: Object, default: null },
  after: { type: Object, default: null },
})

const columns = [
  { title: '价格', dataIndex: 'label', key: 'label', width: 260 },
  { title: '变更前', key: 'before' },
  { title: '变更后', key: 'after' },
]

const tabList = [
  { key: 'lease', tab: '租赁' },
  { key: 'rentToOwn', tab: '以租代购' },
]

// 快照 → 条目（同时兼容旧结构与新结构快照）
const entriesOfSnapshot = (snapshot, mode) => {
  if (!snapshot) return []
  const groups = normalizeEntryGroups(snapshot.pricing, snapshot.rentalPeriod)
  return groups[mode]?.entries || []
}

const buildCell = (entry) => {
  if (!entry) return null
  const rent = getEntryRent(entry)
  return {
    statusText: entry.enabled ? '启用' : '停用',
    compositionLabel: ENTRY_COMPOSITION_LABELS[entry.composition] || '-',
    totalPeriods: entry.totalPeriods ?? null,
    rentText: rent == null ? '-' : formatPrice(rent),
    items: entry.composition === 'itemized' ? (entry.items || []).filter(isItemVisible) : [],
    depositText: entry.deposit == null ? '-' : formatPrice(entry.deposit),
    payDay: entry.totalPeriods ? payDayText(entry.payDayOffset, entry.duration) : '',
  }
}

const buildRows = (mode) => {
  const before = entriesOfSnapshot(props.before, mode)
  const after = entriesOfSnapshot(props.after, mode)
  const keys = []
  const pick = (list) =>
    list.reduce((map, entry) => {
      const key = entryUniqueKey(entry)
      if (!keys.includes(key)) keys.push(key)
      map[key] = entry
      return map
    }, {})
  const beforeMap = pick(before)
  const afterMap = pick(after)
  return keys
    .map((key) => {
      const source = afterMap[key] || beforeMap[key]
      return {
        key,
        label: `${PERIOD_LABELS[source.basePeriod] || '-'} · ${entryDurationText(source)}${
          Number(source.totalPeriods) > 0 ? ` · ${source.totalPeriods} 期` : ''
        }`,
        before: buildCell(beforeMap[key]),
        after: buildCell(afterMap[key]),
      }
    })
    .filter((row) => row.before || row.after)
}

const leaseRows = computed(() => buildRows('lease'))
const rtoRows = computed(() => buildRows('rentToOwn'))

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
