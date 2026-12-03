<template>
  <a-card title="订单资金" class="mb-4">
    <template #extra>
      <a-button v-if="reschedulable" type="primary" @click="rescheduleRef?.open()">
        重新分期
      </a-button>
    </template>
    <!-- 资金汇总：支付/退款合计合并表，分组表头，行=渠道 -->
    <div class="fee-section">
      <div class="fee-section__title">资金汇总</div>
      <a-table
        :columns="combinedColumns"
        :data-source="combinedSummaryRows"
        :pagination="false"
        size="small"
        row-key="method"
        :row-class-name="(record) => (record.method === 'total' ? 'row-total' : '')"
      >
      </a-table>
    </div>

    <!-- 以租代购：账期明细（进度指标 + 账期表），取代租赁的「订单明细」 -->
    <div v-if="isRentToOwn" class="fee-section">
      <div class="fee-section__title">账期明细</div>
      <a-descriptions :column="4">
        <a-descriptions-item label="租赁方案">
          {{ rentTypeMap[orderDetail.rentType] || '-' }}
        </a-descriptions-item>
        <a-descriptions-item label="进度">
          {{ rtoProgress.paid }} / {{ rtoProgress.total }} 期
        </a-descriptions-item>
        <a-descriptions-item label="应付总额">
          {{ formatAmount(rtoSummary.total) }}
        </a-descriptions-item>
        <a-descriptions-item label="已支付">{{
          formatAmount(rtoSummary.paid)
        }}</a-descriptions-item>
        <a-descriptions-item label="待支付">{{ formatAmount(rtoSummary.due) }}</a-descriptions-item>
        <a-descriptions-item label="付款日">
          <span>{{ payDayText }}</span>
          <a v-if="payDayEditable" class="ml-2" @click="payDayRef?.open()">修改</a>
        </a-descriptions-item>
        <a-descriptions-item label="逾期">
          <template v-if="overdueInfo">
            <a-tag color="red"
              >{{ overdueInfo.count }} 期 / 最长 {{ overdueInfo.maxDays }} 天</a-tag
            >
          </template>
          <span v-else>-</span>
        </a-descriptions-item>
        <a-descriptions-item label="逾期未付">
          {{ formatAmount(rtoSummary.overdue) }}
        </a-descriptions-item>
      </a-descriptions>
      <installment-table :order-detail="orderDetail" style="margin-top: 16px" />
      <payday-modal ref="payDayRef" :order-detail="orderDetail" />

      <!-- 重排记录：每次重新分期留痕 -->
      <div v-if="(orderDetail.rescheduleRecords || []).length" class="reschedule-records">
        <div class="fee-section__title">重排记录</div>
        <a-table
          :columns="rescheduleColumns"
          :data-source="orderDetail.rescheduleRecords"
          :pagination="false"
          size="small"
          row-key="id"
        />
      </div>

      <reschedule-modal ref="rescheduleRef" :order-detail="orderDetail" />
    </div>

    <!-- 订单明细：租赁为主订单+续租单 -->
    <div v-else class="fee-section">
      <div class="fee-section__title">订单明细</div>
      <a-table
        :columns="orderListColumns"
        :data-source="orderList"
        :pagination="{
          pageSize: 10,
          showSizeChanger: false,
          showTotal: (total) => `共 ${total} 条`,
        }"
        :row-key="(r) => r.rowKey"
        :scroll="{ x: 2140 }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'payStatus'">
            <a-tag v-if="record.payStatusText !== '-'" :color="record.payStatusColor">{{
              record.payStatusText
            }}</a-tag>
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'overdueStatus'">
            <a-tag
              v-if="performanceStatusColorMap[record.overdueStatus]"
              :color="performanceStatusColorMap[record.overdueStatus]"
              >{{ record.overdueStatus }}</a-tag
            >
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space v-if="!record.cancelled">
              <!-- 确认支付：钱包 / 线下支付的单子支持人工确认收款 -->
              <a
                v-if="
                  record.canOperate &&
                  (record.isBill || ['OFFLINE', 'WALLET'].includes(record.payChannel)) &&
                  !record.paymentSplit
                "
                @click="handleConfirmPay(record)"
                >确认支付</a
              >
              <!-- 改价：主订单、续租单与账期均支持 -->
              <a v-if="record.canOperate" @click="handleRowPaySplit(record)">改价</a>
              <!-- 退款：已支付的单行（含账期）均支持 -->
              <a
                v-if="['已支付', '部分退款'].includes(record.payStatusText)"
                @click="handleOpenRefund(record)"
                >退款</a
              >
              <template v-if="!record.isBill && record.priceChanges?.length">
                <a @click="openFundDetail(record)">改价记录</a>
              </template>
              <a
                v-if="['部分退款', '退款中', '全部退款'].includes(record.payStatusText)"
                @click="handleRefundRecord(record)"
                >退款记录</a
              >
              <a
                v-if="record.orderKindText === '续租单' && record.canOperate"
                style="color: #ff4d4f"
                @click="handleCancelRenew(record)"
                >取消续租</a
              >
            </a-space>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 改价 / 改价记录 / 退款（含结束订单）/ 退款记录弹窗 -->
    <price-change-modal ref="priceChangeRef" @success="handlePaySplitSuccess" />
    <operation-records-modal ref="operationRecordsRef" />
    <refund-channel-modal ref="refundChannelRef" @submit="handleRefundSubmit" />
    <refund-record-modal ref="refundRecordRef" />
  </a-card>
