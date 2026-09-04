<template>
  <a-modal
    :open="modelValue"
    :title="isEdit ? '编辑Antom商户' : '新增Antom商户'"
    width="600px"
    @cancel="handleCancel"
  >
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="商户名称" name="merchantName" required>
        <a-input v-model:value="formState.merchantName" placeholder="请输入商户名称" :maxlength="64" show-count />
      </a-form-item>
      <a-form-item label="Client ID" name="merchantIdAntom" required>
        <a-input
          v-model:value="formState.merchantIdAntom"
          placeholder="请输入Client ID"
          :maxlength="255"
          show-count
          :disabled="isEdit"
        />
      </a-form-item>
      <a-form-item label="公钥" name="publicKey" required>
        <a-textarea v-model:value="formState.publicKey" :autosize="{ minRows: 10, maxRows: 10 }" show-count />
      </a-form-item>
      <a-form-item label="私钥" name="privateKey" required>
        <a-textarea v-model:value="formState.privateKey" :autosize="{ minRows: 10, maxRows: 10 }" show-count />
      </a-form-item>
      <a-form-item label="SFTP用户名" name="sftpUsername" required>
        <a-input v-model:value="formState.sftpUsername" placeholder="请输入SFTP用户名" :maxlength="64" show-count />
      </a-form-item>
      <a-form-item label="SFTP密码" name="sftpPassword" required>
        <a-input v-model:value="formState.sftpPassword" placeholder="请输入SFTP密码" :maxlength="255" show-count />
      </a-form-item>
      <a-form-item label="可分账商户" name="splitType">
        <a-checkbox-group v-model:value="formState.splitType">
          <a-checkbox value="main">主商户</a-checkbox>
          <a-checkbox value="sub">子商户</a-checkbox>
        </a-checkbox-group>
      </a-form-item>
    </a-form>
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary" @click="handleSave">确定</a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { reactive, watch } from 'vue'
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
  record: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'save'])

const formState = reactive({
  merchantName: '',
  merchantIdAntom: '',
  publicKey: '',
  privateKey: '',
  sftpUsername: '',
  sftpPassword: '',
  splitType: [],
})

// 弹窗打开时根据 record 回填表单（编辑回显），新增则清空
watch(
  () => props.modelValue,
  (visible) => {
    if (!visible) return
    if (props.record) {
      formState.merchantName = props.record.merchantName || ''
      formState.merchantIdAntom = props.record.merchantIdAntom || ''
      formState.publicKey = props.record.publicKey || ''
      formState.privateKey = props.record.privateKey || ''
      formState.sftpUsername = props.record.sftpUsername || ''
      formState.sftpPassword = props.record.sftpPassword || ''
      formState.splitType = props.record.splitType
        ? Array.isArray(props.record.splitType)
          ? props.record.splitType
          : [props.record.splitType]
        : []
    } else {
      formState.merchantName = ''
      formState.merchantIdAntom = ''
      formState.publicKey = ''
      formState.privateKey = ''
      formState.sftpUsername = ''
      formState.sftpPassword = ''
      formState.splitType = []
    }
  },
  { immediate: true },
)

// 取消
const handleCancel = () => {
  emit('update:modelValue', false)
}

// 保存
const handleSave = () => {
  emit('save', { ...props.record, ...formState })
  emit('update:modelValue', false)
  message.success(props.isEdit ? '商户配置已更新' : '商户配置已新增')
}
</script>

<style scoped></style>
