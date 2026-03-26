<template>
  <a-modal :visible="modelValue" title="交易流水详情" width="1500px" :footer="null" @cancel="handleCancel">
    <a-space direction="vertical">
      <div>
        <a-descriptions title="交易信息">
          <a-descriptions-item label="渠道流水号">{{ transactionFlow?.channel_flow_no }}</a-descriptions-item>
          <a-descriptions-item label="交易类型">{{ getTransactionTypeText(transactionFlow?.transaction_type)
            }}</a-descriptions-item>
          <a-descriptions-item label="交易渠道">{{ getChannelText(transactionFlow?.channel_id) }}</a-descriptions-item>
          <a-descriptions-item label="平台订单号">{{ transactionFlow?.order_no || '-' }}</a-descriptions-item>
          <a-descriptions-item label="应用订单号">{{ transactionFlow?.business_order_no || '-' }}</a-descriptions-item>
          <a-descriptions-item label="渠道交易状态">
            <a-tag :color="getChannelStatusColor(transactionFlow?.channel_status)">{{
              getChannelStatusText(transactionFlow?.channel_status) }}</a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="交易时间">{{ transactionFlow?.transaction_time }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="金额信息">
          <a-descriptions-item label="原始货币">{{ getCurrencyText(transactionFlow?.original_currency_id)
            }}</a-descriptions-item>
          <a-descriptions-item label="原始交易金额">{{ getAmountText(transactionFlow?.original_transaction_amount,
            transactionFlow?.original_currency_id) }}</a-descriptions-item>
          <a-descriptions-item label="结算货币">{{ getCurrencyText(transactionFlow?.settle_currency_id)
            }}</a-descriptions-item>
          <a-descriptions-item label="交易金额">{{ getAmountText(transactionFlow?.transaction_amount,
            transactionFlow?.settle_currency_id) }}</a-descriptions-item>
          <a-descriptions-item label="渠道手续费">{{ getAmountText(transactionFlow?.channel_fee,
            transactionFlow?.settle_currency_id) }}</a-descriptions-item>
          <a-descriptions-item label="实际结算金额">{{ getAmountText(transactionFlow?.settle_amount,
            transactionFlow?.settle_currency_id) }}</a-descriptions-item>
          <a-descriptions-item label="正向汇率">{{ transactionFlow?.exchange_rate }}</a-descriptions-item>
          <a-descriptions-item label="反向汇率">{{ transactionFlow?.reverse_exchange_rate }}</a-descriptions-item>
          <a-descriptions-item label="汇率生效时间">{{ transactionFlow?.exchange_time }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="应用信息">
          <a-descriptions-item label="所属项目">{{ transactionFlow?.project_id === 1001 ? 'TradeCode21' : 'Other Merchant'
            }}</a-descriptions-item>
          <a-descriptions-item label="所属应用">{{ transactionFlow?.app_id }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="对账信息">
          <a-descriptions-item label="对账状态">
            <a-tag :color="getReconcileStatusColor(transactionFlow?.reconciliation_status)">{{
              getReconcileStatusText(transactionFlow?.reconciliation_status) }}</a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="对账时间">{{ transactionFlow?.reconcile_time || '-' }}</a-descriptions-item>
        </a-descriptions>
      </div>
    </a-space>
    <template #footer>
      <a-button @click="handleCancel">关闭</a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { getCurrencyText, getAmountText, getTransactionTypeText, getChannelStatusText, getChannelStatusColor, getReconcileStatusText, getReconcileStatusColor, getChannelText } from '../../../../../utils/utils';

defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  transactionFlow: {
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
