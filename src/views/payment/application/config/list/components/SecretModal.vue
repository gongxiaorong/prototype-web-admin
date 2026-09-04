<template>
  <a-modal :open="modelValue" title="密钥" width="800px" :footer="null" @cancel="handleCancel">
    <a-form layout="vertical">
      <a-form-item label="私钥">
        <a-textarea :autosize="{ minRows: 10, maxRows: 10 }" :value="secret.privateKey" readonly show-count />
      </a-form-item>
      <a-form-item label="公钥">
        <a-textarea :autosize="{ minRows: 10, maxRows: 10 }" :value="secret.publicKey" readonly show-count />
      </a-form-item>
    </a-form>
    <template #footer>
      <a-button @click="handleCancel">关闭</a-button>
    </template>
  </a-modal>
</template>

<script setup>
defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  secret: {
    type: Object,
    default: () => ({
      publicKey: '',
      privateKey: '',
    }),
  },
})

const emit = defineEmits(['update:modelValue'])

// 取消
const handleCancel = () => {
  emit('update:modelValue', false)
}
</script>

<style scoped></style>
