<template>
  <div class="reconciliation-batch-list p-5">
    <a-card title="对账结果管理" class="mb-4">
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
            <a-form-item label="对账状态">
              <a-select placeholder="请选择">
                <a-select-option value="PROCESSING">对账中</a-select-option>
                <a-select-option value="SUCCESS">对账完成</a-select-option>
                <a-select-option value="FAIL">对账失败</a-select-option>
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
    </a-card>

    <a-card>
      <a-table
        :columns="columns"
        :data-source="reconciliationBatchList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'reconStatus'">
            <a-tag :color="getReconStatusColor(record.recon_status)">{{
              getReconStatusText(record.recon_status)
            }}</a-tag>
          </template>
          <template v-else-if="column.key === 'channelId'">
            {{ getChannelText(record.channel_id) }}
          </template>
          <template v-else-if="column.key === 'merchant_id'">
            {{ record.merchant_id === 1001 ? 'TradeCode21' : 'Other Merchant' }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a
                v-if="record.recon_status === 'SUCCESS' || record.recon_status === 'FAIL'"
                @click="handleViewDiff(record)"
                >对账差异</a
              >
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// 表格数据
const reconciliationBatchList = ref([
  {
    id: 4,
    recon_batch_no: '20260313_TL_PAY_001',
    recon_date: '2026-03-13',
    merchant_id: 1001,
    app_id: 'APP001',
    channel_id: 'TL_PAY',
    file_id: 4,
    total_platform_count: 120,
    total_channel_count: 120,
    matched_count: 0,
    diff_count: 0,
    recon_status: 'PROCESSING',
    recon_start_time: '2026-03-14 00:00:00',
    recon_end_time: null,
    create_time: '2026-03-14 00:00:00',
    update_time: '2026-03-14 00:00:00',
  },
  {
    id: 5,
    recon_batch_no: '20260313_2C2P_001',
    recon_date: '2026-03-13',
    merchant_id: 1001,
    app_id: 'APP001',
    channel_id: '2C2P',
    file_id: 5,
    total_platform_count: 60,
    total_channel_count: 60,
    matched_count: 0,
    diff_count: 0,
    recon_status: 'PROCESSING',
    recon_start_time: '2026-03-14 00:15:00',
    recon_end_time: null,
    create_time: '2026-03-14 00:15:00',
    update_time: '2026-03-14 00:15:00',
  },
  {
    id: 1,
    recon_batch_no: '20260312_TL_PAY_001',
    recon_date: '2026-03-12',
    merchant_id: 1001,
    app_id: 'APP001',
    channel_id: 'TL_PAY',
    file_id: 1,
    total_platform_count: 100,
    total_channel_count: 100,
    matched_count: 98,
    diff_count: 2,
    recon_status: 'SUCCESS',
    recon_start_time: '2026-03-13 00:00:00',
    recon_end_time: '2026-03-13 00:30:00',
    create_time: '2026-03-13 00:00:00',
    update_time: '2026-03-13 00:30:00',
  },
  {
    id: 2,
    recon_batch_no: '20260312_2C2P_001',
    recon_date: '2026-03-12',
    merchant_id: 1001,
    app_id: 'APP001',
    channel_id: '2C2P',
    file_id: 2,
    total_platform_count: 50,
    total_channel_count: 50,
    matched_count: 50,
    diff_count: 0,
    recon_status: 'SUCCESS',
    recon_start_time: '2026-03-13 00:15:00',
    recon_end_time: '2026-03-13 00:45:00',
    create_time: '2026-03-13 00:15:00',
    update_time: '2026-03-13 00:45:00',
  },
  {
    id: 3,
    recon_batch_no: '20260312_TL_PAY_002',
    recon_date: '2026-03-12',
    merchant_id: 1002,
    app_id: 'APP002',
    channel_id: 'TL_PAY',
    file_id: 3,
    total_platform_count: 75,
    total_channel_count: 0,
    matched_count: 0,
    diff_count: 75,
    recon_status: 'FAIL',
    recon_start_time: '2026-03-13 00:30:00',
    recon_end_time: '2026-03-13 01:00:00',
    create_time: '2026-03-13 00:30:00',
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

// 对账状态映射
const getReconStatusText = (status) => {
  const statusMap = {
    PROCESSING: '对账中',
    SUCCESS: '对账完成',
    FAIL: '对账失败',
  }
  return statusMap[status] || status
}

// 对账状态颜色
const getReconStatusColor = (status) => {
  const colorMap = {
    PROCESSING: 'orange',
    SUCCESS: 'green',
    FAIL: 'red',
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

// 查看对账差异
const handleViewDiff = (record) => {
  // 这里应该实现跳转到对账差异页面的逻辑
  // 例如：router.push({ path: '/reconciliation/diff', query: { batchNo: record.recon_batch_no } });
  console.log('查看对账差异:', record.recon_batch_no)
  // 模拟跳转提示
  alert(`查看对账差异：${record.recon_batch_no}`)
}

// 表格列配置
const columns = [
  {
    title: '对账批次号',
    dataIndex: 'recon_batch_no',
    key: 'recon_batch_no',
    width: 200,
  },
  {
    title: '对账日期',
    dataIndex: 'recon_date',
    key: 'recon_date',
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
    title: '关联文件',
    dataIndex: 'file_id',
    key: 'file_id',
    width: 120,
  },
  {
    title: '平台订单总数',
    dataIndex: 'total_platform_count',
    key: 'total_platform_count',
    width: 120,
  },
  {
    title: '渠道流水总数',
    dataIndex: 'total_channel_count',
    key: 'total_channel_count',
    width: 120,
  },
  {
    title: '匹配成功数',
    dataIndex: 'matched_count',
    key: 'matched_count',
    width: 120,
  },
  {
    title: '差异单数',
    dataIndex: 'diff_count',
    key: 'diff_count',
    width: 120,
  },
  {
    title: '对账状态',
    dataIndex: 'recon_status',
    key: 'reconStatus',
    width: 120,
  },
  {
    title: '对账开始时间',
    dataIndex: 'recon_start_time',
    key: 'recon_start_time',
    width: 180,
  },
  {
    title: '对账结束时间',
    dataIndex: 'recon_end_time',
    key: 'recon_end_time',
    width: 180,
  },
  {
    title: '创建时间',
    dataIndex: 'create_time',
    key: 'create_time',
    width: 180,
  },
  {
    title: '更新时间',
    dataIndex: 'update_time',
    key: 'update_time',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 100,
    fixed: 'right',
  },
]
</script>

<style scoped></style>
