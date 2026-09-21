<template>
  <a-modal
    :open="modelValue"
    :title="currency ? '编辑币种规则' : '新增币种规则'"
    width="600px"
    @cancel="handleCancel"
  >
    <a-form ref="formRef" :model="formState" :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
      <a-form-item
        label="国家/地区"
        name="country"
        :rules="[{ required: true, message: '请输入国家/地区' }]"
      >
        <a-input
          v-model:value="formState.country"
          placeholder="请输入"
          :maxlength="64"
          show-count
        />
      </a-form-item>
      <a-form-item
        label="币种名称"
        name="currencyName"
        :rules="[{ required: true, message: '请输入币种名称' }]"
      >
        <a-input
          v-model:value="formState.currencyName"
          placeholder="请输入"
          :maxlength="64"
          show-count
        />
      </a-form-item>
      <a-form-item
        label="币种代码"
        name="currencyCode"
        :rules="[
          { required: true, message: '请输入币种代码' },
          { pattern: /^[A-Z]{3}$/, message: '币种代码为3位大写字母' },
        ]"
      >
        <a-input
          v-model:value="formState.currencyCode"
          placeholder="请输入"
          maxlength="3"
          show-count
          :disabled="!!currency"
          @input="formState.currencyCode = (formState.currencyCode || '').toUpperCase()"
        />
      </a-form-item>
      <a-form-item label="小数位数" name="decimalPlaces">
        <a-input-number
          v-model:value="formState.decimalPlaces"
          :min="0"
          :max="6"
          :precision="0"
          style="width: 100%"
        />
      </a-form-item>
    </a-form>
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary" @click="handleOk">确定</a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  currency: null,
})

const emit = defineEmits(['update:modelValue', 'save'])

const formRef = ref()
const formState = reactive({
  id: null,
  country: '',
  currencyName: '',
  currencyCode: '',
  decimalPlaces: 2,
})

// 打开弹窗时回填（编辑）或清空（新增）
watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    if (props.currency) {
      Object.assign(formState, {
        id: props.currency.id,
        country: props.currency.country || '',
        currencyName: props.currency.currencyName || '',
        currencyCode: props.currency.currencyCode || '',
        decimalPlaces: props.currency.decimalPlaces ?? 2,
      })
    } else {
      Object.assign(formState, {
        id: null,
        country: '',
        currencyName: '',
        currencyCode: '',
        decimalPlaces: 2,
      })
    }
  },
  { immediate: true },
)

const handleCancel = () => {
  emit('update:modelValue', false)
}

const handleOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  emit('save', { ...formState })
}
</script>

<style scoped></style>
