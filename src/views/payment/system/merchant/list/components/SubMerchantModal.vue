<template>
  <a-modal
    :visible="modelValue"
    title="子商户"
    width="1500px"
    :footer="null"
    @cancel="handleCancel"
  >
    <a-form class="mb-4">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-form-item label="商户名称">
            <a-input placeholder="请输入" />
          </a-form-item>
        </a-col>
        <a-col :span="6">
          <a-form-item label="Merchant ID">
            <a-input placeholder="请输入" />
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
      <template #bodyCell="{ column }">
        <template v-if="column.key === 'action'">
          <a-space>
            <a>编辑</a>
            <a>钱包</a>
          </a-space>
        </template>
      </template>
    </a-table>
    <template #footer>
      <a-button @click="handleCancel">关闭</a-button>
    </template>

    <!-- 2C2P商户配置弹窗 -->
    <TwoC2PMerchantConfigModal
      v-model:visible="twoC2pModalVisible"
      :is-edit="false"
      :record="null"
      sub
      @save="handleSaveTwoC2pConfig"
    />
  </a-modal>
</template>

<script setup>
import { ref } from 'vue'
import TwoC2PMerchantConfigModal from './TwoC2PMerchantConfigModal.vue'

defineProps({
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

// 子商户列表数据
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

// 加载状态
const loading = ref(false)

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

// 2C2P配置弹窗状态
const twoC2pModalVisible = ref(false)

// 表格列配置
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

// 取消
const handleCancel = () => {
  emit('update:modelValue', false)
}

// 新增子商户
const handleAddSubMerchant = () => {
  // 打开2C2P商户配置弹窗
  twoC2pModalVisible.value = true
}
</script>

<style scoped></style>