</template>

<script setup>
import { computed, h, ref } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { formatAmount, getCurrencySymbol, performanceStatusColorMap } from '@/utils/utils'
import PriceChangeModal from '../price-change/modal.vue'
import OperationRecordsModal from '../operation-records/modal.vue'
import RefundChannelModal from '../refund-channel/modal.vue'
import RefundRecordModal from '../refund-record/modal.vue'
import InstallmentTable from '../installment-table/index.vue'
import PaydayModal from '../payday/modal.vue'
import RescheduleModal from '../reschedule/modal.vue'
import { getOutstandingTotal, isRtoReschedulable } from '../utils/orderReschedule.js'
import {
  getFinalPaymentOverdueDays,
  getRtoOverdueInfo,
  getRtoPayDayText,
  getRtoProgress,
  hasRtoFinalPayment,
} from '../../utils/orderLifecycle.js'

const props = defineProps({
  orderDetail: { type: Object, required: true },
})
// 资金操作（确认支付/改价/改价记录/退款/结束订单/退款记录/取消续租）已收敛在本组件内编排；
// 仅「改价成功」上抛，供父页面同步其列表 mock 数据
const emit = defineEmits(['paySplitSaved'])

// 业务模式：以租代购不参与主订单/续租体系，统一按期次表达
const isRentToOwn = computed(() => props.orderDetail?.businessMode === 'rentToOwn')

