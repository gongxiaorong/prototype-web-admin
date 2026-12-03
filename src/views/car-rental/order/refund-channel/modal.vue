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
    <!-- 租金分区：按租金构成退款，不区分支付渠道 -->
    <template v-if="mode !== 'end' && rentCap > 0">
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <!-- 按项累加：逐项填写退款金额 -->
        <template v-if="hasItems">
          <a-form-item
            v-for="(item, index) in form.items"
            :key="item.id || index"
            :label="item.name"
            :extra="`可退 ${getCurrencySymbol()} ${fmt(item.cap)}`"
          >
            <a-input-number
              v-model:value="item.amount"
              :min="0"
              :max="item.cap"
              :precision="2"
              :addon-before="getCurrencySymbol()"
              :controls="false"
              style="width: 100%"
            />
          </a-form-item>
        </template>
        <!-- 固定租金：整笔退款 -->
        <a-form-item v-else label="租金" :extra="`可退 ${getCurrencySymbol()} ${fmt(rentCap)}`">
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
    <!-- 押金分区：按押金构成退款，不区分支付渠道 -->
    <template v-if="depositCap > 0">
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="押金" :extra="`可退 ${getCurrencySymbol()} ${fmt(depositCap)}`">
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

// 退款弹窗：按租金 / 押金构成填写退款金额，不区分支付渠道
const emit = defineEmits(['submit'])

const visible = ref(false)
const submitting = ref(false)
const title = ref('订单退款')
const current = ref(null)
const mode = ref('refund')

const fmt = (n) => (Number(n) || 0).toFixed(2)
const round2 = (n) => Number((Number(n) || 0).toFixed(2))

const form = reactive({ rent: 0, deposit: 0, reason: '', items: [] })

// 是否有租金明细（按项累加）；有则逐项填写退款金额
const hasItems = computed(() => form.items.length > 0)
// 退款租金：有明细时按明细汇总，否则取整笔租金输入
const rentTotal = computed(() =>
  hasItems.value
    ? round2(form.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0))
    : round2(Number(form.rent) || 0),
)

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
  const items = opts.items || []
  form.reason = ''
  form.rent = 0
  form.deposit = mode.value === 'end' ? round2(depositCap.value) : 0
  // 有费用构成时按明细逐项退款，默认可退额取明细原金额
  form.items = items.map((item) => ({
    id: item.id,
    name: item.name,
    amount: 0,
    cap: round2(item.amount),
  }))
  visible.value = true
}

const handleOk = () => {
  const rentAmount = rentTotal.value
  if (mode.value !== 'end' && rentAmount <= 0 && form.deposit <= 0) {
    message.warning('请填写退款金额')
    return
  }
  if (rentAmount > rentCap.value + 1e-9 || form.deposit > depositCap.value + 1e-9) {
    message.error('退款金额超过可退额度')
    return
  }
  const ch = current.value?.payChannel || 'OFFLINE'
  const items = []
  if (hasItems.value) {
    form.items.forEach((item) => {
      if (item.amount > 0) {
        items.push({
          part: 'rent',
          itemId: item.id,
          itemName: item.name,
          method: ch,
          amount: round2(item.amount),
        })
      }
    })
  } else if (rentAmount > 0) {
    items.push({ part: 'rent', method: ch, amount: rentAmount })
  }
  if (form.deposit > 0) items.push({ part: 'deposit', method: ch, amount: round2(form.deposit) })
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
