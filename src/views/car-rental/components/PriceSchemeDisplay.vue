<template>
  <div class="price-scheme-display">
    <a-table
      :columns="columns"
      :data-source="rows"
      :pagination="false"
      size="small"
      row-key="key"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'enabled'">
          <a-tag :color="record.enabled ? 'green' : 'default'">
            {{ record.enabled ? '开启' : '关闭' }}
          </a-tag>
        </template>
        <template v-else-if="column.key === 'mode'">
          <a-tag v-if="record.mode" :color="record.mode === 'unified' ? 'blue' : 'green'">
            {{ PRICING_MODE_LABELS[record.mode] }}
          </a-tag>
          <span v-else>-</span>
        </template>
        <template v-else-if="column.key === 'rent'">
          <div>{{ formatPrice(record.rent ?? 0) }}</div>
          <div v-for="item in record.items" :key="item.id" class="rent-breakdown-item">
            {{ item.name }}：{{ formatPrice(item.amount) }}
          </div>
        </template>
        <template v-else-if="column.key === 'deposit'">
          {{ formatPrice(record.deposit ?? 0) }}
        </template>
        <template v-else-if="column.key === 'days'">
          {{ record.days ?? '-' }}
        </template>
      </template>
    </a-table>
  </div>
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
  rentalPeriod: { type: Array, default: () => [] },
  pricing: { type: Object, default: () => ({}) },
})

const columns = [
  { title: '租赁方案', dataIndex: 'label', key: 'label', width: 120 },
  { title: '启用状态', key: 'enabled', width: 100 },
  { title: '计费方式', key: 'mode', width: 120 },
  { title: '租金（IDR）', key: 'rent', width: 260 },
  { title: '押金（IDR）', key: 'deposit', width: 180 },
  { title: '天数', key: 'days', width: 100 },
]

const rows = computed(() =>
  PERIOD_KEYS.map((key) => {
    const enabled = (props.rentalPeriod || []).includes(key)
    const period = props.pricing?.[key] || null
    if (!period) {
      return {
        key,
        label: PERIOD_LABELS[key],
        enabled,
        mode: null,
        rent: null,
        deposit: null,
        days: null,
        items: [],
      }
    }
    const items = period.items || []
    const mode = getPeriodMode({ pricing: props.pricing }, key)
    return {
      key,
      label: PERIOD_LABELS[key],
      enabled,
      mode,
      rent:
        mode === 'unified'
          ? (period.price ?? null)
          : items.length
            ? items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
            : null,
      deposit: period.deposit ?? null,
      days: key === 'week' || key === 'month' ? (period.days ?? null) : null,
      items: mode === 'unified' ? [] : items,
    }
  }),
)
</script>

<style scoped>
.rent-breakdown-item {
  margin-top: 2px;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
  white-space: nowrap;
}
</style>
