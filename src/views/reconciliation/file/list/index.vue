<template>
  <div class="reconciliation-file-list p-5">
    <a-card title="对账文件管理" class="mb-4">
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
            <a-form-item label="解析状态">
              <a-select placeholder="请选择">
                <a-select-option value="INIT">待解析</a-select-option>
                <a-select-option value="PARSING">解析中</a-select-option>
                <a-select-option value="SUCCESS">解析成功</a-select-option>
                <a-select-option value="FAIL">解析失败</a-select-option>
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
        :data-source="reconciliationFileList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'parseStatus'">
            <a-tag :color="getParseStatusColor(record.parse_status)">{{
              getParseStatusText(record.parse_status)
            }}</a-tag>
          </template>
          <template v-else-if="column.key === 'channelId'">
            {{ getChannelText(record.channel_id) }}
          </template>
          <template v-else-if="column.key === 'fileSize'">
            {{ formatFileSize(record.file_size) }}
          </template>
          <template v-else-if="column.key === 'merchant_id'">
            {{ record.merchant_id === 1001 ? 'TradeCode21' : 'Other Merchant' }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDownload(record)">下载</a>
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
const reconciliationFileList = ref([
  {
    id: 4,
    recon_date: '2026-03-13',
    merchant_id: 1001,
    app_id: 'APP001',
    channel_id: 'TL_PAY',
    file_name: 'TL_PAY_20260313.csv',
    file_path: '/reconciliation/TL_PAY/20260313/TL_PAY_20260313.csv',
    file_size: 128000,
    parse_status: 'INIT',
    parse_total_count: 0,
    parse_success_count: 0,
    parse_fail_count: 0,
    parse_fail_reason: '',
    parse_time: null,
    create_time: '2026-03-14 00:00:00',
    update_time: '2026-03-14 00:00:00',
  },
  {
    id: 5,
    recon_date: '2026-03-13',
    merchant_id: 1001,
    app_id: 'APP001',
    channel_id: '2C2P',
    file_name: '2C2P_20260313.txt',
    file_path: '/reconciliation/2C2P/20260313/2C2P_20260313.txt',
    file_size: 64000,
    parse_status: 'PARSING',
    parse_total_count: 0,
    parse_success_count: 0,
    parse_fail_count: 0,
    parse_fail_reason: '',
    parse_time: null,
    create_time: '2026-03-14 00:15:00',
    update_time: '2026-03-14 00:15:00',
  },
  {
    id: 1,
    recon_date: '2026-03-12',
    merchant_id: 1001,
    app_id: 'APP001',
    channel_id: 'TL_PAY',
    file_name: 'TL_PAY_20260312.csv',
    file_path: '/reconciliation/TL_PAY/20260312/TL_PAY_20260312.csv',
    file_size: 102400,
    parse_status: 'SUCCESS',
    parse_total_count: 100,
    parse_success_count: 98,
    parse_fail_count: 2,
    parse_fail_reason: '',
    parse_time: '2026-03-13 00:30:00',
    create_time: '2026-03-13 00:00:00',
    update_time: '2026-03-13 00:30:00',
  },
  {
    id: 2,
    recon_date: '2026-03-12',
    merchant_id: 1001,
    app_id: 'APP001',
    channel_id: '2C2P',
    file_name: '2C2P_20260312.txt',
    file_path: '/reconciliation/2C2P/20260312/2C2P_20260312.txt',
    file_size: 51200,
    parse_status: 'SUCCESS',
    parse_total_count: 50,
    parse_success_count: 50,
    parse_fail_count: 0,
    parse_fail_reason: '',
    parse_time: '2026-03-13 00:45:00',
    create_time: '2026-03-13 00:15:00',
    update_time: '2026-03-13 00:45:00',
  },
  {
    id: 3,
    recon_date: '2026-03-12',
    merchant_id: 1002,
    app_id: 'APP002',
    channel_id: 'TL_PAY',
    file_name: 'TL_PAY_20260312.csv',
    file_path: '/reconciliation/TL_PAY/20260312/TL_PAY_20260312_merchant2.csv',
    file_size: 76800,
    parse_status: 'FAIL',
    parse_total_count: 0,
    parse_success_count: 0,
    parse_fail_count: 0,
    parse_fail_reason: '文件格式错误',
    parse_time: '2026-03-13 01:00:00',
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

// 解析状态映射
const getParseStatusText = (status) => {
  const statusMap = {
    INIT: '待解析',
    PARSING: '解析中',
    SUCCESS: '解析成功',
    FAIL: '解析失败',
  }
  return statusMap[status] || status
}

// 解析状态颜色
const getParseStatusColor = (status) => {
  const colorMap = {
    INIT: 'blue',
    PARSING: 'orange',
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

// 文件大小格式化
const formatFileSize = (size) => {
  if (size < 1024) {
    return size + ' B'
  } else if (size < 1024 * 1024) {
    return (size / 1024).toFixed(2) + ' KB'
  } else {
    return (size / (1024 * 1024)).toFixed(2) + ' MB'
  }
}

// 表格列配置
const columns = [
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
    title: '文件名',
    dataIndex: 'file_name',
    key: 'file_name',
    width: 200,
  },
  {
    title: '文件大小',
    dataIndex: 'file_size',
    key: 'fileSize',
    width: 100,
  },
  {
    title: '解析状态',
    dataIndex: 'parse_status',
    key: 'parseStatus',
    width: 120,
  },
  {
    title: '解析总记录数',
    dataIndex: 'parse_total_count',
    key: 'parse_total_count',
    width: 120,
  },
  {
    title: '解析成功数',
    dataIndex: 'parse_success_count',
    key: 'parse_success_count',
    width: 120,
  },
  {
    title: '解析失败数',
    dataIndex: 'parse_fail_count',
    key: 'parse_fail_count',
    width: 120,
  },
  {
    title: '解析失败原因',
    dataIndex: 'parse_fail_reason',
    key: 'parse_fail_reason',
    width: 200,
  },
  {
    title: '解析完成时间',
    dataIndex: 'parse_time',
    key: 'parse_time',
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
