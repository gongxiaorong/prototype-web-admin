<template>
  <a-modal :visible="modelValue" title="退款订单详情" width="1500px" @cancel="handleCancel">
    <a-space direction="vertical">
      <div>
        <a-descriptions title="退款信息">
          <a-descriptions-item label="退款订单号">{{ refundOrder?.refundNo }}</a-descriptions-item>
          <a-descriptions-item label="支付订单号">{{ refundOrder?.orderNo }}</a-descriptions-item>
          <a-descriptions-item label="原支付方式">{{
            refundOrder?.payType || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="退款状态">
            <a-space>
              <a-tag
                v-for="(text, status) in refundStatusMap"
                :key="status"
                :color="getRefundStatusColor(status)"
                :class="{
                  'bg-opacity-100': refundOrder?.refundStatus === status,
                  'bg-opacity-50': refundOrder?.refundStatus !== status,
                }"
              >
                {{ text }}
              </a-tag>
            </a-space>
          </a-descriptions-item>
          <a-descriptions-item label="退款失败原因">{{
            refundOrder?.failReason || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="创建时间">{{ refundOrder?.createTime }}</a-descriptions-item>
          <a-descriptions-item label="退款时间">{{
            refundOrder?.refundTime || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="关闭时间">{{
            refundOrder?.closeTime || '-'
          }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="金额信息">
          <a-descriptions-item label="原始货币">{{
            getCurrencyText(refundOrder?.originalCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="原始退款金额">{{
            getAmountText(refundOrder?.originalRefundAmount, refundOrder?.originalCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="结算货币">{{
            getCurrencyText(refundOrder?.settleCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="退款金额">{{
            getAmountText(refundOrder?.refundAmount, refundOrder?.settleCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道手续费">{{
            getAmountText(refundOrder?.channelFee, refundOrder?.settleCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="实际结算金额">{{
            getAmountText(refundOrder?.settleAmount, refundOrder?.settleCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="正向汇率">{{
            refundOrder?.exchangeRate
          }}</a-descriptions-item>
          <a-descriptions-item label="反向汇率">{{
            refundOrder?.reverseExchangeRate
          }}</a-descriptions-item>
          <a-descriptions-item label="汇率生效时间">{{
            refundOrder?.exchangeTime
          }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="应用信息">
          <a-descriptions-item label="所属项目">{{
            refundOrder?.projectName || '测试项目'
          }}</a-descriptions-item>
          <a-descriptions-item label="所属应用">{{
            refundOrder?.appName || '测试应用'
          }}</a-descriptions-item>
          <a-descriptions-item label="应用支付订单号">{{
            refundOrder?.businessOrderNo
          }}</a-descriptions-item>
          <a-descriptions-item label="应用退款订单号">{{
            refundOrder?.businessRefundNo
          }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="渠道信息">
          <a-descriptions-item label="交易渠道">{{
            refundOrder?.channelId || '2C2P'
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道支付订单号">{{
            refundOrder?.channelOrderNo
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道退款订单号">{{
            refundOrder?.channelRefundNo
          }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="通知信息">
          <a-descriptions-item label="异步通知地址">{{
            refundOrder?.notifyUrl || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="退款通知状态">
            <a-space>
              <a-tag
                v-for="(text, status) in notifyStatusMap"
                :key="status"
                :color="getNotifyStatusColor(status)"
                :class="{
                  'bg-opacity-100': refundOrder?.notifyStatus === status,
                  'bg-opacity-50': refundOrder?.notifyStatus !== status,
                }"
              >
                {{ text }}
              </a-tag>
            </a-space>
          </a-descriptions-item>
          <a-descriptions-item label="通知重试次数">{{
            refundOrder?.notifyTimes
          }}</a-descriptions-item>
          <a-descriptions-item label="最后一次通知时间">{{
            refundOrder?.lastNotifyTime || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="下次通知时间">{{
            refundOrder?.nextNotifyTime || '-'
          }}</a-descriptions-item>
        </a-descriptions>
      </div>
    </a-space>
    <template #footer>
      <a-button type="danger" @click="handleCloseOrder">关闭退款</a-button>
      <a-button
        v-if="refundOrder?.refundStatus === 'SUCCESS'"
        type="primary"
        @click="handleResendCallback"
        >重发回调</a-button
      >
    </template>
  </a-modal>
</template>

<script setup>
import {
  getCurrencyText,
  getAmountText,
  getRefundStatusColor,
  getNotifyStatusColor,
  refundStatusMap,
  notifyStatusMap,
} from '@/utils/utils'

defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  refundOrder: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue'])

const handleCancel = () => {
  emit('update:modelValue', false)
}
</script>

<style scoped></style>
