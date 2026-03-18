<template>
  <a-modal :visible="modelValue" :title="menu ? '编辑菜单' : '新增菜单'" width="600px" @cancel="handleCancel">
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="上级菜单" required>
        <a-select placeholder="请选择">
          <a-select-option value="0">根目录</a-select-option>
          <a-select-option value="1">应用管理</a-select-option>
          <a-select-option value="4">交易管理</a-select-option>
          <a-select-option value="8">对账管理</a-select-option>
          <a-select-option value="9">系统管理</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="菜单名称" required>
        <a-input placeholder="请输入菜单名称" />
      </a-form-item>
      <a-form-item label="菜单类型" required>
        <a-select placeholder="请选择">
          <a-select-option value="1">目录</a-select-option>
          <a-select-option value="2">菜单</a-select-option>
          <a-select-option value="3">按钮</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="权限标识">
        <a-input placeholder="请输入权限标识，如 user:add" />
      </a-form-item>
      <a-form-item label="路由地址">
        <a-input placeholder="请输入路由地址" />
      </a-form-item>
      <a-form-item label="菜单图标">
        <a-input placeholder="请输入菜单图标" />
      </a-form-item>
      <a-form-item label="排序" required>
        <a-input-number :min="0" placeholder="请输入排序号" />
      </a-form-item>
      <a-form-item label="是否隐藏" required>
        <a-radio-group value="0" placeholder="请选择">
          <a-radio value="0">显示</a-radio>
          <a-radio value="1">隐藏</a-radio>
        </a-radio-group>
      </a-form-item>
      <a-form-item label="是否缓存" required>
        <a-radio-group value="1" placeholder="请选择">
          <a-radio value="1">是</a-radio>
          <a-radio value="0">否</a-radio>
        </a-radio-group>
      </a-form-item>
      <a-form-item label="状态" required>
        <a-radio-group value="1" placeholder="请选择">
          <a-radio value="1">启用</a-radio>
          <a-radio value="0">禁用</a-radio>
        </a-radio-group>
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
    default: false
  },
  menu: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['update:modelValue', 'save']);
// 取消
const handleCancel = () => {
  emit('update:modelValue', false);
};
</script>

<style scoped></style>
