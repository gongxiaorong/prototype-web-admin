<template>
  <a-modal
    :open="modelValue"
    :title="currency ? '编辑币种规则' : '新增币种规则'"
    width="800px"
    @cancel="handleCancel"
  >
    <a-form ref="formRef" :model="formState" :label-col="{ span: 8 }">
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="国家/地区" name="country" :rules="[{ required: true, message: '请输入国家/地区' }]">
            <a-input v-model:value="formState.country" placeholder="请输入" />
          </a-form-item>
          <a-form-item label="币种代码" name="currencyCode" :rules="[{ required: true, message: '请输入币种代码' }]">
            <a-input v-model:value="formState.currencyCode" placeholder="请输入" />
          </a-form-item>
          <a-form-item label="最小单位" name="minUnit" :rules="[{ required: true, message: '请选择最小单位' }]">
            <a-select v-model:value="formState.minUnit" placeholder="请选择">
              <a-select-option value="1">1</a-select-option>
              <a-select-option value="0.1">0.1</a-select-option>
              <a-select-option value="0.01">0.01</a-select-option>
              <a-select-option value="0.001">0.001</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="币种名称" name="currencyName" :rules="[{ required: true, message: '请输入币种名称' }]">
            <a-input v-model:value="formState.currencyName" placeholder="请输入" />
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary" @click="handleOk">确定</a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { message } from 'ant-design-vue'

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
  minUnit: undefined,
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
        minUnit: props.currency.minUnit,
      })
    } else {
      Object.assign(formState, {
        id: null,
        country: '',
        currencyName: '',
        currencyCode: '',
        minUnit: undefined,
      })
    }
  },
  { immediate: true }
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
