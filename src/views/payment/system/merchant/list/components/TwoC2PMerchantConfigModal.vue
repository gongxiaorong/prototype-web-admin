<template>
  <a-modal
    v-model:open="visible"
    :title="isEdit ? `编辑${sub ? '子' : ''}商户` : `新增${sub ? '子' : ''}商户`"
    width="600px"
    @cancel="handleCancel"
  >
    <a-form :label-col="{ span: 6 }">
      <a-form-item v-if="sub" label="主商户">
        <div>{{ formState.parentMerchantName || '-' }}</div>
      </a-form-item>
      <a-form-item label="商户名称" name="merchantName" required>
        <a-input v-model:value="formState.merchantName" placeholder="请输入商户名称" />
      </a-form-item>
      <a-form-item label="Merchant ID" name="merchantId2c2p" required>
        <a-input
          v-model:value="formState.merchantId2c2p"
          placeholder="请输入2C2P Merchant ID"
          :disabled="isEdit"
        />
      </a-form-item>
      <a-form-item v-if="sub" label="类型" name="type">
        <a-radio-group v-model:value="formState.type">
          <a-radio value="1">个人</a-radio>
          <a-radio value="2">企业</a-radio>
        </a-radio-group>
      </a-form-item>
      <a-form-item v-if="!sub" label="API Secret" name="apiSecret" required>
        <a-input v-model:value="formState.apiSecret" type="password" placeholder="请输入2C2P API Secret" />
      </a-form-item>
      <a-form-item v-if="!sub" label="公钥" name="publicKey" required>
        <a-textarea v-model:value="formState.publicKey" :autosize="{ minRows: 10, maxRows: 10 }" />
      </a-form-item>
      <a-form-item v-if="!sub" label="私钥" name="privateKey" required>
        <a-textarea v-model:value="formState.privateKey" :autosize="{ minRows: 10, maxRows: 10 }" />
      </a-form-item>
      <a-form-item v-if="!sub" label="SFTP用户名" name="sftpUsername" required>
        <a-input v-model:value="formState.sftpUsername" placeholder="请输入SFTP用户名" />
      </a-form-item>
      <a-form-item v-if="!sub" label="分账商户" name="splitType">
        <a-radio-group v-model:value="formState.splitType">
          <a-radio value="main">主商户</a-radio>
          <a-radio value="sub">子商户</a-radio>
          <a-radio value="combine">混合商户</a-radio>
        </a-radio-group>
      </a-form-item>
    </a-form>
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary" @click="handleSave">确定</a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { reactive, watch, computed } from 'vue'
import { message } from 'ant-design-vue'
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  open: {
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

const emit = defineEmits(['update:modelValue', 'update:open', 'save'])

// 同时兼容父组件 v-model(modelValue) 与 v-model:open(open) 两种写法
const visible = computed({
  get: () => props.open || props.modelValue,
  set: (val) => {
    emit('update:open', val)
    emit('update:modelValue', val)
  },
})

const formState = reactive({
  parentMerchantName: '',
  merchantName: '',
  merchantId2c2p: '',
  type: '2',
  apiSecret: '',
  publicKey: '',
  privateKey: '',
  sftpUsername: '',
  splitType: 'main',
})

// 弹窗打开时根据 record 回填表单（编辑回显），新增则清空
watch(
  () => visible.value,
  (open) => {
    if (!open) return
    if (props.record) {
      formState.parentMerchantName = props.record.parentMerchantName || ''
      formState.merchantName = props.record.merchantName || props.record.channelId || ''
      formState.merchantId2c2p = props.record.merchantId2c2p || ''
      formState.type = props.record.type || '2'
      formState.apiSecret = props.record.apiSecret || ''
      formState.publicKey = props.record.publicKey || ''
      formState.privateKey = props.record.privateKey || ''
      formState.sftpUsername = props.record.sftpUsername || ''
      formState.splitType = props.record.splitType || 'main'
    } else {
      formState.parentMerchantName = ''
      formState.merchantName = ''
      formState.merchantId2c2p = ''
      formState.type = '2'
      formState.apiSecret = ''
      formState.publicKey = ''
      formState.privateKey = ''
      formState.sftpUsername = ''
      formState.splitType = 'main'
    }
  },
)

// 取消
const handleCancel = () => {
  visible.value = false
}

// 保存
const handleSave = () => {
  emit('save', { ...props.record, ...formState })
  visible.value = false
  message.success(props.isEdit ? '商户配置已更新' : '商户配置已新增')
}
</script>

<style scoped></style>
