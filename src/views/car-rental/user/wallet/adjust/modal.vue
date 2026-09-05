<template>
  <a-modal
    :open="visible"
    title="编辑赠送余额"
    width="600px"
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
      <a-form-item label="类型" name="txnType">
        <a-select v-model:value="form.txnType" placeholder="请选择">
          <a-select-option value="RECHARGE">充值</a-select-option>
          <a-select-option value="DEDUCT">扣减</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="金额" name="amount">
        <a-input-number
          v-model:value="form.amount"
          :min="0"
          :precision="2"
          :addon-before="getCurrencySymbol()"
          :controls="false"
          style="width: 100%"
          placeholder="请输入金额"
        />
      </a-form-item>
      <a-form-item label="备注" name="remark">
        <a-textarea
          v-model:value="form.remark"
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
import { ref, reactive } from 'vue'
import { getCurrencySymbol } from '@/utils/utils'

const emit = defineEmits(['success'])

const visible = ref(false)
const submitting = ref(false)
const current = ref(null)
const formRef = ref()

const form = reactive({
  txnType: undefined,
  amount: undefined,
  remark: '',
})

const rules = {
  txnType: [{ required: true, message: '请选择类型' }],
  amount: [{ required: true, message: '请输入金额' }],
}

const open = (record) => {
  current.value = record
  Object.assign(form, { txnType: undefined, amount: undefined, remark: '' })
  visible.value = true
}

const handleCancel = () => {
  visible.value = false
}

const handleOk = async () => {
  await formRef.value?.validate()
  submitting.value = true
  try {
    // TODO: api.walletEditGiftBalance({ account: current.value?.account, ...form })
    visible.value = false
    emit('success')
  } finally {
    submitting.value = false
  }
}

defineExpose({ open })
</script>
