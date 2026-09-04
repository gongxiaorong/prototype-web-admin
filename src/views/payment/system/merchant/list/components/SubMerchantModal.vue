<template>
  <a-modal
    :open="modelValue"
    title="子商户"
    width="1500px"
    :footer="null"
    @cancel="handleCancel"
  >
    <a-form class="mb-4">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-form-item label="商户名称">
            <a-input placeholder="请输入" :maxlength="64" show-count />
          </a-form-item>
        </a-col>
        <a-col :span="6">
          <a-form-item label="Merchant ID">
            <a-input placeholder="请输入" :maxlength="64" show-count />
          </a-form-item>
        </a-col>
        <a-col>
          <a-space>
            <a-button type="primary">搜索</a-button>
            <a-button>重置</a-button>
          </a-space>
        </a-col>
      </a-row>
    </a-form>
    <div class="flex justify-end mb-4">
      <a-button type="primary" @click="handleAddSubMerchant">新增</a-button>
    </div>
    <a-table
      :columns="columns"
      :data-source="subMerchantList"
      :loading="loading"
      :pagination="pagination"
    >
      <template #bodyCell="{ record, column }">
        <template v-if="column.key === 'action'">
          <a-space>
            <a @click="handleEditSubMerchant(record)">编辑</a>
            <a @click="handleOpenWallet(record)">钱包</a>
          </a-space>
        </template>
      </template>
    </a-table>
    <template #footer>
      <a-button @click="handleCancel">关闭</a-button>
    </template>

    <!-- 2C2P商户配置弹窗 -->
    <TwoC2PMerchantConfigModal
      v-model:open="twoC2pModalVisible"
      :is-edit="isEdit"
      :record="currentRecord"
      sub
      @save="handleSaveTwoC2pConfig"
    />

    <!-- 钱包弹窗 -->
    <wallet-modal
      v-model:open="walletModalVisible"
      :record="currentWalletRecord"
      :channel-id="currentWalletRecord?.channelId || ''"
    />
  </a-modal>
</template>

<script setup>
import { ref } from 'vue'
import TwoC2PMerchantConfigModal from './TwoC2PMerchantConfigModal.vue'
import WalletModal from './WalletModal.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  parentRecord: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue'])

const subMerchantList = ref([
  {
    id: 1,
    channelId: 'sub_channel_001',
    merchantId2c2p: 'SUB_MER123456',
    storeId: 'SUB_STORE123',
    terminalId: 'SUB_TERM123',
    apiKey: '******',
    apiSecret: '******',
    jwtSecret: '******',
    encryptPublicKeyPath: '/path/to/encrypt/public/key',
    verifyPublicKeyPath: '/path/to/verify/public/key',
    createTime: '2023-08-01 12:00:00',
    updateTime: '2023-08-01 12:00:00',
  },
  {
    id: 2,
    channelId: 'sub_channel_002',
    merchantId2c2p: 'SUB_MER789012',
    storeId: 'SUB_STORE456',
    terminalId: 'SUB_TERM456',
    apiKey: '******',
    apiSecret: '******',
    jwtSecret: '******',
    encryptPublicKeyPath: '/path/to/encrypt/public/key',
    verifyPublicKeyPath: '/path/to/verify/public/key',
    createTime: '2023-08-02 12:00:00',
    updateTime: '2023-08-02 12:00:00',
  },
])

const loading = ref(false)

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

const twoC2pModalVisible = ref(false)
const isEdit = ref(false)
const currentRecord = ref(null)

const walletModalVisible = ref(false)
const currentWalletRecord = ref(null)

const columns = [
  {
    title: '商户名称',
    dataIndex: 'channelId',
    key: 'channelId',
    width: 150,
  },
  {
    title: 'Merchant ID',
    dataIndex: 'merchantId2c2p',
    key: 'merchantId2c2p',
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
    width: 100,
    fixed: 'right',
  },
]

const handleCancel = () => {
  emit('update:modelValue', false)
}

const handleAddSubMerchant = () => {
  isEdit.value = false
  currentRecord.value = { parentMerchantName: props.parentRecord?.channelId || '' }
  twoC2pModalVisible.value = true
}

const handleEditSubMerchant = (record) => {
  isEdit.value = true
  currentRecord.value = { ...record, parentMerchantName: props.parentRecord?.channelId || '' }
  twoC2pModalVisible.value = true
}

const handleOpenWallet = (record) => {
  currentWalletRecord.value = { ...record }
  walletModalVisible.value = true
}

const handleSaveTwoC2pConfig = (record) => {
  const merged = { ...record }
  // 表单中的 merchantName 映射回列表展示用的 channelId
  if (merged.merchantName !== undefined) {
    merged.channelId = merged.merchantName
  }
  if (isEdit.value) {
    const index = subMerchantList.value.findIndex((item) => item.id === record.id)
    if (index !== -1) {
      subMerchantList.value[index] = { ...merged, updateTime: new Date().toLocaleString('zh-CN') }
    }
  } else {
    const newRecord = {
      ...merged,
      id: subMerchantList.value.length + 1,
      createTime: new Date().toLocaleString('zh-CN'),
      updateTime: new Date().toLocaleString('zh-CN'),
    }
    subMerchantList.value.push(newRecord)
  }
}
</script>

<style scoped></style>
