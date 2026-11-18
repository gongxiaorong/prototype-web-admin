<template>
  <a-row :gutter="16">
    <a-col :span="8">
      <a-form-item label="产品类型" name="scope.productType">
        <a-select
          v-model:value="inner.productType"
          mode="multiple"
          placeholder="请选择产品类型"
          allow-clear
          @change="handleTypeChange"
        >
          <a-select-option v-for="opt in productTypeOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </a-select-option>
        </a-select>
      </a-form-item>
    </a-col>
    <a-col :span="8">
      <a-form-item label="产品" name="scope.productIds">
        <a-select
          v-model:value="inner.productIds"
          mode="multiple"
          placeholder="请选择产品"
          :disabled="!inner.productType?.length"
          allow-clear
        >
          <a-select-option v-for="opt in productOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </a-select-option>
        </a-select>
      </a-form-item>
    </a-col>
    <a-col :span="8">
      <a-form-item label="门店" name="scope.storeIds">
        <a-select
          v-model:value="inner.storeIds"
          mode="multiple"
          placeholder="请选择门店"
          allow-clear
        >
          <a-select-option v-for="opt in storeOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </a-select-option>
        </a-select>
      </a-form-item>
    </a-col>
  </a-row>
</template>

<script setup>
import { computed } from 'vue'
import {
  productTypeOptions,
  storeOptions,
  getProductOptions,
} from '../mock'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({ productType: [], productIds: [], storeIds: [] }),
  },
})
const emit = defineEmits(['update:modelValue'])

const inner = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const productOptions = computed(() => getProductOptions(inner.value?.productType))

const handleTypeChange = () => {
  inner.value.productIds = []
}
</script>