// ===== 以租代购：账期进度（期数 / 逾期 / 付款日）=====
const rtoProgress = computed(() => {
  const { paid, total } = getRtoProgress(props.orderDetail)
  return { paid, total, due: total ? total - paid : 0 }
})
const overdueInfo = computed(() => getRtoOverdueInfo(props.orderDetail))
const payDayRef = ref()
const rescheduleRef = ref()
// 重新分期入口：非终态且存在剩余未付租金/金额时才展示
const reschedulable = computed(
  () =>
    isRtoReschedulable(props.orderDetail) && getOutstandingTotal(props.orderDetail) > 0,
)
const rescheduleColumns = [
  { title: '重排时间', dataIndex: 'time', key: 'time', width: 170 },
  { title: '操作人', dataIndex: 'operator', key: 'operator', width: 100 },
  {
    title: '重排前剩余未付',
    key: 'beforeOutstanding',
    width: 150,
    customRender: ({ record }) => formatAmount(record.beforeOutstanding),
  },
  {
    title: '原方案',
    key: 'beforePlan',
    customRender: ({ record }) =>
      `${record.beforePeriods} 期 × ${formatAmount(record.beforeRent)}`,
  },
  {
    title: '新方案',
    key: 'newPlan',
    customRender: ({ record }) =>
      `${record.newPeriods} 期 × ${formatAmount(record.newRent)}`,
  },
  {
    title: '尾款',
    key: 'newFinal',
    width: 140,
    customRender: ({ record }) => formatAmount(record.newFinal),
  },
]
const payDayText = computed(() => getRtoPayDayText(props.orderDetail))
const payDayEditable = computed(
  () => !['CANCELLED', 'COMPLETED', 'BUYOUT'].includes(props.orderDetail?.orderStatus),
)
// 账期进度口径不含押金：应付总额 = 首付 + 首期 + 有效账期租金 + 有效尾款；已支付 / 待支付同口径（押金在资金汇总单独体现）
const rtoSummary = computed(() => {
  const d = props.orderDetail
  if (!d) return { total: 0, paid: 0, due: 0, overdue: 0 }
  const bills = (d.installmentBills || []).filter((b) => !b.cancelled)
  const rentFee =
    (Number(d.rentFee) || 0) + bills.reduce((s, b) => s + (Number(b.rentAmount) || 0), 0)
  const finalPayment = Number(d.finalPayment) || 0
  // 尾款仅在定价方案配置 > 0 时生成，且绑定后才出账；终止分期后未支付尾款作废，不再计入应收
  const finalActive =
    hasRtoFinalPayment(d) && bills.length > 0 && d.finalPaymentStatus !== '已取消'
      ? finalPayment
      : 0
  const downPayment = Number(d.downPayment) || 0
  // 已创建且配置首付时，第 1 期尚未创建，不计入应付
  const skipFirstRent = d.orderStatus === 'CREATED' && downPayment > 0
  const total = (skipFirstRent ? 0 : rentFee) + finalActive + downPayment
  const mainPaid = !!d.payTime && d.payTime !== '-'
  // 已付口径：支付过（含后续退款）均计入，退款金额单独在「资金汇总 · 退款」体现
  const paidStatuses = ['已支付', '部分退款', '退款中', '全部退款']
  const finalPaid =
    finalActive > 0 && paidStatuses.includes(d.finalPaymentStatus) ? finalPayment : 0
  const paid =
    (mainPaid ? Number(d.rentFee) || 0 : 0) +
    (mainPaid ? downPayment : 0) +
    bills
      .filter((b) => paidStatuses.includes(b.payStatus))
      .reduce((s, b) => s + (Number(b.rentAmount) || 0), 0) +
    finalPaid
  // 逾期未收 = 逾期账期租金 + 逾期尾款（尾款应缴日 = 最后一期付款日，逾期后同样计入）
  const overdueBills = bills
    .filter(
      (b) =>
        b.payStatus === '待支付' &&
        (b.overdueStatus === '逾期' || (Number(b.overdueDays) || 0) > 0),
    )
    .reduce((s, b) => s + (Number(b.rentAmount) || 0), 0)
  const finalOverdue = finalActive > 0 && getFinalPaymentOverdueDays(d) > 0 ? finalPayment : 0
  const overdue = overdueBills + finalOverdue
  return { total, paid, due: Math.max(0, total - paid), overdue }
})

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
// 金额单元格：仅展示金额（渠道统一见「支付渠道」列）
const renderAmountCell = (amount) => h('div', amount != null ? formatAmount(amount) : '-')
// 租金单元格：金额下方展示该订单/续租单的定价明细构成
const RENT_BREAKDOWN_STYLE = {
  marginTop: '2px',
  fontSize: '12px',
  fontWeight: 400,
  color: 'rgba(0, 0, 0, 0.45)',
  whiteSpace: 'nowrap',
}
const renderRentCell = ({ record }) => {
  const amount = record.rentFee != null ? formatAmount(record.rentFee) : '-'
  const items = record.pricingSnapshot?.items || []
  if (!items.length) return h('div', amount)
  return h('div', [
    h('div', amount),
    ...items.map((item) =>
      h(
        'div',
        { class: 'rent-breakdown-item', style: RENT_BREAKDOWN_STYLE },
        `${item.name}：${formatAmount(item.amount)}`,
      ),
    ),
  ])
}
const renderDepositCell = ({ record }) => renderAmountCell(record.deposit)
const renderTotalCell = ({ record }) =>
  renderAmountCell((Number(record.rentFee) || 0) + (Number(record.deposit) || 0))

// 续租方式仅两类：手动续租（用户申请 / 客服代客统一归为手动）、自动续租
const renewModeMap = { MANUAL: '手动续租', AUTO: '自动续租' }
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
  // 缺失租赁方案（如历史续租单）时兜底展示，避免出现 undefined
  if (!type) return '-'
  const unit = rentTypeUnitMap[type] || ''
  return `${rentTypeMap[type] || type} × ${count || 1}${unit}`
}

