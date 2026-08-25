<template>
  <a-modal
    :open="modelValue"
    :title="isEdit ? '编辑商户配置' : '新增商户配置'"
    width="600px"
    @cancel="handleCancel"
  >
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="商户名称" name="merchantName" required>
        <a-input v-model:value="formState.merchantName" placeholder="请输入商户名称" />
      </a-form-item>
      <a-form-item label="Antom商户ID" name="merchantIdAntom" required>
        <a-input
          v-model:value="formState.merchantIdAntom"
          placeholder="请输入Antom商户ID"
          :disabled="isEdit"
        />
      </a-form-item>
      <a-form-item label="Access Key" name="accessKey" required>
        <a-input v-model:value="formState.accessKey" placeholder="请输入Access Key" />
      </a-form-item>
      <a-form-item label="Secret Key" name="secretKey" required>
        <a-input v-model:value="formState.secretKey" type="password" placeholder="请输入Secret Key" />
      </a-form-item>
      <a-form-item label="网关地址" name="gatewayUrl" required>
        <a-input v-model:value="formState.gatewayUrl" placeholder="请输入网关地址" />
      </a-form-item>
      <a-form-item label="环境" name="env" required>
        <a-select v-model:value="formState.env" placeholder="请选择环境" style="width: 100%">
          <a-select-option value="SANDBOX">沙箱</a-select-option>
          <a-select-option value="PRODUCTION">生产</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="分账商户" name="splitType">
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
  accessKey: '',
  secretKey: '',
  gatewayUrl: '',
  env: 'SANDBOX',
  splitType: 'main',
})

// 弹窗打开时根据 record 回填表单（编辑回显），新增则清空
watch(
  () => props.modelValue,
  (visible) => {
    if (!visible) return
    if (props.record) {
      formState.merchantName = props.record.merchantName || ''
      formState.merchantIdAntom = props.record.merchantIdAntom || ''
      formState.accessKey = props.record.accessKey || ''
      formState.secretKey = props.record.secretKey || ''
      formState.gatewayUrl = props.record.gatewayUrl || ''
      formState.env = props.record.env || 'SANDBOX'
      formState.splitType = props.record.splitType || 'main'
    } else {
      formState.merchantName = ''
      formState.merchantIdAntom = ''
      formState.accessKey = ''
      formState.secretKey = ''
      formState.gatewayUrl = ''
      formState.env = 'SANDBOX'
      formState.splitType = 'main'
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
