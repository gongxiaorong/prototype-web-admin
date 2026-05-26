<template>
  <a-modal
    :visible="modelValue"
    :title="isEdit ? `编辑${sub ? '子' : ''}2C2P商户` : `新增${sub ? '子' : ''}2C2P商户`"
    width="600px"
    @cancel="handleCancel"
  >
    <a-form :label-col="{ span: 6 }">
      <a-form-item v-if="sub" label="主商户名称" name="merchantName">
        <a-input placeholder="请输入商户名称" disabled />
      </a-form-item>
      <a-form-item label="商户名称" name="merchantName" required>
        <a-input placeholder="请输入商户名称" />
      </a-form-item>
      <a-form-item label="Merchant ID" name="merchantId2c2p" required>
        <a-input placeholder="请输入2C2P Merchant ID" :disabled="isEdit" />
      </a-form-item>
      <a-form-item v-if="sub" label="类型" name="type" required>
        <a-radio-group :disabled="isEdit">
          <a-radio value="1">个人</a-radio>
          <a-radio value="2">企业</a-radio>
        </a-radio-group>
      </a-form-item>
      <a-form-item v-if="!sub" label="API Secret" name="apiSecret" required>
        <a-input type="password" placeholder="请输入2C2P API Secret" />
      </a-form-item>
      <a-form-item v-if="!sub" label="公钥" name="publicKey" required>
        <a-textarea :autosize="{ minRows: 10, maxRows: 10 }"> </a-textarea>
      </a-form-item>
      <a-form-item v-if="!sub" label="私钥" name="privateKey" required>
        <a-textarea :autosize="{ minRows: 10, maxRows: 10 }"> </a-textarea>
      </a-form-item>
      <a-form-item v-if="!sub" label="SFTP用户名" name="sftpUsername" required>
        <a-input placeholder="请输入SFTP用户名" />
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
  isEdit: {
    type: Boolean,
    default: false,
  },
  sub: {
    type: Boolean,
    default: false,
  },
  record: {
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
  emit('save', props.record)
  emit('update:modelValue', false)
  message.success(props.isEdit ? '2C2P配置已更新' : '2C2P配置已新增')
}
</script>

<style scoped></style>
