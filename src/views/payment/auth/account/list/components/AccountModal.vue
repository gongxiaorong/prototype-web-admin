<template>
  <a-modal :open="modelValue" :title="account ? '编辑账号' : '新增账号'" @cancel="handleCancel">
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="用户名" required>
        <a-input placeholder="请输入" :maxlength="64" show-count :disabled="account" />
      </a-form-item>
      <a-form-item label="手机号">
        <a-input-group compact>
          <a-select value="+86" style="width: 20%">
            <a-select-option value="+86">+86</a-select-option>
            <a-select-option value="+85">+85</a-select-option>
            <a-select-option value="+84">+84</a-select-option>
            <a-select-option value="+83">+83</a-select-option>
            <a-select-option value="+82">+82</a-select-option>
            <a-select-option value="+81">+81</a-select-option>
          </a-select>
          <a-input style="width: 80%" placeholder="请输入" show-count />
        </a-input-group>
      </a-form-item>
      <a-form-item label="邮箱">
        <a-input placeholder="请输入" :maxlength="64" show-count />
      </a-form-item>
      <a-form-item label="姓名">
        <a-input placeholder="请输入" :maxlength="64" show-count />
      </a-form-item>
      <a-form-item label="密码" v-if="!account" required>
        <a-input-password placeholder="请输入" show-count />
      </a-form-item>
      <a-form-item label="确认密码" v-if="!account" required>
        <a-input-password placeholder="请输入" show-count />
      </a-form-item>
      <a-form-item label="角色" required>
        <a-select mode="multiple" placeholder="请选择">
          <a-select-option value="1">超级管理员</a-select-option>
          <a-select-option value="2">管理员</a-select-option>
          <a-select-option value="3">选项二</a-select-option>
          <a-select-option value="5">选项三</a-select-option>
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
defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  account: {
    type: Object,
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
