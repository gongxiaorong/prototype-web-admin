<template>
  <a-modal
    :open="visible"
    :title="title"
    width="520px"
    :confirm-loading="submitting"
    @ok="handleOk"
    @cancel="handleCancel"
  >
    <a-alert v-if="!canRefund" type="info" show-icon class="mb-2" message="该订单无可退金额" />
    <!-- 租金分区（单渠道：仅原支付渠道） -->
    <template v-if="mode !== 'end' && rentCap > 0">
      <a-divider orientation="left">租金</a-divider>
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item :label="channelText" :extra="`可退 ${getCurrencySymbol()} ${fmt(rentCap)}`">
          <a-input-number
            v-model:value="form.rent"
            :min="0"
            :max="rentCap"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
          />
        </a-form-item>
      </a-form>
    </template>
    <!-- 押金分区（单渠道：仅原支付渠道） -->
    <template v-if="depositCap > 0">
      <a-divider orientation="left">押金</a-divider>
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item :label="channelText" :extra="`可退 ${getCurrencySymbol()} ${fmt(depositCap)}`">
          <a-input-number
            v-model:value="form.deposit"
            :min="0"
            :max="depositCap"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
          />
        </a-form-item>
      </a-form>
    </template>
    <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
      <a-form-item label="退款原因">
        <a-textarea
          v-model:value="form.reason"
          :maxlength="255"
          :rows="3"
          show-count
          placeholder="请输入退款原因"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { ref, reactive, computed, h } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { getCurrencySymbol } from '@/utils/utils'

// 单渠道退款弹窗：保留租金/押金双分区结构，每区仅按原支付渠道退款（不做多渠道拆分）
const emit = defineEmits(['submit'])

const visible = ref(false)
const submitting = ref(false)
const title = ref('订单退款')
const current = ref(null)
const mode = ref('refund')

const fmt = (n) => (Number(n) || 0).toFixed(2)
const round2 = (n) => Number((Number(n) || 0).toFixed(2))

const payChannelMap = {
  WECHAT: '微信支付',
  ALIPAY: '支付宝',
  '2C2P': '2C2P',
  OFFLINE: '线下支付',
  WALLET: '钱包',
}
// 分区输入行 label：单渠道（原支付渠道）
const channelText = computed(
  () => payChannelMap[current.value?.payChannel] || current.value?.payChannel || '-',
)

const form = reactive({ rent: 0, deposit: 0, reason: '' })

// 已退金额（按金额，不分渠道）
const refundedRent = computed(() => {
  const records = (current.value?.refundRecords || []).filter((r) => r.refundStatus === 'SUCCESS')
  return round2(records.reduce((s, r) => s + (Number(r.rentAmount) || 0), 0))
})
const refundedDeposit = computed(() => {
  const records = (current.value?.refundRecords || []).filter((r) => r.refundStatus === 'SUCCESS')
  return round2(records.reduce((s, r) => s + (Number(r.depositAmount) || 0), 0))
})

const rentCap = computed(() =>
  round2(Math.max(0, (Number(current.value?.rentFee) || 0) - refundedRent.value)),
)
const depositCap = computed(() =>
  round2(Math.max(0, (Number(current.value?.deposit) || 0) - refundedDeposit.value)),
)
const canRefund = computed(() =>
  mode.value === 'end' ? depositCap.value > 0 : rentCap.value > 0 || depositCap.value > 0,
)

const open = (record, opts = {}) => {
  current.value = record
  title.value = opts.title || '订单退款'
  mode.value = opts.mode || 'refund'
  form.reason = ''
  form.rent = 0
  form.deposit = mode.value === 'end' ? round2(depositCap.value) : 0
  visible.value = true
}

const handleOk = () => {
  if (mode.value !== 'end' && form.rent <= 0 && form.deposit <= 0) {
    message.warning('请填写退款金额')
    return
  }
  if (form.rent > rentCap.value + 1e-9 || form.deposit > depositCap.value + 1e-9) {
    message.error('退款金额超过可退额度')
    return
  }
  const ch = current.value?.payChannel || 'OFFLINE'
  const items = []
  if (form.rent > 0) items.push({ part: 'rent', method: ch, amount: round2(form.rent) })
  if (form.deposit > 0) items.push({ part: 'deposit', method: ch, amount: round2(form.deposit) })
  const rentAmount = round2(form.rent)
  const depositAmount = round2(form.deposit)
  const isEnd = mode.value === 'end'
  const content = h(
    'div',
    `确认执行退款？合计退款 ${getCurrencySymbol()} ${fmt(rentAmount + depositAmount)}`,
  )
  Modal.confirm({
    title: title.value,
    content,
    okText: '确认',
    cancelText: '取消',
    onOk() {
      visible.value = false
      emit('submit', {
        orderNo: current.value?.orderNo,
        mode: isEnd ? 'end' : 'refund',
        refundNo: `TK${Date.now()}`,
        rentAmount,
        depositAmount,
        items,
        reason: form.reason,
      })
    },
  })
}

const handleCancel = () => {
  visible.value = false
}

defineExpose({ open })
</script>

<style scoped>
.mb-2 {
  margin-bottom: 8px;
}
</style>