// ===== 费用明细总计：租金 = 主订单 + 所有续租单累加；押金复用主订单，仅计主订单 =====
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
  const renews = (isRentToOwn.value ? [] : d.renewSubOrders || []).filter((r) => !r.cancelRenew)
  const renewRent = renews.reduce((s, r) => s + (r.renewRentFee || 0), 0)
  // 账期租金合计：终止分期后作废的账期不计费（买断为全部已支付）
  const bills = (d.installmentBills || []).filter((b) => !b.cancelled)
  const billsRent = bills.reduce((s, b) => s + (Number(b.rentAmount) || 0), 0)
  const rentFee = d.rentFee + renewRent + billsRent
  const deposit = d.deposit
  const pc0 = Array.isArray(d.priceChanges) && d.priceChanges.length ? d.priceChanges[0] : null
  const origMainRent = pc0 ? Number(pc0.oldAmount) || 0 : d.rentFee
  const origMainDeposit = pc0 ? Number(pc0.oldDeposit) || 0 : d.deposit
  const origRentFee = origMainRent + renewRent + billsRent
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
  // 续租单：仅已支付的计入实际支付渠道（未支付前渠道未知）
  const paidRenews = renews.filter((r) => r.paymentSplit || (r.subPayStatus || '') === '已支付')
  paidRenews.forEach((r) => {
    if (r.paymentSplit?.rentSplit?.length) {
      addSplit(r.paymentSplit.rentSplit, splitMap)
    } else if (r.payChannel) {
      addSplit([{ method: r.payChannel, amount: r.renewRentFee }], splitMap)
    }
  })
  // 账期：仅已支付的账期计入实际支付渠道（未支付前渠道未知）
  const PAID_BILL_STATUSES = ['已支付', '部分退款', '退款中', '全部退款']
  bills
    .filter((b) => PAID_BILL_STATUSES.includes(b.payStatus))
    .forEach((b) => {
      if (b.payChannel) {
        addSplit([{ method: b.payChannel, amount: b.rentAmount }], splitMap)
      }
    })
  addSplit(d.paymentSplit?.rentSplit, rentSplitMap)
  addSplit(d.paymentSplit?.depositSplit, depositSplitMap)
  paidRenews.forEach((r) => {
    if (r.paymentSplit?.rentSplit?.length) {
      addSplit(r.paymentSplit.rentSplit, rentSplitMap)
    } else if (r.payChannel) {
      addSplit([{ method: r.payChannel, amount: r.renewRentFee }], rentSplitMap)
    }
  })
  bills
    .filter((b) => PAID_BILL_STATUSES.includes(b.payStatus))
    .forEach((b) => {
      if (b.payChannel) {
        addSplit([{ method: b.payChannel, amount: b.rentAmount }], rentSplitMap)
      }
    })
  // 历史订单兜底：已支付但无拆分记录时，按订单渠道整单计入
  const historicalPaid = d.payStatus === 'PAID'
  if (!splitMap.size && historicalPaid && d.payChannel && rentFee + deposit > 0) {
    splitMap.set(d.payChannel, { method: d.payChannel, amount: +(rentFee + deposit).toFixed(2) })
  }
  if (!rentSplitMap.size && historicalPaid && d.payChannel && rentFee > 0) {
    rentSplitMap.set(d.payChannel, { method: d.payChannel, amount: rentFee })
  }
  if (!depositSplitMap.size && historicalPaid && d.payChannel && deposit > 0) {
    depositSplitMap.set(d.payChannel, { method: d.payChannel, amount: deposit })
  }
  const rentItems = Array.from(rentSplitMap.values()).sort(
    (a, b) => channelRank(a.method) - channelRank(b.method),
  )
  const depositItems = Array.from(depositSplitMap.values()).sort(
    (a, b) => channelRank(a.method) - channelRank(b.method),
  )
  const totalItems = Array.from(splitMap.values()).sort(
    (a, b) => channelRank(a.method) - channelRank(b.method),
  )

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

// 统一订单列表：主订单一行 + 每个续租单一行（平级）；以租代购的账期明细由「账期明细」区块承载
const orderList = computed(() => {
  const d = props.orderDetail
  if (!d || isRentToOwn.value) return []
  const main = {
    rowKey: d.orderNo,
    isMain: true,
    orderKindText: '主订单',
    overdueStatus: '',
    overdueDays: 0,
    orderStatus: d.orderStatus,
    renewMode: '',
    orderNo: d.orderNo,
    rentFee: d.rentFee,
    deposit: d.deposit,
    pricingSnapshot: d.pricingSnapshot,
    rentType: d.rentType,
    rentCount: d.rentCount,
    rentStart: d.rentStart,
    rentEnd: d.rentEnd,
    payChannel: d.payChannel,
    payChannelText: getPayChannelText(d.payChannel),
    payStatusText: getPayStatusText(d.payStatus, d.orderStatus),
    payStatusColor: getPayStatusColor(d.payStatus, d.orderStatus),
    payTime: d.payTime || '-',
    createTime: d.createTime || '-',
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
      pricingSnapshot: r.pricingSnapshot,
      rentType: r.rentType,
      rentCount: r.rentCount,
      rentStart: r.newRentStart,
      rentEnd: r.newRentEnd,
      payChannel: r.payChannel,
      payChannelText: getPayChannelText(r.payChannel),
      payStatusText: cancelled ? '已取消' : r.subPayStatus || '-',
      payStatusColor: cancelled
        ? 'default'
        : (r.subPayStatus || '') === '已支付'
          ? 'green'
          : 'orange',
      payTime: r.payTime || r.subPayTime || '-',
      createTime: r.createTime || '-',
      canOperate: !cancelled && (r.subPayStatus || '') === '待支付',
      cancelled,
      paymentSplit: r.paymentSplit,
      refundRecords: r.refundRecords || (r.refundRecords = []),
      priceChanges: r.priceChanges || [],
      paySplitAudits: r.paySplitAudits || [],
    }
  })
  // 纯租赁最新单在前（倒序）
  return [main, ...renews].reverse()
})

