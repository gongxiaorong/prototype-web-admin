<template>
  <div class="page-detail p-5">
    <a-card class="mb-4" title="订单详情">
      <template #extra>
        <a-space>
          <!-- 取消订单：仅待支付可取消（超时未支付由系统自动取消，此处为客服/后台手动取消） -->
          <a-button
            v-if="order.payStatus === 'UNPAID'"
            danger
            @click="handleCancel"
          >
            取消订单
          </a-button>
          <a-button
            v-if="['PAID', 'PARTIAL_REFUND'].includes(order.payStatus)"
            danger
            @click="openRefund"
          >
            退款
          </a-button>
          <a-button
            v-if="['REFUNDING', 'PARTIAL_REFUND', 'FULL_REFUND'].includes(order.payStatus)"
            @click="openRefundRecord"
          >
            退款记录
          </a-button>
        </a-space>
      </template>

      <a-modal
        v-model:visible="refundVisible"
        title="订单退款"
        width="600px"
        @ok="handleRefund"
        @cancel="closeRefund"
      >
        <a-form :label-col="{ span: 8 }" :wrapper-col="{ span: 14 }">
          <a-form-item
            label="充值金额"
            required
            :extra="`可退 ${getCurrencySymbol()} ${order.amount}`"
          >
            <a-input-number
              v-model:value="refundForm.amount"
              :addon-before="getCurrencySymbol()"
              :min="0"
              :precision="2"
              :controls="false"
              class="w-full"
              placeholder="请输入退款充值金额"
            />
          </a-form-item>
          <a-form-item
            label="赠送金额"
            required
            :extra="`可退 ${getCurrencySymbol()} ${order.giftAmount}`"
          >
            <a-input-number
              v-model:value="refundForm.giftAmount"
              :addon-before="getCurrencySymbol()"
              :min="0"
              :precision="2"
              :controls="false"
              class="w-full"
              placeholder="请输入退款赠送金额"
            />
          </a-form-item>
          <a-form-item label="退款原因">
            <a-textarea
              v-model:value="refundForm.reason"
              :rows="3"
              :maxlength="255"
              :show-count="true"
              placeholder="请输入退款原因"
            />
          </a-form-item>
        </a-form>
      </a-modal>

      <a-modal
        v-model:visible="refundRecordVisible"
        title="退款记录"
        width="1200px"
        :footer="null"
        @cancel="refundRecordVisible = false"
      >
        <a-table :columns="refundColumns" :data-source="refundList" size="small" />
      </a-modal>

      <a-descriptions title="基础信息" :column="4">
        <a-descriptions-item label="所属门店">{{ order.storeName || '-' }}</a-descriptions-item>
        <a-descriptions-item label="订单编号">{{ order.orderNo || '-' }}</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ order.createTime || '-' }}</a-descriptions-item>
        <a-descriptions-item label="支付渠道">{{
          payChannelMap[order.payChannel] || order.payChannel || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="支付状态">
          <a-tag :color="payStatusColorMap[order.payStatus]">{{
            payStatusMap[order.payStatus]
          }}</a-tag>
        </a-descriptions-item>
        <!-- 支付时间：仅已支付后（含退款流转）展示 -->
        <a-descriptions-item
          v-if="['PAID', 'REFUNDING', 'PARTIAL_REFUND', 'FULL_REFUND'].includes(order.payStatus)"
          label="支付时间"
          >{{ order.payTime || '-' }}</a-descriptions-item
        >
        <!-- 取消时间：仅已取消展示 -->
        <a-descriptions-item v-if="order.payStatus === 'CANCELLED'" label="取消时间">{{
          order.cancelTime || '-'
        }}</a-descriptions-item>
      </a-descriptions>

      <a-descriptions title="用户信息" :column="4">
        <a-descriptions-item label="账号">{{ order.account || '-' }}</a-descriptions-item>
        <a-descriptions-item label="手机号">{{ order.phone || '-' }}</a-descriptions-item>
        <a-descriptions-item label="邮箱">{{ order.email || '-' }}</a-descriptions-item>
      </a-descriptions>

      <a-descriptions title="充值明细" :column="4">
        <a-descriptions-item label="充值金额">{{
          `${getCurrencySymbol()} ${order.amount || 0}`
        }}</a-descriptions-item>
        <a-descriptions-item label="赠送金额">{{
          `${getCurrencySymbol()} ${order.giftAmount || 0}`
        }}</a-descriptions-item>
      </a-descriptions>

      <!-- 退款明细：仅产生退款（部分/全部退款）展示 -->
      <a-descriptions v-if="['PARTIAL_REFUND', 'FULL_REFUND'].includes(order.payStatus)" title="退款明细" :column="4">
        <a-descriptions-item label="充值金额">{{
          `${getCurrencySymbol()} ${order.refundAmount || 0}`
        }}</a-descriptions-item>
        <a-descriptions-item label="赠送金额">{{
          `${getCurrencySymbol()} ${order.refundGiftAmount || 0}`
        }}</a-descriptions-item>
      </a-descriptions>
    </a-card>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import { getCurrencySymbol } from '@/utils/utils'
import { getRechargeOrderDetail } from '../mock'

const route = useRoute()

const payChannelMap = {
  '2C2P': '2C2P',
}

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

// TODO: 接入充值订单详情接口，当前为模拟数据（与列表共用同一份）
const order = reactive({ ...getRechargeOrderDetail(route.query.orderNo) })

const refundVisible = ref(false)
const refundForm = reactive({
  amount: undefined,
  giftAmount: undefined,
  reason: undefined,
})

// 取消订单：仅待支付可取消，取消后置 CANCELLED 并记录取消时间（与超时自动取消共用终态）
const handleCancel = () => {
  Modal.confirm({
    title: '取消订单',
    content: '确定取消该订单？取消后不可恢复',
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const now = new Date()
      const pad = (n) => String(n).padStart(2, '0')
      order.payStatus = 'CANCELLED'
      order.cancelTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
        now.getDate(),
      )} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
      message.success('订单已取消')
    },
  })
}

