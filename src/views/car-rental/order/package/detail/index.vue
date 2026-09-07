<template>
  <div class="page-detail p-5">
    <!-- 订单详情头部 -->
    <a-card class="mb-4">
      <template #title>
        <span>订单详情</span>
        <a-tag :color="getOrderStatusColor(orderDetail.orderStatus)" class="ml-2">
          {{ getOrderStatusText(orderDetail.orderStatus) }}
        </a-tag>
      </template>
      <template #extra>
        <a-space>
          <!-- 危险操作：取消订单 / 结束订单 均为高危(红) -->
          <a-button
            v-if="orderDetail.orderStatus === 'CREATED' || orderDetail.orderStatus === 'READY'"
            danger
            @click="handleOpenCancelModal"
            >取消订单</a-button
          >
          <a-button
            v-if="
              orderDetail.orderStatus === 'IN_USE' ||
              orderDetail.orderStatus === 'TO_RETURN' ||
              orderDetail.orderStatus === 'OVERDUE' ||
              orderDetail.orderStatus === 'BREACH'
            "
            danger
            @click="handleOpenEndModal"
            >结束订单</a-button
          >
        </a-space>
      </template>
      <a-descriptions title="基础信息" :column="4">
        <a-descriptions-item label="所属门店">{{
          orderDetail.storeName || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="订单编号">{{ orderDetail.orderNo || '-' }}</a-descriptions-item>
        <a-descriptions-item label="自动续租">
          <a-switch v-model:checked="autoRenewOn" :disabled="!autoRenewEnabled" />
        </a-descriptions-item>
        <a-descriptions-item label="创建时间">{{
          orderDetail.createTime || '-'
        }}</a-descriptions-item>
        <a-descriptions-item v-if="orderDetail.orderStatus === 'CANCELLED'" label="取消时间">{{
          orderDetail.cancelTime || '-'
        }}</a-descriptions-item>
        <a-descriptions-item v-if="orderDetail.orderStatus === 'COMPLETED'" label="完成时间">{{
          orderDetail.completeTime || '-'
        }}</a-descriptions-item>
      </a-descriptions>
      <a-descriptions title="用户信息" :column="4">
        <a-descriptions-item label="账号">{{ orderDetail.account || '-' }}</a-descriptions-item>
        <a-descriptions-item label="手机号">{{ orderDetail.phone || '-' }}</a-descriptions-item>
        <a-descriptions-item label="邮箱">{{ orderDetail.email || '-' }}</a-descriptions-item>
      </a-descriptions>

    </a-card>

    <!-- 费用明细：与车辆详情共用 fee-detail 组件（a-card + 双行 summary） -->
    <fee-detail
      :order-detail="orderDetail"
      @confirm-pay="handleConfirmPay"
      @row-pay-split="handleRowPaySplit"
      @open-fund-detail="openFundDetail"
      @refund="handleRowRefund"
      @refund-record="handleRefundRecord"
      @cancel-renew="handleCancelRenew"
    />

    <!-- 改价记录弹窗：复用公共组件，按订单拆分（含前后快照）展示 -->
    <operation-records-modal ref="opRecordsRef" />

    <!-- 用户资料 / 车辆轨迹 / 电池轨迹：统一合并 tab（套餐同时含车辆与电池轨迹） -->
    <detail-tabs
      :order-detail="orderDetail"
      :show-vehicle="true"
      :show-battery="true"
      @assign-vehicle="handleAssignVehicle"
      @assign-battery="handleAssignBattery"
    />

    <!-- 退款记录弹窗（与车辆详情一致：底部退款合计行，金额列含渠道明细小字） -->
    <a-modal
      v-model:open="refundVisible"
      title="退款记录"
        width="1200px"
      :footer="null"
      @cancel="refundVisible = false"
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
              <strong>合计</strong>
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

    <!-- 绑定车辆弹窗 -->
    <a-modal
      :title="orderDetail.orderStatus === 'READY' ? '绑定车辆' : '换绑车辆'"
      :open="assignVehicleVisible"
      width="600px"
      @cancel="assignVehicleVisible = false"
      @ok="handleAssignVehicleConfirm"
    >
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="车型">
          <span>{{ orderDetail.carModel || '-' }}</span>
        </a-form-item>
        <a-form-item v-if="orderDetail.orderStatus !== 'READY'" label="原车架号">
          <span>{{ orderDetail.vin || '-' }}</span>
        </a-form-item>
        <a-form-item label="车架号">
          <a-select
            v-model:value="assignVehicleForm.vin"
            show-search
            placeholder="请选择车架号"
            style="width: 100%"
            :options="vinOptions"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 绑定电池弹窗 -->
    <a-modal
      :title="orderDetail.orderStatus === 'READY' ? '绑定电池' : '换绑电池'"
      :open="assignBatteryVisible"
      width="600px"
      @cancel="assignBatteryVisible = false"
      @ok="handleAssignBatteryConfirm"
    >
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="电池型号">
          <span>{{ orderDetail.batteryModel || '-' }}</span>
        </a-form-item>
        <a-form-item v-if="orderDetail.orderStatus !== 'READY'" label="原电池编号">
          <span>{{ orderDetail.batteryNo || '-' }}</span>
        </a-form-item>
        <a-form-item label="电池编号">
          <a-select
            v-model:value="assignBatteryForm.batteryNo"
            show-search
            placeholder="请选择电池编号"
            style="width: 100%"
            :options="batteryNoOptions"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 取消订单弹窗 -->
    <a-modal
      v-model:open="cancelVisible"
      title="取消订单"
      width="480px"
      @cancel="cancelVisible = false"
      @ok="handleCancelOrder"
    >
      <a-form :label-col="{ span: 5 }" :wrapper-col="{ span: 18 }">
        <a-form-item label="支付状态">
          <a-tag :color="getPayStatusColor(orderDetail.payStatus, orderDetail.orderStatus)">
            {{ getPayStatusText(orderDetail.payStatus, orderDetail.orderStatus) }}
          </a-tag>
        </a-form-item>
        <a-form-item label="取消原因">
          <a-textarea
            v-model:value="cancelForm.reason"
            :maxlength="64"
            :rows="4"
            show-count
            placeholder="请输入取消原因"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 改价弹窗：合并改价能力，入口唯一 -->
    <pay-split-modal ref="paySplitRef" @success="handlePaySplitSuccess" />
    <!-- 退款弹窗（渠道双分区，主单/续租单行内退款） -->
    <refund-channel-modal ref="refundChannelRef" @submit="handleRefundSubmit" />
    <!-- 结束订单退押金弹窗 -->
    <refund-channel-modal ref="endRefundRef" @submit="handleEndRefundSubmit" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, h } from 'vue'
import { useRoute } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import { getCurrencySymbol } from '@/utils/utils'
import DetailTabs from '../../detail-tabs/index.vue'
import FeeDetail from '../../fee-detail/index.vue'
import PaySplitModal from '../../pay-split/modal.vue'
import OperationRecordsModal from '../../operation-records/modal.vue'
import RefundChannelModal from '../../refund-channel/modal.vue'

const route = useRoute()

// 自动续租开关（订单维度，opt-in，默认关闭；类型开关来自订单配置，原型默认启用）
const autoRenewOn = ref(false)
const autoRenewEnabled = ref(true)
const refundVisible = ref(false)
const refundRecordTargetRef = ref(null)
const refundList = computed(() =>
  [...(refundRecordTargetRef.value?.refundRecords || [])].sort((a, b) =>
    (b.refundTime || '').localeCompare(a.refundTime || ''),
  ),
)
// 退款记录弹窗合计：仅统计当前查看行（refundList）的退款，而非整单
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
// 弹窗合计总额按渠道汇总（租金 + 押金合并，仅当前查看行 refundList）
const refundRowTotalByChannel = computed(() => {
  const map = {}
  refundList.value.forEach((r) =>
    (r.items || []).forEach((i) => {
      map[i.method] = (map[i.method] || 0) + Number(i.amount)
    }),
  )
  return map
})
// ===== 退款记录渲染（与车辆详情一致：渠道明细小字 + 状态文案映射）=====
const refundMethodMap = {
  '2C2P': '2C2P',
  WALLET: '钱包',
  OFFLINE: '线下支付',
}
const refundMethodText = (m) => refundMethodMap[m] || m || '-'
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

const orderStatusMap = {
  CREATED: '已创建',
  READY: '待取用',
  IN_USE: '进行中',
  TO_RETURN: '待归还',
  OVERDUE: '已超期',
  BREACH: '已违约',
  COMPLETED: '已完成',
  CANCELLED: '已取消',
}
const orderStatusColorMap = {
  CREATED: 'default',
  READY: 'blue',
  IN_USE: 'cyan',
  TO_RETURN: 'purple',
  OVERDUE: 'red',
  BREACH: 'volcano',
  COMPLETED: 'green',
  CANCELLED: 'default',
}
const getOrderStatusText = (s) => orderStatusMap[s] || s
const getOrderStatusColor = (s) => orderStatusColorMap[s] || 'default'
const getPayStatusText = (status, orderStatus) =>
  orderStatus === 'CREATED'
    ? '待支付'
    : status === 'PAID' && orderStatus !== 'CANCELLED'
      ? '已支付'
      : '未支付'
const getPayStatusColor = (status, orderStatus) =>
  orderStatus === 'CREATED'
    ? 'orange'
    : status === 'PAID' && orderStatus !== 'CANCELLED'
      ? 'green'
      : 'orange'

// 改价记录：复用公共组件，按订单拆分（含前后快照）展示
const opRecordsRef = ref()
const openFundDetail = (row) => {
  opRecordsRef.value?.open(row)
}

const handleRefundRecord = (record) => {
  refundRecordTargetRef.value = record
  refundVisible.value = true
}

// 行内退款（主单/续租单）统一走渠道双分区退款弹窗，提交后更新对应行支付状态并沉淀退款记录
const refundChannelRef = ref()
const refundTargetRef = ref(null)
const handleRowRefund = (record) => {
  refundTargetRef.value = record
  refundChannelRef.value?.open(record, {
    title: record.orderKindText === '主订单' ? '订单退款' : '续租单退款',
    mode: 'refund',
  })
}

// 取消续租：仅待支付续租单可取消，二次确认后标记「已取消」（灰显不可操作、不再计入费用）
const handleCancelRenew = (record) => {
  Modal.confirm({
    title: '取消续租',
    content: '确定取消本次续租？取消后不可恢复',
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const sub = (orderDetail.value.renewSubOrders || []).find(
        (s) => s.subOrderNo === record.orderNo,
      )
      if (sub) sub.cancelRenew = true
      message.success('续租已取消')
    },
  })
}

