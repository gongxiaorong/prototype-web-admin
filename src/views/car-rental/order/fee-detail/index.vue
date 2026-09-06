<template>
  <a-card title="费用明细" class="mb-4">
    <a-table
      style="margin-bottom: 20px"
      :columns="orderListColumns"
      :data-source="orderList"
      :pagination="{
        pageSize: 10,
        showSizeChanger: false,
        showTotal: (total) => `共 ${total} 条`,
      }"
      :row-key="(r) => r.rowKey"
      :scroll="{ x: 1650 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'payStatus'">
          <a-tag v-if="record.payStatusText !== '-'" :color="record.payStatusColor">{{
            record.payStatusText
          }}</a-tag>
          <span v-else>-</span>
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space v-if="!record.cancelled">
            <a
              v-if="
                record.orderKindText === '主订单' &&
                record.orderStatus === 'CREATED' &&
                record.payChannel === 'OFFLINE' &&
                !record.paymentSplit
              "
              @click="emit('confirmPay', record)"
              >确认支付</a
            >
            <a
              v-if="record.orderKindText === '续租单' && record.canOperate"
              style="color: #ff4d4f"
              @click="emit('cancelRenew', record)"
              >取消续租</a
            >
            <a v-if="record.canOperate" @click="emit('rowPaySplit', record)">改价</a>
            <a @click="emit('openFundDetail', record)">改价记录</a>
            <a
              v-if="['已支付', '部分退款'].includes(record.payStatusText)"
              @click="emit('refund', record)"
              >退款</a
            >
            <a
              v-if="['已支付', '部分退款', '退款中', '全部退款'].includes(record.payStatusText)"
              @click="emit('refundRecord', record)"
              >退款记录</a
            >
          </a-space>
        </template>
      </template>
      <template #summary>
        <a-table-summary-row>
          <a-table-summary-cell :index="0" :col-span="3">
            <strong>支付合计</strong>
          </a-table-summary-cell>
          <a-table-summary-cell :index="3">
            <div>
              <div style="font-weight: 600">
                {{ getCurrencySymbol() }} {{ fmt2(feeSummary.rentFee) }}
              </div>
              <div
                v-for="item in feeSummary.rentItems"
                :key="item.method"
                style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
              >
                {{ payMethodText(item.method) }} {{ getCurrencySymbol() }}{{ fmt2(item.amount) }}
              </div>
            </div>
          </a-table-summary-cell>
          <a-table-summary-cell :index="4">
            <div>
              <div style="font-weight: 600">
                {{ getCurrencySymbol() }} {{ fmt2(feeSummary.deposit) }}
              </div>
              <div
                v-for="item in feeSummary.depositItems"
                :key="item.method"
                style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
              >
                {{ payMethodText(item.method) }} {{ getCurrencySymbol() }}{{ fmt2(item.amount) }}
              </div>
            </div>
          </a-table-summary-cell>
          <a-table-summary-cell :index="5">
            <div>
              <div style="font-weight: 600">
                {{ getCurrencySymbol() }} {{ fmt2(feeSummary.total) }}
              </div>
              <div
                v-for="item in feeSummary.totalItems || []"
                :key="item.method"
                style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
              >
                {{ payMethodText(item.method) }} {{ getCurrencySymbol() }}{{ fmt2(item.amount) }}
              </div>
            </div>
          </a-table-summary-cell>
          <a-table-summary-cell :index="6" />
          <a-table-summary-cell :index="7" />
          <a-table-summary-cell :index="8" />
        </a-table-summary-row>
        <a-table-summary-row>
          <a-table-summary-cell :index="0" :col-span="3">
            <strong>退款合计</strong>
          </a-table-summary-cell>
          <a-table-summary-cell :index="3">
            <div>
              <div style="font-weight: 600">
                {{ getCurrencySymbol() }} {{ fmt2(refundedRent) }}
              </div>
              <div
                v-for="(v, m) in refundRentByChannel"
                :key="m"
                style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
              >
                {{ payMethodText(m) }} {{ getCurrencySymbol() }}{{ fmt2(v) }}
              </div>
            </div>
          </a-table-summary-cell>
          <a-table-summary-cell :index="4">
            <div>
              <div style="font-weight: 600">
                {{ getCurrencySymbol() }} {{ fmt2(refundedDeposit) }}
              </div>
              <div
                v-for="(v, m) in refundDepositByChannel"
                :key="m"
                style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
              >
                {{ payMethodText(m) }} {{ getCurrencySymbol() }}{{ fmt2(v) }}
              </div>
            </div>
          </a-table-summary-cell>
          <a-table-summary-cell :index="5">
            <div>
              <div style="font-weight: 600">
                {{ getCurrencySymbol() }} {{ fmt2(refundedRent + refundedDeposit) }}
              </div>
              <div
                v-for="(v, m) in refundTotalByChannel"
                :key="m"
                style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
              >
                {{ payMethodText(m) }} {{ getCurrencySymbol() }}{{ fmt2(v) }}
              </div>
            </div>
          </a-table-summary-cell>
          <a-table-summary-cell :index="6" />
          <a-table-summary-cell :index="7" />
          <a-table-summary-cell :index="8" />
        </a-table-summary-row>
      </template>
    </a-table>
  </a-card>
