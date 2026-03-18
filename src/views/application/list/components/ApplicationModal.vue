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
      <a-form-item label="时区" required>
        <a-select placeholder="请选择" :default-value="'Asia/Shanghai'">
          <a-select-option value="Asia/Shanghai">中国标准时间 (北京) UTC+8</a-select-option>
          <a-select-option value="Asia/Bangkok">泰国标准时间 (曼谷) UTC+7</a-select-option>
          <a-select-option value="Asia/Singapore">新加坡标准时间 UTC+8</a-select-option>
          <a-select-option value="Asia/Tokyo">日本标准时间 (东京) UTC+9</a-select-option>
          <a-select-option value="America/New_York">美国东部时间 (纽约) UTC-5</a-select-option>
          <a-select-option value="Europe/London">格林威治标准时间 (伦敦) UTC+0</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="备注" name="remark">
        <a-input placeholder="请输入" />
      </a-form-item>
      <a-form-item label="支付超时时间" name="payTimeoutMinutes">
        <a-input :min="1" placeholder="请输入支付超时时间（分钟）" />
      </a-form-item>
      <a-form-item label="通知重试次数" name="notifyRetryTimes">
        <a-input :min="0" placeholder="请输入异步通知重试次数" />
      </a-form-item>
      <a-form-item label="通知重试间隔" name="notifyRetryInterval">
        <a-input :min="1" placeholder="请输入通知重试间隔（分钟）" />
      </a-form-item>
      <a-form-item label="支付通知地址" name="payNotifyUrl">
        <a-input placeholder="请输入支付结果通知地址（为空则用应用默认）" />
      </a-form-item>
      <a-form-item label="退款通知地址" name="refundNotifyUrl">
        <a-input placeholder="请输入退款结果通知地址（为空则用应用默认）" />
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
