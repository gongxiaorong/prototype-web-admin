<template>
  <a-modal :visible="modelValue" :title="application ? '编辑应用' : '新增应用'" width="600px" @cancel="handleCancel">
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="所属商户" required>
        <a-select placeholder="请选择" />
      </a-form-item>
      <a-form-item label="应用名称" required>
        <a-input placeholder="请输入" />
      </a-form-item>
      <a-form-item label="交易渠道" required>
        <a-select placeholder="请选择">
        </a-select>
      </a-form-item>
      <a-form-item label="备注" name="remark">
        <a-input placeholder="请输入" />
      </a-form-item>
      <a-form-item label="状态" name="status" required>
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
  application: {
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