// ===== 表头筛选（枚举）+ 租期排序 =====
const orderTypeText = (record) =>
  record.isMain ? '主订单' : renewModeMap[record.renewMode] || record.orderKindText || '-'

// 支付状态完整枚举（与后端字典一致）
const PAY_STATUS_OPTIONS = [
  '待支付',
  '支付中',
  '已支付',
  '退款中',
  '部分退款',
  '全部退款',
  '已取消',
]
// 支付渠道完整枚举（与订单支付渠道字典一致）
const PAY_CHANNEL_OPTIONS = ['2C2P', '线下支付', '钱包']
const enumFilters = (list) => list.map((text) => ({ text, value: text }))
const filterPool = (list) => Array.from(new Set(list.filter((t) => t && t !== '-')))

// 排序状态：租期按开始时间排序（受控 sortOrder）
const sortState = ref({ columnKey: '', order: null })
const handleTableChange = (_pagination, _filters, sorter) => {
  sortState.value = { columnKey: sorter.columnKey || '', order: sorter.order || null }
}

const payTimeCol = { title: '支付时间', dataIndex: 'payTime', key: 'payTime', width: 170 }
const rentPeriodCol = {
  title: '租期',
  key: 'rentPeriod',
  width: 240,
  customRender: ({ record }) => `${record.rentStart || '-'} ~ ${record.rentEnd || '-'}`,
  // 按租期开始时间排序
  sorter: (a, b) => String(a.rentStart || '').localeCompare(String(b.rentStart || '')),
}
const depositCol = {
  title: '押金',
  key: 'deposit',
  width: 120,
  customRender: renderDepositCell,
}
const totalCol = { title: '合计', key: 'total', width: 140, customRender: renderTotalCell }

// 枚举筛选：选项按当前明细行动态生成
const leaseColumns = computed(() => {
  const rows = orderList.value
  return [
    {
      title: '订单类型',
      key: 'orderType',
      width: 140,
      customRender: ({ record }) => orderTypeText(record),
      filters: enumFilters(filterPool(rows.map(orderTypeText))),
      onFilter: (value, record) => orderTypeText(record) === value,
    },
    {
      title: '租赁方案',
      key: 'rentPlan',
      width: 150,
      customRender: ({ record }) => getRentTypeText(record.rentType, record.rentCount) || '-',
      // 筛选只按租赁方案枚举（时租 / 日租 / 周租 / 月租），忽略 × 数量
      filters: enumFilters(Object.values(rentTypeMap)),
      onFilter: (value, record) => rentTypeMap[record.rentType] === value,
    },
    {
      ...rentPeriodCol,
      sortOrder: sortState.value.columnKey === 'rentPeriod' ? sortState.value.order : null,
    },
    { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 170 },
    { title: '租金', key: 'rentFee', width: 180, customRender: renderRentCell },
    depositCol,
    totalCol,
    {
      title: '支付渠道',
      key: 'payChannel',
      width: 120,
      customRender: ({ record }) => record.payChannelText || '-',
      filters: enumFilters(PAY_CHANNEL_OPTIONS),
      onFilter: (value, record) => (record.payChannelText || '-') === value,
    },
    {
      title: '支付状态',
      key: 'payStatus',
      width: 110,
      filters: enumFilters(PAY_STATUS_OPTIONS),
      onFilter: (value, record) => record.payStatusText === value,
    },
    payTimeCol,
    { title: '操作', key: 'action', width: 300, fixed: 'right' },
  ]
})

const orderListColumns = leaseColumns

// ===== 累计已退：租赁汇总主订单 / 续租单；以租代购汇总首期与各账期 =====
const allRefundRecords = () => {
  const records = orderList.value.reduce((acc, r) => acc.concat(r.refundRecords || []), [])
  if (isRentToOwn.value) {
    const d = props.orderDetail
    records.push(...(d.refundRecords || []))
    ;(d.installmentBills || []).forEach((b) => records.push(...(b.refundRecords || [])))
    records.push(...(d.finalPaymentRefundRecords || []))
  }
  return records
}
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
// ===== 支付/退款合计合并表：分组表头，行=渠道，末行总计 =====
// 资金方向配色：支付保持默认黑色，退款（流出）用红色
const renderField =
  (field) =>
  ({ record }) =>
    formatAmount(fmt2(record[field]))
