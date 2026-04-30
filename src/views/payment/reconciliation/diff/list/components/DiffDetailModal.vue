<template>
  <a-modal
    :visible="modelValue"
    title="对账差异详情"
    width="1200px"
    :footer="null"
    @cancel="handleCancel"
  >
    <a-space direction="vertical">
      <!-- 通用固定展示 -->
      <a-descriptions title="基本信息">
        <a-descriptions-item label="对账批次号">{{
          diff?.reconciliation_batch_no
        }}</a-descriptions-item>
        <a-descriptions-item label="对账日期">{{ diff?.reconciliation_date }}</a-descriptions-item>
        <a-descriptions-item label="所属项目">{{ diff?.merchant_name }}</a-descriptions-item>
        <a-descriptions-item label="所属应用">{{ diff?.app_id }}</a-descriptions-item>
        <a-descriptions-item label="交易渠道">{{
          getChannelText(diff?.channel_id)
        }}</a-descriptions-item>
        <a-descriptions-item label="商户名称">{{
          diff?.channel_merchant_id || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="交易类型">{{
          getOrderTypeText(diff?.order_type)
        }}</a-descriptions-item>
        <a-descriptions-item label="差异类型">
          <a-tag :color="getDiffTypeColor(diff?.diff_type)">{{
            getDiffTypeText(diff?.diff_type)
          }}</a-tag>
        </a-descriptions-item>
      </a-descriptions>

      <!-- 平台有，渠道无 -->
      <template v-if="diff?.diff_type === 'PLATFORM_HAS_CHANNEL_NO'">
        <a-descriptions title="平台侧信息">
          <a-descriptions-item label="平台订单号">{{ diff?.order_no || '-' }}</a-descriptions-item>
          <a-descriptions-item label="业务订单号">{{
            diff?.business_order_no || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="原始币种">{{
            diff?.platform_original_currency || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="平台原始金额">{{
            diff?.platform_original_amount || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="结算币种">{{
            diff?.platform_settlement_currency || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="平台结算金额">{{
            diff?.platform_settlement_amount || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="平台手续费">{{
            diff?.platform_fee || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="平台订单状态">{{
            diff?.platform_status || '-'
          }}</a-descriptions-item>
        </a-descriptions>
      </template>

      <!-- 渠道有，平台无 -->
      <template v-else-if="diff?.diff_type === 'CHANNEL_HAS_PLATFORM_NO'">
        <a-descriptions title="渠道侧信息">
          <a-descriptions-item label="渠道订单号">{{
            diff?.channel_flow_no || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="原始币种">{{
            diff?.channel_original_currency || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道原始金额">{{
            diff?.channel_original_amount || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="结算币种">{{
            diff?.channel_settlement_currency || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道结算金额">{{
            diff?.channel_settlement_amount || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道手续费">{{
            diff?.channel_fee || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道订单状态">{{
            diff?.channel_status || '-'
          }}</a-descriptions-item>
        </a-descriptions>
      </template>

      <!-- 金额不一致 -->
      <template v-else-if="diff?.diff_type === 'AMOUNT_DIFF'">
        <a-descriptions title="订单信息">
          <a-descriptions-item label="平台订单号">{{ diff?.order_no || '-' }}</a-descriptions-item>
          <a-descriptions-item label="渠道订单号">{{
            diff?.channel_flow_no || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="业务订单号">{{
            diff?.business_order_no || '-'
          }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="金额对比">
          <a-descriptions-item label="原始币种">{{
            diff?.platform_original_currency || diff?.channel_original_currency || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="平台原始金额">{{
            diff?.platform_original_amount || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道原始金额">{{
            diff?.channel_original_amount || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="结算币种">{{
            diff?.platform_settlement_currency || diff?.channel_settlement_currency || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="平台结算金额">{{
            diff?.platform_settlement_amount || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道结算金额">{{
            diff?.channel_settlement_amount || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="平台手续费">{{
            diff?.platform_fee || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道手续费">{{
            diff?.channel_fee || '-'
          }}</a-descriptions-item>
        </a-descriptions>
      </template>

      <!-- 状态不一致 -->
      <template v-else-if="diff?.diff_type === 'STATUS_DIFF'">
        <a-descriptions title="订单信息">
          <a-descriptions-item label="平台订单号">{{ diff?.order_no || '-' }}</a-descriptions-item>
          <a-descriptions-item label="渠道订单号">{{
            diff?.channel_flow_no || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="业务订单号">{{
            diff?.business_order_no || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="原始币种">{{
            diff?.platform_original_currency || diff?.channel_original_currency || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="金额">{{
            diff?.platform_original_amount || diff?.channel_original_amount || '-'
          }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="状态对比">
          <a-descriptions-item label="平台订单状态">
            <a-tag v-if="diff?.platform_status" :color="getStatusColor(diff?.platform_status)">{{
              diff?.platform_status
            }}</a-tag>
            <span v-else>-</span>
          </a-descriptions-item>
          <a-descriptions-item label="渠道订单状态">
            <a-tag v-if="diff?.channel_status" :color="getStatusColor(diff?.channel_status)">{{
              diff?.channel_status
            }}</a-tag>
            <span v-else>-</span>
          </a-descriptions-item>
        </a-descriptions>
      </template>

      <!-- 币种不一致 -->
      <template v-else-if="diff?.diff_type === 'CURRENCY_DIFF'">
        <a-descriptions title="订单信息">
          <a-descriptions-item label="平台订单号">{{ diff?.order_no || '-' }}</a-descriptions-item>
          <a-descriptions-item label="渠道订单号">{{
            diff?.channel_flow_no || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="业务订单号">{{
            diff?.business_order_no || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="金额">{{
            diff?.platform_original_amount || diff?.channel_original_amount || '-'
          }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="币种对比">
          <a-descriptions-item label="平台原始币种">{{
            diff?.platform_original_currency || '人民币-CNY'
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道原始币种">{{
            diff?.channel_original_currency || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="平台结算币种">{{
            diff?.platform_settlement_currency || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道结算币种">{{
            diff?.channel_settlement_currency || '-'
          }}</a-descriptions-item>
        </a-descriptions>
      </template>
    </a-space>
  </a-modal>
</template>

<script setup>
// 订单类型映射
const getOrderTypeText = (type) => {
  const typeMap = {
    PAY: '支付',
    REFUND: '退款',
  }
  return typeMap[type] || type
}

// 差异类型映射
const getDiffTypeText = (type) => {
  const typeMap = {
    PLATFORM_HAS_CHANNEL_NO: '平台有单渠道无',
    CHANNEL_HAS_PLATFORM_NO: '渠道有单平台无',
    AMOUNT_DIFF: '金额不一致',
    STATUS_DIFF: '状态不一致',
    CURRENCY_DIFF: '货币不一致',
  }
  return typeMap[type] || type
}

// 差异类型颜色
const getDiffTypeColor = (type) => {
  const colorMap = {
    PLATFORM_HAS_CHANNEL_NO: 'blue',
    CHANNEL_HAS_PLATFORM_NO: 'orange',
    AMOUNT_DIFF: 'red',
    STATUS_DIFF: 'purple',
    CURRENCY_DIFF: 'green',
  }
  return colorMap[type] || 'default'
}

// 渠道映射
const getChannelText = (channelId) => {
  const channelMap = {
    TL_PAY: '通联支付',
    '2C2P': '2C2P',
  }
  return channelMap[channelId] || channelId
}

// 状态颜色
const getStatusColor = (status) => {
  const colorMap = {
    SUCCESS: 'green',
    FAIL: 'red',
  }
  return colorMap[status] || 'default'
}

defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  diff: {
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
