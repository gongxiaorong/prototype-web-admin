<template>
  <a-modal :visible="modelValue" title="渠道配置" width="600px" @cancel="handleCancel">
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="交易渠道" name="channelId" required>
        <a-select placeholder="请选择">
          <a-select-option value="2C2P">2C2P</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="渠道商户" name="channelMerchantId" required>
        <a-select placeholder="请选择">
          <a-select-option value="1">商户1</a-select-option>
          <a-select-option value="2">商户2</a-select-option>
          <a-select-option value="3">商户3</a-select-option>
        </a-select>
      </a-form-item>
    </a-form>
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary">确定</a-button>
    </template>
  </a-modal>
</template>

<script setup>
defineProps({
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
</script>

<style scoped></style>