</template>

<script setup>
import { computed, h } from 'vue'
import { getCurrencySymbol } from '@/utils/utils'

const props = defineProps({
  orderDetail: { type: Object, required: true },
})
const emit = defineEmits(['confirmPay', 'rowPaySplit', 'openFundDetail', 'refund', 'refundRecord', 'cancelRenew'])

// ===== 支付渠道 / 状态映射（与车辆详情一致）=====
const payChannelMap = {
  WECHAT: '微信支付',
  ALIPAY: '支付宝',
  '2C2P': '2C2P',
  OFFLINE: '线下支付',
  WALLET: '钱包',
}
const getPayChannelText = (channel) => payChannelMap[channel] || channel || '-'
const round2 = (n) => Number((Number(n) || 0).toFixed(2))
const fmt2 = (n) => (Number(n) || 0).toFixed(2)
const payMethodText = (m) => payChannelMap[m] || m
// 渠道显示优先级：2C2P、线下支付、钱包
const channelOrder = { '2C2P': 0, OFFLINE: 1, WALLET: 2 }
const channelRank = (m) => (m in channelOrder ? channelOrder[m] : 99)
const renderFeeCell = (amount, items) => {
  const children = [
    h(
      'div',
      { style: 'font-weight:600' },
      amount != null ? `${getCurrencySymbol()} ${round2(amount).toFixed(2)}` : '-',
    ),
  ]
  const map = new Map()
  const arr = Array.isArray(items) ? items : []
  arr.forEach((item) => {
    if (!item || !item.method) return
    const a = Number(item.amount) || 0
    const cur = map.get(item.method) || { method: item.method, amount: 0 }
    cur.amount = +(cur.amount + a).toFixed(2)
    map.set(item.method, cur)
  })
  const sorted = Array.from(map.values()).sort((a, b) => channelRank(a.method) - channelRank(b.method))
  sorted.forEach((a) => {
    const text =
      a.amount != null
        ? `${payMethodText(a.method)} ${getCurrencySymbol()}${round2(a.amount).toFixed(2)}`
        : payMethodText(a.method)
    children.push(h('div', { style: 'color:rgba(0,0,0,.45);font-size:12px;line-height:1.6' }, text))
  })
  return h('div', { style: 'line-height:1.7' }, children)
}
// 未做改价时，回退到下单时选择的默认渠道（整单单一渠道，金额取该列费额）
const defaultChannel = (record, amount) =>
  record.payChannel ? [{ method: record.payChannel, amount }] : []
const renderRentCell = ({ record }) =>
  renderFeeCell(
    record.rentFee,
    record.paymentSplit?.rentSplit?.length
      ? record.paymentSplit.rentSplit
      : defaultChannel(record, record.rentFee),
  )
const renderDepositCell = ({ record }) =>
  renderFeeCell(
    record.deposit,
    record.paymentSplit?.depositSplit?.length
      ? record.paymentSplit.depositSplit
      : defaultChannel(record, record.deposit),
  )
// 合计列：总额（租金+押金）+ 租金/押金渠道分摊直接拼接各自成行
const renderTotalCell = ({ record }) => {
  const total = (Number(record.rentFee) || 0) + (Number(record.deposit) || 0)
  const split = record.paymentSplit
  const items =
    split && (split.rentSplit?.length || split.depositSplit?.length)
      ? [...(split.rentSplit || []), ...(split.depositSplit || [])]
      : defaultChannel(record, total)
  return renderFeeCell(total, items)
}

const renewModeMap = { USER_APPLY: '手动续租', AGENT: '手动续租', AUTO: '自动续租' }
const PAY_STATUS_TEXT = {
  PAYING: '支付中',
  PAID: '已支付',
  REFUNDING: '退款中',
  PARTIAL_REFUND: '部分退款',
  FULL_REFUND: '全部退款',
}
const getPayStatusText = (status, orderStatus) => {
  if (orderStatus === 'CREATED') return '待支付'
  if (status === 'PAID') return orderStatus === 'CANCELLED' ? '未支付' : '已支付'
  return PAY_STATUS_TEXT[status] || '未支付'
}
const PAY_STATUS_COLOR = {
  PAYING: 'blue',
  PAID: 'green',
  REFUNDING: 'orange',
  PARTIAL_REFUND: 'gold',
  FULL_REFUND: 'red',
}
const getPayStatusColor = (status, orderStatus) => {
  if (orderStatus === 'CREATED') return 'orange'
  if (status === 'PAID') return orderStatus === 'CANCELLED' ? 'orange' : 'green'
  return PAY_STATUS_COLOR[status] || 'default'
}
const rentTypeMap = { hourly: '时租', daily: '日租', weekly: '周租', monthly: '月租' }
const rentTypeUnitMap = { hourly: '小时', daily: '天', weekly: '周', monthly: '月' }
const getRentTypeText = (type, count) => {
  const unit = rentTypeUnitMap[type] || ''
  return `${rentTypeMap[type] || type} × ${count || 1}${unit}`
}

