<template>
  <a-modal :visible="modelValue" :title="timezone ? '编辑时区' : '新增时区'" width="600px" @cancel="handleCancel">
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="时区编码" required>
        <a-input placeholder="请输入IANA标准时区编码，如Asia/Shanghai" />
      </a-form-item>
      <a-form-item label="时区名称" required>
        <a-input placeholder="请输入前端展示名称，如：中国标准时间 (北京) UTC+8" />
      </a-form-item>
      <a-form-item label="UTC偏移量" required>
        <a-input placeholder="请输入UTC偏移量，如+08:00、+07:00" />
      </a-form-item>
      <a-form-item label="默认日切小时" required>
        <a-input-number :min="0" :max="23" placeholder="请输入0-23之间的数字" />
      </a-form-item>
      <a-form-item label="排序" required>
        <a-input-number :min="1" placeholder="请输入排序数字，越小越靠前" />
      </a-form-item>
      <a-form-item label="备注" name="remark">
        <a-input placeholder="请输入备注信息" />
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
  timezone: {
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