const renderRefundField =
  (field) =>
  ({ record }) =>
    h('div', { class: 'amount-refund' }, formatAmount(fmt2(record[field])))
// 表头统一默认色，资金方向仅通过金额文字色区分
const groupTitle = (text) => () => h('span', { class: 'group-title' }, text)

const combinedColumns = [
  {
    title: '渠道',
    key: 'method',
    fixed: 'left',
    customRender: ({ record }) =>
      record.method === 'total' ? '合计' : payMethodText(record.method),
  },
  {
    title: groupTitle('支付'),
    children: [
      { title: '租金', key: 'payRent', customRender: renderField('payRent') },
      { title: '押金', key: 'payDeposit', customRender: renderField('payDeposit') },
      { title: '合计', key: 'payTotal', customRender: renderField('payTotal') },
    ],
  },
  {
    title: groupTitle('退款'),
    children: [
      { title: '租金', key: 'refundRent', customRender: renderRefundField('refundRent') },
      {
        title: '押金',
        key: 'refundDeposit',
        customRender: renderRefundField('refundDeposit'),
      },
      { title: '合计', key: 'refundTotal', customRender: renderRefundField('refundTotal') },
    ],
  },
]

// 支付合计：行=渠道（租金/押金按渠道拆分），末行总计
const paySummaryRows = computed(() => {
  const methods = new Set([
    ...feeSummary.value.rentItems.map((i) => i.method),
    ...feeSummary.value.depositItems.map((i) => i.method),
  ])
  const get = (items, m) => round2(items.find((i) => i.method === m)?.amount || 0)
  const rows = Array.from(methods)
    .sort((a, b) => channelRank(a) - channelRank(b))
    .map((m) => {
      const rent = get(feeSummary.value.rentItems, m)
      const deposit = get(feeSummary.value.depositItems, m)
      return { method: m, rent, deposit, total: round2(rent + deposit) }
    })
  // 合计行 = 各渠道实际支付之和（未支付不产生支付金额）
  rows.push({
    method: 'total',
    rent: round2(rows.reduce((s, r) => s + r.rent, 0)),
    deposit: round2(rows.reduce((s, r) => s + r.deposit, 0)),
    total: round2(rows.reduce((s, r) => s + r.total, 0)),
  })
  return rows
})

// 退款合计：行=渠道，末行总计
const refundSummaryRows = computed(() => {
  const methods = new Set([
    ...Object.keys(refundRentByChannel.value),
    ...Object.keys(refundDepositByChannel.value),
  ])
  const get = (map, m) => round2(map[m] || 0)
  const rows = Array.from(methods)
    .sort((a, b) => channelRank(a) - channelRank(b))
    .map((m) => {
      const rent = get(refundRentByChannel.value, m)
      const deposit = get(refundDepositByChannel.value, m)
      return { method: m, rent, deposit, total: round2(rent + deposit) }
    })
  rows.push({
    method: 'total',
    rent: round2(refundedRent.value),
    deposit: round2(refundedDeposit.value),
    total: round2(refundedRent.value + refundedDeposit.value),
  })
  return rows
})

// 合并：按渠道对齐支付与退款，缺省补 0
const combinedSummaryRows = computed(() => {
  const payMap = new Map(
    paySummaryRows.value.filter((r) => r.method !== 'total').map((r) => [r.method, r]),
  )
  const refundMap = new Map(
    refundSummaryRows.value.filter((r) => r.method !== 'total').map((r) => [r.method, r]),
  )
  const methods = Array.from(new Set([...payMap.keys(), ...refundMap.keys()])).sort(
    (a, b) => channelRank(a) - channelRank(b),
  )
  const rows = methods.map((m) => {
    const p = payMap.get(m) || { rent: 0, deposit: 0, total: 0 }
    const rf = refundMap.get(m) || { rent: 0, deposit: 0, total: 0 }
    return {
      method: m,
      payRent: p.rent,
      payDeposit: p.deposit,
      payTotal: p.total,
      refundRent: rf.rent,
      refundDeposit: rf.deposit,
      refundTotal: rf.total,
    }
  })
  const pt = paySummaryRows.value.find((r) => r.method === 'total')
  const rt = refundSummaryRows.value.find((r) => r.method === 'total')
  rows.push({
    method: 'total',
    payRent: pt.rent,
    payDeposit: pt.deposit,
    payTotal: pt.total,
    refundRent: rt.rent,
    refundDeposit: rt.deposit,
    refundTotal: rt.total,
  })
  return rows
})

