<template>
  <div class="page-list p-5">
    <a-card
      class="mb-4"
      :tab-list="tabList"
      :active-tab-key="activeTab"
      @tab-change="handleTabChange"
    >
      <template v-if="activeTab === '2c2p'">
        <a-form>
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
          </a-row>
          <a-row justify="end">
            <a-col>
              <a-space>
                <a-button type="primary">搜索</a-button>
                <a-button>重置</a-button>
              </a-space>
            </a-col>
          </a-row>
        </a-form>
      </template>
      <template v-else-if="activeTab === 'tonglian'">
        <a-form>
          <a-row :gutter="16">
            <a-col :span="6">
              <a-form-item label="商户名称">
                <a-input placeholder="请输入" />
              </a-form-item>
            </a-col>
            <a-col :span="6">
              <a-form-item label="通联AppID">
                <a-input placeholder="请输入" />
              </a-form-item>
            </a-col>
          </a-row>
          <a-row justify="end">
            <a-col>
              <a-space>
                <a-button type="primary">搜索</a-button>
                <a-button>重置</a-button>
              </a-space>
            </a-col>
          </a-row>
        </a-form>
      </template>
      <template v-else-if="activeTab === 'antom'">
        <a-form>
          <a-row :gutter="16">
            <a-col :span="6">
              <a-form-item label="商户名称">
                <a-input placeholder="请输入" />
              </a-form-item>
            </a-col>
            <a-col :span="6">
              <a-form-item label="Antom商户ID">
                <a-input placeholder="请输入" />
              </a-form-item>
            </a-col>
            <a-col :span="6">
              <a-form-item label="环境">
                <a-select placeholder="请选择" allow-clear>
                  <a-select-option value="SANDBOX">沙箱</a-select-option>
                  <a-select-option value="PRODUCTION">生产</a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
          </a-row>
          <a-row justify="end">
            <a-col>
              <a-space>
                <a-button type="primary">搜索</a-button>
                <a-button>重置</a-button>
              </a-space>
            </a-col>
          </a-row>
        </a-form>
      </template>
    </a-card>
    <a-card>
      <template #extra>
        <a-button v-if="activeTab === '2c2p'" type="primary" @click="handleAdd2c2p">新增</a-button>
        <a-button v-else-if="activeTab === 'tonglian'" type="primary" @click="handleAddTonglian"
          >新增</a-button
        >
        <a-button v-else-if="activeTab === 'antom'" type="primary" @click="handleAddAntom"
          >新增</a-button
        >
      </template>
      <template v-if="activeTab === '2c2p'">
        <a-table
          :columns="columns2c2p"
          :data-source="list2c2p"
          :loading="loading"
          :pagination="pagination"
        >
          <template #bodyCell="{ record, column }">
            <template v-if="column.key === 'status'">
              <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
                {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
              </a-tag>
            </template>
            <template v-if="column.key === 'action'">
              <a-space>
                <a @click="handleEdit2c2p(record)">编辑</a>
                <a @click="handleToggleStatus(record)">
                  {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
                </a>
                <a @click="handleOpenWallet(record)">钱包</a>
                <a @click="handleAddMerchant2c2p(record)">子商户</a>
                <a @click="handleOpenCurrencyConfig(record)">币种配置</a>
              </a-space>
            </template>
          </template>
        </a-table>
      </template>
      <template v-else-if="activeTab === 'tonglian'">
        <a-table
          :columns="columnsTonglian"
          :data-source="listTonglian"
          :loading="loading"
          :pagination="pagination"
        >
          <template #bodyCell="{ record, column }">
            <template v-if="column.key === 'status'">
              <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
                {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
              </a-tag>
            </template>
            <template v-if="column.key === 'action'">
              <a-space>
                <a @click="handleEditTonglian(record)">编辑</a>
                <a @click="handleToggleStatus(record)">
                  {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
                </a>
              </a-space>
            </template>
          </template>
        </a-table>
      </template>
      <template v-else-if="activeTab === 'antom'">
        <a-table
          :columns="columnsAntom"
          :data-source="listAntom"
          :loading="loading"
          :pagination="pagination"
        >
          <template #bodyCell="{ record, column }">
            <template v-if="column.key === 'status'">
              <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
                {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
              </a-tag>
            </template>
            <template v-if="column.key === 'env'">
              <a-tag :color="record.env === 'PRODUCTION' ? 'blue' : 'orange'">
                {{ record.env === 'PRODUCTION' ? '生产' : '沙箱' }}
              </a-tag>
            </template>
            <template v-if="column.key === 'action'">
              <a-space>
                <a @click="handleEditAntom(record)">编辑</a>
                <a @click="handleToggleStatus(record)">
                  {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
                </a>
                <a @click="handleOpenCurrencyConfig(record)">币种配置</a>
              </a-space>
            </template>
          </template>
        </a-table>
      </template>
    </a-card>

    <!-- 2C2P配置弹窗 -->
    <TwoC2PMerchantConfigModal
      v-model="twoC2PModalVisible"
      :is-edit="isEdit2c2p"
      :record="current2c2pRecord"
      @save="handleSave2c2p"
    />

    <!-- 通联支付配置弹窗 -->
    <tonglian-merchant-config-modal
      v-model="tonglianModalVisible"
      :is-edit="isEditTonglian"
      :record="currentTonglianRecord"
      @save="handleSaveTonglian"
    />

    <!-- Antom商户配置弹窗 -->
    <antom-merchant-config-modal
      v-model="antomModalVisible"
      :is-edit="isEditAntom"
      :record="currentAntomRecord"
      @save="handleSaveAntom"
    />

    <!-- 子商户列表弹窗 -->
    <sub-merchant-modal v-model="subMerchantModalVisible" :parent-record="currentParentRecord" />

    <merchant-currency-modal
      v-model="currencyConfigModalVisible"
      :record="currentCurrencyRecord"
      :channel-id="currentChannelId"
      @save="handleSaveCurrencyConfig"
    />

    <!-- 钱包管理弹窗 -->
    <wallet-modal
      v-model="walletModalVisible"
      :record="currentWalletRecord"
      :channel-id="currentChannelId"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { message, Modal } from 'ant-design-vue'
import TwoC2PMerchantConfigModal from './components/TwoC2PMerchantConfigModal.vue'
import TonglianMerchantConfigModal from './components/TonglianMerchantConfigModal.vue'
import AntomMerchantConfigModal from './components/AntomMerchantConfigModal.vue'
import SubMerchantModal from './components/SubMerchantModal.vue'
import WalletModal from './components/WalletModal.vue'
import MerchantCurrencyModal from './components/MerchantCurrencyModal.vue'

// 当前激活的Tab
const activeTab = ref('2c2p')

// Tab列表
const tabList = [
  {
    key: '2c2p',
    tab: '2C2P',
  },
  // {
  //   key: 'tonglian',
  //   tab: '通联支付商户',
  // },
  {
    key: 'antom',
    tab: 'Antom',
  },
]

// Tab切换处理
const handleTabChange = (key) => {
  activeTab.value = key
}

// 2C2P弹窗状态
const twoC2PModalVisible = ref(false)
const isEdit2c2p = ref(false)
const current2c2pRecord = ref(null)

// 通联支付弹窗状态
const tonglianModalVisible = ref(false)
const isEditTonglian = ref(false)
const currentTonglianRecord = ref(null)

// Antom弹窗状态
const antomModalVisible = ref(false)
const isEditAntom = ref(false)
const currentAntomRecord = ref(null)

// 子商户弹窗状态
const subMerchantModalVisible = ref(false)
const currentParentRecord = ref(null)

// 币种配置弹窗状态
const currencyConfigModalVisible = ref(false)
const currentCurrencyRecord = ref(null)
const currentChannelId = ref('')

// 钱包弹窗状态
const walletModalVisible = ref(false)
const currentWalletRecord = ref(null)

// 新增2C2P配置
const handleAdd2c2p = () => {
  isEdit2c2p.value = false
  current2c2pRecord.value = null
  twoC2PModalVisible.value = true
}

// 编辑2C2P配置
const handleEdit2c2p = (record) => {
  isEdit2c2p.value = true
  current2c2pRecord.value = { ...record }
  twoC2PModalVisible.value = true
}

// 打开子商户列表
const handleAddMerchant2c2p = (record) => {
  currentParentRecord.value = { ...record }
  subMerchantModalVisible.value = true
}

// 打开币种配置弹窗
const handleOpenCurrencyConfig = (record) => {
  currentCurrencyRecord.value = { ...record }
  currentChannelId.value =
    activeTab.value === '2c2p' ? '2C2P' : activeTab.value === 'tonglian' ? 'TL_PAY' : 'ANTOM'
  currencyConfigModalVisible.value = true
}

// 新增通联支付配置
const handleAddTonglian = () => {
  isEditTonglian.value = false
  currentTonglianRecord.value = null
  tonglianModalVisible.value = true
}

// 编辑通联支付配置
const handleEditTonglian = (record) => {
  isEditTonglian.value = true
  currentTonglianRecord.value = { ...record }
  tonglianModalVisible.value = true
}

// 新增Antom配置
const handleAddAntom = () => {
  isEditAntom.value = false
  currentAntomRecord.value = null
  antomModalVisible.value = true
}

// 编辑Antom配置
const handleEditAntom = (record) => {
  isEditAntom.value = true
  currentAntomRecord.value = { ...record }
  antomModalVisible.value = true
}

// 打开钱包弹窗
const handleOpenWallet = (record) => {
  currentWalletRecord.value = { ...record }
  currentChannelId.value = activeTab.value === '2c2p' ? '2C2P' : 'TL_PAY'
  walletModalVisible.value = true
}
// 保存2C2P配置
const handleSave2c2p = (record) => {
  if (isEdit2c2p.value) {
    // 编辑逻辑
    const index = list2c2p.value.findIndex((item) => item.id === record.id)
    if (index !== -1) {
      list2c2p.value[index] = { ...record, updateTime: new Date().toLocaleString('zh-CN') }
    }
  } else {
    // 新增逻辑
    const newRecord = {
      ...record,
      id: list2c2p.value.length + 1,
      createTime: new Date().toLocaleString('zh-CN'),
      updateTime: new Date().toLocaleString('zh-CN'),
    }
    list2c2p.value.push(newRecord)
  }
}

// 保存币种配置
const handleSaveCurrencyConfig = (saveData) => {
  const targetList = currentChannelId.value === '2C2P' ? list2c2p : listTonglian
  const index = targetList.value.findIndex((item) => item.id === currentCurrencyRecord.value?.id)
  if (index !== -1) {
    targetList.value[index] = {
      ...targetList.value[index],
      currencies: saveData.currencies,
      updateTime: new Date().toLocaleString('zh-CN'),
    }
  }
  message.success('币种配置已保存')
}

// 保存通联支付配置
const handleSaveTonglian = (record) => {
  const merged = { ...record }
  // 表单中的 merchantName 映射回列表展示用的 channelId
  if (merged.merchantName !== undefined) {
    merged.channelId = merged.merchantName
  }
  if (isEditTonglian.value) {
    // 编辑逻辑
    const index = listTonglian.value.findIndex((item) => item.id === record.id)
    if (index !== -1) {
      listTonglian.value[index] = { ...merged, updateTime: new Date().toLocaleString('zh-CN') }
    }
  } else {
    // 新增逻辑
    const newRecord = {
      ...merged,
      id: listTonglian.value.length + 1,
      createTime: new Date().toLocaleString('zh-CN'),
      updateTime: new Date().toLocaleString('zh-CN'),
    }
    listTonglian.value.push(newRecord)
  }
}

// 保存Antom配置
const handleSaveAntom = (record) => {
  const merged = { ...record }
  // 表单中的 merchantName 映射回列表展示用的 channelId
  if (merged.merchantName !== undefined) {
    merged.channelId = merged.merchantName
  }
  if (isEditAntom.value) {
    // 编辑逻辑
    const index = listAntom.value.findIndex((item) => item.id === record.id)
    if (index !== -1) {
      listAntom.value[index] = { ...merged, updateTime: new Date().toLocaleString('zh-CN') }
    }
  } else {
    // 新增逻辑
    const newRecord = {
      ...merged,
      id: listAntom.value.length + 1,
      createTime: new Date().toLocaleString('zh-CN'),
      updateTime: new Date().toLocaleString('zh-CN'),
    }
    listAntom.value.push(newRecord)
  }
}

// 2C2P商户数据
const list2c2p = ref([
  {
    id: 1,
    channelId: 'channel  _001',
    merchantId2c2p: 'MER123456',
    storeId: 'STORE123',
    terminalId: 'TERM123',
    apiKey: '******',
    apiSecret: '******',
    jwtSecret: '******',
    encryptPublicKeyPath: '/path/to/encrypt/public/key',
    verifyPublicKeyPath: '/path/to/verify/public/key',
    currencies: ['CNY', 'USD', 'THB'],
    splitAccounts: [
      { type: 'main', merchantKey: 'MER123456', ratio: 70 },
      { type: 'sub', merchantKey: 'SUB001', ratio: 30 },
    ],
    status: 'DISABLE',
    createTime: '2023-08-01 12:00:00',
    updateTime: '2023-08-01 12:00:00',
  },
])

// 切换状态
const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}商户`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}商户 ${record.channelId} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const list =
        activeTab.value === '2c2p'
          ? list2c2p.value
          : activeTab.value === 'tonglian'
            ? listTonglian.value
            : listAntom.value
      const index = list.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        list[index].status = newStatus
        list[index].updateTime = new Date().toLocaleString('zh-CN')
        message.success(`商户 ${record.channelId} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
      }
    },
  })
}

