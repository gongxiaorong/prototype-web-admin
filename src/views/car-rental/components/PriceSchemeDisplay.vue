<template>
  <div class="price-scheme-display">
    <a-empty v-if="!rows.length" description="暂无定价" />

    <a-table
      v-else
      :columns="columns"
      :data-source="rows"
      :pagination="false"
      size="small"
      row-key="id"
      :scroll="{ x: isRto ? 1120 : 880 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'name'">
          <div class="cell-name">{{ record.name }}</div>
        </template>
        <template v-else-if="column.key === 'composition'">
          <a-tag :color="record.composition === 'fixed' ? 'blue' : 'green'">
            {{ record.compositionLabel }}
          </a-tag>
        </template>
        <template v-else-if="column.key === 'rent'">
          <div>{{ record.rentText }}</div>
          <div v-for="item in record.items" :key="item.id" class="cell-item">
            {{ item.name }}：{{ formatPrice(item.amount) }}
          </div>
        </template>
        <template v-else-if="column.key === 'status'">
          <a-tag :color="record.enabled ? 'green' : 'default'">
            {{ record.enabled ? '启用' : '停用' }}
          </a-tag>
        </template>
        <template v-else-if="column.key === 'totalPeriods'">
          {{ record.totalPeriods ? `${record.totalPeriods} 期` : '-' }}
        </template>
      </template>
    </a-table>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import {
  ENTRY_COMPOSITION_LABELS,
  PERIOD_LABELS,
  entryDurationText,
  formatPrice,
  getEntryName,
  getEntryRent,
  isItemVisible,
  normalizeEntryGroups,
  payDayText,
} from '../utils/pricing'

const props = defineProps({
  // 当前展示的业务模式：租赁 / 以租代购（由外层 a-card 页签控制）
  mode: { type: String, default: 'lease' },
  pricing: { type: Object, default: () => ({}) },
  // 兼容旧绑定：仅用于把旧结构迁移为条目
  rentalPeriod: { type: Array, default: () => [] },
})

const isRto = computed(() => props.mode === 'rentToOwn')

const leaseColumns = [
  { title: '价格', key: 'name', width: 240 },
  { title: '租赁周期', dataIndex: 'periodLabel', key: 'periodLabel', width: 100 },
  { title: '每期时长', dataIndex: 'durationText', key: 'durationText', width: 100 },
  { title: '定价方式', key: 'composition', width: 110 },
  { title: '租金（IDR）', key: 'rent', width: 240 },
  { title: '押金（IDR）', dataIndex: 'depositText', key: 'depositText', width: 160 },
  { title: '状态', key: 'status', width: 90 },
]

const rtoColumns = [
  { title: '价格', key: 'name', width: 240 },
  { title: '租赁周期', dataIndex: 'periodLabel', key: 'periodLabel', width: 100 },
  { title: '每期时长', dataIndex: 'durationText', key: 'durationText', width: 100 },
  { title: '定价方式', key: 'composition', width: 110 },
  { title: '租金（IDR）', key: 'rent', width: 240 },
  { title: '押金（IDR）', dataIndex: 'depositText', key: 'depositText', width: 160 },
  { title: '总期数', key: 'totalPeriods', width: 90 },
  { title: '尾款（IDR）', dataIndex: 'finalText', key: 'finalText', width: 140 },
  { title: '付款日', dataIndex: 'payDayText', key: 'payDayText', width: 120 },
  { title: '状态', key: 'status', width: 90 },
]

const columns = computed(() => (isRto.value ? rtoColumns : leaseColumns))

const rows = computed(() => {
  const groups = normalizeEntryGroups(props.pricing, props.rentalPeriod)
  const entries = groups[isRto.value ? 'rentToOwn' : 'lease'].entries || []
  return entries.map((entry) => ({
    id: entry.id,
    name: getEntryName(entry),
    periodLabel: PERIOD_LABELS[entry.basePeriod] || '-',
    durationText: entryDurationText(entry),
    composition: entry.composition,
    compositionLabel: ENTRY_COMPOSITION_LABELS[entry.composition] || '-',
    rent: getEntryRent(entry),
    rentText: getEntryRent(entry) == null ? '-' : formatPrice(getEntryRent(entry)),
    depositText: entry.deposit == null ? '-' : formatPrice(entry.deposit),
    items: entry.composition === 'itemized' ? (entry.items || []).filter(isItemVisible) : [],
    totalPeriods: entry.totalPeriods,
    finalText: entry.finalPayment == null ? '-' : formatPrice(entry.finalPayment),
    payDayText: payDayText(entry.payDayOffset, entry.duration),
    enabled: entry.enabled,
  }))
})
</script>

<style scoped>
.cell-name {
  font-weight: 600;
}
.cell-item {
  margin-top: 2px;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
  white-space: nowrap;
}
</style>
