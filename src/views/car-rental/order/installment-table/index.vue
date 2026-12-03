<template>
  <div class="installment-table">
    <a-table
      :columns="columns"
      :data-source="rows"
      :pagination="{
        pageSize: 10,
        showSizeChanger: false,
        showTotal: (total) => `共 ${total} 条`,
      }"
      row-key="rowKey"
      :scroll="{ x: 1650 }"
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
          <a-space v-if="!record.cancelled && !record.isDown">
            <!-- 确认支付：钱包 / 线下支付的账期支持人工确认收款 -->
            <a
              v-if="
                record.canOperate &&
                (record.isBill ||
                  record.isFinal ||
                  ['OFFLINE', 'WALLET'].includes(record.payChannel))
              "
              @click="handleConfirmPay(record)"
              >确认支付</a
            >
            <a v-if="record.canOperate" @click="handleRowPaySplit(record)">改价</a>
            <a
              v-if="['已支付', '部分退款'].includes(record.payStatusText)"
              @click="handleOpenRefund(record)"
              >退款</a
            >
            <a
              v-if="!record.isBill && record.priceChanges?.length"
              @click="openFundDetail(record)"
              >改价记录</a
            >
            <a
              v-if="['部分退款', '退款中', '全部退款'].includes(record.payStatusText)"
              @click="handleRefundRecord(record)"
              >退款记录</a
            >
          </a-space>
        </template>
      </template>
    </a-table>

    <!-- 改价 / 改价记录 / 退款 / 退款记录 -->
    <price-change-modal ref="priceChangeRef" @success="handlePaySplitSuccess" />
    <operation-records-modal ref="operationRecordsRef" />
    <refund-channel-modal ref="refundChannelRef" @submit="handleRefundSubmit" />
    <refund-record-modal ref="refundRecordRef" />
  </div>
</template>

<style scoped>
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

<script setup>
import { computed, h, ref } from 'vue'
import { message, Modal } from 'ant-design-vue'
import dayjs from '@/utils/dayjs'
import { formatAmount, getCurrencySymbol, performanceStatusColorMap } from '@/utils/utils'
import {
  getFinalPaymentDueDate,
  getFinalPaymentOverdueDays,
  hasRtoFinalPayment,
  restoreRtoStatusIfCleared,
} from '../../utils/orderLifecycle.js'
import PriceChangeModal from '../price-change/modal.vue'
import OperationRecordsModal from '../operation-records/modal.vue'
import RefundChannelModal from '../refund-channel/modal.vue'
import RefundRecordModal from '../refund-record/modal.vue'

// 以租代购账期表格：首期（主订单）+ 后续账期，操作（确认支付/改价/退款/退款记录）内聚在本组件
const props = defineProps({
  orderDetail: { type: Object, required: true },
})

const payChannelMap = {
  WECHAT: '微信支付',
  ALIPAY: '支付宝',
  '2C2P': '2C2P',
  OFFLINE: '线下支付',
  WALLET: '钱包',
}
const getPayChannelText = (channel) => payChannelMap[channel] || channel || '-'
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

// 租金单元格：金额下方展示该期定价构成
const RENT_BREAKDOWN_STYLE = {
  marginTop: '2px',
  fontSize: '12px',
  fontWeight: 400,
  color: 'rgba(0, 0, 0, 0.45)',
  whiteSpace: 'nowrap',
}
const renderAmountCell = (amount) => h('div', amount != null ? formatAmount(amount) : '-')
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

// ===== 表头枚举筛选 + 账期排序（受控 sortOrder） =====
const channelText = (record) =>
  ['待支付', '已取消'].includes(record.payStatusText) ? '-' : record.payChannelText || '-'

// 支付状态完整枚举（与后端字典一致）
const PAY_STATUS_OPTIONS = ['待支付', '支付中', '已支付', '退款中', '部分退款', '全部退款', '已取消']
const OVERDUE_STATUS_OPTIONS = ['正常', '逾期']
// 支付渠道完整枚举（与订单支付渠道字典一致）
const PAY_CHANNEL_OPTIONS = ['2C2P', '线下支付', '钱包']
const enumFilters = (list) => list.map((text) => ({ text, value: text }))

// 排序状态：账期按开始时间排序
const sortState = ref({ columnKey: '', order: null })
const handleTableChange = (_pagination, _filters, sorter) => {
  sortState.value = { columnKey: sorter.columnKey || '', order: sorter.order || null }
}