// ===== 订单资金操作编排（order-fund-panel）：改价 / 确认支付 / 退款 / 结束订单 / 取消续租 =====
const nowStr = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

// 改价记录弹窗：展示该行（主订单/续租单）的改价与拆分历史记录
const operationRecordsRef = ref()
const openFundDetail = (row) => {
  operationRecordsRef.value?.open(row)
}

// 退款记录弹窗：公共组件，列表与合计在内部渲染
const refundRecordRef = ref()
const handleRefundRecord = (row) => {
  refundRecordRef.value?.open(row)
}

// 改价弹窗（按租金/押金构成调整金额，不区分支付渠道）
const priceChangeRef = ref()
const handleRowPaySplit = (row) => {
  priceChangeRef.value?.open({
    orderNo: row.orderNo,
    rentFee: row.rentFee,
    // 账期只有期租金，押金传 null 以隐藏押金分区
    deposit: row.isBill ? null : row.deposit,
    // 主订单 / 续租单带费用构成，可逐项直改；账期只有期租金
    items: row.isBill ? [] : row.pricingSnapshot?.items || [],
  })
}

// 按 orderNo 定位资金目标：主订单或其续租子单
const findMoneyTarget = (orderNo) => {
  const d = props.orderDetail
  if (!orderNo || orderNo === d.orderNo) return d
  const sub = (d.renewSubOrders || []).find((r) => r.subOrderNo === orderNo)
  if (sub) return sub
  return (d.installmentBills || []).find((b) => b.billNo === orderNo) || d
}

const handlePaySplitSuccess = ({ orderNo, changeRecords, newRent, newDeposit, newItems }) => {
  const target = findMoneyTarget(orderNo)
  // 账期只有期租金字段
  if (target.billNo) {
    target.rentAmount = newRent
  } else {
    target.rentFee = newRent
    target.deposit = newDeposit
    // 逐项改价后同步费用构成
    if (Array.isArray(newItems) && target.pricingSnapshot) {
      target.pricingSnapshot.items = newItems
    }
  }
  if (!Array.isArray(target.priceChanges)) target.priceChanges = []
  target.priceChanges.unshift(...changeRecords)
  emit('paySplitSaved', { orderNo, newRent, newDeposit, newItems, changeRecords })
  message.success('改价已保存')
}

// 退款 / 结束订单共用渠道双分区退款弹窗（按原渠道退回）
const refundChannelRef = ref()
const refundTargetRef = ref(null)
const handleOpenRefund = (row) => {
  refundTargetRef.value = row
  refundChannelRef.value?.open(row, {
    // 退款弹窗标题保持统一
    title: '订单退款',
    mode: 'refund',
    // 主订单 / 续租单带费用构成，按明细逐项退款；账期只有期租金
    items: row.isBill ? [] : row.pricingSnapshot?.items || [],
  })
}
// 结束订单入口（父页面顶部按钮经 ref 调用）：仅退押金；以租代购同一弹窗标题为「终止分期」
const openEndModal = () => {
  const detail = props.orderDetail
  refundTargetRef.value = detail
  const title = detail?.businessMode === 'rentToOwn' ? '终止分期' : '结束订单'
  refundChannelRef.value?.open(detail, { title, mode: 'end' })
}

// 设置目标行（主订单/续租单）支付状态：主订单用枚举，续租单用中文文案
const setRowPayStatus = (row, status) => {
  const d = props.orderDetail
  if (row.orderNo === d.orderNo) {
    d.payStatus = status
    return
  }
  const sub = (d.renewSubOrders || []).find((s) => s.subOrderNo === row.orderNo)
  if (sub) {
    sub.subPayStatus = PAY_STATUS_TEXT[status] || status
    return
  }
  // 账期退款：直接写回该期的支付状态
  const bill = (d.installmentBills || []).find((b) => b.billNo === row.orderNo)
  if (bill) bill.payStatus = PAY_STATUS_TEXT[status] || status
}

