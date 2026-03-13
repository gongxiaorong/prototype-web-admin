<template>
  <a-modal :visible="modelValue" title="支付订单详情" width="1500px" @cancel="handleCancel">
    <a-space direction="vertical">
      <div>
        <a-descriptions title="订单信息">
          <a-descriptions-item label="平台支付订单号">{{ orderDetail?.orderNo }}</a-descriptions-item>
          <a-descriptions-item label="货币">{{ getCurrencyText(orderDetail?.currencyId) }}</a-descriptions-item>
          <a-descriptions-item label="订单金额">{{ getAmountText(orderDetail?.amount, orderDetail?.currencyId)
            }}</a-descriptions-item>
          <a-descriptions-item label="订单状态">
            <a-space>
              <a-tag v-for="(text, status) in statusTextMap" :key="status" :color="getStatusColor(status)"
                :class="{ 'bg-opacity-100': orderDetail?.status === status, 'bg-opacity-50': orderDetail?.status !== status }">
                {{ text }}
              </a-tag>
            </a-space>
          </a-descriptions-item>
          <a-descriptions-item label="支付方式">{{ getPayTypeText(orderDetail?.payType) }}</a-descriptions-item>
          <a-descriptions-item label="支付金额">{{ getAmountText(orderDetail?.payAmount, orderDetail?.currencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="支付失败原因">{{ orderDetail?.failReason || '错误信息' }}</a-descriptions-item>
          <a-descriptions-item label="创建时间">{{ orderDetail?.createTime }}</a-descriptions-item>
          <a-descriptions-item label="支付时间">{{ orderDetail?.payTime }}</a-descriptions-item>
          <a-descriptions-item label="关闭时间">{{ orderDetail?.closeTime }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="应用信息">
          <a-descriptions-item label="所属商户">{{ orderDetail?.merchantName || '测试商户' }}</a-descriptions-item>
          <a-descriptions-item label="所属应用">{{ orderDetail?.appName || '测试应用' }}</a-descriptions-item>
          <a-descriptions-item label="应用支付订单号">{{ orderDetail?.businessOrderNo }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="渠道信息">
          <a-descriptions-item label="交易渠道">{{ orderDetail?.channelId || '2C2P' }}</a-descriptions-item>
          <a-descriptions-item label="渠道支付订单号">{{ orderDetail?.channelOrderNo }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions v-if="orderDetail?.status === 'SUCCESS'" title="通知信息">
          <a-descriptions-item label="异步通知地址">{{ orderDetail?.notify_url || '' }}</a-descriptions-item>
          <a-descriptions-item label="通知状态">
            <a-space>
              <a-tag v-for="(text, status) in notifyStatusMap" :key="status" :color="getNotifyStatusColor(status)"
                :class="{ 'bg-opacity-100': orderDetail?.notify_status === status, 'bg-opacity-50': orderDetail?.notify_status !== status }">
                {{ text }}
              </a-tag>
            </a-space>
          </a-descriptions-item>
          <a-descriptions-item label="通知重试次数">{{ orderDetail?.notify_times || 0 }}</a-descriptions-item>
          <a-descriptions-item label="最后一次通知时间">{{ refundOrder?.lastNotifyTime || '-' }}</a-descriptions-item>
        </a-descriptions>
      </div>
      <a-table :columns="columns" :dataSource="refundList" />
    </a-space>
    <template #footer>
      <a-button type="danger" @click="handleCloseOrder">关闭订单</a-button>
      <a-button v-if="orderDetail?.status === 'SUCCESS'" type="primary" @click="handleResendCallback">重发回调</a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'
import { getCurrencyText, getAmountText, getPayTypeText, getStatusColor, getNotifyStatusColor, notifyStatusMap, statusTextMap } from '../utils'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  orderDetail: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'close-order', 'resend-callback'])

const refundList = ref([])

const columns = [
  {
    title: '平台退款订单号',
    dataIndex: 'refundNo',
    key: 'refundNo',
  },
  {
    title: '平台支付订单号',
    dataIndex: 'payOrderNo',
    key: 'payOrderNo',
  },
  {
    title: '退款金额',
    dataIndex: 'refundAmount',
    key: 'refundAmount',
  },
  {
    title: '退款状态',
    dataIndex: 'refundStatus',
    key: 'refundStatus',
  },
  {
    title: '申请时间',
    dataIndex: 'refundApplyTime',
    key: 'refundApplyTime',
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
  },
  {
    title: '完成时间',
    dataIndex: 'refundCompleteTime',
    key: 'refundCompleteTime',
  },
  {
    title: '失败原因',
    dataIndex: 'refundFailReason',
    key: 'refundFailReason',
  },
]

const handleCancel = () => {
  emit('update:modelValue', false)
}

const handleCloseOrder = () => {
  emit('close-order', props.orderDetail)
}

const handleResendCallback = () => {
  emit('resend-callback', props.orderDetail)
}

// 所有工具函数已从工具类导入
</script>

<style scoped></style>