// ===== 费用明细总计：租金 = 主单 + 所有续租单累加；押金复用主单，仅计主单 =====
const feeSummary = computed(() => {
  const d = props.orderDetail
  if (!d)
    return {
      rentFee: 0,
      deposit: 0,
      total: 0,
      origRentFee: 0,
      origDeposit: 0,
      origTotal: 0,
      rentDiff: 0,
      depositDiff: 0,
      totalDiff: 0,
      changed: false,
      rentItems: [],
      depositItems: [],
      totalItems: [],
    }
  // 续租子单租金合计：仅统计未取消的子单（已取消子单保留展示但不计费）
  const renews = (d.renewSubOrders || []).filter((r) => !r.cancelRenew)
  const renewRent = renews.reduce((s, r) => s + (r.renewRentFee || 0), 0)
  const rentFee = d.rentFee + renewRent
  const deposit = d.deposit
  const pc0 = Array.isArray(d.priceChanges) && d.priceChanges.length ? d.priceChanges[0] : null
  const origMainRent = pc0 ? Number(pc0.oldAmount) || 0 : d.rentFee
  const origMainDeposit = pc0 ? Number(pc0.oldDeposit) || 0 : d.deposit
  const origRentFee = origMainRent + renewRent
  const origDeposit = origMainDeposit
  const origTotal = origRentFee + origDeposit
  const rentDiff = +(rentFee - origRentFee).toFixed(2)
  const depositDiff = +(deposit - origDeposit).toFixed(2)
  const totalDiff = +(rentFee + deposit - origTotal).toFixed(2)

  const splitMap = new Map()
  const rentSplitMap = new Map()
  const depositSplitMap = new Map()
  const addSplit = (split, targetMap) => {
    if (!split || !Array.isArray(split)) return
    split.forEach((item) => {
      if (!item || !item.method) return
      const a = Number(item.amount) || 0
      if (!a) return
      const cur = targetMap.get(item.method) || { method: item.method, amount: 0 }
      cur.amount = +(cur.amount + a).toFixed(2)
      targetMap.set(item.method, cur)
    })
  }
  addSplit(d.paymentSplit?.rentSplit, splitMap)
  addSplit(d.paymentSplit?.depositSplit, splitMap)
  renews.forEach((r) => addSplit(r.paymentSplit?.rentSplit, splitMap))
  addSplit(d.paymentSplit?.rentSplit, rentSplitMap)
  addSplit(d.paymentSplit?.depositSplit, depositSplitMap)
  renews.forEach((r) => addSplit(r.paymentSplit?.rentSplit, rentSplitMap))
  if (!splitMap.size && d.payChannel && rentFee + deposit > 0) {
    splitMap.set(d.payChannel, { method: d.payChannel, amount: +(rentFee + deposit).toFixed(2) })
  }
  if (!rentSplitMap.size && d.payChannel && rentFee > 0) {
    rentSplitMap.set(d.payChannel, { method: d.payChannel, amount: rentFee })
  }
  if (!depositSplitMap.size && d.payChannel && deposit > 0) {
    depositSplitMap.set(d.payChannel, { method: d.payChannel, amount: deposit })
  }
  const rentItems = Array.from(rentSplitMap.values()).sort((a, b) => channelRank(a.method) - channelRank(b.method))
  const depositItems = Array.from(depositSplitMap.values()).sort((a, b) => channelRank(a.method) - channelRank(b.method))
  const totalItems = Array.from(splitMap.values()).sort((a, b) => channelRank(a.method) - channelRank(b.method))

  return {
    rentFee,
    deposit,
    total: rentFee + deposit,
    origRentFee,
    origDeposit,
    origTotal,
    rentDiff,
    depositDiff,
    totalDiff,
    changed: rentDiff !== 0 || depositDiff !== 0,
    rentItems,
    depositItems,
    totalItems,
  }
})

