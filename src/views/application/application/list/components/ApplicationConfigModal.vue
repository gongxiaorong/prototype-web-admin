<template>
  <a-modal :visible="modelValue" title="应用配置" width="600px" @cancel="handleCancel">
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="应用名称">
        <a-input :value="application?.appName" disabled />
      </a-form-item>
      <a-form-item label="appId">
        <a-input :value="application?.appId" disabled />
      </a-form-item>
      <a-form-item label="支付超时时间" name="payTimeoutMinutes" required>
        <a-input :min="1" :default-value="30" placeholder="请输入支付超时时间" suffix="分" />
      </a-form-item>
      <a-form-item label="通知重试次数" name="notifyRetryTimes" required>
        <a-input :min="0" :default-value="3" placeholder="请输入异步通知重试次数" suffix="次" />
      </a-form-item>
      <a-form-item label="通知重试间隔" name="notifyRetryInterval" required>
        <a-input :min="1" :default-value="5" placeholder="请输入通知重试间隔" suffix="秒" />
      </a-form-item>
      <a-form-item label="支付通知地址" name="payNotifyUrl" required>
        <a-input placeholder="请输入支付结果通知地址" />
      </a-form-item>
      <a-form-item label="退款通知地址" name="refundNotifyUrl" required>
        <a-input placeholder="请输入退款结果通知地址" />
      </a-form-item>
    </a-form>
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary" @click="handleSave">确定</a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { message } from 'ant-design-vue';

const props = defineProps({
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

// 保存
const handleSave = () => {
  // 这里可以添加表单验证逻辑
  emit('save', props.application);
  emit('update:modelValue', false);
  message.success('应用配置已保存');
};
</script>

<style scoped></style>