// 设置目标行（主单/续租单）的支付状态：主单用枚举，续租单用中文文案
const RENEW_PAY_TEXT = {
  PAYING: '支付中',
  PAID: '已支付',
  REFUNDING: '退款中',
  PARTIAL_REFUND: '部分退款',
  FULL_REFUND: '全部退款',
}
const setRowPayStatus = (row, status) => {
  if (row.orderNo === orderDetail.value.orderNo) {
    orderDetail.value.payStatus = status
  } else {
    const sub = (orderDetail.value.renewSubOrders || []).find(
      (s) => s.subOrderNo === row.orderNo,
    )
    if (sub) sub.subPayStatus = RENEW_PAY_TEXT[status] || status
  }
}
// 提交退款：沉淀退款记录（按渠道明细）并流转支付状态
const handleRefundSubmit = ({ refundNo, rentAmount, depositAmount, items, reason }) => {
  const target = refundTargetRef.value || orderDetail.value
  if (!target.refundRecords) target.refundRecords = []
  const record = {
    refundNo,
    refundTime: new Date().toLocaleString('sv').replace('T', ' '),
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
  // 立即把该单支付状态置为「退款中」
  if (hasRefund) setRowPayStatus(target, 'REFUNDING')
  message.success(`退款申请已提交${parts.length ? `（${parts.join('、')}）` : ''}`)
  // 模拟异步：几秒后退款完成，按是否已全额退完切换为部分退款 / 全部退款
  if (hasRefund) {
    setTimeout(() => {
      record.refundStatus = 'SUCCESS'
      record.finishTime = new Date().toLocaleString('sv').replace('T', ' ')
      const refunded = target.refundRecords
        .filter((r) => r.refundStatus === 'SUCCESS')
        .reduce((s, r) => s + (Number(r.rentAmount) || 0) + (Number(r.depositAmount) || 0), 0)
      const payable = (Number(target.rentFee) || 0) + (Number(target.deposit) || 0)
      setRowPayStatus(target, refunded >= payable - 1e-9 ? 'FULL_REFUND' : 'PARTIAL_REFUND')
      message.success('退款成功')
    }, 2500)
  }
}
const endRefundRef = ref()
const handleOpenEndModal = () => {
  endRefundRef.value?.open(orderDetail.value, {
    title: '结束订单',
    mode: 'end',
  })
}
const handleEndRefundSubmit = ({ depositAmount, items, reason }) => {
  const d = orderDetail.value
  if (!d.refundRecords) d.refundRecords = []
  const record = {
    refundNo: `TK${Date.now()}`,
    refundTime: new Date().toLocaleString('sv').replace('T', ' '),
    operator: 'op_admin',
    reason,
    rentAmount: 0,
    depositAmount,
    refundSource: '',
    refundStatus: 'REFUNDING',
    items,
  }
  d.refundRecords.push(record)
  if (depositAmount > 0) d.payStatus = 'REFUNDING'
  d.orderStatus = 'COMPLETED'
  d.completeTime = new Date().toLocaleString('sv').replace('T', ' ')
  message.success(`订单已结束${depositAmount > 0 ? `，已退押金 ${getCurrencySymbol()} ${depositAmount.toFixed(2)}` : ''}`)
  if (depositAmount > 0) {
    setTimeout(() => {
      record.refundStatus = 'SUCCESS'
      record.finishTime = new Date().toLocaleString('sv').replace('T', ' ')
      const refunded = d.refundRecords
        .filter((r) => r.refundStatus === 'SUCCESS')
        .reduce((s, r) => s + (Number(r.depositAmount) || 0), 0)
      const payable = Number(d.deposit) || 0
      d.payStatus = refunded >= payable - 1e-9 ? 'FULL_REFUND' : 'PARTIAL_REFUND'
      message.success('退款成功')
    }, 2500)
  }
}
const vinOptions = [
  'LVFAC2AG5J3000990',
  'LVFAC2AG5J3000123',
  'LVFAC2AG5J3000789',
  'LVFAC2AG5J3000101',
  'LVFAC2AG5J3000202',
  'LVFAC2AG5J3000303',
  'LVFAC2AG5J3000404',
  'LVFAC2AG5J3000505',
].map((v) => ({ value: v, label: v }))

const batteryNoOptions = [
  'BAT-80001',
  'BAT-80002',
  'BAT-80003',
  'BAT-80004',
  'BAT-80005',
  'BAT-80006',
  'BAT-80007',
  'BAT-80008',
  'BAT-80009',
].map((v) => ({ value: v, label: v }))

const assignVehicleVisible = ref(false)
const assignVehicleForm = reactive({
  vin: '',
})
const handleAssignVehicle = () => {
  assignVehicleForm.vin = orderDetail.value.vin || ''
  assignVehicleVisible.value = true
}
const handleAssignVehicleConfirm = () => {
  orderDetail.value.vin = assignVehicleForm.vin
  message.success('已绑定车辆')
  assignVehicleVisible.value = false
}

const assignBatteryVisible = ref(false)
const assignBatteryForm = reactive({
  batteryNo: '',
})
const handleAssignBattery = () => {
  assignBatteryForm.batteryNo = orderDetail.value.batteryNo || ''
  assignBatteryVisible.value = true
}
const handleAssignBatteryConfirm = () => {
  orderDetail.value.batteryNo = assignBatteryForm.batteryNo
  message.success('已绑定电池')
  assignBatteryVisible.value = false
}

const cancelVisible = ref(false)
const cancelForm = reactive({
  reason: '',
})

const handleOpenCancelModal = () => {
  cancelForm.reason = ''
  cancelVisible.value = true
}

const handleCancelOrder = () => {
  Modal.confirm({
    title: '取消订单',
    content: '确定取消该订单？取消后不可恢复',
    okText: '确定',
    cancelText: '取消',
    onOk() {
      orderDetail.value.orderStatus = 'CANCELLED'
      if (orderDetail.value.payStatus === 'PAID') {
        orderDetail.value.payStatus = 'UNPAID'
      }
      message.success('订单已取消')
      cancelVisible.value = false
    },
  })
}

// 确认支付：主订单（待取用）与续租单（线下渠道）均可确认收款
const handleConfirmPay = (record) => {
  const nowStr2 = () => {
    const d = new Date()
    const p = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
  }
  const isMain = !record || record.orderKindText === '主订单'
  Modal.confirm({
    title: '确认支付',
    content: '确认用户已完成线下支付？',
    onOk: () => {
      if (isMain) {
        orderDetail.value.payStatus = 'PAID'
        orderDetail.value.orderStatus = 'READY'
        orderDetail.value.payTime = nowStr2()
        message.success('已确认收款，订单待取用')
      } else {
        const sub = (orderDetail.value.renewSubOrders || []).find(
          (s) => s.subOrderNo === record.orderNo,
        )
        if (sub) {
          sub.subPayStatus = '已支付'
          sub.payTime = nowStr2()
          message.success('已确认收款，续租单已支付')
        }
      }
    },
  })
}

// 改价弹窗（订单列表操作列，仅可操作行显示）：合并改价能力，入口唯一
const paySplitRef = ref()
const handleRowPaySplit = (row) => {
  paySplitRef.value?.open({
    orderNo: row.orderNo,
    rentFee: row.rentFee,
    deposit: row.deposit,
    payChannel: row.payChannel,
    paymentSplit: row.paymentSplit,
  })
}

// 按 orderNo 定位资金目标：主单或其续租子单
const findMoneyTarget = (orderNo) => {
  const d = orderDetail.value
  if (!orderNo || orderNo === d.orderNo) return d
  return (d.renewSubOrders || []).find((r) => r.subOrderNo === orderNo) || d
}

// 改价=支付拆分：按各渠道合计更新金额，沉淀拆分审计（前后快照），不再写 priceChanges
const handlePaySplitSuccess = ({ orderNo, newRent, newDeposit, rentSplit, depositSplit, audit }) => {
  const d = orderDetail.value
  const target = findMoneyTarget(orderNo)
  target.rentFee = newRent
  target.deposit = newDeposit
  target.paymentSplit = { rentSplit, depositSplit }
  if (!Array.isArray(target.paySplitAudits)) target.paySplitAudits = []
  target.paySplitAudits.push(audit)
  const mock = mockOrders.find((o) => o.orderNo === d.orderNo)
  if (mock) {
    const mt =
      target === d
        ? mock
        : (mock.renewSubOrders || []).find((r) => r.subOrderNo === orderNo)
    if (mt) {
      mt.rentFee = newRent
      mt.deposit = newDeposit
      mt.paymentSplit = target.paymentSplit
      mt.paySplitAudits = target.paySplitAudits
    }
  }
  message.success('改价已保存')
}

// 与列表同构的模拟数据，保证详情与列表展示一致
const mockOrders = [
  {
    orderNo: 'PKG202608240014',
    account: 'agus_pratama',
    phone: '081322233344',
    email: 'agus@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-001',
    capacity: '48V 24Ah',
    orderStatus: 'IN_USE',
    rentFee: 100000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 7,
    rentStart: '2026-08-18 09:00:00',
    rentEnd: '2026-08-25 09:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    payTime: '2026-08-18 08:50:00',
    createTime: '2026-08-18 08:40:00',
    renewNo: 'XN202608220003',
    renewType: 'USER_APPLY',
    renewStatus: 'PENDING',
    subOrderNo: 'PKG202608260015',
    // 主单资金明细：改价 / 支付
    priceChanges: [
      {
        changeNo: 'GJ202608190001',
        changeType: 'DEPOSIT',
        oldAmount: 100000,
        newAmount: 90000,
        diffAmount: -10000,
        reason: '套餐押金优惠',
        operator: 'op_admin',
        status: 'EFFECTIVE',
        createTime: '2026-08-19 10:00:00',
      },
    ],
    paySplitAudits: [
      {
        splitNo: 'CF202608190001',
        operator: 'op_admin',
        createTime: '2026-08-19 10:00:00',
        reason: '套餐押金优惠',
        before: {
          rentFee: 100000,
          deposit: 100000,
          rentSplit: [{ method: 'OFFLINE', amount: 100000 }],
          depositSplit: [{ method: 'OFFLINE', amount: 100000 }],
        },
        after: {
          rentFee: 100000,
          deposit: 90000,
          rentSplit: [{ method: 'OFFLINE', amount: 100000 }],
          depositSplit: [{ method: 'WALLET', amount: 90000 }],
        },
      },
    ],
    payItems: [
      {
        payItemNo: 'PAY202608180001',
        paySource: 'WALLET',
        amount: 50000,
        channelTradeNo: '-',
        payTime: '2026-08-18 08:50:00',
        operator: '-',
      },
      {
        payItemNo: 'PAY202608180002',
        paySource: 'OFFLINE',
        amount: 50000,
        channelTradeNo: 'CASH20260818',
        payTime: '2026-08-18 08:51:00',
        operator: 'op_admin',
      },
    ],
    // 续租单（以子单为主线，展开含改价/支付）
    renewSubOrders: [
      {
        subOrderNo: 'PKG202608260015',
        renewType: 'USER_APPLY',
        rentType: 'daily',
        rentCount: 5,
        newRentStart: '2026-08-25 09:00:00',
        newRentEnd: '2026-08-30 09:00:00',
        renewRentFee: 100000,
        subPayStatus: '待支付',
        priceChanges: [],
        payItems: [
          {
            payItemNo: 'PAY202608260001',
            paySource: 'WALLET',
            amount: 100000,
            channelTradeNo: '-',
            payTime: '2026-08-26 09:10:00',
            operator: '-',
          },
        ],
      },
    ],
  },
  {
    orderNo: 'PKG202608240011',
    account: 'joko_widodo',
    phone: '081299988877',
    email: 'joko@example.com',
    packageName: '长租尊享套餐',
    carModel: 'YD-E-Bike Pro',
    batteryModel: 'YD-BAT-002',
    capacity: '60V 32Ah',
    orderStatus: 'CREATED',
    rentFee: 800000,
    deposit: 300000,
    rentType: 'monthly',
    rentCount: 1,
    rentStart: '2026-08-25 09:00:00',
    rentEnd: '2026-09-25 09:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'UNPAID',
    createTime: '2026-08-24 11:30:12',
  },
  {
    orderNo: 'PKG202608160006',
    account: 'rina_saputri',
    phone: '081244455566',
    email: 'rina@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-001',
    capacity: '48V 24Ah',
    orderStatus: 'CREATED',
    rentFee: 100000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 3,
    rentStart: '2026-08-16 10:00:00',
    rentEnd: '2026-08-19 10:00:00',
    payChannel: '2C2P',
    payStatus: 'UNPAID',
    createTime: '2026-08-16 09:50:00',
  },
  {
    orderNo: 'PKG202608100001',
    account: 'budi_santoso',
    phone: '081277744422',
    email: 'budi@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80001',
    capacity: '48V 24Ah',
    orderStatus: 'READY',
    rentFee: 100000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 7,
    rentStart: '2026-08-10 19:00:00',
    rentEnd: '2026-08-17 19:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-10 19:05:21',
    payTime: '2026-08-10 19:05:35',
  },
  {
    orderNo: 'PKG202608130003',
    account: 'user_annie',
    phone: '081234567890',
    email: 'annie@example.com',
    packageName: '长租尊享套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80003',
    capacity: '72V 40Ah',
    orderStatus: 'IN_USE',
    rentFee: 150000,
    deposit: 100000,
    rentType: 'weekly',
    rentCount: 2,
    rentStart: '2026-08-13 09:00:00',
    rentEnd: '2026-08-27 09:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-13 09:12:33',
    payTime: '2026-08-13 09:12:58',
    pickupTime: '2026-08-13 09:30:00',
  },
  {
    orderNo: 'PKG202608150007',
    account: 'agus_setiawan',
    phone: '081266677788',
    email: 'agus@example.com',
    packageName: '长租尊享套餐',
    carModel: 'YD-E-Bike Pro',
    batteryModel: 'YD-BAT-002',
    batteryNo: 'BAT-80007',
    capacity: '60V 32Ah',
    orderStatus: 'TO_RETURN',
    rentFee: 150000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 1,
    rentStart: '2026-08-15 13:00:00',
    rentEnd: '2026-08-22 13:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-15 13:10:00',
    payTime: '2026-08-15 13:10:25',
    pickupTime: '2026-08-15 14:00:00',
  },
  {
    orderNo: 'PKG202608140008',
    account: 'dewi_anggraini',
    phone: '081277788899',
    email: 'dewi@example.com',
    packageName: '长租尊享套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-003',
    batteryNo: 'BAT-80008',
    capacity: '60V 32Ah',
    orderStatus: 'OVERDUE',
    rentFee: 800000,
    deposit: 150000,
    rentType: 'weekly',
    rentCount: 2,
    rentStart: '2026-08-14 15:00:00',
    rentEnd: '2026-10-14 15:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-14 15:05:00',
    payTime: '2026-08-14 15:05:20',
    pickupTime: '2026-08-14 16:00:00',
  },
  {
    orderNo: 'PKG202608130009',
    account: 'budi_hartono',
    phone: '081288899900',
    email: 'budi2@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Pro',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80009',
    capacity: '72V 40Ah',
    orderStatus: 'BREACH',
    rentFee: 150000,
    deposit: 100000,
    rentType: 'monthly',
    rentCount: 2,
    rentStart: '2026-08-13 10:00:00',
    rentEnd: '2026-08-27 10:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-13 10:15:00',
    payTime: '2026-08-13 10:15:18',
    pickupTime: '2026-08-13 11:00:00',
  },
  {
    orderNo: 'PKG202608110004',
    account: 'siti_nurhaliza',
    phone: '081255599877',
    email: 'siti@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80004',
    capacity: '48V 24Ah',
    orderStatus: 'COMPLETED',
    rentFee: 100000,
    deposit: 100000,
    completeTime: '2026-08-18 18:30:00',
    rentType: 'daily',
    rentCount: 7,
    rentStart: '2026-08-11 08:00:00',
    rentEnd: '2026-08-18 08:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-11 08:30:00',
    payTime: '2026-08-11 08:30:22',
    pickupTime: '2026-08-11 09:00:00',
  },
  {
    orderNo: 'PKG202608090005',
    account: 'maya_putri',
    cancelTime: '2026-08-09 15:30:00',
    phone: '081233366699',
    email: 'maya@example.com',
    packageName: '长租尊享套餐',
    carModel: 'YD-E-Bike Pro',
    batteryModel: 'YD-BAT-002',
    batteryNo: 'BAT-80005',
    capacity: '72V 40Ah',
    orderStatus: 'CANCELLED',
    rentFee: 800000,
    deposit: 150000,
    rentRefund: 110000,
    depositRefund: 100000,
    rentType: 'daily',
    rentCount: 1,
    rentStart: '2026-08-09 11:00:00',
    rentEnd: '2026-09-09 11:00:00',
    payChannel: '2C2P',
    payStatus: 'UNPAID',
    createTime: '2026-08-09 11:20:44',
    payTime: '2026-08-09 11:20:59',
    pickupTime: '2026-08-09 12:00:00',
  },
  {
    orderNo: 'PKG202608240015',
    account: 'rika_amalia',
    phone: '081377788899',
    email: 'rika@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80011',
    capacity: '48V 24Ah',
    orderStatus: 'READY',
    rentFee: 100000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 2,
    rentStart: '2026-08-24 14:00:00',
    rentEnd: '2026-08-26 14:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-24 13:15:00',
    payTime: '2026-08-24 13:20:00',
  },
  {
    orderNo: 'PKG202608240016',
    account: 'bagus_pamungkas',
    phone: '081388899900',
    email: 'bagus@example.com',
    packageName: '周末畅骑套餐',
    carModel: 'YD-E-Bike Pro',
    batteryModel: 'YD-BAT-003',
    batteryNo: 'BAT-80012',
    capacity: '60V 32Ah',
    orderStatus: 'TO_RETURN',
    rentFee: 150000,
    deposit: 100000,
    rentType: 'weekly',
    rentCount: 1,
    rentStart: '2026-08-20 10:00:00',
    rentEnd: '2026-08-27 10:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-20 09:40:00',
    payTime: '2026-08-20 09:45:00',
    pickupTime: '2026-08-20 10:00:00',
  },
  {
    orderNo: 'PKG202608240017',
    account: 'fitri_handayani',
    phone: '081399900011',
    email: 'fitri@example.com',
    packageName: '长租尊享套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-002',
    batteryNo: 'BAT-80013',
    capacity: '60V 32Ah',
    orderStatus: 'OVERDUE',
    rentFee: 800000,
    deposit: 300000,
    rentType: 'monthly',
    rentCount: 1,
    rentStart: '2026-08-10 09:00:00',
    rentEnd: '2026-09-10 09:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-10 08:25:00',
    payTime: '2026-08-10 08:30:00',
    pickupTime: '2026-08-10 09:00:00',
  },
  {
    orderNo: 'PKG202608240018',
    account: 'hendra_gunawan',
    phone: '081300011122',
    email: 'hendra@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Pro',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80014',
    capacity: '48V 24Ah',
    orderStatus: 'BREACH',
    rentFee: 100000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 7,
    rentStart: '2026-08-08 10:00:00',
    rentEnd: '2026-08-15 10:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-08 09:45:00',
    payTime: '2026-08-08 09:50:00',
    pickupTime: '2026-08-08 10:00:00',
  },
  {
    orderNo: 'PKG202608240019',
    account: 'indah_permatasari',
    phone: '081311122233',
    email: 'indah@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80015',
    capacity: '48V 24Ah',
    orderStatus: 'COMPLETED',
    rentFee: 100000,
    deposit: 100000,
    completeTime: '2026-08-21 18:30:00',
    rentType: 'daily',
    rentCount: 3,
    rentStart: '2026-08-18 09:00:00',
    rentEnd: '2026-08-21 09:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-18 08:35:00',
    payTime: '2026-08-18 08:40:00',
    pickupTime: '2026-08-18 09:00:00',
  },
  {
    orderNo: 'PKG202608240020',
    account: 'joko_susilo',
    phone: '081322233344',
    email: 'joko2@example.com',
    packageName: '周末畅骑套餐',
    carModel: 'YD-E-Bike Pro',
    batteryModel: 'YD-BAT-002',
    batteryNo: 'BAT-80016',
    capacity: '60V 32Ah',
    orderStatus: 'CANCELLED',
    rentFee: 150000,
    deposit: 100000,
    rentType: 'weekly',
    rentCount: 2,
    rentStart: '2026-08-22 11:00:00',
    rentEnd: '2026-09-05 11:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'UNPAID',
    createTime: '2026-08-22 10:20:00',
    payTime: '-',
  },
]

// TODO: 接入订单详情接口，当前取列表同构模拟数据
const orderDetail = ref({
  storeName: '-',
  capacity: '-',
  rentTypeText: '-',
  payStatus: 'PAID',
  payTime: '-',
  centralNo: '-',
  vin: '-',
  ...(mockOrders.find((o) => o.orderNo === route.query.orderNo) || mockOrders[0]),
})
</script>

<style scoped>
.ml-2 {
  margin-left: 8px;
}
.renew-expanded {
  padding: 8px 4px;
}
.renew-sub-title {
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
  margin: 12px 0 8px;
}
.renew-sub-title:first-child {
  margin-top: 0;
}
.amount-text {
  color: #fa8c16;
  font-weight: 500;
}

.map-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 320px;
  background: #f0f0f0;
  border-radius: 4px;
  color: #999;
  font-size: 14px;
}
.map-icon {
  font-size: 48px;
  margin-bottom: 8px;
}
.track-body {
  display: flex;
  gap: 16px;
  align-items: stretch;
}
.track-map {
  flex: 1;
  min-height: 360px;
}
.track-device-panel {
  width: 320px;
  flex-shrink: 0;
  border-left: 1px solid #f0f0f0;
  padding-left: 16px;
}
.device-group {
  margin-bottom: 16px;
}
.device-group-title {
  font-weight: 600;
  margin-bottom: 8px;
  color: rgba(0, 0, 0, 0.85);
}
.device-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border: 1px solid #f0f0f0;
  border-radius: 6px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s;
}
.device-item:hover {
  border-color: #91caff;
}
.device-item.active {
  border-color: #1677ff;
  background: #e6f4ff;
}
.device-info {
  display: flex;
  flex-direction: column;
}
.device-model {
  font-weight: 500;
  color: rgba(0, 0, 0, 0.85);
}
.device-sn {
  color: #999;
  font-size: 12px;
  margin-top: 2px;
}
.device-time {
  color: #999;
  font-size: 12px;
  margin-top: 2px;
}
.empty-tip {
  color: #999;
  font-size: 13px;
  padding: 16px 0;
  text-align: center;
}
.track-slider-wrap {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}
.track-slider-wrap .play-btn {
  flex-shrink: 0;
  margin-right: 12px;
}
.track-slider-wrap .ant-slider {
  flex: 1;
}
.track-time-picker.ant-picker {
  border-color: #d9d9d9;
  border-radius: 6px;
  width: 420px;
}
.track-time-picker.ant-picker:hover,
.track-time-picker.ant-picker-focused,
.track-time-picker.ant-picker.ant-picker-focused {
  border-color: #d9d9d9;
  box-shadow: none;
}
.track-time-picker.ant-picker .ant-picker-clear {
  display: none;
}
.track-time-picker.ant-picker .ant-picker-suffix .anticon {
  color: rgba(0, 0, 0, 0.45);
}
</style>