// 统一订单列表：主单一行 + 每个续租单一行（平级）
const orderList = computed(() => {
  const d = props.orderDetail
  if (!d) return []
  const main = {
    rowKey: d.orderNo,
    orderKindText: '主订单',
    orderStatus: d.orderStatus,
    renewMode: '',
    orderNo: d.orderNo,
    rentFee: d.rentFee,
    deposit: d.deposit,
    rentType: d.rentType,
    rentCount: d.rentCount,
    rentStart: d.rentStart,
    rentEnd: d.rentEnd,
    payChannel: d.payChannel,
    payChannelText: getPayChannelText(d.payChannel),
    payStatusText: getPayStatusText(d.payStatus, d.orderStatus),
    payStatusColor: getPayStatusColor(d.payStatus, d.orderStatus),
    payTime: d.payTime || '-',
    canOperate: getPayStatusText(d.payStatus, d.orderStatus) === '待支付',
    paymentSplit: d.paymentSplit,
    refundRecords: d.refundRecords || (d.refundRecords = []),
    priceChanges: d.priceChanges || [],
    paySplitAudits: d.paySplitAudits || [],
  }
  const renews = (d.renewSubOrders || []).map((r) => {
    const cancelled = !!r.cancelRenew
    return {
      rowKey: r.subOrderNo,
      orderKindText: '续租单',
      renewMode: r.renewType,
      orderNo: r.subOrderNo,
      rentFee: r.renewRentFee,
      deposit: 0,
      rentType: r.rentType,
      rentCount: r.rentCount,
      rentStart: r.newRentStart,
      rentEnd: r.newRentEnd,
      payChannel: r.payChannel,
      payChannelText: getPayChannelText(r.payChannel),
      payStatusText: cancelled ? '已取消' : r.subPayStatus || '-',
      payStatusColor: cancelled ? 'default' : (r.subPayStatus || '') === '已支付' ? 'green' : 'orange',
      payTime: r.payTime || r.subPayTime || '-',
      canOperate: !cancelled && (r.subPayStatus || '') === '待支付',
      cancelled,
      paymentSplit: r.paymentSplit,
      refundRecords: r.refundRecords || (r.refundRecords = []),
      priceChanges: r.priceChanges || [],
      paySplitAudits: r.paySplitAudits || [],
    }
  })
  return [main, ...renews].reverse()
})

const orderListColumns = [
  {
    title: '订单类型',
    key: 'orderType',
    width: 140,
    customRender: ({ record }) =>
      record.orderKindText === '主订单' ? '主订单' : renewModeMap[record.renewMode] || record.orderKindText || '-',
  },
  { title: '租赁方案', key: 'rentPlan', width: 150, customRender: ({ record }) => getRentTypeText(record.rentType, record.rentCount) || '-' },
  { title: '租赁时间', key: 'rentPeriod', width: 240, customRender: ({ record }) => `${record.rentStart || '-'} ~ ${record.rentEnd || '-'}` },
  { title: '租金 (IDR)', key: 'rentFee', width: 180, customRender: renderRentCell },
  { title: '押金 (IDR)', key: 'deposit', width: 180, customRender: renderDepositCell },
  { title: '合计 (IDR)', key: 'total', width: 180, customRender: renderTotalCell },
  { title: '支付状态', key: 'payStatus', width: 110 },
  { title: '支付时间', dataIndex: 'payTime', key: 'payTime', width: 170 },
  { title: '操作', key: 'action', width: 300, fixed: 'right' },
]

// ===== 累计已退：汇总所有行（主单 + 续租单）的退款记录 =====
const allRefundRecords = () =>
  orderList.value.reduce((acc, r) => acc.concat(r.refundRecords || []), [])
const refundedRent = computed(() => {
  const sum = allRefundRecords().reduce((s, r) => s + (Number(r.rentAmount) || 0), 0)
  return sum || props.orderDetail.rentRefund || 0
})
const refundedDeposit = computed(() => {
  const sum = allRefundRecords().reduce((s, r) => s + (Number(r.depositAmount) || 0), 0)
  return sum || props.orderDetail.depositRefund || 0
})
const refundRentByChannel = computed(() => {
  const map = {}
  allRefundRecords().forEach((r) =>
    (r.items || []).forEach((i) => {
      if (i.part === 'rent') map[i.method] = (map[i.method] || 0) + Number(i.amount)
    }),
  )
  return map
})
const refundDepositByChannel = computed(() => {
  const map = {}
  allRefundRecords().forEach((r) =>
    (r.items || []).forEach((i) => {
      if (i.part === 'deposit') map[i.method] = (map[i.method] || 0) + Number(i.amount)
    }),
  )
  return map
})
const refundTotalByChannel = computed(() => {
  const map = {}
  allRefundRecords().forEach((r) =>
    (r.items || []).forEach((i) => {
      map[i.method] = (map[i.method] || 0) + Number(i.amount)
    }),
  )
  return map
})
</script>
