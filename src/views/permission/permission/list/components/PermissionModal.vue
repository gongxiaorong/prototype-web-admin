<template>
  <a-modal
    :visible="modelValue"
    :title="permission ? '编辑权限' : '新增权限'"
    width="600px"
    @cancel="handleCancel"
  >
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="权限名称" required>
        <a-input v-model:value="formData.name" placeholder="请输入权限名称" />
      </a-form-item>
      <a-form-item label="权限编码" required>
        <a-input v-model:value="formData.code" placeholder="请输入权限编码" />
      </a-form-item>
      <a-form-item label="权限类型" required>
        <a-select v-model:value="formData.type" placeholder="请选择">
          <a-select-option value="API">接口</a-select-option>
          <a-select-option value="BUTTON">按钮</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item v-if="formData.type === 'API'" label="接口路径">
        <a-input v-model:value="formData.api_path" placeholder="请输入接口路径" />
      </a-form-item>
      <a-form-item v-if="formData.type === 'API'" label="请求方法">
        <a-select v-model:value="formData.method" placeholder="请选择">
          <a-select-option value="GET">GET</a-select-option>
          <a-select-option value="POST">POST</a-select-option>
          <a-select-option value="PUT">PUT</a-select-option>
          <a-select-option value="DELETE">DELETE</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="状态" name="status">
        <a-radio-group value="'ENABLE'" placeholder="请选择">
          <a-radio value="'ENABLE'">启用</a-radio>
          <a-radio value="'DISABLE'">禁用</a-radio>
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
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  permission: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'save'])

// 表单数据
const formData = ref({
  name: '',
  code: '',
  type: 'API',
  api_path: '',
  method: 'GET',
  status: 'ENABLE',
})

// 监听权限数据变化，更新表单
watch(
  () => props.permission,
  (newPermission) => {
    if (newPermission) {
      formData.value = { ...formData.value, ...newPermission }
    } else {
      formData.value = {
        name: '',
        code: '',
        type: 'API',
        api_path: '',
        method: 'GET',
        status: 'ENABLE',
      }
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
  emit('save', formData.value)
  emit('update:modelValue', false)
}
</script>

<style scoped></style>
