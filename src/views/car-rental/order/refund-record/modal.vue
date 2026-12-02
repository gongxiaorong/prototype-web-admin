<template>
  <a-modal
    v-model:open="visible"
    title="退款记录"
    width="1200px"
    :footer="null"
    @cancel="visible = false"
  >
    <!-- 退款合计：仅统计当前查看行的退款 -->
    <a-descriptions :column="3" size="small" class="mb-4">
      <a-descriptions-item label="租金">
        {{ getCurrencySymbol() }} {{ refundRowRent.toFixed(2) }}
      </a-descriptions-item>
      <a-descriptions-item label="押金">
        {{ getCurrencySymbol() }} {{ refundRowDeposit.toFixed(2) }}
      </a-descriptions-item>
      <a-descriptions-item label="合计">
        {{ getCurrencySymbol() }} {{ (refundRowRent + refundRowDeposit).toFixed(2) }}
      </a-descriptions-item>
    </a-descriptions>

    <a-table
      :columns="refundColumns"
      :data-source="refundList"
      row-key="refundNo"
      :pagination="false"
    />
  </a-modal>
</template>

<script setup>
import { computed, ref, h } from 'vue'
import { getCurrencySymbol } from '@/utils/utils'

// 共享「退款记录」弹窗：全部订单详情统一使用
// 通过 ref 调用 open(record)，record 为该次退款的目标行（主订单 / 续租单），内部仅统计该行退款记录
const visible = ref(false)
const targetRef = ref(null)

const open = (record) => {
  targetRef.value = record
  visible.value = true
}

defineExpose({ open })

// 退款记录：按退款时间倒序（最新在前），仅展示当前行（target）的退款
const refundList = computed(() =>
  [...(targetRef.value?.refundRecords || [])].sort((a, b) =>
    (b.refundTime || '').localeCompare(a.refundTime || ''),
  ),
)

// 金额列渲染：纯文本金额
const renderAmount = ({ text }) =>
  `${getCurrencySymbol()} ${(Number(text) || 0).toFixed(2)}`
const amountText = (n) => `${getCurrencySymbol()} ${Number(Number(n) || 0).toFixed(2)}`
// 明细行样式：小字灰色，展示在租金合计下方
const ITEM_LINE_STYLE = {
  marginTop: '2px',
  fontSize: '12px',
  color: 'rgba(0, 0, 0, 0.45)',
}
// 租金列：合计下方按退款明细逐项展示
const renderRentCell = ({ record }) => {
  const items = (Array.isArray(record.items) ? record.items : []).filter(
    (item) => item.part === 'rent',
  )
  const total = amountText(record.rentAmount)
  if (!items.length) return h('div', total)
  return h('div', [
    h('div', total),
    ...items.map((item) =>
      h(
        'div',
        { style: ITEM_LINE_STYLE },
        `${item.itemName || '租金'}：${amountText(item.amount)}`,
      ),
    ),
  ])
}

const refundColumns = [
  { title: '申请时间', dataIndex: 'refundTime', key: 'refundTime' },
  {
    title: '租金',
    dataIndex: 'rentAmount',
    key: 'rentAmount',
    customRender: renderRentCell,
  },
  {
    title: '押金',
    dataIndex: 'depositAmount',
    key: 'depositAmount',
    customRender: renderAmount,
  },
  { title: '操作人', dataIndex: 'operator', key: 'operator' },
  { title: '退款来源', dataIndex: 'refundSource', key: 'refundSource' },
  { title: '退款原因', dataIndex: 'reason', key: 'reason' },
  {
    title: '退款状态',
    dataIndex: 'refundStatus',
    key: 'refundStatus',
    customRender: ({ text }) => {
      const m = {
        PROCESSING: '退款中',
        REFUNDING: '退款中',
        SUCCESS: '退款成功',
        FAILED: '退款失败',
      }
      return m[text] || '-'
    },
  },
  // 完成时间：办结（成功 / 失败）后记录；处理中显示「-」，历史即时办结记录回退显示申请时间
  {
    title: '完成时间',
    dataIndex: 'finishTime',
    key: 'finishTime',
    customRender: ({ text, record }) => {
      if (record.refundStatus === 'SUCCESS' || record.refundStatus === 'FAILED') {
        return text || record.refundTime || '-'
      }
      return text || '-'
    },
  },
]

// 合计：仅统计当前查看行（refundList）的退款，而非整单
const refundRowRent = computed(() =>
  refundList.value.reduce((s, r) => s + (Number(r.rentAmount) || 0), 0),
)
const refundRowDeposit = computed(() =>
  refundList.value.reduce((s, r) => s + (Number(r.depositAmount) || 0), 0),
)
</script>
