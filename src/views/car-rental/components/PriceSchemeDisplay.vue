<template>
  <div class="price-scheme-display">
    <template v-if="mode === 'lease'">
        <a-table
          :columns="leaseColumns"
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
    </template>

    <template v-else>
        <a-table
          :columns="rtoColumns"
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
              <a-tag v-if="record.rtoMode" :color="record.rtoMode === 'unified' ? 'blue' : 'green'">
                {{ PRICING_MODE_LABELS[record.rtoMode] }}
              </a-tag>
              <span v-else>-</span>
            </template>
            <template v-else-if="column.key === 'rtoRent'">
              <template v-if="record.rtoRent != null">
                <div>{{ formatPrice(record.rtoRent) }}</div>
                <div v-for="item in record.rtoItems" :key="item.id" class="rent-breakdown-item">
                  {{ item.name }}：{{ formatPrice(item.amount) }}
                </div>
              </template>
              <span v-else>-</span>
            </template>
            <template v-else-if="column.key === 'rtoDeposit'">
              {{ record.rtoDeposit != null ? formatPrice(record.rtoDeposit) : '-' }}
            </template>
            <template v-else-if="column.key === 'rtoDays'">
              {{ record.rtoDays ?? '-' }}
            </template>
            <template v-else-if="column.key === 'rtoPeriods'">
              {{ record.rtoPeriods ?? '-' }}
            </template>
          </template>
        </a-table>
    </template>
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
  isItemVisible,
} from '../utils/pricing'

const props = defineProps({
  rentalPeriod: { type: Array, default: () => [] },
  pricing: { type: Object, default: () => ({}) },
  // 当前展示的业务模式：租赁 / 以租代购（由外层 a-card 页签控制）
  mode: { type: String, default: 'lease' },
})

const leaseColumns = [
  { title: '租赁方案', dataIndex: 'label', key: 'label', width: 120 },
  { title: '启用状态', key: 'enabled', width: 100 },
  { title: '计费方式', key: 'mode', width: 120 },
  { title: '租金（IDR）', key: 'rent', width: 260 },
  { title: '押金（IDR）', key: 'deposit', width: 180 },
  { title: '天数', key: 'days', width: 100 },
]

const rtoColumns = [
  { title: '租赁方案', dataIndex: 'label', key: 'label', width: 120 },
  { title: '启用状态', key: 'enabled', width: 100 },
  { title: '计费方式', key: 'mode', width: 120 },
  { title: '租金（IDR）', key: 'rtoRent', width: 260 },
  { title: '押金（IDR）', key: 'rtoDeposit', width: 180 },
  { title: '天数', key: 'rtoDays', width: 100 },
  { title: '期数', key: 'rtoPeriods', width: 100 },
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
        rtoMode: null,
        rtoRent: null,
        rtoDeposit: null,
        rtoDays: null,
        rtoPeriods: null,
        rtoItems: [],
      }
    }
    const items = period.items || []
    const mode = getPeriodMode({ pricing: props.pricing }, key)
    // 以租代购价格独立配置
    const rtoPeriod = props.pricing?.rto?.periods?.[key] || null
    const rtoMode = rtoPeriod?.mode || null
    const rtoVisibleItems = (rtoPeriod?.items || []).filter(isItemVisible)
    const rtoRent = !rtoPeriod
      ? null
      : rtoMode === 'unified'
        ? (rtoPeriod.price ?? null)
        : rtoVisibleItems.length
          ? rtoVisibleItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
          : null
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
      rtoMode,
      rtoRent,
      rtoDeposit: rtoPeriod?.deposit ?? null,
      rtoDays: key === 'week' || key === 'month' ? (rtoPeriod?.days ?? null) : null,
      rtoPeriods: rtoPeriod?.totalPeriods ?? null,
      rtoItems: rtoMode === 'unified' ? [] : rtoVisibleItems,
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
