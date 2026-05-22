<template>
  <a-modal :visible="modelValue" title="商户钱包" width="800px" @cancel="handleCancel">
    <a-descriptions :column="3">
      <a-descriptions-item label="商户ID">{{ record.channelId }}</a-descriptions-item>
      <a-descriptions-item label="币种">
        {{ getCurrencyText(wallet.currencyId) }}
      </a-descriptions-item>
      <a-descriptions-item label="状态">
        <a-tag :color="getStatusColor(wallet.status)">{{ getStatusText(wallet.status) }}</a-tag>
      </a-descriptions-item>
      <a-descriptions-item label="总余额">
        {{ getAmountText(wallet.totalAmount, wallet.currencyId) }}
      </a-descriptions-item>
      <a-descriptions-item label="可用余额">
        {{ getAmountText(wallet.availableAmount, wallet.currencyId) }}
      </a-descriptions-item>
      <a-descriptions-item label="冻结金额">
        {{ getAmountText(wallet.freezeAmount, wallet.currencyId) }}
      </a-descriptions-item>
      <a-descriptions-item label="创建时间">{{ wallet.createTime }}</a-descriptions-item>
      <a-descriptions-item label="更新时间">{{ wallet.updateTime }}</a-descriptions-item>
    </a-descriptions>
    <template #footer>
      <a-button type="primary" @click="handleWalletFlow(wallet.id, wallet.currencyId)">
        查看明细
      </a-button>
    </template>
  </a-modal>
  <wallet-flow-modal
    v-model="walletFlowModalVisible"
    :wallet-id="walletFlowParams.walletId"
    :currency-id="walletFlowParams.currencyId"
  />
</template>

<script setup>
import { ref } from 'vue'
import { getAmountText, getCurrencyText } from '@/utils/utils'
import WalletFlowModal from './WalletFlowModal.vue'

defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  record: {
    type: Object,
    default: null,
  },
  channelId: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:modelValue'])

// 钱包信息
const wallet = ref({
  id: 1,
  channelId: '2C2P',
  merchantId: 'MER123456',
  currencyId: 'CNY',
  totalAmount: 10000.0,
  availableAmount: 10000.0,
  freezeAmount: 0.0,
  status: 'NORMAL',
  createTime: '2023-08-01 12:00:00',
  updateTime: '2023-08-01 12:00:00',
})

// 钱包流水弹窗状态
const walletFlowModalVisible = ref(false)

// 钱包流水参数
const walletFlowParams = ref({
  walletId: 0,
  currencyId: '',
})

// 处理钱包流水
const handleWalletFlow = (walletId, currencyId) => {
  walletFlowParams.value = {
    walletId,
    currencyId,
  }
  walletFlowModalVisible.value = true
}

// 状态文本映射
const getStatusText = (status) => {
  const statusMap = {
    NORMAL: '正常',
    FREEZE: '冻结',
    CANCEL: '注销',
  }
  return statusMap[status] || status
}

// 状态颜色映射
const getStatusColor = (status) => {
  const colorMap = {
    NORMAL: 'green',
    FREEZE: 'orange',
    CANCEL: 'red',
  }
  return colorMap[status] || 'default'
}

// 处理取消
const handleCancel = () => {
  emit('update:modelValue', false)
}
</script>
