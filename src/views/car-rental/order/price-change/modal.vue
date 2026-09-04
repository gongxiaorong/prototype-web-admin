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
      :label-col="{ span: 6 }"
      :wrapper-col="{ span: 16 }"
    >
      <a-form-item
        label="新租金"
        name="newRent"
        :extra="`原租金：${current?.rentFee != null ? getCurrencySymbol() + ' ' + current.rentFee : '-'}`"
      >
        <a-input-number
          v-model:value="form.newRent"
          :min="0"
          :precision="2"
          :addon-before="getCurrencySymbol()"
          :controls="false"
          style="width: 100%"
        />
      </a-form-item>
      <a-form-item
        label="新押金"
        name="newDeposit"
        :extra="`原押金：${current?.deposit != null ? getCurrencySymbol() + ' ' + current.deposit : '-'}`"
      >
        <a-input-number
          v-model:value="form.newDeposit"
          :min="0"
          :precision="2"
          :addon-before="getCurrencySymbol()"
          :controls="false"
          style="width: 100%"
        />
      </a-form-item>
      <a-form-item label="新合计" :extra="`原合计：${getCurrencySymbol()} ${oldTotal}`">
        <span class="total-text">{{ getCurrencySymbol() }} {{ newTotal }}</span>
      </a-form-item>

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
import { message } from 'ant-design-vue'
import { getCurrencySymbol } from '@/utils/utils'

const emit = defineEmits(['success'])

const visible = ref(false)
const submitting = ref(false)
const current = ref(null)
const formRef = ref()

const form = reactive({
  newRent: 0,
  newDeposit: 0,
  reason: '',
})

const rules = {
  newRent: [{ required: true, message: '请输入新租金' }],
  newDeposit: [{ required: true, message: '请输入新押金' }],
}

const oldTotal = computed(() =>
  current.value ? (current.value.rentFee || 0) + (current.value.deposit || 0) : 0,
)
const newTotal = computed(() => (form.newRent || 0) + (form.newDeposit || 0))

const now = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(
    d.getMinutes(),
  )}:${p(d.getSeconds())}`
}

const open = (record) => {
  current.value = record
  Object.assign(form, {
    newRent: record.rentFee,
    newDeposit: record.deposit,
    reason: '',
  })
  visible.value = true
}

const handleCancel = () => {
  visible.value = false
}

const handleOk = async () => {
  await formRef.value?.validate()
  submitting.value = true
  try {
    const oldRent = current.value?.rentFee || 0
    const oldDeposit = current.value?.deposit || 0
    const ts = now()
    const baseNo = `GJ${Date.now()}`
    // 每次改价仅生成一条「整单改价」记录
    const changeRecords = [
      {
        changeNo: baseNo,
        changeType: 'ORDER',
        oldAmount: oldRent,
        newAmount: form.newRent,
        diffAmount: form.newRent - oldRent,
        oldDeposit: oldDeposit,
        newDeposit: form.newDeposit,
        diffDeposit: form.newDeposit - oldDeposit,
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
      newRent: form.newRent,
      newDeposit: form.newDeposit,
    })
  } finally {
    submitting.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
.total-text {
  font-weight: 600;
}
</style>
