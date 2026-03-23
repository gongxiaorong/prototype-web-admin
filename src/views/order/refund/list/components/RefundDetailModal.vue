<template>
  <a-modal :visible="modelValue" title="退款订单详情" width="1500px" @cancel="handleCancel">
    <a-space direction="vertical">
      <div>
        <a-descriptions title="退款信息">
          <a-descriptions-item label="退款订单号">{{ refundOrder?.refundNo }}</a-descriptions-item>
          <a-descriptions-item label="支付订单号">{{ refundOrder?.orderNo }}</a-descriptions-item>
          <a-descriptions-item label="货币">{{ getCurrencyText(refundOrder?.currency) }}</a-descriptions-item>
          <a-descriptions-item label="支付金额">{{ getAmountText(refundOrder?.originPayAmount, refundOrder?.currency)
            }}</a-descriptions-item>
          <a-descriptions-item label="退款金额">{{ getAmountText(refundOrder?.refundAmount, refundOrder?.currency)
            }}</a-descriptions-item>
          <a-descriptions-item label="退款状态">
            <a-space>
              <a-tag v-for="(text, status) in refundStatusMap" :key="status" :color="getRefundStatusColor(status)"
                :class="{ 'bg-opacity-100': refundOrder?.refundStatus === status, 'bg-opacity-50': refundOrder?.refundStatus !== status }">
                {{ text }}
              </a-tag>
            </a-space>
          </a-descriptions-item>
          <a-descriptions-item label="退款失败原因">{{ refundOrder?.failReason || '-' }}</a-descriptions-item>
          <a-descriptions-item label="创建时间">{{ refundOrder?.createTime }}</a-descriptions-item>
          <a-descriptions-item label="退款时间">{{ refundOrder?.refundTime || '-' }}</a-descriptions-item>
          <a-descriptions-item label="关闭时间">{{ refundOrder?.closeTime || '-' }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="应用信息">
          <a-descriptions-item label="所属项目">{{ refundOrder?.merchantName || '测试项目' }}</a-descriptions-item>
          <a-descriptions-item label="所属应用">{{ refundOrder?.appName || '测试应用' }}</a-descriptions-item>
          <a-descriptions-item label="应用支付订单号">{{ refundOrder?.businessOrderNo }}</a-descriptions-item>
          <a-descriptions-item label="应用退款订单号">{{ refundOrder?.businessRefundNo }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="渠道信息">
          <a-descriptions-item label="交易渠道">{{ refundOrder?.channelId || '2C2P' }}</a-descriptions-item>
          <a-descriptions-item label="渠道退款号">{{ refundOrder?.channelRefundNo }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions>
        </a-descriptions>
        <a-descriptions title="通知信息">
          <a-descriptions-item label="异步通知地址">{{ refundOrder?.notifyUrl || '-' }}</a-descriptions-item>
          <a-descriptions-item label="退款通知状态">
            <a-space>
              <a-tag v-for="(text, status) in notifyStatusMap" :key="status" :color="getNotifyStatusColor(status)"
                :class="{ 'bg-opacity-100': refundOrder?.notifyStatus === status, 'bg-opacity-50': refundOrder?.notifyStatus !== status }">
                {{ text }}
              </a-tag>
            </a-space>
          </a-descriptions-item>
          <a-descriptions-item label="通知重试次数">{{ refundOrder?.notifyTimes }}</a-descriptions-item>
          <a-descriptions-item label="最后一次通知时间">{{ refundOrder?.lastNotifyTime || '-' }}</a-descriptions-item>
        </a-descriptions>
      </div>
    </a-space>
    <template #footer>
      <a-button type="danger" @click="handleCloseOrder">关闭退款</a-button>
      <a-button v-if="refundOrder?.refundStatus === 'SUCCESS'" type="primary"
        @click="handleResendCallback">重发回调</a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { getCurrencyText, getAmountText, getRefundStatusColor, getNotifyStatusColor, refundStatusMap, notifyStatusMap } from '../../../pay/list/utils';

defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  refundOrder: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['update:modelValue']);

const handleCancel = () => {
  emit('update:modelValue', false);
};




</script>

<style scoped></style>
