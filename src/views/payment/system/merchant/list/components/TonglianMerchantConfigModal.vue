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
      <a-divider orientation="left">分账商户</a-divider>
      <a-button type="dashed" block class="mb-3" @click="addSplitAccount">
        <plus-outlined /> 添加分账商户
      </a-button>
      <a-table
        v-if="formState.splitAccounts.length"
        :columns="splitColumns"
        :data-source="formState.splitAccounts"
        :pagination="false"
        size="small"
      >
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'type'">
            <a-select v-model:value="record.type" style="width: 120px">
              <a-select-option value="main">主商户</a-select-option>
              <a-select-option value="sub">子商户</a-select-option>
              <a-select-option value="combine">组合商户</a-select-option>
            </a-select>
          </template>
          <template v-else-if="column.key === 'merchantKey'">
            <a-input v-model:value="record.merchantKey" placeholder="分账商户标识(ID/名称)" />
          </template>
          <template v-else-if="column.key === 'ratio'">
            <a-input-number
              v-model:value="record.ratio"
              :min="0"
              :max="100"
              addon-after="%"
              style="width: 100%"
            />
          </template>
          <template v-else-if="column.key === 'action'">
            <a-popconfirm title="确认删除该分账商户？" @confirm="removeSplitAccount(index)">
              <a class="danger-text">删除</a>
            </a-popconfirm>
          </template>
        </template>
      </a-table>
      <a-empty v-else description="暂未配置分账商户" />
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
import { UploadOutlined, PlusOutlined } from '@ant-design/icons-vue'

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
  splitAccounts: [],
})

// 分账商户表格列定义
const splitColumns = [
  { title: '类型', key: 'type', width: 140 },
  { title: '分账商户标识', key: 'merchantKey', width: 220 },
  { title: '分账比例', key: 'ratio', width: 160 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' },
]

// 添加分账商户
const addSplitAccount = () => {
  formState.splitAccounts.push({ type: 'main', merchantKey: '', ratio: 0 })
}

// 删除分账商户
const removeSplitAccount = (index) => {
  formState.splitAccounts.splice(index, 1)
}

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
      formState.splitAccounts = props.record.splitAccounts ? [...props.record.splitAccounts] : []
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
      formState.splitAccounts = []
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
