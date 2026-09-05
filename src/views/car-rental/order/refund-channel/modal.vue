<template>
  <a-modal
    :open="visible"
    :title="title"
    width="680px"
    :confirm-loading="submitting"
    @ok="handleOk"
    @cancel="handleCancel"
  >
    <!-- 租金可退区 -->
    <template v-if="rentCaps.length && mode !== 'end'">
      <a-divider orientation="left">租金</a-divider>
      <a-alert
        v-if="!rentValid"
        type="error"
        show-icon
        class="mb-2"
        message="租金退款金额不能超过各渠道可退额度"
      />
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item
          v-for="cap in rentCaps"
          :key="cap.method"
          :label="methodText(cap.method)"
          :extra="`可退 ${getCurrencySymbol()} ${fmt(cap.max)}`"
        >
          <a-input-number
            v-model:value="form.rent[cap.method]"
            :min="0"
            :max="cap.max"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
            @change="checkOverflow('rent', cap)"
          />
        </a-form-item>
      </a-form>
    </template>

    <!-- 押金可退区 -->
    <template v-if="depositCaps.length">
      <a-divider orientation="left">押金</a-divider>
      <a-alert
        v-if="!depositValid"
        type="error"
        show-icon
        class="mb-2"
        message="押金退款金额不能超过各渠道可退额度"
      />
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item
          v-for="cap in depositCaps"
          :key="cap.method"
          :label="methodText(cap.method)"
          :extra="`可退 ${getCurrencySymbol()} ${fmt(cap.max)}`"
        >
          <a-input-number
            v-model:value="form.deposit[cap.method]"
            :min="0"
            :max="cap.max"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
            @change="checkOverflow('deposit', cap)"
          />
        </a-form-item>
      </a-form>
    </template>
    <a-empty
      v-if="!rentCaps.length && !depositCaps.length"
      description="该订单无可退金额"
    />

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

const emit = defineEmits(['submit'])

const visible = ref(false)
const submitting = ref(false)
const title = ref('订单退款')
const current = ref(null)
const mode = ref('refund')

const METHOD_LABEL = {
  '2C2P': '2C2P',
  WALLET: '钱包',
  OFFLINE: '线下支付',
}
const methodText = (m) => METHOD_LABEL[m] || m || '-'
const fmt = (n) => (Number(n) || 0).toFixed(2)
const round2 = (n) => Number((Number(n) || 0).toFixed(2))

const form = reactive({
  rent: {},
  deposit: {},
  reason: '',
})

// 累计已退：refundRecords.items（part + method + amount）
const refundedOf = (part, method) => {
  const records = (current.value?.refundRecords || []).filter((r) => r.refundStatus === 'SUCCESS')
  return round2(
    records.reduce(
      (s, r) => s + (r.items || []).filter((i) => i.part === part && i.method === method)
        .reduce((a, i) => a + (Number(i.amount) || 0), 0),
      0,
    ),
  )
}

const buildCaps = (split, part) =>
  (split || [])
    .map((c) => ({
      method: c.method,
      max: round2((Number(c.amount) || 0) - refundedOf(part, c.method)),
    }))
    .filter((c) => c.max > 0)

// 各渠道可退上限（按支付拆分分区；无拆分时回退到原支付渠道）
const rentCaps = computed(() => {
  const split = current.value?.paymentSplit?.rentSplit
  const src = split && split.length ? split : current.value?.payChannel ? [{ method: current.value.payChannel, amount: current.value.rentFee }] : []
  return buildCaps(src, 'rent')
})
const depositCaps = computed(() => {
  const split = current.value?.paymentSplit?.depositSplit
  const src = split && split.length ? split : current.value?.payChannel ? [{ method: current.value.payChannel, amount: current.value.deposit }] : []
  return buildCaps(src, 'deposit')
})

const rentValid = computed(() =>
  rentCaps.value.every((cap) => (Number(form.rent[cap.method]) || 0) <= cap.max + 1e-9),
)
const depositValid = computed(() =>
  depositCaps.value.every((cap) => (Number(form.deposit[cap.method]) || 0) <= cap.max + 1e-9),
)

const checkOverflow = (part, cap) => {
  const map = part === 'rent' ? form.rent : form.deposit
  const v = Number(map[cap.method]) || 0
  if (v > cap.max) {
    map[cap.method] = round2(cap.max)
    message.warning(`该渠道最多可退 ${getCurrencySymbol()} ${fmt(cap.max)}`)
  }
}

const open = (record, opts = {}) => {
  current.value = record
  title.value = opts.title || '订单退款'
  mode.value = opts.mode || 'refund'
  form.reason = ''
  form.rent = {}
  form.deposit = {}
  rentCaps.value.forEach((cap) => (form.rent[cap.method] = 0))
  depositCaps.value.forEach((cap) => (form.deposit[cap.method] = 0))
  visible.value = true
}

const handleOk = () => {
  if (!rentValid.value || !depositValid.value) {
    message.error('退款金额不能超过各渠道可退额度')
    return
  }
  // 收集 >0 的渠道退款（原路退回，不做跨渠道）
  const items = []
  ;['rent', 'deposit'].forEach((part) => {
    const map = part === 'rent' ? form.rent : form.deposit
    const caps = part === 'rent' ? rentCaps.value : depositCaps.value
    caps.forEach((cap) => {
      const v = round2(Number(map[cap.method]) || 0)
      if (v > 0) items.push({ part, method: cap.method, amount: v })
    })
  })
  const rentAmount = round2(items.filter((i) => i.part === 'rent').reduce((s, i) => s + i.amount, 0))
  const depositAmount = round2(items.filter((i) => i.part === 'deposit').reduce((s, i) => s + i.amount, 0))
  const isEnd = mode.value === 'end'
  // 结束订单：先在弹窗填押金，点确定后弹二次确认（押金可退 0 = 仅结束不退款）
  if (isEnd) {
    const content = h(
      'div',
      `确认结束订单？${depositAmount > 0 ? `合计退款 ${getCurrencySymbol()} ${fmt(depositAmount)}` : ''}`,
    )
    Modal.confirm({
      title: '结束订单',
      content,
      okText: '确认',
      cancelText: '取消',
      onOk() {
        visible.value = false
        emit('submit', {
          orderNo: current.value?.orderNo,
          mode: 'end',
          refundNo: `TK${Date.now()}`,
          rentAmount: 0,
          depositAmount,
          items,
          reason: form.reason,
        })
      },
    })
    return
  }
  if (!items.length) {
    message.warning('请填写退款金额')
    return
  }
  // 二次确认：确认执行退款 + 合计退款金额（单行）
  const content = h('div', `确认执行退款？合计退款 ${getCurrencySymbol()} ${fmt(rentAmount + depositAmount)}`)
  Modal.confirm({
    title: title.value,
    content,
    okText: '确认',
    cancelText: '取消',
    onOk() {
      visible.value = false
      emit('submit', {
        orderNo: current.value?.orderNo,
        mode: 'refund',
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
