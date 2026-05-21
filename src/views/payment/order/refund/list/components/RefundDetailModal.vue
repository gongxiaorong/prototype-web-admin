<template>
  <a-modal
    :visible="modelValue"
    title="退款订单详情"
    width="1500px"
    :footer="null"
    @cancel="handleCancel"
  >
    <a-space direction="vertical">
      <div>
        <a-descriptions title="订单信息">
          <a-descriptions-item label="退款订单号">{{ refundOrder?.refundNo }}</a-descriptions-item>
          <a-descriptions-item label="支付订单号">{{ refundOrder?.orderNo }}</a-descriptions-item>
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
          <a-descriptions-item label="创建时间">{{ refundOrder?.createTime }}</a-descriptions-item>
          <a-descriptions-item label="退款时间">{{
            refundOrder?.refundTime || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="关闭时间">{{
            refundOrder?.closeTime || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="退款失败原因">{{
            refundOrder?.failReason || '-'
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
        <a-descriptions title="金额信息">
          <a-descriptions-item label="退款币种">{{
            getCurrencyText(refundOrder?.originalCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="应退金额">{{
            getAmountText(refundOrder?.originalRefundAmount, refundOrder?.originalCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="实退金额">{{
            getAmountText(refundOrder?.originalRefundAmount, refundOrder?.settleCurrencyId)
          }}</a-descriptions-item>
        </a-descriptions>
        <!-- <a-descriptions title="金额信息" :column="2" bordered>
          <a-descriptions-item label="原始币种">{{
            getCurrencyText(refundOrder?.originalCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="结算币种">{{
            getCurrencyText(refundOrder?.settleCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="应退金额">{{
            getAmountText(refundOrder?.originalRefundAmount, refundOrder?.originalCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="正向换算汇率">{{
            refundOrder?.exchangeRate || 1
          }}</a-descriptions-item>
          <a-descriptions-item label="实退金额">{{
            getAmountText(refundOrder?.originalRefundAmount, refundOrder?.settleCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="反向换算汇率">{{
            refundOrder?.reverseExchangeRate || 1
          }}</a-descriptions-item>
          <a-descriptions-item label="" />
          <a-descriptions-item label="汇率生效时间">{{
            refundOrder?.exchangeTime || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="" />
          <a-descriptions-item label="渠道手续费">{{
            getAmountText(refundOrder?.channelFee, refundOrder?.settleCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="" />
          <a-descriptions-item label="实际承担退款金额">{{
            getAmountText(refundOrder?.settleAmount, refundOrder?.settleCurrencyId)
          }}</a-descriptions-item>
        </a-descriptions> -->
      </div>
    </a-space>
  </a-modal>
</template>

<script setup>
import {
  getCurrencyText,
  getAmountText,
  getRefundStatusColor,
  refundStatusMap,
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