const handleRefundSubmit = ({ mode, refundNo, rentAmount, depositAmount, items, reason }) => {
  const target = refundTargetRef.value || props.orderDetail
  if (!target.refundRecords) target.refundRecords = []
  const record = {
    refundNo,
    refundTime: nowStr(),
    operator: 'op_admin',
    reason,
    rentAmount,
    depositAmount,
    refundSource: '',
    refundStatus: 'REFUNDING',
    items,
  }
  target.refundRecords.push(record)
  const parts = []
  if (rentAmount > 0) parts.push(`租金 ${getCurrencySymbol()} ${Number(rentAmount).toFixed(2)}`)
  if (depositAmount > 0)
    parts.push(`押金 ${getCurrencySymbol()} ${Number(depositAmount).toFixed(2)}`)
  const hasRefund = rentAmount > 0 || depositAmount > 0
  if (hasRefund) setRowPayStatus(target, 'REFUNDING')
  if (mode === 'end') {
    target.orderStatus = 'COMPLETED'
    target.completeTime = nowStr()
    // 以租代购终止分期：未支付账期与未支付尾款一并作废
    if (target.businessMode === 'rentToOwn') {
      ;(target.installmentBills || []).forEach((b) => {
        if (b.payStatus === '待支付') {
          b.cancelled = true
          b.payStatus = '已取消'
        }
      })
      if (target.finalPaymentStatus === '待支付') target.finalPaymentStatus = '已取消'
    }
    message.success(
      `订单已结束${depositAmount > 0 ? `，已退押金 ${getCurrencySymbol()} ${Number(depositAmount).toFixed(2)}` : ''}`,
    )
  } else {
    message.success(`退款申请已提交${parts.length ? `（${parts.join('、')}）` : ''}`)
  }
  // 模拟异步办结：已退额与该单可退总额（租金+押金）比较 → 全部退款/部分退款
  if (hasRefund) {
    setTimeout(() => {
      record.refundStatus = 'SUCCESS'
      record.finishTime = nowStr()
      const refunded = target.refundRecords
        .filter((r) => r.refundStatus === 'SUCCESS')
        .reduce((s, r) => s + (Number(r.rentAmount) || 0) + (Number(r.depositAmount) || 0), 0)
      const payable = (Number(target.rentFee) || 0) + (Number(target.deposit) || 0)
      setRowPayStatus(target, refunded >= payable - 1e-9 ? 'FULL_REFUND' : 'PARTIAL_REFUND')
      message.success('退款成功')
    }, 2500)
  }
}

// 取消续租：仅待支付续租单可取消
const handleCancelRenew = (record) => {
  Modal.confirm({
    title: '取消续租',
    content: '确定取消本次续租？取消后不可恢复',
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const sub = (props.orderDetail.renewSubOrders || []).find(
        (s) => s.subOrderNo === record.orderNo,
      )
      if (sub) sub.cancelRenew = true
      message.success('续租已取消')
    },
  })
}

// 确认支付：主订单 / 续租单（线下渠道）确认收款
const handleConfirmPay = (record) => {
  const isMain = !record || record.isMain
  const isBill = !!record?.isBill
  Modal.confirm({
    title: '确认支付',
    content: isBill ? '确认用户已完成本期租金支付？' : '确认用户已完成线下支付？',
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      if (isBill) {
        const bill = (props.orderDetail.installmentBills || []).find(
          (b) => b.billNo === record.orderNo,
        )
        if (bill) {
          bill.payStatus = '已支付'
          bill.payTime = nowStr()
          bill.overdueStatus = '正常'
          bill.overdueDays = 0
          message.success('已确认收款，账期已支付')
        }
      } else if (isMain) {
        const d = props.orderDetail
        d.payStatus = 'PAID'
        d.orderStatus = 'READY'
        d.payTime = nowStr()
        message.success('已确认收款，订单待绑定')
      } else {
        const sub = (props.orderDetail.renewSubOrders || []).find(
          (s) => s.subOrderNo === record.orderNo,
        )
        if (sub) {
          sub.subPayStatus = '已支付'
          sub.payTime = nowStr()
          message.success('已确认收款，续租单已支付')
        }
      }
    },
  })
}

defineExpose({ openEndModal })
</script>

<style scoped>
.row-total td {
  font-weight: 700;
}
.fee-section + .fee-section {
  margin-top: 24px;
}
.fee-section__title {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.88);
}
.reschedule-records {
  margin-top: 16px;
}
:deep(.group-title) {
  font-weight: 600;
}
:deep(.amount-refund) {
  color: #cf1322;
}
.ml-2 {
  margin-left: 8px;
}
/* 带筛选的表头会包一层 flex 容器，统一回归普通表头的字体与对齐 */
:deep(.ant-table-filter-column) {
  align-items: center;
  /* 先让 flex 容器继承 th 的字体，标题再继承容器，避免字重掉回常规 */
  font: inherit;
}
/* 带排序的表头会再包一层 sorters 容器，同样先继承 th 字体 */
:deep(.ant-table-column-sorters) {
  align-items: center;
  font: inherit;
}
:deep(.ant-table-column-title) {
  font: inherit;
  color: inherit;
  line-height: inherit;
}
</style>