// 通联支付商户数据
const listTonglian = ref([
  {
    id: 1,
    channelId: 'channel_002',
    appIdTonglian: 'APP123456',
    secretKey: '******',
    pwd: '******',
    acctSetNo: 'ACCT123',
    industryId: 'IND123',
    industryName: '零售',
    privateKeyPath: '/path/to/private/key',
    publicKeyPath: '/path/to/public/key',
    currencies: ['CNY', 'THB'],
    createTime: '2023-08-02 12:00:00',
    updateTime: '2023-08-02 12:00:00',
  },
])

// Antom商户数据
const listAntom = ref([
  {
    id: 1,
    channelId: 'channel_003',
    merchantIdAntom: 'ANTOM123456',
    accessKey: '******',
    secretKey: '******',
    gatewayUrl: 'https://open-api-sg.antom.com',
    env: 'SANDBOX',
    currencies: ['CNY', 'USD', 'SGD'],
    splitAccounts: [
      { type: 'main', merchantKey: 'ANTOM123456', ratio: 80 },
      { type: 'sub', merchantKey: 'SUB002', ratio: 20 },
    ],
    status: 'ENABLE',
    createTime: '2023-08-03 12:00:00',
    updateTime: '2023-08-03 12:00:00',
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

// 2C2P商户表格列
const columns2c2p = [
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
  // {
  //   title: 'Store ID',
  //   dataIndex: 'storeId',
  //   key: 'storeId',
  //   width: 120,
  // },
  // {
  //   title: 'Terminal ID',
  //   dataIndex: 'terminalId',
  //   key: 'terminalId',
  //   width: 120,
  // },
  // {
  //   title: 'API Key',
  //   dataIndex: 'apiKey',
  //   key: 'apiKey',
  //   width: 150,
  // },
  {
    title: 'API Secret',
    dataIndex: 'apiSecret',
    key: 'apiSecret',
    width: 150,
  },
  // {
  //   title: 'JWT Secret',
  //   dataIndex: 'jwtSecret',
  //   key: 'jwtSecret',
  //   width: 150,
  // },
  // {
  //   title: '加密公钥路径',
  //   dataIndex: 'encryptPublicKeyPath',
  //   key: 'encryptPublicKeyPath',
  //   width: 200,
  // },
  // {
  //   title: '验签公钥路径',
  //   dataIndex: 'verifyPublicKeyPath',
  //   key: 'verifyPublicKeyPath',
  //   width: 200,
  // },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 180,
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

// 通联支付商户表格列
const columnsTonglian = [
  {
    title: '商户名称',
    dataIndex: 'channelId',
    key: 'channelId',
    width: 150,
  },
  {
    title: '通联AppID',
    dataIndex: 'appIdTonglian',
    key: 'appIdTonglian',
    width: 150,
  },
  {
    title: '接口密钥',
    dataIndex: 'secretKey',
    key: 'secretKey',
    width: 150,
  },
  {
    title: '账户密码',
    dataIndex: 'pwd',
    key: 'pwd',
    width: 120,
  },
  {
    title: '账户集编号',
    dataIndex: 'acctSetNo',
    key: 'acctSetNo',
    width: 120,
  },
  {
    title: '行业ID',
    dataIndex: 'industryId',
    key: 'industryId',
    width: 100,
  },
  {
    title: '行业名称',
    dataIndex: 'industryName',
    key: 'industryName',
    width: 100,
  },
  {
    title: '私钥证书路径',
    dataIndex: 'privateKeyPath',
    key: 'privateKeyPath',
    width: 200,
  },
  {
    title: '公钥证书路径',
    dataIndex: 'publicKeyPath',
    key: 'publicKeyPath',
    width: 200,
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 180,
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
    width: 200,
    fixed: 'right',
  },
]

// Antom商户表格列
const columnsAntom = [
  {
    title: '商户名称',
    dataIndex: 'channelId',
    key: 'channelId',
    width: 150,
  },
  {
    title: 'Antom商户ID',
    dataIndex: 'merchantIdAntom',
    key: 'merchantIdAntom',
    width: 150,
  },
  {
    title: 'Access Key',
    dataIndex: 'accessKey',
    key: 'accessKey',
    width: 150,
  },
  {
    title: '网关地址',
    dataIndex: 'gatewayUrl',
    key: 'gatewayUrl',
    width: 220,
  },
  {
    title: '环境',
    dataIndex: 'env',
    key: 'env',
    width: 100,
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 180,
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
    width: 180,
    fixed: 'right',
  },
]
</script>

<style scoped></style>