const openRefund = () => {
  refundForm.amount = undefined
  refundForm.giftAmount = undefined
  refundForm.reason = undefined
  refundVisible.value = true
}

const closeRefund = () => {
  refundVisible.value = false
}

const refundRecordVisible = ref(false)
const refundList = ref([])
const refundColumns = [
  { title: '申请时间', dataIndex: 'applyTime', key: 'applyTime' },
  { title: '充值金额（IDR）', dataIndex: 'rechargeAmount', key: 'rechargeAmount' },
  { title: '赠送金额（IDR）', dataIndex: 'giftAmount', key: 'giftAmount' },
  { title: '操作人', dataIndex: 'operator', key: 'operator' },
  { title: '退款来源', dataIndex: 'refundSource', key: 'refundSource' },
  { title: '退款原因', dataIndex: 'refundReason', key: 'refundReason' },
  { title: '退款状态', dataIndex: 'refundStatus', key: 'refundStatus' },
  { title: '完成时间', dataIndex: 'refundTime', key: 'refundTime' },
]

const openRefundRecord = () => {
  refundRecordVisible.value = true
}

const handleRefund = () => {
  if (refundForm.amount === undefined && refundForm.giftAmount === undefined) {
    message.warning('请输入退款金额')
    return
  }
  const total = (refundForm.amount || 0) + (refundForm.giftAmount || 0)
  Modal.confirm({
    title: '订单退款',
    content: `确认执行退款？合计退款 ${getCurrencySymbol()} ${total.toFixed(2)}`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      // TODO: 调用退款接口，传入 refundForm.amount / refundForm.giftAmount
      const now = new Date()
      const pad = (n) => String(n).padStart(2, '0')
      const refundTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
        now.getDate(),
      )} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
      refundList.value.unshift({
        applyTime: refundTime,
        refundTime,
        rechargeAmount: refundForm.amount || 0,
        giftAmount: refundForm.giftAmount || 0,
        operator: 'op_admin',
        refundSource: '后台发起',
        refundReason: refundForm.reason || '-',
        refundStatus: '退款中',
      })
      refundVisible.value = false
      order.payStatus = 'REFUNDING'
      message.success('退款申请已提交')
    },
  })
}
</script>

<style scoped></style>
