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
      <a-form-item label="通联AppID" name="appIdTonglian" required>
        <a-input
          v-model:value="formState.appIdTonglian"
          placeholder="请输入通联AppID"
          :disabled="isEdit"
        />
      </a-form-item>
      <a-form-item label="接口密钥" name="secretKey" required>
        <a-input v-model:value="formState.secretKey" type="password" placeholder="请输入通联接口密钥" />
      </a-form-item>
      <a-form-item label="账户密码" name="pwd" required>
        <a-input v-model:value="formState.pwd" type="password" placeholder="请输入通联账户密码" />
      </a-form-item>
      <a-form-item label="账户集编号" name="acctSetNo" required>
        <a-input v-model:value="formState.acctSetNo" placeholder="请输入通联账户集编号" />
      </a-form-item>
      <a-form-item label="行业ID" name="industryId">
        <a-input v-model:value="formState.industryId" placeholder="请输入行业ID" />
      </a-form-item>
      <a-form-item label="行业名称" name="industryName">
        <a-input v-model:value="formState.industryName" placeholder="请输入行业名称" />
      </a-form-item>
      <a-form-item label="私钥证书" name="privateKeyPath" required>
        <a-upload v-model:file-list="formState.privateKeyFileList" :multiple="false" :show-upload-list="true">
          <a-button> <upload-outlined /> 选择文件 </a-button>
        </a-upload>
      </a-form-item>
      <a-form-item label="公钥证书" name="publicKeyPath" required>
        <a-upload v-model:file-list="formState.publicKeyFileList" :multiple="false" :show-upload-list="true">
          <a-button> <upload-outlined /> 选择文件 </a-button>
        </a-upload>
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
import { UploadOutlined } from '@ant-design/icons-vue'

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
  appIdTonglian: '',
  secretKey: '',
  pwd: '',
  acctSetNo: '',
  industryId: '',
  industryName: '',
  privateKeyFileList: [],
  publicKeyFileList: [],
  splitType: 'main',
})

// 弹窗打开时根据 record 回填表单（编辑回显），新增则清空
watch(
  () => props.modelValue,
  (visible) => {
    if (!visible) return
    if (props.record) {
      formState.merchantName = props.record.merchantName || ''
      formState.appIdTonglian = props.record.appIdTonglian || ''
      formState.secretKey = props.record.secretKey || ''
      formState.pwd = props.record.pwd || ''
      formState.acctSetNo = props.record.acctSetNo || ''
      formState.industryId = props.record.industryId || ''
      formState.industryName = props.record.industryName || ''
      formState.privateKeyFileList = props.record.privateKeyFileList || []
      formState.publicKeyFileList = props.record.publicKeyFileList || []
      formState.splitType = props.record.splitType || 'main'
    } else {
      formState.merchantName = ''
      formState.appIdTonglian = ''
      formState.secretKey = ''
      formState.pwd = ''
      formState.acctSetNo = ''
      formState.industryId = ''
      formState.industryName = ''
      formState.privateKeyFileList = []
      formState.publicKeyFileList = []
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
