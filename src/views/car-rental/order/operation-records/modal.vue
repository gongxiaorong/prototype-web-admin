<template>
  <a-modal :open="visible" title="改价记录" width="1000px" :footer="null" @cancel="handleCancel">
    <a-table
      v-if="records.length"
      :columns="columns"
      :data-source="records"
      :pagination="false"
      size="small"
      row-key="id"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'operator'">
          {{ record.operator || '-' }}
        </template>
        <template v-else-if="column.key === 'reason'">
          {{ record.reason || '-' }}
        </template>
      </template>
    </a-table>
    <a-empty v-else description="暂无改价记录" />
  </a-modal>
</template>

<script setup>
import { ref, computed, h } from 'vue'
import { getCurrencySymbol } from '@/utils/utils'

// 改价记录弹窗：展示该订单行（主订单 / 续租单）的改价历史（租金 / 押金口径）
const visible = ref(false)
const current = ref(null)

const fmt = (n) => Number(Number(n) || 0).toFixed(2)
// 金额单元格：纯文本
const amountText = (n) => (n != null ? `${getCurrencySymbol()} ${fmt(n)}` : '-')

// 明细行样式：小字灰色，缩进展示在租金合计下方
const ITEM_LINE_STYLE = {
  marginTop: '2px',
  paddingLeft: '12px',
  fontSize: '12px',
  color: 'rgba(0, 0, 0, 0.45)',
}
// 改价前 / 改价后快照：租金合计 + 费用明细逐项 + 押金
const renderSnapshot = (rent, deposit, items) =>
  h('div', [
    h('div', `租金：${amountText(rent)}`),
    ...(Array.isArray(items)
      ? items.map((item) =>
          h('div', { style: ITEM_LINE_STYLE }, `${item.name}：${amountText(item.amount)}`),
        )
      : []),
    h('div', { style: { marginTop: '2px' } }, `押金：${amountText(deposit)}`),
  ])

const columns = [
  {
    title: '改价前',
    key: 'before',
    customRender: ({ record }) => renderSnapshot(record.oldAmount, record.oldDeposit, record.oldItems),
  },
  {
    title: '改价后',
    key: 'after',
    customRender: ({ record }) => renderSnapshot(record.newAmount, record.newDeposit, record.newItems),
  },
  { title: '操作账号', key: 'operator', width: 120 },
  { title: '操作时间', dataIndex: 'createTime', key: 'createTime', width: 170 },
  { title: '备注', key: 'reason', width: 180 },
]

const records = computed(() => {
  const row = current.value
  if (!row) return []
  return (Array.isArray(row.priceChanges) ? row.priceChanges : [])
    .map((c, i) => ({ ...c, id: c.changeNo || `pc-${i}` }))
    .filter((r) => r.createTime)
    .sort((a, b) => String(b.createTime).localeCompare(String(a.createTime)))
})

const open = (row) => {
  current.value = row
  visible.value = true
}
const handleCancel = () => {
  visible.value = false
}

defineExpose({ open })
</script>
