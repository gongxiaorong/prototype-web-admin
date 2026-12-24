<template>
  <a-modal
    :open="props.open"
    title="发起更新"
    width="600px"
    @ok="handleOk"
    @cancel="handleCancel"
  >
    <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
      <a-form-item label="车架号">
        <span>{{ props.record?.chassis_no || '-' }}</span>
      </a-form-item>
      <a-form-item label="车牌号">
        <a-input v-model:value="form.license_no" placeholder="留空视为不改" />
      </a-form-item>
      <a-form-item label="颜色">
        <a-input v-model:value="form.color" placeholder="留空视为不改" />
      </a-form-item>
      <a-form-item label="电机编号">
        <a-input v-model:value="form.engine_no" placeholder="留空视为不改" />
      </a-form-item>
      <a-form-item label="购买年份">
        <a-input-number
          v-model:value="form.purchase_year"
          :min="1900"
          :max="maxPurchaseYear"
          placeholder="留空视为不改"
          style="width: 100%"
        />
      </a-form-item>
      <a-form-item label="承租人">
        <a-input v-model:value="form.person_name" placeholder="留空视为不改" />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { reactive, watch } from 'vue'
import { message } from 'ant-design-vue'
import { createEndorsement } from '../mock'
import dayjs from '@/utils/dayjs'

const props = defineProps({
  open: { type: Boolean, default: false },
  record: { type: Object, default: null },
})

const emit = defineEmits(['update:open', 'success'])

const maxPurchaseYear = dayjs().year() + 1

const form = reactive({
  person_name: '',
  license_no: '',
  color: '',
  engine_no: '',
  purchase_year: null,
})

const initForm = () => {
  const r = props.record
  form.person_name = r?.person_name || ''
  form.license_no = r?.license_no || ''
  form.color = r?.color || ''
  form.engine_no = r?.engine_no || ''
  form.purchase_year = r?.purchase_year ?? null
}

watch(
  () => props.open,
  (val) => {
    if (val) initForm()
  },
)

const handleCancel = () => {
  emit('update:open', false)
}

const handleOk = () => {
  const r = props.record
  if (!r) return
  const payload = {}
  const personName = (form.person_name || '').trim()
  if (personName && personName !== r.person_name) payload.person_name = personName
  const licenseNo = (form.license_no || '').trim()
  if (licenseNo && licenseNo !== r.license_no) payload.license_no = licenseNo
  const color = (form.color || '').trim()
  if (color && color !== r.color) payload.color = color
  const engineNo = (form.engine_no || '').trim()
  if (engineNo && engineNo !== r.engine_no) payload.engine_no = engineNo
  if (
    form.purchase_year !== null &&
    form.purchase_year !== undefined &&
    form.purchase_year !== '' &&
    Number(form.purchase_year) !== r.purchase_year
  ) {
    payload.purchase_year = Number(form.purchase_year)
  }

  if (Object.keys(payload).length === 0) {
    message.error('请至少修改一项，且修改后的值不能与当前值相同')
    return
  }

  const res = createEndorsement(r.chassis_no, payload)
  if (res.code !== '0000') {
    message.error(`${res.code}：${res.message}`)
    return
  }
  message.success('批改成功')
  emit('update:open', false)
  emit('success')
}
</script>
