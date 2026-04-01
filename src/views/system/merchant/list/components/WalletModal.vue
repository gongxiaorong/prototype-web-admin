<template>
  <a-modal
    :visible="modelValue"
    :title="`商户钱包-${record?.channelId}`"
    width="1500px"
    :footer="null"
    @cancel="handleCancel"
  >
    <a-table
      :columns="columns"
      :data-source="walletList"
      :loading="loading"
      :pagination="pagination"
    >
      <template #bodyCell="{ record, column }">
        <template v-if="column.key === 'status'">
          <a-tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</a-tag>
        </template>
        <template v-else-if="column.key === 'currencyId'">
          {{ getCurrencyText(record.currencyId) }}
        </template>
        <template v-else-if="column.key === 'totalAmount'">
          {{ getAmountText(record.totalAmount, record.currencyId) }}
        </template>
        <template v-else-if="column.key === 'availableAmount'">
          {{ getAmountText(record.availableAmount, record.currencyId) }}
        </template>
        <template v-else-if="column.key === 'freezeAmount'">
          {{ getAmountText(record.freezeAmount, record.currencyId) }}
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a @click="handleWalletFlow(record.id, record.currencyId)">明细</a>
          </a-space>
        </template>
      </template>
    </a-table>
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

// 分页配置
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 5,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

// 钱包列表
const walletList = ref([
  {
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
  },
  {
    id: 2,
    channelId: '2C2P',
    merchantId: 'MER123456',
    currencyId: 'THB',
    totalAmount: 1500.0,
    availableAmount: 1000.0,
    freezeAmount: 500.0,
    status: 'NORMAL',
    createTime: '2023-08-01 12:00:00',
    updateTime: '2023-08-01 12:00:00',
  },
])

// 加载状态
const loading = ref(false)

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

// 表格列
const columns = [
  {
    title: '货币',
    dataIndex: 'currencyId',
    key: 'currencyId',
    width: 100,
  },
  {
    title: '总余额',
    dataIndex: 'totalAmount',
    key: 'totalAmount',
    width: 150,
  },
  {
    title: '可用余额',
    dataIndex: 'availableAmount',
    key: 'availableAmount',
    width: 150,
  },
  {
    title: '冻结金额',
    dataIndex: 'freezeAmount',
    key: 'freezeAmount',
    width: 150,
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 180,
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 150,
    fixed: 'right',
  },
]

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
