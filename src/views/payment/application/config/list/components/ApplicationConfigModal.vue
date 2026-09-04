<template>
  <a-modal :open="modelValue" title="应用配置" width="600px" @cancel="handleCancel">
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="通知策略" name="notifyStrategy" required>
        <a-input
          value="0,15,15,30,180,1800,1800,1800,1800,3600"
          placeholder="请输入通知策略"
          suffix="秒"
          show-count
        />
      </a-form-item>
    </a-form>
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary" @click="handleSave">确定</a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { message } from 'ant-design-vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  application: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'save'])

// 取消
const handleCancel = () => {
  emit('update:modelValue', false)
}

// 保存
const handleSave = () => {
  // 这里可以添加表单验证逻辑
  emit('save', props.application)
  emit('update:modelValue', false)
  message.success('应用配置已保存')
}
</script>

<style scoped></style>
