<template>
  <a-modal
    :open="open"
    title="分期预览"
    width="720px"
    :footer="null"
    @cancel="emit('update:open', false)"
  >
    <a-descriptions :column="3" size="small" class="preview-summary">
      <a-descriptions-item label="总价">{{ formatAmount(totalPrice) }}</a-descriptions-item>
      <a-descriptions-item v-if="Number(downPayment) > 0" label="首付">
        {{ formatAmount(downPayment) }}
      </a-descriptions-item>
      <a-descriptions-item label="期数">{{ periods || 0 }} 期</a-descriptions-item>
      <a-descriptions-item label="每期租金">{{ formatAmount(rent) }}</a-descriptions-item>
      <a-descriptions-item v-if="Number(finalPayment) > 0" label="尾款">
        {{ formatAmount(finalPayment) }}
      </a-descriptions-item>
      <a-descriptions-item label="合计">{{ formatAmount(previewTotal) }}</a-descriptions-item>
    </a-descriptions>
    <a-table
      :columns="previewColumns"
      :data-source="previewRows"
      :pagination="false"
      size="small"
      row-key="key"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'amount'">{{ formatAmount(record.amount) }}</template>
      </template>
    </a-table>
  </a-modal>
</template>

<script setup>
import { computed } from 'vue'
import dayjs from '@/utils/dayjs'
import { formatAmount } from '@/utils/utils'

// 分期预览：定价表单与订单调整计划共用
// 汇总顺序：总价 → 首付 → 期数 → 每期租金 → 尾款 → 合计
// 首付单列、不计入期次，占一个账期；首付 / 尾款为 0 时不生成对应行
const props = defineProps({
  open: { type: Boolean, default: false },
  totalPrice: { type: Number, default: 0 },
  periods: { type: Number, default: 0 },
  rent: { type: Number, default: 0 },
  downPayment: { type: Number, default: 0 },
  deposit: { type: Number, default: 0 },
  includeDeposit: { type: Boolean, default: false },
  finalPayment: { type: Number, default: 0 },
  duration: { type: Number, default: 1 },
  payDayOffset: { type: Number, default: 0 },
})
const emit = defineEmits(['update:open'])

const round2 = (n) => Number((Number(n) || 0).toFixed(2))

const previewTotal = computed(() => {
  const total = Number(props.totalPrice) || 0
  const final = Number(props.finalPayment) || 0
  return round2(total + (props.includeDeposit ? Number(props.deposit) || 0 : 0) + final)
})

const previewColumns = [
  { key: 'period', dataIndex: 'period', title: '期次', width: 88 },
  { key: 'range', dataIndex: 'range', title: '账期' },
  { key: 'due', dataIndex: 'due', title: '应缴日', width: 120 },
  { key: 'amount', dataIndex: 'amount', title: '金额', width: 140, align: 'right' },
]

const previewRows = computed(() => {
  const base = dayjs().startOf('day')
  const fmt = 'YYYY-MM-DD'
  const step = Math.max(1, Number(props.duration) || 1)
  const offset = Number(props.payDayOffset) || 0
  const periods = Number(props.periods) || 0
  const total = Number(props.totalPrice) || 0
  const down = Math.max(0, Number(props.downPayment) || 0)
  const rent = Math.max(0, Number(props.rent) || 0)
  const hasDown = down > 0
  // 分摊：每期取 rent，最后一期吸收差额
  const principal = Math.max(0, total - down)
  const lastAmount = round2(principal - rent * Math.max(0, periods - 1))
  const amountOf = (k) => (k === periods ? lastAmount : rent)

  const rows = []
  if (hasDown) {
    rows.push({
      key: 'down',
      period: '首付',
      range: `${base.format(fmt)} ~ ${base.add(step, 'day').format(fmt)}`,
      due: base.add(offset, 'day').format(fmt),
      amount: down,
    })
  }
  const periodRow = (k) => {
    const start = base.add((k - 1 + (hasDown ? 1 : 0)) * step, 'day')
    return {
      key: `p${k}`,
      period: `第 ${k} 期`,
      range: `${start.format(fmt)} ~ ${start.add(step, 'day').format(fmt)}`,
      due: start.add(offset, 'day').format(fmt),
      amount: amountOf(k),
    }
  }
  if (periods >= 1) rows.push(periodRow(1))
  if (periods > 2) {
    rows.push({ key: 'ellipsis', period: '…', range: `共 ${periods} 期`, due: '—', amount: null })
  }
  if (periods >= 2) rows.push(periodRow(periods))
  const final = Number(props.finalPayment) || 0
  if (final > 0) {
    rows.push({
      key: 'final',
      period: '尾款',
      range: '—',
      due: base.add((periods + (hasDown ? 1 : 0)) * step + offset, 'day').format(fmt),
      amount: final,
    })
  }
  return rows
})
</script>

<style scoped>
.preview-summary {
  margin-bottom: 12px;
}
</style>
