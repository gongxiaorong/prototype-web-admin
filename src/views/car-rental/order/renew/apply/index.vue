<template>
  <a-modal
    :open="visible"
    title="续租办理"
    width="600px"
    @cancel="handleCancel"
    @ok="handleOk"
    :confirm-loading="submitting"
  >
    <a-descriptions bordered>
      <a-descriptions-item label="原订单号" :span="3">{{ current?.parentOrderNo || '-' }}</a-descriptions-item>
      <a-descriptions-item label="新起租">{{ current?.newRentStart || '-' }}</a-descriptions-item>
      <a-descriptions-item label="续租类型">{{ renewTypeText }}</a-descriptions-item>
    </a-descriptions>

    <a-form ref="formRef" :model="form" :rules="rules" :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }" class="mt-4">
      <a-form-item label="续租类型" name="renewType">
        <a-select v-model:value="form.renewType" :options="renewTypeOptions" />
      </a-form-item>
      <a-form-item label="租赁方案">
        <a-space>
          <a-select v-model:value="form.rentType" style="width: 120px" :options="rentTypeOptions" />
          <a-input-number v-model:value="form.rentCount" :min="1" :precision="0" />
        </a-space>
      </a-form-item>
      <a-form-item label="新止租时间" name="newRentEnd">
        <a-date-picker
          v-model:value="form.newRentEnd"
          show-time
          format="YYYY-MM-DD HH:mm:ss"
          style="width: 100%"
        />
      </a-form-item>
      <a-form-item label="续租租金" name="renewRentFee">
        <a-input-number v-model:value="form.renewRentFee" :min="0" :step="1000" style="width: 100%" />
      </a-form-item>
      <a-form-item label="备注" name="remark">
        <a-textarea v-model:value="form.remark" :rows="3" :maxlength="255" placeholder="可选" />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import dayjs from 'dayjs'

const emit = defineEmits(['success'])

const visible = ref(false)
const submitting = ref(false)
const current = ref(null)
const formRef = ref()

const renewTypeOptions = [
  { value: 'AGENT', label: '客服代客' },
  { value: 'AUTO', label: '自动续租' },
]
const rentTypeOptions = [
  { value: 'hourly', label: '时租' },
  { value: 'daily', label: '日租' },
  { value: 'weekly', label: '周租' },
  { value: 'monthly', label: '月租' },
]

const form = reactive({
  renewType: 'AGENT',
  rentType: 'daily',
  rentCount: 1,
  newRentEnd: null,
  renewRentFee: 0,
  remark: '',
})

const rules = {
  renewType: [{ required: true, message: '请选择续租类型' }],
  newRentEnd: [{ required: true, message: '请选择新止租时间' }],
  renewRentFee: [{ required: true, message: '请输入续租租金' }],
}

const renewTypeText = computed(
  () => renewTypeOptions.find((o) => o.value === form.renewType)?.label || '-',
)

const open = (record) => {
  current.value = record
  Object.assign(form, {
    renewType: record.renewType || 'AGENT',
    rentType: 'daily',
    rentCount: 1,
    newRentEnd: null,
    renewRentFee: 0,
    remark: '',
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
    // TODO: api.createRenew({ parentOrderNo: current.value?.parentOrderNo, ...form })
    const subOrderNo = 'YD' + dayjs().format('YYYYMMDDHHmmss')
    const payload = {
      subOrderNo,
      renewType: form.renewType,
      rentType: form.rentType,
      rentCount: form.rentCount,
      newRentStart: current.value?.newRentStart || '',
      newRentEnd: form.newRentEnd ? dayjs(form.newRentEnd).format('YYYY-MM-DD HH:mm:ss') : '',
      renewRentFee: form.renewRentFee,
      subPayStatus: '待支付',
      remark: form.remark,
    }
    visible.value = false
    emit('success', payload)
  } finally {
    submitting.value = false
  }
}

defineExpose({ open })
</script>
