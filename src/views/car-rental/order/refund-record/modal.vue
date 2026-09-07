<template>
  <a-modal
    v-model:open="visible"
    title="退款记录"
    width="1200px"
    :footer="null"
    @cancel="visible = false"
  >
    <a-table
      :columns="refundColumns"
      :data-source="refundList"
      row-key="refundNo"
      :pagination="false"
    >
      <!-- 合计行：仅统计当前查看行（refundList）的退款，含渠道明细小字 -->
      <template #summary>
        <a-table-summary-row>
          <a-table-summary-cell :index="0">
            <strong>退款合计</strong>
          </a-table-summary-cell>
          <a-table-summary-cell :index="1">
            <div>
              <div style="font-weight: 600">
                {{ getCurrencySymbol() }} {{ refundRowRent.toFixed(2) }}
              </div>
              <div
                v-for="(v, m) in refundRowRentByChannel"
                :key="m"
                style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
              >
                {{ refundMethodText(m) }} {{ getCurrencySymbol() }}{{ v.toFixed(2) }}
              </div>
            </div>
          </a-table-summary-cell>
          <a-table-summary-cell :index="2">
            <div>
              <div style="font-weight: 600">
                {{ getCurrencySymbol() }} {{ refundRowDeposit.toFixed(2) }}
              </div>
              <div
                v-for="(v, m) in refundRowDepositByChannel"
                :key="m"
                style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
              >
                {{ refundMethodText(m) }} {{ getCurrencySymbol() }}{{ v.toFixed(2) }}
              </div>
            </div>
          </a-table-summary-cell>
          <a-table-summary-cell :index="3" :col-span="5">
            <div>
              <div style="font-weight: 600">
                合计退款 {{ getCurrencySymbol() }}
                {{ (refundRowRent + refundRowDeposit).toFixed(2) }}
              </div>
              <div
                v-for="(v, m) in refundRowTotalByChannel"
                :key="m"
                style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
              >
                {{ refundMethodText(m) }} {{ getCurrencySymbol() }}{{ v.toFixed(2) }}
              </div>
            </div>
          </a-table-summary-cell>
        </a-table-summary-row>
      </template>
    </a-table>
  </a-modal>
</template>

<script setup>
import { computed, h, ref } from 'vue'
import { getCurrencySymbol } from '@/utils/utils'

// 共享「退款记录」弹窗：车辆 / 电池 / 套餐订单详情统一使用
// 通过 ref 调用 open(record)，record 为该次退款的目标行（主单 / 续租单），内部仅统计该行退款记录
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

// ===== 渠道 / 状态文案映射（与各订单详情一致）=====
const refundMethodMap = {
  '2C2P': '2C2P',
  WALLET: '钱包',
  OFFLINE: '线下支付',
}
const refundMethodText = (m) => refundMethodMap[m] || m || '-'

// 金额列渲染：主金额 + 该部分各渠道明细小字
const renderRefundPart =
  (part) =>
  ({ text, record }) => {
    const items = (record.items || []).filter((i) => i.part === part)
    const lines = [
      h(
        'div',
        { style: 'font-weight: 600' },
        `${getCurrencySymbol()} ${(Number(text) || 0).toFixed(2)}`,
      ),
    ]
    items.forEach((i) =>
      lines.push(
        h(
          'div',
          { style: 'color: rgba(0,0,0,0.45); font-size: 12px; line-height: 1.6' },
          `${refundMethodText(i.method)} ${getCurrencySymbol()}${Number(i.amount).toFixed(2)}`,
        ),
      ),
    )
    return h('div', lines)
  }

const refundColumns = [
  { title: '申请时间', dataIndex: 'refundTime', key: 'refundTime' },
  {
    title: '租金（IDR）',
    dataIndex: 'rentAmount',
    key: 'rentAmount',
    customRender: renderRefundPart('rent'),
  },
  {
    title: '押金（IDR）',
    dataIndex: 'depositAmount',
    key: 'depositAmount',
    customRender: renderRefundPart('deposit'),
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
const refundRowRentByChannel = computed(() => {
  const map = {}
  refundList.value.forEach((r) =>
    (r.items || []).forEach((i) => {
      if (i.part === 'rent') map[i.method] = (map[i.method] || 0) + Number(i.amount)
    }),
  )
  return map
})
const refundRowDepositByChannel = computed(() => {
  const map = {}
  refundList.value.forEach((r) =>
    (r.items || []).forEach((i) => {
      if (i.part === 'deposit') map[i.method] = (map[i.method] || 0) + Number(i.amount)
    }),
  )
  return map
})
// 合计总额按渠道汇总（租金 + 押金合并）
const refundRowTotalByChannel = computed(() => {
  const map = {}
  refundList.value.forEach((r) =>
    (r.items || []).forEach((i) => {
      map[i.method] = (map[i.method] || 0) + Number(i.amount)
    }),
  )
  return map
})
</script>
