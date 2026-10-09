<template>
  <div class="page-detail p-5">
    <a-card class="mb-4">
      <template #title>
        <span>订单详情</span>
        <a-tag :color="getOrderStatusColor(order.orderStatus)" class="ml-2">
          {{ getOrderStatusText(order.orderStatus) }}
        </a-tag>
      </template>
      <template #extra>
        <a-space>
          <a-button v-if="canCancel" danger @click="handleCancel">取消订单</a-button>
          <a-button v-if="canRefund" type="primary" @click="handleRefund">退款</a-button>
          <a-button v-if="canViewRefundRecord" @click="refundRecordVisible = true">
            退款记录
          </a-button>
          <a-button v-if="canEnd" type="primary" @click="handleEnd">结束订单</a-button>
        </a-space>
      </template>

      <a-descriptions title="基础信息" :column="4">
        <a-descriptions-item label="所属门店">{{ order.storeName || '-' }}</a-descriptions-item>
        <a-descriptions-item label="订单编号">{{ order.orderNo || '-' }}</a-descriptions-item>
        <a-descriptions-item label="设备编号">{{ order.deviceNo || '-' }}</a-descriptions-item>
        <a-descriptions-item label="单价"
          >{{ getCurrencySymbol() }} 245/分钟</a-descriptions-item
        >
        <a-descriptions-item label="创建时间">{{
          order.createTime || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="支付渠道">{{
          payChannelMap[order.payChannel] || order.payChannel || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="支付状态">
          <a-tag :color="getPayStatusColor(order.payStatus)">
            {{ getPayStatusText(order.payStatus) }}
          </a-tag>
        </a-descriptions-item>
        <!-- 支付时间：仅已支付后（含退款流转）展示，未支付无支付时间 -->
        <a-descriptions-item v-if="isPaid" label="支付时间">{{
          order.payTime || '-'
        }}</a-descriptions-item>
        <a-descriptions-item v-if="order.cancelTime" label="取消时间">{{
          order.cancelTime
        }}</a-descriptions-item>
        <!-- 完成时间：仅已完成状态展示 -->
        <a-descriptions-item v-if="order.orderStatus === 'FINISHED'" label="完成时间">{{
          order.completeTime || '-'
        }}</a-descriptions-item>
      </a-descriptions>

      <a-descriptions title="账号信息" :column="4">
        <a-descriptions-item label="账号"
          ><a>{{ order.account || '-' }}</a></a-descriptions-item
        >
        <a-descriptions-item label="手机号"
          ><a :href="order.phone ? 'tel:' + order.phone : null">{{
            order.phone || '-'
          }}</a></a-descriptions-item
        >
        <a-descriptions-item label="邮箱"
          ><a :href="order.email ? 'mailto:' + order.email : null">{{
            order.email || '-'
          }}</a></a-descriptions-item
        >
      </a-descriptions>

      <a-descriptions title="充电明细" :column="4">
        <a-descriptions-item label="订单金额">{{
          `${getCurrencySymbol()} ${order.orderAmount || 0}`
        }}</a-descriptions-item>
        <a-descriptions-item label="选择充电时长"
          >{{ order.selectedDuration || 0 }} 分钟</a-descriptions-item
        >
        <a-descriptions-item label="实际充电时长"
          >{{ order.actualDuration || 0 }} 分钟</a-descriptions-item
        >
      </a-descriptions>

      <!-- 退款明细：仅产生退款（部分/全部退款）展示（参考充值订单详情，仅金额） -->
      <a-descriptions v-if="showRefundDetail" title="退款明细" :column="4">
        <a-descriptions-item label="退款金额">{{
          `${getCurrencySymbol()} ${refundedAmount}`
        }}</a-descriptions-item>
      </a-descriptions>

      <!-- 结束订单弹窗 -->
      <a-modal
        v-model:open="endModal.open"
        title="结束订单"
        width="480px"
        @ok="handleEndOk"
        @cancel="endModal.open = false"
      >
        <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
          <a-form-item label="结束原因">
            <a-textarea
              v-model:value="endModal.reason"
              :maxlength="255"
              :rows="3"
              show-count
              placeholder="请输入结束原因"
            />
          </a-form-item>
        </a-form>
      </a-modal>

      <!-- 取消订单弹窗 -->
      <a-modal
        v-model:open="cancelModal.open"
        title="取消订单"
        width="480px"
        @ok="handleCancelOk"
        @cancel="cancelModal.open = false"
      >
        <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
          <a-form-item label="取消原因">
            <a-textarea
              v-model:value="cancelModal.reason"
              :maxlength="64"
              :rows="4"
              show-count
              placeholder="请输入取消原因"
            />
          </a-form-item>
        </a-form>
      </a-modal>

      <!-- 退款弹窗：布局与租金订单退款表单保持一致（分区 + 渠道 label + 可退 extra） -->
      <a-modal
        v-model:open="refundModal.open"
        title="订单退款"
        width="520px"
        @ok="handleRefundOk"
        @cancel="refundModal.open = false"
      >
        <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
          <a-divider orientation="left">订单金额</a-divider>
          <a-form-item
            :label="refundChannelText"
            :extra="`可退 ${getCurrencySymbol()} ${refundableAmount}`"
          >
            <a-input-number
              v-model:value="refundModal.amount"
              :min="0"
              :max="refundableAmount"
              :precision="0"
              :addon-before="getCurrencySymbol()"
              :controls="false"
              style="width: 100%"
            />
          </a-form-item>
          <a-form-item label="退款原因">
            <a-textarea
              v-model:value="refundModal.reason"
              :maxlength="255"
              :rows="3"
              show-count
              placeholder="请输入退款原因"
            />
          </a-form-item>
        </a-form>
      </a-modal>

      <!-- 退款记录弹窗：右上角入口打开，展示该订单全部退款记录 -->
      <a-modal
        v-model:open="refundRecordVisible"
        title="退款记录"
        width="1200px"
        :footer="null"
        @cancel="refundRecordVisible = false"
      >
        <a-table
          :columns="refundColumns"
          :data-source="order.refundRecords"
          size="small"
          :pagination="false"
        />
      </a-modal>
    </a-card>
  </div>
</template>

<script setup>
import { reactive, computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import dayjs from '@/utils/dayjs'
import { getCurrencySymbol } from '@/utils/utils'
import { getChargingOrderDetail } from '../mock'

const route = useRoute()

const payChannelMap = {
  '2C2P': '2C2P',
  OFFLINE: '线下支付',
  WALLET: '钱包',
}

const orderStatusMap = {
  CREATED: '已创建',
  CHARGING: '充电中',
  FINISHED: '已完成',
  CANCELLED: '已取消',
}
const orderStatusColorMap = {
  CREATED: 'default',
  CHARGING: 'cyan',
  FINISHED: 'green',
  CANCELLED: 'default',
}
const getOrderStatusText = (status) => orderStatusMap[status] || status
const getOrderStatusColor = (status) => orderStatusColorMap[status] || 'default'

const payStatusMap = {
  UNPAID: '待支付',
  PAYING: '支付中',
  PAID: '已支付',
  REFUNDING: '退款中',
  PARTIAL_REFUND: '部分退款',
  FULL_REFUND: '全部退款',
  CANCELLED: '已取消',
}
const payStatusColorMap = {
  UNPAID: 'orange',
  PAYING: 'blue',
  PAID: 'green',
  REFUNDING: 'purple',
  PARTIAL_REFUND: 'gold',
  FULL_REFUND: 'red',
  CANCELLED: 'default',
}
const getPayStatusText = (status) => payStatusMap[status] || status
const getPayStatusColor = (status) => payStatusColorMap[status] || 'default'

const refundStatusMap = {
  REFUNDING: '退款中',
  SUCCESS: '退款成功',
  FAILED: '退款失败',
}
const refundColumns = [
  { title: '申请时间', dataIndex: 'refundTime', key: 'refundTime' },
  { title: '退款金额（IDR）', dataIndex: 'refundAmount', key: 'refundAmount' },
  { title: '操作人', dataIndex: 'operator', key: 'operator' },
  { title: '退款来源', dataIndex: 'refundSource', key: 'refundSource' },
  { title: '退款原因', dataIndex: 'reason', key: 'reason' },
  {
    title: '退款状态',
    dataIndex: 'refundStatus',
    key: 'refundStatus',
    customRender: ({ text }) => refundStatusMap[text] || text || '-',
  },
  // 完成时间：办结（成功/失败）后记录；历史即时办结记录回退显示申请时间
  {
    title: '完成时间',
    dataIndex: 'finishTime',
    key: 'finishTime',
    customRender: ({ text, record }) =>
      ['SUCCESS', 'FAILED'].includes(record.refundStatus) ? text || record.refundTime || '-' : '-',
  },
]

// TODO: 接入充电订单详情接口，当前为模拟数据（与列表共用同一份）
const order = reactive(getChargingOrderDetail(route.query.orderNo))

const nowStr = () => dayjs().format('YYYY-MM-DD HH:mm:ss')

// 操作可见性：已创建可取消、充电中可结束、已完成且已支付/部分退款可退款
const canCancel = computed(() => order.orderStatus === 'CREATED')
const canEnd = computed(() => order.orderStatus === 'CHARGING')
const canRefund = computed(
  () =>
    order.orderStatus === 'FINISHED' && ['PAID', 'PARTIAL_REFUND'].includes(order.payStatus),
)
// 是否已支付（含退款流转）：未支付无支付时间
const isPaid = computed(() =>
  ['PAID', 'REFUNDING', 'PARTIAL_REFUND', 'FULL_REFUND'].includes(order.payStatus),
)

// 取消订单
const cancelModal = reactive({ open: false, reason: '' })
const handleCancel = () => {
  cancelModal.reason = ''
  cancelModal.open = true
}
const handleCancelOk = () => {
  Modal.confirm({
    title: '取消订单',
    content: '确定取消该订单？取消后不可恢复',
    okText: '确定',
    cancelText: '取消',
    onOk() {
      order.orderStatus = 'CANCELLED'
      order.cancelTime = nowStr()
      // 已支付取消后回到未支付：同步清空支付时间（未支付无支付时间）
      if (order.payStatus === 'PAID') {
        order.payStatus = 'UNPAID'
        order.payTime = ''
      }
      cancelModal.open = false
      message.success('订单已取消')
    },
  })
}

// 结束订单
const endModal = reactive({ open: false, reason: '' })
const handleEnd = () => {
  endModal.reason = ''
  endModal.open = true
}
const handleEndOk = () => {
  Modal.confirm({
    title: '结束订单',
    content: '确定结束该订单？',
    okText: '确定',
    cancelText: '取消',
    onOk() {
      order.orderStatus = 'FINISHED'
      order.completeTime = nowStr()
      // 结束订单仅补支付时间（已支付订单缺时间时），未支付不产生支付时间
      if (isPaid.value) order.payTime = order.payTime || nowStr()
      endModal.open = false
      message.success('订单已结束')
    },
  })
}

// 退款：已成功退款合计 / 剩余可退金额
const refundedAmount = computed(() =>
  (order.refundRecords || [])
    .filter((r) => r.refundStatus === 'SUCCESS')
    .reduce((s, r) => s + (Number(r.refundAmount) || 0), 0),
)
const refundableAmount = computed(() =>
  Math.max(0, (Number(order.orderAmount) || 0) - refundedAmount.value),
)
// 退款渠道（原路退回）：与租金订单退款表单一致，渠道作为金额输入项 label
const refundChannelText = computed(
  () => payChannelMap[order.payChannel] || order.payChannel || '-',
)
// 退款明细：仅产生退款（部分/全部退款）展示
const showRefundDetail = computed(() =>
  ['PARTIAL_REFUND', 'FULL_REFUND'].includes(order.payStatus),
)
// 退款记录入口（右上角弹窗）：已发起过退款时可见
const canViewRefundRecord = computed(() =>
  ['REFUNDING', 'PARTIAL_REFUND', 'FULL_REFUND'].includes(order.payStatus),
)
const refundRecordVisible = ref(false)

const refundModal = reactive({ open: false, amount: 0, reason: '' })
const handleRefund = () => {
  refundModal.amount = refundableAmount.value
  refundModal.reason = ''
  refundModal.open = true
}
const handleRefundOk = () => {
  if (!refundModal.amount || refundModal.amount <= 0) {
    message.warning('请填写退款金额')
    return
  }
  if (refundModal.amount > refundableAmount.value) {
    message.error('退款金额超过可退额度')
    return
  }
  Modal.confirm({
    title: '订单退款',
    content: `确认退款 ${getCurrencySymbol()} ${refundModal.amount}？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      if (!order.refundRecords) order.refundRecords = []
      // 用 reactive 包装，保证异步办结时状态变更能驱动退款记录表格刷新
      const record = reactive({
        refundNo: `TK${Date.now()}`,
        refundTime: nowStr(),
        refundAmount: refundModal.amount,
        operator: 'op_admin',
        refundSource: '后台发起',
        reason: refundModal.reason,
        payChannel: order.payChannel,
        finishTime: '',
        refundStatus: 'REFUNDING',
      })
      order.refundRecords.unshift(record)
      order.payStatus = 'REFUNDING'
      refundModal.open = false
      message.success('退款申请已提交')
      // 模拟异步办结：退满订单金额 → 全部退款，否则部分退款
      setTimeout(() => {
        record.refundStatus = 'SUCCESS'
        record.finishTime = nowStr()
        const refunded = (order.refundRecords || [])
          .filter((r) => r.refundStatus === 'SUCCESS')
          .reduce((s, r) => s + (Number(r.refundAmount) || 0), 0)
        order.payStatus =
          refunded >= (Number(order.orderAmount) || 0) - 1e-9 ? 'FULL_REFUND' : 'PARTIAL_REFUND'
        message.success('退款成功')
      }, 1500)
    },
  })
}
</script>