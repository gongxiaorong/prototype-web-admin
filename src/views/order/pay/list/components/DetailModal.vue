<template>
  <a-modal :visible="modelValue" title="支付订单详情" width="1500px" @cancel="handleCancel">
    <a-space direction="vertical">
      <div>
        <a-descriptions title="订单信息">
          <a-descriptions-item label="平台支付订单号">{{
            orderDetail?.orderNo
          }}</a-descriptions-item>
          <a-descriptions-item label="订单状态">
            <a-space>
              <a-tag
                v-for="(text, status) in statusTextMap"
                :key="status"
                :color="getStatusColor(status)"
                :class="{
                  'bg-opacity-100': orderDetail?.payStatus === status,
                  'bg-opacity-50': orderDetail?.payStatus !== status,
                }"
              >
                {{ text }}
              </a-tag>
            </a-space>
          </a-descriptions-item>
          <a-descriptions-item label="支付方式">{{
            getPayTypeText(orderDetail?.payType)
          }}</a-descriptions-item>
          <a-descriptions-item label="支付失败原因">{{
            orderDetail?.failReason || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="创建时间">{{ orderDetail?.createTime }}</a-descriptions-item>
          <a-descriptions-item label="支付时间">{{
            orderDetail?.payTime || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="关闭时间">{{
            orderDetail?.closeTime || '-'
          }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="金额信息">
          <a-descriptions-item label="原始货币">{{
            getCurrencyText(orderDetail?.originalCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="原始订单金额">{{
            getAmountText(orderDetail?.originalAmount, orderDetail?.originalCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="结算货币">{{
            getCurrencyText(orderDetail?.settleCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="订单金额">{{
            getAmountText(orderDetail?.amount, orderDetail?.settleCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="支付金额">{{
            getAmountText(orderDetail?.payAmount, orderDetail?.settleCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道手续费">{{
            getAmountText(orderDetail?.channelFee, orderDetail?.settleCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="实际结算金额">{{
            getAmountText(orderDetail?.settleAmount, orderDetail?.settleCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="正向汇率">{{
            orderDetail?.exchangeRate
          }}</a-descriptions-item>
          <a-descriptions-item label="反向汇率">{{
            orderDetail?.reverseExchangeRate
          }}</a-descriptions-item>
          <a-descriptions-item label="汇率生效时间">{{
            orderDetail?.exchangeTime
          }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="应用信息">
          <a-descriptions-item label="所属项目">{{
            orderDetail?.projectName || '测试项目'
          }}</a-descriptions-item>
          <a-descriptions-item label="所属应用">{{
            orderDetail?.appName || '测试应用'
          }}</a-descriptions-item>
          <a-descriptions-item label="应用支付订单号">{{
            orderDetail?.businessOrderNo
          }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="渠道信息">
          <a-descriptions-item label="交易渠道">{{
            orderDetail?.channelId || '2C2P'
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道支付订单号">{{
            orderDetail?.channelOrderNo
          }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions v-if="orderDetail?.payStatus === 'SUCCESS'" title="通知信息">
          <a-descriptions-item label="异步通知地址">{{
            orderDetail?.notifyUrl || ''
          }}</a-descriptions-item>
          <a-descriptions-item label="通知状态">
            <a-space>
              <a-tag
                v-for="(text, status) in notifyStatusMap"
                :key="status"
                :color="getNotifyStatusColor(status)"
                :class="{
                  'bg-opacity-100': orderDetail?.notifyStatus === status,
                  'bg-opacity-50': orderDetail?.notifyStatus !== status,
                }"
              >
                {{ text }}
              </a-tag>
            </a-space>
          </a-descriptions-item>
          <a-descriptions-item label="通知重试次数">{{
            orderDetail?.notifyTimes || 0
          }}</a-descriptions-item>
          <a-descriptions-item label="最后一次通知时间">{{
            orderDetail?.lastNotifyTime || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="下次通知时间">{{
            orderDetail?.nextNotifyTime || '-'
          }}</a-descriptions-item>
        </a-descriptions>
      </div>
      <a-table :columns="columns" :dataSource="refundList" />
    </a-space>
    <template #footer>
      <a-button type="danger" @click="handleCloseOrder">关闭订单</a-button>
      <a-button
        v-if="orderDetail?.payStatus === 'SUCCESS'"
        type="primary"
        @click="handleResendCallback"
        >重发回调</a-button
      >
    </template>
  </a-modal>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'
import {
  getCurrencyText,
  getAmountText,
  getPayTypeText,
  getStatusColor,
  getNotifyStatusColor,
  notifyStatusMap,
  statusTextMap,
} from '@/utils/utils'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  orderDetail: {
    type: Object,
    default: null,
  },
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
</script>

<style scoped></style>