const columns = computed(() => {
  return [
    {
      title: '期次',
      key: 'orderType',
      width: 110,
      customRender: ({ record }) => {
        if (record.isDown) return '首付'
        return record.isFinal ? '尾款' : `第${record.periodNo}/${record.periodCount}期`
      },
      // 排序底层按创建时间；首付/首期固定最前、尾款固定最后，中间账期按创建时间 + 期次
      sorter: (a, b) => {
        const rank = (r) => (r.isDown ? 0 : r.isMain ? 1 : r.isFinal ? 3 : 2)
        if (rank(a) !== rank(b)) return rank(a) - rank(b)
        const byCreate = String(a.createTime || '').localeCompare(String(b.createTime || ''))
        if (byCreate !== 0) return byCreate
        return (Number(a.periodNo) || 0) - (Number(b.periodNo) || 0)
      },
      sortOrder: sortState.value.columnKey === 'orderType' ? sortState.value.order : null,
    },
    {
      title: '账期',
      key: 'rentPeriod',
      width: 240,
      customRender: ({ record }) =>
        record.isFinal ? '-' : `${record.rentStart || '-'} ~ ${record.rentEnd || '-'}`,
    },
    {
      title: '付款日',
      key: 'dueDate',
      width: 170,
      customRender: ({ record }) => record.dueDate || '-',
    },
    { title: '租金', key: 'rentFee', width: 170, customRender: renderRentCell },
    { title: '押金', key: 'deposit', width: 120, customRender: renderDepositCell },
    { title: '合计', key: 'total', width: 140, customRender: renderTotalCell },
    {
      title: '支付状态',
      key: 'payStatus',
      width: 110,
      filters: enumFilters(PAY_STATUS_OPTIONS),
      onFilter: (value, record) => record.payStatusText === value,
    },
    {
      title: '履约状态',
      key: 'overdueStatus',
      width: 130,
      filters: enumFilters(OVERDUE_STATUS_OPTIONS),
      onFilter: (value, record) => record.overdueStatus === value,
    },
    {
      title: '支付渠道',
      key: 'payChannel',
      width: 120,
      // 未支付 / 已取消的账期没有实际支付渠道
      customRender: ({ record }) => channelText(record),
      filters: enumFilters(PAY_CHANNEL_OPTIONS),
      onFilter: (value, record) => channelText(record) === value,
    },
    { title: '支付时间', dataIndex: 'payTime', key: 'payTime', width: 170 },
    { title: '操作', key: 'action', width: 200, fixed: 'right' },
  ]
})

// 账期 / 尾款支付状态颜色
const statusColor = (status) =>
  status === '已支付'
    ? 'green'
    : status === '部分退款'
      ? 'gold'
      : status === '全部退款'
        ? 'red'
        : status === '已取消'
          ? 'default'
          : 'orange'

