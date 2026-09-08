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
import { ref, computed } from 'vue'
import { getCurrencySymbol } from '@/utils/utils'

// 改价记录弹窗：展示该订单行（主订单 / 续租单）的单渠道改价历史（priceChanges）
const visible = ref(false)
const current = ref(null)

const fmt = (n) => Number(Number(n) || 0).toFixed(2)
// 金额单元格：纯文本
const amountText = (n) => (n != null ? `${getCurrencySymbol()} ${fmt(n)}` : '-')

// 分组表头：改价前（租金/押金） | 改价后（租金/押金）
const columns = [
  {
    title: '改价前',
    children: [
      {
        title: '租金（IDR）',
        key: 'beforeRent',
        customRender: ({ record }) => amountText(record.oldAmount),
      },
      {
        title: '押金（IDR）',
        key: 'beforeDeposit',
        customRender: ({ record }) => amountText(record.oldDeposit),
      },
    ],
  },
  {
    title: '改价后',
    children: [
      {
        title: '租金（IDR）',
        key: 'afterRent',
        customRender: ({ record }) => amountText(record.newAmount),
      },
      {
        title: '押金（IDR）',
        key: 'afterDeposit',
        customRender: ({ record }) => amountText(record.newDeposit),
      },
    ],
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
