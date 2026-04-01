<template>
  <a-modal :visible="modelValue" :title="role ? '编辑角色' : '新增角色'" @cancel="handleCancel">
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="角色名称" required>
        <a-input placeholder="请输入" />
      </a-form-item>
      <a-form-item label="备注">
        <a-input placeholder="请输入" />
      </a-form-item>
      <a-form-item label="状态" name="status">
        <a-radio-group value="'ENABLE'" placeholder="请选择">
          <a-radio value="'ENABLE'">启用</a-radio>
          <a-radio value="'DISABLE'">禁用</a-radio>
        </a-radio-group>
      </a-form-item>
      <a-form-item label="菜单权限">
        <a-tree v-model:checkedKeys="checkedKeys" :tree-data="treeData" checkable default-expand-all />
      </a-form-item>
    </a-form>
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary" @click="handleSave">确定</a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  role: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['update:modelValue', 'save']);

// 选中的菜单权限
const checkedKeys = ref([]);

// 菜单树数据
const treeData = ref([
  {
    title: '这是一个父菜单级',
    key: '1',
    children: [
      {
        title: '子菜单单一',
        key: '1-1'
      },
      {
        title: '子菜单单二',
        key: '1-2'
      },
      {
        title: '子菜单单三',
        key: '1-3'
      }
    ]
  }
]);

const handleCancel = () => {
  emit('update:modelValue', false);
};

// 保存
const handleSave = () => {
  emit('save');
  emit('update:modelValue', false);
};
</script>

<style scoped></style>
