<template>
  <a-modal
    :open="visible"
    title="改价记录"
    width="1000px"
    :footer="null"
    @cancel="handleCancel"
  >
    <a-table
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
  </a-modal>
</template>

<script setup>
import { ref, computed, h } from 'vue'
import { getCurrencySymbol } from '@/utils/utils'

const visible = ref(false)
const current = ref(null)

const columns = [
  {
    title: '改价前',
    children: [
      {
        title: '租金（IDR）',
        key: 'beforeRent',
        customRender: ({ record }) =>
          renderSplitContent(record.before?.rentSplit, record.before?.rentFee),
      },
      {
        title: '押金（IDR）',
        key: 'beforeDeposit',
        customRender: ({ record }) =>
          renderSplitContent(record.before?.depositSplit, record.before?.deposit),
      },
    ],
  },
  {
    title: '改价后',
    children: [
      {
        title: '租金（IDR）',
        key: 'afterRent',
        customRender: ({ record }) =>
          renderSplitContent(
            record.after?.rentSplit ?? record.raw.rentSplit,
            record.after?.rentFee,
          ),
      },
      {
        title: '押金（IDR）',
        key: 'afterDeposit',
        customRender: ({ record }) =>
          renderSplitContent(
            record.after?.depositSplit ?? record.raw.depositSplit,
            record.after?.deposit,
          ),
      },
    ],
  },
  { title: '操作账号', key: 'operator', width: 120 },
  { title: '操作时间', dataIndex: 'time', key: 'time', width: 170 },
  { title: '备注', key: 'reason', width: 180 },
]

const METHOD_LABEL = {
  '2C2P': '2C2P',
  WALLET: '钱包',
  OFFLINE: '线下支付',
}
const channelText = (m) => METHOD_LABEL[m] || m || '-'
const fmt = (n) => Number(Number(n) || 0).toFixed(2)

// 拆分明细：仿费用明细「订单拆分」单元格格式——部分金额加粗，渠道分配小字逐行。
// 快照的渠道列表可能为空（从未拆分），此时回退用快照里的金额兜底，避免改价前/后丢失
const renderSplitContent = (list, amount) => {
  const items = (Array.isArray(list) ? list : []).filter((c) => c && Number(c.amount) > 0)
  const total = items.reduce((s, c) => s + (Number(c.amount) || 0), 0) || Number(amount) || 0
  if (!total) return h('span', '-')
  const nodes = [h('div', { style: 'font-weight:600' }, `${getCurrencySymbol()} ${fmt(total)}`)]
  items.forEach((c) => {
    nodes.push(
      h(
        'div',
        { style: 'color:rgba(0,0,0,.45);font-size:12px;line-height:1.6' },
        `${channelText(c.method)} ${getCurrencySymbol()}${fmt(c.amount)}`,
      ),
    )
  })
  return h('div', { style: 'line-height:1.7' }, nodes)
}

// 原「改价」功能已整体移除；弹窗记录即「订单拆分」提交（每次拆分 = 一次改价），
// 数据源为 paySplitAudits（租金/押金各渠道分配快照），不再展示改价 diff 记录
const records = computed(() => {
  const row = current.value
  if (!row) return []
  return (Array.isArray(row.paySplitAudits) ? row.paySplitAudits : [])
    .map((a, i) => ({
      id: a.splitNo || `ps-${i}`,
      raw: a,
      before: a.before,
      after: a.after,
      time: a.createTime,
      operator: a.operator,
      reason: a.reason,
    }))
    .filter((r) => r.time)
    .sort((a, b) => String(b.time).localeCompare(String(a.time)))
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
