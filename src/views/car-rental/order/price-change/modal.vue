<template>
  <a-modal
    :open="visible"
    title="改价"
    width="640px"
    @cancel="handleCancel"
    @ok="handleOk"
    :confirm-loading="submitting"
  >
    <a-form
      ref="formRef"
      :model="form"
      :rules="rules"
      hide-required-mark
      :label-col="{ span: 6 }"
      :wrapper-col="{ span: 16 }"
    >
      <!-- 租金分区：按租金构成调整，不区分支付渠道 -->
      <a-alert
        v-if="rentDiff > 0"
        type="info"
        show-icon
        class="mb-2"
        :message="`原租金 ${getCurrencySymbol()} ${fmt(rentPart)}，改后租金 ${getCurrencySymbol()} ${fmt(rentSum)}，当前增加 ${getCurrencySymbol()} ${fmt(rentDiff)}`"
      />
      <a-alert
        v-if="rentDiff < 0"
        type="warning"
        show-icon
        class="mb-2"
        :message="`原租金 ${getCurrencySymbol()} ${fmt(rentPart)}，改后租金 ${getCurrencySymbol()} ${fmt(rentSum)}，当前减少 ${getCurrencySymbol()} ${fmt(-rentDiff)}`"
      />
      <!-- 租金明细：有费用构成时逐项直改，租金合计自动汇总 -->
      <template v-if="hasItems">
        <a-form-item
          v-for="(item, index) in form.items"
          :key="item.id || index"
          :label="item.name"
          :name="['items', index, 'amount']"
          :rules="[{ required: true, message: `请输入${item.name}金额` }]"
        >
          <a-input-number
            v-model:value="item.amount"
            :min="0"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
          />
          <div class="origin-hint">
            原 {{ getCurrencySymbol() }} {{ fmt(originalItems[index]?.amount) }}
          </div>
        </a-form-item>
      </template>
      <a-form-item v-else label="租金" name="newRent">
        <a-input-number
          v-model:value="form.newRent"
          :min="0"
          :precision="2"
          :addon-before="getCurrencySymbol()"
          :controls="false"
          style="width: 100%"
        />
        <div class="origin-hint">原 {{ getCurrencySymbol() }} {{ fmt(rentPart) }}</div>
      </a-form-item>
      <!-- 押金分区：按押金构成调整；账期无押金时整段隐藏 -->
      <template v-if="hasDeposit">
        <a-alert
          v-if="depositDiff > 0"
          type="info"
          show-icon
          class="mb-2"
          :message="`原押金 ${getCurrencySymbol()} ${fmt(depositPart)}，改后押金 ${getCurrencySymbol()} ${fmt(depositSum)}，当前增加 ${getCurrencySymbol()} ${fmt(depositDiff)}`"
        />
        <a-alert
          v-if="depositDiff < 0"
          type="warning"
          show-icon
          class="mb-2"
          :message="`原押金 ${getCurrencySymbol()} ${fmt(depositPart)}，改后押金 ${getCurrencySymbol()} ${fmt(depositSum)}，当前减少 ${getCurrencySymbol()} ${fmt(-depositDiff)}`"
        />
        <a-form-item label="押金" name="newDeposit">
          <a-input-number
            v-model:value="form.newDeposit"
            :min="0"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
          />
          <div class="origin-hint">原 {{ getCurrencySymbol() }} {{ fmt(depositPart) }}</div>
        </a-form-item>
      </template>
      <a-form-item label="备注" name="reason">
        <a-textarea
          v-model:value="form.reason"
          :rows="3"
          :maxlength="255"
          show-count
          placeholder="请输入备注"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { Modal } from 'ant-design-vue'
import { getCurrencySymbol } from '@/utils/utils'

const emit = defineEmits(['success'])

const visible = ref(false)
const submitting = ref(false)
const current = ref(null)
const formRef = ref()
// 改价前的租金明细，用于输入框下方提示「原 XX」
const originalItems = ref([])

const form = reactive({
  newRent: 0,
  newDeposit: 0,
  reason: '',
  items: [],
})

const fmt = (n) => (Number(n) || 0).toFixed(2)
const round2 = (n) => Number((Number(n) || 0).toFixed(2))

