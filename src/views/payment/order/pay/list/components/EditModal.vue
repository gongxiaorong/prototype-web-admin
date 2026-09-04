<template>
  <a-modal :open="modelValue" :title="`编辑${getTitle()}`" width="600px">
    <a-form layout="vertical">
      <a-form-item
        :label="getTitle()"
        name="value"
        :rules="[{ required: true, message: '请输入值' }]"
      >
        <a-textarea
          v-if="field === 'requestContent'"
          :autosize="{ minRows: 5, maxRows: 10 }"
          :value="localValue"
          show-count
        />
        <a-input v-else :value="localValue" show-count />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { ref, watch, defineProps } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  field: {
    type: String,
    default: '',
  },
  value: {
    type: String,
    default: '',
  },
})

const localValue = ref(props.value)

// 监听 value 变化
watch(
  () => props.value,
  (newValue) => {
    localValue.value = newValue
  },
)

// 获取弹窗标题
const getTitle = () => {
  const fieldMap = {
    notifyUrl: '通知地址',
    requestContent: '请求内容',
  }
  return fieldMap[props.field]
}
</script>