// 首期（主订单）+ 第 2..N 期账期（终止分期后作废的账期保留展示）+ 尾款行
const rows = computed(() => {
  const d = props.orderDetail
  if (!d) return []
  // 首期应付时间 = 期初 + 付款日偏移；已支付的首期冻结在支付时点，不随付款日调整
  const mainPaid = !!d.payTime && d.payTime !== '-'
  const mainDueDate =
    mainPaid || !d.rentStart
      ? d.payTime || '-'
      : dayjs(d.rentStart).add(Number(d.payDayOffset) || 0, 'day').format('YYYY-MM-DD HH:mm:ss')
  const main = {
    rowKey: d.orderNo,
    isMain: true,
    orderKindText: '首期',
    dueDate: mainDueDate,
    periodNo: 1,
    periodCount: d.totalPeriods,
    // 首期须先支付后才能绑定设备，故履约状态恒为正常
    overdueStatus: '正常',
    overdueDays: 0,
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
  const bills = [...(d.installmentBills || [])]
    // 账期行按创建时间升序排列（历史行在前，重排生成的新账期在后）
    .sort((a, b) => String(a.createTime || '').localeCompare(String(b.createTime || '')))
    .map((b) => ({
    rowKey: b.billNo,
    orderKindText: '账期',
    isBill: true,
    periodNo: b.periodNo,
    periodCount: b.periodCount,
    orderNo: b.billNo,
    rentFee: b.rentAmount,
    deposit: 0,
    pricingSnapshot: b.cancelled ? null : b.pricingSnapshot || d.pricingSnapshot,
    createTime: b.createTime || d.createTime || '',
    rentType: d.rentType,
    rentCount: d.rentCount,
    rentStart: b.startTime,
    rentEnd: b.endTime,
    dueDate: b.dueDate,
    overdueStatus: b.cancelled ? '' : b.overdueStatus,
    overdueDays: b.overdueDays || 0,
    payChannel: b.payChannel,
    payChannelText: getPayChannelText(b.payChannel),
    payStatusText: b.cancelled ? '已取消' : b.payStatus,
    payStatusColor: b.cancelled ? 'default' : statusColor(b.payStatus),
    payTime: b.payTime || '-',
    canOperate: !b.cancelled && b.payStatus === '待支付',
    cancelled: b.cancelled,
    paymentSplit: null,
    refundRecords: b.refundRecords || (b.refundRecords = []),
    priceChanges: [],
    paySplitAudits: [],
  }))
  // 首付：仅整单重构后存在，单独一行排在首期之前；随首期一并收取，无独立操作
  const downPayment = Number(d.downPayment) || 0
  const downRow =
    downPayment > 0
      ? (() => {
          const step =
            d.rentStart && d.rentEnd
              ? Math.max(1, dayjs(d.rentEnd).diff(dayjs(d.rentStart), 'day'))
              : 1
          const start = dayjs(d.rentStart || undefined).subtract(step, 'day')
          const paid = d.payStatus === 'PAID'
          return {
            rowKey: `${d.orderNo}-DOWN`,
            isDown: true,
            orderKindText: '首付',
            orderNo: `${d.orderNo}-DOWN`,
            rentFee: downPayment,
            deposit: 0,
            rentStart: start.format('YYYY-MM-DD HH:mm:ss'),
            rentEnd: d.rentStart || '-',
            dueDate: start
              .add(Number(d.payDayOffset) || 0, 'day')
              .format('YYYY-MM-DD HH:mm:ss'),
            overdueStatus: '正常',
            overdueDays: 0,
            payChannel: paid ? d.payChannel : '',
            payChannelText: paid ? getPayChannelText(d.payChannel) : '-',
            payStatusText: paid ? '已支付' : '待支付',
            payStatusColor: paid ? 'green' : 'orange',
            payTime: paid ? d.payTime || '-' : '-',
            createTime: d.createTime || '',
            canOperate: false,
            cancelled: false,
            refundRecords: [],
            priceChanges: [],
            paySplitAudits: [],
          }
        })()
      : null
  // 尾款：定价方案配置 > 0 才生成，绑定后随账期出账；应缴日 = 最后一期付款日
  const finalStatus = d.finalPaymentStatus || '待支付'
  const finalOverdueDays = getFinalPaymentOverdueDays(d)
  const finalRow =
    hasRtoFinalPayment(d) && bills.length > 0
      ? {
          rowKey: `${d.orderNo}-FINAL`,
          isFinal: true,
          orderKindText: '尾款',
          orderNo: `${d.orderNo}-FINAL`,
          rentFee: Number(d.finalPayment) || 0,
          deposit: 0,
          rentStart: '',
          rentEnd: '',
          dueDate: getFinalPaymentDueDate(d) || '-',
          overdueStatus:
            finalStatus === '待支付'
              ? finalOverdueDays > 0
                ? '逾期'
                : '正常'
              : '',
          overdueDays: finalOverdueDays,
          payChannel: d.payChannel,
          payChannelText: getPayChannelText(d.payChannel),
          payStatusText: finalStatus,
          payStatusColor: statusColor(finalStatus),
          payTime: d.finalPaymentPayTime || '-',
          canOperate: finalStatus === '待支付',
          cancelled: finalStatus === '已取消',
          refundRecords: d.finalPaymentRefundRecords || (d.finalPaymentRefundRecords = []),
          priceChanges: d.finalPaymentPriceChanges || (d.finalPaymentPriceChanges = []),
        }
      : null
  // 已创建且已配置首付（未绑定）：第 1 期尚未创建，账期表只展示首付行
  const skipFirst = d.orderStatus === 'CREATED' && downPayment > 0
  return [
    ...(downRow ? [downRow] : []),
    ...(skipFirst ? [] : [main]),
    ...bills,
    ...(finalRow ? [finalRow] : []),
  ]
})

const nowStr = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

// 改价记录（仅首期有改价记录入口）
const operationRecordsRef = ref()
const openFundDetail = (row) => {
  operationRecordsRef.value?.open(row)
}

// 退款记录
const refundRecordRef = ref()
const handleRefundRecord = (row) => {
  refundRecordRef.value?.open(row)
}

// 改价：账期与尾款只有金额，无押金
const priceChangeRef = ref()
const handleRowPaySplit = (row) => {
  priceChangeRef.value?.open({
    orderNo: row.orderNo,
    rentFee: row.rentFee,
    deposit: row.isBill || row.isFinal ? null : row.deposit,
    // 首期 / 续租单带费用构成，可逐项直改；账期与尾款只有金额
    items: row.isBill || row.isFinal ? [] : row.pricingSnapshot?.items || [],
  })
}

const findMoneyTarget = (orderNo) => {
  const d = props.orderDetail
  if (!orderNo || orderNo === d.orderNo) return d
  return (d.installmentBills || []).find((b) => b.billNo === orderNo) || d
}

const handlePaySplitSuccess = ({ orderNo, changeRecords, newRent, newDeposit, newItems }) => {
  const d = props.orderDetail
  // 尾款改价：只调整订单尾款金额，记录挂到订单尾款
  if (orderNo === `${d.orderNo}-FINAL`) {
    d.finalPayment = newRent
    if (!Array.isArray(d.finalPaymentPriceChanges)) d.finalPaymentPriceChanges = []
    d.finalPaymentPriceChanges.unshift(...changeRecords)
    message.success('改价已保存')
    return
  }
  const target = findMoneyTarget(orderNo)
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
  message.success('改价已保存')
}

// 退款：按原渠道退回
const refundChannelRef = ref()
const refundTargetRef = ref(null)
const handleOpenRefund = (row) => {
  refundTargetRef.value = row
  refundChannelRef.value?.open(row, {
    title: '订单退款',
    mode: 'refund',
    // 首期 / 续租单带费用构成，按明细逐项退款；账期与尾款只有金额
    items: row.isBill || row.isFinal ? [] : row.pricingSnapshot?.items || [],
  })
}

const setRowPayStatus = (row, status) => {
  const d = props.orderDetail
  if (row.isFinal) {
    d.finalPaymentStatus = PAY_STATUS_TEXT[status] || status
    return
  }
  if (row.orderNo === d.orderNo) {
    d.payStatus = status
    return
  }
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
  const hasRefund = rentAmount > 0 || depositAmount > 0
  if (hasRefund) setRowPayStatus(target, 'REFUNDING')
  if (mode === 'end') {
    target.orderStatus = 'COMPLETED'
    target.completeTime = nowStr()
    message.success(
      `订单已结束${depositAmount > 0 ? `，已退押金 ${getCurrencySymbol()} ${Number(depositAmount).toFixed(2)}` : ''}`,
    )
  } else {
    message.success('退款申请已提交')
  }
  // 模拟异步办结：已退额与该单可退总额比较 → 全部退款/部分退款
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

// 确认支付：首期（线下）/ 账期
const handleConfirmPay = (record) => {
  const isMain = !record || record.isMain
  const isFinal = !!record?.isFinal
  Modal.confirm({
    title: '确认支付',
    content: isFinal
      ? '确认用户已完成尾款支付？'
      : isMain
        ? '确认用户已完成线下支付？'
        : '确认用户已完成本期租金支付？',
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      if (isFinal) {
        const d = props.orderDetail
        d.finalPaymentStatus = '已支付'
        d.finalPaymentPayTime = nowStr()
        message.success('已确认收款，尾款已支付')
        return
      }
      if (!isMain) {
        const bill = (props.orderDetail.installmentBills || []).find(
          (b) => b.billNo === record.orderNo,
        )
        if (bill) {
          bill.payStatus = '已支付'
          bill.payTime = nowStr()
          bill.overdueStatus = '正常'
          bill.overdueDays = 0
          // 逾期账期结清后自动解锁，订单状态回退「租赁中」
          restoreRtoStatusIfCleared(props.orderDetail)
          message.success('已确认收款，账期已支付')
        }
        return
      }
      const d = props.orderDetail
      d.payStatus = 'PAID'
      d.orderStatus = 'READY'
      d.payTime = nowStr()
      message.success('已确认收款，订单待绑定')
    },
  })
}
</script>
