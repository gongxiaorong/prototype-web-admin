<template>
  <a-modal
    v-model:open="visible"
    title="取消订单"
    width="480px"
    @cancel="visible = false"
    @ok="handleCancel"
  >
    <a-form :label-col="{ span: 5 }" :wrapper-col="{ span: 18 }">
      <a-form-item
        v-if="showOfflineAmount && props.orderDetail?.payChannel === 'OFFLINE'"
        label="线下支付金额"
      >
        <span class="amount-text"
          >{{ getCurrencySymbol() }}
          {{
            ((Number(props.orderDetail.rentFee) || 0) + (Number(props.orderDetail.deposit) || 0)).toLocaleString()
          }}</span
        >
      </a-form-item>
      <a-form-item v-if="showPayStatus" label="支付状态">
        <a-tag :color="statusColor">{{ statusText }}</a-tag>
      </a-form-item>
      <a-form-item label="取消原因">
        <a-textarea
          v-model:value="reason"
          :maxlength="64"
          :rows="4"
          show-count
          placeholder="请输入取消原因"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { computed, ref } from 'vue'
import { Modal, message } from 'ant-design-vue'
import { getCurrencySymbol } from '@/utils/utils'

// 公共「取消订单」弹窗：车辆 / 电池 / 套餐订单详情统一使用
// 差异按 props 显隐：showOfflineAmount（线下支付金额）、showPayStatus（支付状态标签）
const props = defineProps({
  orderDetail: { type: Object, required: true },
  showOfflineAmount: { type: Boolean, default: false },
  showPayStatus: { type: Boolean, default: false },
})

const visible = ref(false)
const reason = ref('')

const open = () => {
  reason.value = ''
  visible.value = true
}
defineExpose({ open })

const statusText = computed(() => {
  const s = props.orderDetail?.payStatus
  const os = props.orderDetail?.orderStatus
  if (os === 'CREATED') return '待支付'
  if (s === 'PAID') return os === 'CANCELLED' ? '未支付' : '已支付'
  return (
    {
      PAYING: '支付中',
      REFUNDING: '退款中',
      PARTIAL_REFUND: '部分退款',
      FULL_REFUND: '全部退款',
    }[s] || '未支付'
  )
})
const statusColor = computed(() => {
  const s = props.orderDetail?.payStatus
  const os = props.orderDetail?.orderStatus
  if (os === 'CREATED') return 'orange'
  if (s === 'PAID') return os === 'CANCELLED' ? 'orange' : 'green'
  return (
    {
      PAYING: 'blue',
      REFUNDING: 'orange',
      PARTIAL_REFUND: 'gold',
      FULL_REFUND: 'red',
    }[s] || 'orange'
  )
})

const handleCancel = () => {
  Modal.confirm({
    title: '取消订单',
    content: '确定取消该订单？取消后不可恢复',
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const d = props.orderDetail
      d.orderStatus = 'CANCELLED'
      if (d.payStatus === 'PAID') d.payStatus = 'UNPAID'
      visible.value = false
      message.success('订单已取消')
    },
  })
}
</script>

<style scoped>
.amount-text {
  color: #fa8c16;
  font-weight: 500;
}
</style>
