<template>
  <a-modal :open="modelValue" title="修改密码" @cancel="handleCancel">
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="新密码" required>
        <a-input-password placeholder="请输入新密码" show-count />
      </a-form-item>
      <a-form-item label="确认密码" required>
        <a-input-password placeholder="请确认新密码" show-count />
      </a-form-item>
    </a-form>
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary" @click="handleSave">确定</a-button>
    </template>
  </a-modal>
</template>

<script setup>
defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  accountId: {
    type: Number,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'save'])

const handleCancel = () => {
  emit('update:modelValue', false)
}

// 保存
const handleSave = () => {
  emit('save')
  emit('update:modelValue', false)
}
</script>

<style scoped></style>
