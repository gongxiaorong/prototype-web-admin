<template>
  <a-modal :visible="modelValue" title="对账差异详情" width="1200px" @cancel="handleCancel">
    <a-space direction="vertical">
      <div>
        <a-descriptions title="基本信息">
          <a-descriptions-item label="对账批次号">{{
            diff?.reconciliation_batch_no
          }}</a-descriptions-item>
          <a-descriptions-item label="对账日期">{{
            diff?.reconciliation_date
          }}</a-descriptions-item>
          <a-descriptions-item label="所属项目">{{
            diff?.merchant_id === 1001 ? 'TradeCode21' : 'Other Merchant'
          }}</a-descriptions-item>
          <a-descriptions-item label="所属应用">{{ diff?.app_id }}</a-descriptions-item>
          <a-descriptions-item label="交易渠道">{{
            getChannelText(diff?.channel_id)
          }}</a-descriptions-item>
          <a-descriptions-item label="订单类型">{{
            getOrderTypeText(diff?.order_type)
          }}</a-descriptions-item>
          <a-descriptions-item label="平台订单号">{{ diff?.order_no || '-' }}</a-descriptions-item>
          <a-descriptions-item label="应用订单号">{{
            diff?.business_order_no || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道订单号">{{
            diff?.channel_flow_no || '-'
          }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="金额信息">
          <a-descriptions-item label="平台金额">{{ diff?.platform_amount }}</a-descriptions-item>
          <a-descriptions-item label="渠道金额">{{ diff?.channel_amount }}</a-descriptions-item>
          <a-descriptions-item label="平台状态">
            <a-tag v-if="diff?.platform_status" :color="getStatusColor(diff?.platform_status)">{{
              diff?.platform_status
            }}</a-tag>
            <span v-else>-</span>
          </a-descriptions-item>
          <a-descriptions-item label="渠道状态">
            <a-tag v-if="diff?.channel_status" :color="getStatusColor(diff?.channel_status)">{{
              diff?.channel_status
            }}</a-tag>
            <span v-else>-</span>
          </a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="差异信息">
          <a-descriptions-item label="差异类型">
            <a-tag :color="getDiffTypeColor(diff?.diff_type)">{{
              getDiffTypeText(diff?.diff_type)
            }}</a-tag>
          </a-descriptions-item>
          <!-- <a-descriptions-item label="处理状态">
            <a-tag :color="getHandleStatusColor(diff?.handle_status)">{{ getHandleStatusText(diff?.handle_status)
            }}</a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="处理人">{{ diff?.handle_user || '-' }}</a-descriptions-item>
          <a-descriptions-item label="处理时间">{{ diff?.handle_time || '-' }}</a-descriptions-item>
          <a-descriptions-item label="处理备注">{{ diff?.handle_note || '-' }}</a-descriptions-item>
          <a-descriptions-item label="扩展参数">{{ diff?.ext_params || '-' }}</a-descriptions-item> -->
        </a-descriptions>
        <a-descriptions title="时间信息">
          <a-descriptions-item label="创建时间">{{ diff?.create_time }}</a-descriptions-item>
          <a-descriptions-item label="更新时间">{{ diff?.update_time }}</a-descriptions-item>
        </a-descriptions>
      </div>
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

// 处理状态映射
// const getHandleStatusText = (status) => {
//   const statusMap = {
//     'UNHANDLED': '未处理',
//     'HANDLING': '处理中',
//     'HANDLED': '已处理',
//     'REJECTED': '已驳回'
//   };
//   return statusMap[status] || status;
// };

// 处理状态颜色
// const getHandleStatusColor = (status) => {
//   const colorMap = {
//     'UNHANDLED': 'blue',
//     'HANDLING': 'orange',
//     'HANDLED': 'green',
//     'REJECTED': 'red'
//   };
//   return colorMap[status] || 'default';
// };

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