// 当前订单金额（决定是否展示对应分区提示）
const rentPart = computed(() => (current.value ? round2(current.value.rentFee) : 0))
const depositPart = computed(() => (current.value ? round2(current.value.deposit) : 0))
// 是否有押金分区（账期 deposit 传 null）
const hasDeposit = computed(() => current.value?.deposit != null)
// 是否有租金明细（定价快照的费用构成，有则逐项直改）
const hasItems = computed(() => form.items.length > 0)
// 有租金明细时不再校验手填租金；无押金时只校验租金
const rules = computed(() => ({
  ...(hasItems.value ? {} : { newRent: [{ required: true, message: '请输入租金' }] }),
  ...(hasDeposit.value ? { newDeposit: [{ required: true, message: '请输入押金' }] } : {}),
}))
// 改后金额：有明细时按明细汇总，否则取手填租金；押金保持单一金额
const rentSum = computed(() =>
  hasItems.value
    ? round2(form.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0))
    : round2(Number(form.newRent) || 0),
)
const depositSum = computed(() => round2(Number(form.newDeposit) || 0))
// 相对原金额的增减（>0 增加，<0 减少）
const rentDiff = computed(() => round2(rentSum.value - rentPart.value))
const depositDiff = computed(() => round2(depositSum.value - depositPart.value))

const now = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(
    d.getMinutes(),
  )}:${p(d.getSeconds())}`
}

const open = (record) => {
  current.value = record
  const items = record.items || []
  originalItems.value = items.map((item) => ({ ...item }))
  Object.assign(form, {
    newRent: record.rentFee,
    newDeposit: record.deposit ?? 0,
    reason: '',
    items: items.map((item) => ({ ...item, amount: Number(item.amount) || 0 })),
  })
  visible.value = true
}

const handleCancel = () => {
  visible.value = false
}

const handleOk = async () => {
  await formRef.value?.validate()
  // 二次确认：确认后订单金额按改价结果更新
  Modal.confirm({
    title: '确认改价',
    content: `原租金 ${getCurrencySymbol()} ${fmt(rentPart.value)}、原押金 ${getCurrencySymbol()} ${fmt(depositPart.value)}；改价后租金 ${getCurrencySymbol()} ${fmt(rentSum.value)}、押金 ${getCurrencySymbol()} ${fmt(depositSum.value)}。`,
    okText: '确认',
    cancelText: '取消',
    onOk: applyChange,
  })
}

const applyChange = async () => {
  submitting.value = true
  try {
    const oldRent = current.value?.rentFee || 0
    const oldDeposit = current.value?.deposit || 0
    const newRent = rentSum.value
    const newItems = hasItems.value
      ? form.items.map((item) => ({ ...item, amount: round2(item.amount) }))
      : null
    // 改价前的费用构成，用于改价记录展示逐项对比
    const oldItems = hasItems.value
      ? originalItems.value.map((item) => ({ ...item, amount: round2(item.amount) }))
      : null
    const ts = now()
    const baseNo = `GJ${Date.now()}`
    // 每次改价仅生成一条「整单改价」记录
    const changeRecords = [
      {
        changeNo: baseNo,
        changeType: 'ORDER',
        oldAmount: oldRent,
        newAmount: newRent,
        diffAmount: newRent - oldRent,
        oldDeposit: oldDeposit,
        newDeposit: form.newDeposit,
        diffDeposit: form.newDeposit - oldDeposit,
        oldItems,
        newItems,
        reason: form.reason,
        operator: 'op_admin',
        status: 'EFFECTIVE',
        createTime: ts,
      },
    ]
    // TODO: api.priceChange({ orderNo: current.value?.orderNo, ... })
    visible.value = false
    emit('success', {
      orderNo: current.value?.orderNo,
      changeRecords,
      newRent,
      newDeposit: form.newDeposit,
      newItems,
    })
  } finally {
    submitting.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
.mb-2 {
  margin-bottom: 8px;
}
.origin-hint {
  margin-top: 2px;
  font-size: 12px;
  line-height: 1.5;
  color: rgba(0, 0, 0, 0.45);
}
</style>
