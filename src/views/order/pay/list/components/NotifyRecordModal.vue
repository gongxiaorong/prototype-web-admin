<template>
  <a-modal :visible="modelValue" title="通知详情" width="1500px" @cancel="handleCancel">
    <a-descriptions title="基本信息">
      <a-descriptions-item label="通知地址">{{ notifyRecord.notifyUrl }}</a-descriptions-item>
      <a-descriptions-item label="通知策略">
        {{ notifyRecord.notifyStrategy }} 秒
      </a-descriptions-item>
      <a-descriptions-item label="通知状态">
        <a-tag
          v-for="(text, status) in notifyStatusMap"
          :key="status"
          :color="getNotifyStatusColor(status)"
          :class="{
            'bg-opacity-100': orderDetail?.notifyStatus === status,
            'bg-opacity-50': orderDetail?.notifyStatus !== status,
          }"
        >
          {{ text }}
        </a-tag>
      </a-descriptions-item>
      <a-descriptions-item label="最大自动通知次数">
        {{ notifyRecord.notifyMaxTimes }}
      </a-descriptions-item>
      <a-descriptions-item label="自动通知次数">{{ notifyRecord.notifyTimes }}</a-descriptions-item>
      <a-descriptions-item label="手动通知次数">{{ notifyRecord.notifyTimes }}</a-descriptions-item>
      <a-descriptions-item label="最后通知时间">
        {{ notifyRecord.lastNotifyTime || '-' }}
      </a-descriptions-item>
      <a-descriptions-item label="下次通知时间">
        {{ notifyRecord.nextNotifyTime || '-' }}
      </a-descriptions-item>
    </a-descriptions>
    <a-descriptions title="通知详情">
      <a-descriptions-item label="请求内容">
        {{ notifyRecord.requestContent || '-' }}
      </a-descriptions-item>
      <a-descriptions-item label="响应结果">
        {{ notifyRecord.responseContent || '-' }}
      </a-descriptions-item>
    </a-descriptions>
    <template #footer>
      <a-button type="primary" @click="handleResendCallback">重发通知</a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'
import { getNotifyStatusColor, notifyStatusMap } from '@/utils/utils'
import { message, Modal } from 'ant-design-vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  orderNo: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:modelValue'])

const notifyRecord = ref({
  id: 1,
  projectId: 1,
  appId: 'APP001',
  bizType: 'PAY',
  orderNo: props.orderNo,
  notifyUrl: 'https://example.com/notify',
  notifyStrategy: '0,15,15,30,180,1800,1800,1800,1800,3600',
  notifyMaxTimes: 10,
  notifyTimes: 3,
  notifyStatus: 'RETRY',
  lastNotifyTime: '2026-04-01 12:00:00Z',
  nextNotifyTime: '2026-04-01 12:30:00Z',
  requestContent: '{"orderNo":"' + props.orderNo + '","status":"SUCCESS","amount":100}',
  responseContent: '{"code":200,"message":"success"}',
  createTime: '2026-04-01 11:59:00Z',
  updateTime: '2026-04-01 12:00:00Z',
})

const handleResendCallback = (record) => {
  Modal.confirm({
    title: '重发通知',
    content: `确定要为订单 REF20260302001 重发通知吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      message.success(`订单 ${record.orderNo} 回调通知已重发`)
    },
  })
}

const handleCancel = () => {
  emit('update:modelValue', false)
}
</script>

<style scoped></style>
