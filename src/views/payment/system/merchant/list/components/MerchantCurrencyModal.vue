<template>
  <a-modal
    :open="modelValue"
    title="币种配置"
    width="600px"
    @cancel="handleCancel"
    @ok="handleOk"
  >
    <a-radio-group v-model:value="formState.currencies">
      <a-row :gutter="[16, 8]">
        <a-col :span="8" v-for="currency in currencyOptions" :key="currency.value">
          <a-radio :value="currency.value">
            {{ currency.label }}
          </a-radio>
        </a-col>
      </a-row>
    </a-radio-group>
  </a-modal>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  record: {
    type: Object,
    default: null,
  },
  channelId: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:modelValue', 'save'])

// 币种选项
const currencyOptions = [
  { label: '人民币 (CNY)', value: 'CNY' },
  { label: '美元 (USD)', value: 'USD' },
  { label: '泰铢 (THB)', value: 'THB' },
  { label: '新加坡元 (SGD)', value: 'SGD' },
  { label: '马来西亚林吉特 (MYR)', value: 'MYR' },
  { label: '欧元 (EUR)', value: 'EUR' },
  { label: '英镑 (GBP)', value: 'GBP' },
  { label: '日元 (JPY)', value: 'JPY' },
]

// 表单状态
const formState = ref({
  channelId: '',
  merchantId: '',
  currencies: [],
})

// 监听record变化，更新表单数据
watch(
  () => props.record,
  (newRecord) => {
    if (newRecord) {
      formState.value.channelId = props.channelId || ''
      formState.value.merchantId = newRecord.merchantId2c2p || newRecord.appIdTonglian || ''
      // 编辑时回显已配置币种，新增则空数组
      formState.value.currencies = Array.isArray(newRecord.currencies) ? newRecord.currencies : []
    }
  },
  { immediate: true },
)

// 处理取消
const handleCancel = () => {
  emit('update:modelValue', false)
}

// 处理确定
const handleOk = () => {
  if (formState.value.currencies.length === 0) {
    alert('请至少选择一种币种')
    return
  }

  // 构建保存数据
  const saveData = {
    channelId: formState.value.channelId,
    merchantId: formState.value.merchantId,
    currencies: formState.value.currencies,
  }

  emit('save', saveData)
  emit('update:modelValue', false)
}
</script>

<style scoped></style>
