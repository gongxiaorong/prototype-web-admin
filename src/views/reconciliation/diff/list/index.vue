<template>
  <div class="reconciliation-diff-list p-5">
    <a-card title="对账差异管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属项目">
              <a-select placeholder="请选择">
                <a-select-option value="1001">TradeCode21</a-select-option>
                <a-select-option value="1002">Other Merchant</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="所属应用">
              <a-select placeholder="请选择">
                <a-select-option value="APP001">TradeCode21</a-select-option>
                <a-select-option value="APP002">Other App</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="对账批次号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="对账日期">
              <a-date-picker placeholder="请选择" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="交易渠道">
              <a-select placeholder="请选择">
                <a-select-option value="TL_PAY">通联支付</a-select-option>
                <a-select-option value="2C2P">2C2P</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="交易类型">
              <a-select placeholder="请选择">
                <a-select-option value="PAY">支付</a-select-option>
                <a-select-option value="REFUND">退款</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="渠道流水号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="平台订单号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="应用订单号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="差异类型">
              <a-select placeholder="请选择">
                <a-select-option value="PLATFORM_HAS_CHANNEL_NO">平台有单渠道无</a-select-option>
                <a-select-option value="CHANNEL_HAS_PLATFORM_NO">渠道有单平台无</a-select-option>
                <a-select-option value="AMOUNT_DIFF">金额不一致</a-select-option>
                <a-select-option value="STATUS_DIFF">状态不一致</a-select-option>
                <a-select-option value="CURRENCY_DIFF">货币不一致</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <!-- <a-col :span="6">
            <a-form-item label="处理状态">
              <a-select placeholder="请选择">
                <a-select-option value="UNHANDLED">未处理</a-select-option>
                <a-select-option value="HANDLING">处理中</a-select-option>
                <a-select-option value="HANDLED">已处理</a-select-option>
                <a-select-option value="REJECTED">已驳回</a-select-option>
              </a-select>
            </a-form-item>
          </a-col> -->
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
    </a-card>

    <a-card>
      <a-table
        :columns="columns"
        :data-source="reconciliationDiffList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'diffType'">
            <a-tag :color="getDiffTypeColor(record.diff_type)">{{
              getDiffTypeText(record.diff_type)
            }}</a-tag>
          </template>
          <template v-else-if="column.key === 'handleStatus'">
            <a-tag :color="getHandleStatusColor(record.handle_status)">{{
              getHandleStatusText(record.handle_status)
            }}</a-tag>
          </template>
          <template v-else-if="column.key === 'orderType'">
            {{ getOrderTypeText(record.order_type) }}
          </template>
          <template v-else-if="column.key === 'channelId'">
            {{ getChannelText(record.channel_id) }}
          </template>
          <template v-else-if="column.key === 'merchant_id'">
            {{ record.merchant_id === 1001 ? 'TradeCode21' : 'Other Merchant' }}
          </template>
          <template v-else-if="column.key === 'app_id'">
            {{ record.app_id === 'APP001' ? 'TradeCode21' : 'Other App' }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>

  <!-- 对账差异详情模态框 -->
  <diff-detail-modal v-model:visible="detailModalVisible" :diff="selectedDiff" />
</template>

<script setup>
import { ref } from 'vue'
import DiffDetailModal from './components/DiffDetailModal.vue'

// 表格数据
const reconciliationDiffList = ref([
  {
    id: 1,
    reconciliation_batch_no: '20260312_TL_PAY_001',
    reconciliation_date: '2026-03-12',
    merchant_id: 1001,
    app_id: 'APP001',
    channel_id: 'TL_PAY',
    order_type: 'PAY',
    order_no: 'ORDER20260312001',
    business_order_no: 'BUSINESS001',
    channel_flow_no: '',
    platform_amount: 100.0,
    channel_amount: 0.0,
    platform_status: 'SUCCESS',
    channel_status: '',
    diff_type: 'PLATFORM_HAS_CHANNEL_NO',
    handle_status: 'UNHANDLED',
    handle_user: '',
    handle_time: null,
    handle_note: '',
    ext_params: '{"currency": "CNY"}',
    create_time: '2026-03-13 00:30:00',
    update_time: '2026-03-13 00:30:00',
  },
  {
    id: 2,
    reconciliation_batch_no: '20260312_TL_PAY_001',
    reconciliation_date: '2026-03-12',
    merchant_id: 1001,
    app_id: 'APP001',
    channel_id: 'TL_PAY',
    order_type: 'PAY',
    order_no: '',
    business_order_no: '',
    channel_flow_no: 'TL20260312002',
    platform_amount: 0.0,
    channel_amount: 200.0,
    platform_status: '',
    channel_status: 'SUCCESS',
    diff_type: 'CHANNEL_HAS_PLATFORM_NO',
    handle_status: 'HANDLING',
    handle_user: 'admin',
    handle_time: '2026-03-13 01:00:00',
    handle_note: '正在处理',
    ext_params: '{"currency": "CNY"}',
    create_time: '2026-03-13 00:30:00',
    update_time: '2026-03-13 01:00:00',
  },
  {
    id: 3,
    reconciliation_batch_no: '20260312_TL_PAY_001',
    reconciliation_date: '2026-03-12',
    merchant_id: 1001,
    app_id: 'APP001',
    channel_id: 'TL_PAY',
    order_type: 'PAY',
    order_no: 'ORDER20260312003',
    business_order_no: 'BUSINESS003',
    channel_flow_no: 'TL20260312003',
    platform_amount: 150.0,
    channel_amount: 155.0,
    platform_status: 'SUCCESS',
    channel_status: 'SUCCESS',
    diff_type: 'AMOUNT_DIFF',
    handle_status: 'HANDLED',
    handle_user: 'admin',
    handle_time: '2026-03-13 01:30:00',
    handle_note: '金额差异已处理',
    ext_params: '{"currency": "CNY"}',
    create_time: '2026-03-13 00:30:00',
    update_time: '2026-03-13 01:30:00',
  },
  {
    id: 4,
    reconciliation_batch_no: '20260312_2C2P_001',
    reconciliation_date: '2026-03-12',
    merchant_id: 1001,
    app_id: 'APP001',
    channel_id: '2C2P',
    order_type: 'REFUND',
    order_no: 'REF20260312001',
    business_order_no: 'BUSREF001',
    channel_flow_no: '2C2P20260312001',
    platform_amount: 50.0,
    channel_amount: 50.0,
    platform_status: 'SUCCESS',
    channel_status: 'FAIL',
    diff_type: 'STATUS_DIFF',
    handle_status: 'REJECTED',
    handle_user: 'admin',
    handle_time: '2026-03-13 02:00:00',
    handle_note: '状态差异已驳回',
    ext_params: '{"currency": "THB"}',
    create_time: '2026-03-13 00:45:00',
    update_time: '2026-03-13 02:00:00',
  },
  {
    id: 5,
    reconciliation_batch_no: '20260312_TL_PAY_002',
    reconciliation_date: '2026-03-12',
    merchant_id: 1002,
    app_id: 'APP002',
    channel_id: 'TL_PAY',
    order_type: 'PAY',
    order_no: 'ORDER20260312004',
    business_order_no: 'BUSINESS004',
    channel_flow_no: 'TL20260312004',
    platform_amount: 300.0,
    channel_amount: 300.0,
    platform_status: 'SUCCESS',
    channel_status: 'SUCCESS',
    diff_type: 'CURRENCY_DIFF',
    handle_status: 'UNHANDLED',
    handle_user: '',
    handle_time: null,
    handle_note: '',
    ext_params: '{"platform_currency": "CNY", "channel_currency": "USD"}',
    create_time: '2026-03-13 01:00:00',
    update_time: '2026-03-13 01:00:00',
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

// 详情模态框状态
const detailModalVisible = ref(false)
const selectedDiff = ref(null)

// 查看详情
const handleViewDetail = (record) => {
  selectedDiff.value = record
  detailModalVisible.value = true
}

// 订单类型映射
const getOrderTypeText = (type) => {
  const typeMap = {
    PAY: '支付',
    REFUND: '退款',
  }
  return typeMap[type] || type
}

// 差异类型映射
const getDiffTypeText = (type) => {
  const typeMap = {
    PLATFORM_HAS_CHANNEL_NO: '平台有单渠道无',
    CHANNEL_HAS_PLATFORM_NO: '渠道有单平台无',
    AMOUNT_DIFF: '金额不一致',
    STATUS_DIFF: '状态不一致',
    CURRENCY_DIFF: '货币不一致',
  }
  return typeMap[type] || type
}

// 差异类型颜色
const getDiffTypeColor = (type) => {
  const colorMap = {
    PLATFORM_HAS_CHANNEL_NO: 'blue',
    CHANNEL_HAS_PLATFORM_NO: 'orange',
    AMOUNT_DIFF: 'red',
    STATUS_DIFF: 'purple',
    CURRENCY_DIFF: 'green',
  }
  return colorMap[type] || 'default'
}

// 处理状态映射
const getHandleStatusText = (status) => {
  const statusMap = {
    UNHANDLED: '未处理',
    HANDLING: '处理中',
    HANDLED: '已处理',
    REJECTED: '已驳回',
  }
  return statusMap[status] || status
}

// 处理状态颜色
const getHandleStatusColor = (status) => {
  const colorMap = {
    UNHANDLED: 'blue',
    HANDLING: 'orange',
    HANDLED: 'green',
    REJECTED: 'red',
  }
  return colorMap[status] || 'default'
}

// 渠道映射
const getChannelText = (channelId) => {
  const channelMap = {
    TL_PAY: '通联支付',
    '2C2P': '2C2P',
  }
  return channelMap[channelId] || channelId
}

// 表格列配置
const columns = [
  {
    title: '对账批次号',
    dataIndex: 'reconciliation_batch_no',
    key: 'reconciliation_batch_no',
    width: 200,
  },
  {
    title: '对账日期',
    dataIndex: 'reconciliation_date',
    key: 'reconciliation_date',
    width: 120,
  },
  {
    title: '所属项目',
    dataIndex: 'merchant_id',
    key: 'merchant_id',
    width: 120,
  },
  {
    title: '所属应用',
    dataIndex: 'app_id',
    key: 'app_id',
    width: 120,
  },
  {
    title: '交易渠道',
    dataIndex: 'channel_id',
    key: 'channelId',
    width: 120,
  },
  {
    title: '交易类型',
    dataIndex: 'order_type',
    key: 'orderType',
    width: 100,
  },
  {
    title: '渠道流水号',
    dataIndex: 'channel_flow_no',
    key: 'channel_flow_no',
    width: 180,
  },
  {
    title: '平台订单号',
    dataIndex: 'order_no',
    key: 'order_no',
    width: 180,
  },
  {
    title: '应用订单号',
    dataIndex: 'business_order_no',
    key: 'business_order_no',
    width: 180,
  },
  {
    title: '差异类型',
    dataIndex: 'diff_type',
    key: 'diffType',
    width: 150,
  },
  // {
  //   title: '处理状态',
  //   dataIndex: 'handle_status',
  //   key: 'handleStatus',
  //   width: 120,
  // },
  {
    title: '操作',
    key: 'action',
    width: 100,
    fixed: 'right',
  },
]
</script>

<style scoped></style>
