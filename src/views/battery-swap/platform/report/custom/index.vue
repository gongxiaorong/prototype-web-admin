<template>
  <div class="page-container p-5">
    <a-card :bordered="false" class="mb-4">
      <a-form layout="inline" :model="searchForm">
        <a-row :gutter="16" style="width: 100%">
          <a-col :span="6">
            <a-form-item label="报表类型">
              <a-select v-model:value="searchForm.reportType" placeholder="请选择类型" allow-clear>
                <a-select-option value="ORDER">订单报表</a-select-option>
                <a-select-option value="DEVICE">设备报表</a-select-option>
                <a-select-option value="USER">用户报表</a-select-option>
                <a-select-option value="FINANCE">财务报表</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="品牌">
              <a-select v-model:value="searchForm.brandId" placeholder="请选择品牌" allow-clear show-search>
                <a-select-option v-for="brand in brandList" :key="brand.id" :value="brand.id">
                  {{ brand.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="时间范围">
              <a-range-picker v-model:value="searchForm.dateRange" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="4">
            <a-form-item>
              <a-space>
                <a-button type="primary" @click="handleSearch">查询</a-button>
                <a-button @click="handleReset">重置</a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card :bordered="false" class="mb-4">
      <template #title>
        <a-space>
          <a-radio-group v-model:value="reportType" @change="handleTypeChange">
            <a-radio-button value="ORDER">订单报表</a-radio-button>
            <a-radio-button value="DEVICE">设备报表</a-radio-button>
            <a-radio-button value="USER">用户报表</a-radio-button>
            <a-radio-button value="FINANCE">财务报表</a-radio-button>
          </a-radio-group>
          <a-divider type="vertical" />
          <a-button type="link" @click="handleExport">导出Excel</a-button>
          <a-button type="link" @click="handleExportPdf">导出PDF</a-button>
          <a-button type="link" @click="handleSetAlert">设置预警</a-button>
        </a-space>
      </template>

      <a-table
        v-if="reportType === 'ORDER'"
        :columns="orderColumns"
        :data-source="orderData"
        :pagination="pagination"
        :scroll="{ x: 1500 }"
        size="small"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'date'">
            <strong>{{ record.date }}</strong>
          </template>
          <template v-else-if="column.key === 'amount'">
            <span class="text-primary">¥{{ record.amount.toLocaleString() }}</span>
          </template>
          <template v-else-if="column.key === 'trend'">
            <a-tag :color="record.trend >= 0 ? 'green' : 'red'">
              {{ record.trend >= 0 ? '+' : '' }}{{ record.trend }}%
            </a-tag>
          </template>
        </template>
      </a-table>

      <a-table
        v-if="reportType === 'DEVICE'"
        :columns="deviceColumns"
        :data-source="deviceData"
        :pagination="pagination"
        :scroll="{ x: 1500 }"
        size="small"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'date'">
            <strong>{{ record.date }}</strong>
          </template>
          <template v-else-if="column.key === 'onlineRate'">
            <a-progress :percent="record.onlineRate" :stroke-color="record.onlineRate >= 90 ? '#52c41a' : '#faad14'" size="small" :show-info="false" />
            <span class="ml-2">{{ record.onlineRate }}%</span>
          </template>
          <template v-else-if="column.key === 'faultRate'">
            <a-tag :color="record.faultRate > 5 ? 'red' : 'green'">{{ record.faultRate }}%</a-tag>
          </template>
        </template>
      </a-table>

      <a-table
        v-if="reportType === 'USER'"
        :columns="userColumns"
        :data-source="userData"
        :pagination="pagination"
        :scroll="{ x: 1500 }"
        size="small"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'date'">
            <strong>{{ record.date }}</strong>
          </template>
          <template v-else-if="column.key === 'retention'">
            <a-progress :percent="record.retention" :stroke-color="record.retention >= 50 ? '#52c41a' : '#faad14'" size="small" :show-info="false" />
            <span class="ml-2">{{ record.retention }}%</span>
          </template>
        </template>
      </a-table>

      <a-table
        v-if="reportType === 'FINANCE'"
        :columns="financeColumns"
        :data-source="financeData"
        :pagination="pagination"
        :scroll="{ x: 1500 }"
        size="small"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'date'">
            <strong>{{ record.date }}</strong>
          </template>
          <template v-else-if="column.key === 'income'">
            <span class="text-success">¥{{ record.income.toLocaleString() }}</span>
          </template>
          <template v-else-if="column.key === 'expense'">
            <span class="text-danger">¥{{ record.expense.toLocaleString() }}</span>
          </template>
          <template v-else-if="column.key === 'profit'">
            <span :class="record.profit >= 0 ? 'text-success' : 'text-danger'">
              ¥{{ record.profit.toLocaleString() }}
            </span>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="设置预警指标" v-model:visible="alertVisible" @ok="handleSaveAlert" width="500px">
      <a-form layout="vertical">
        <a-form-item label="预警指标">
          <a-select v-model:value="alertForm.metric" placeholder="请选择指标">
            <a-select-option value="orderDecline">订单量下降</a-select-option>
            <a-select-option value="revenueDecline">营收下降</a-select-option>
            <a-select-option value="deviceFault">设备故障率</a-select-option>
            <a-select-option value="userChurn">用户流失</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="预警阈值">
          <a-input-number v-model:value="alertForm.threshold" :min="0" :max="100" style="width: 100%" />
          <span class="form-tip">当指标变化超过此值时触发预警</span>
        </a-form-item>
        <a-form-item label="通知方式">
          <a-checkbox-group v-model:value="alertForm.channels">
            <a-checkbox value="sms">短信</a-checkbox>
            <a-checkbox value="email">邮件</a-checkbox>
            <a-checkbox value="app">APP推送</a-checkbox>
          </a-checkbox-group>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const reportType = ref('ORDER')
const alertVisible = ref(false)

const searchForm = reactive({
  reportType: undefined,
  brandId: undefined,
  dateRange: null,
})

const alertForm = reactive({
  metric: undefined,
  threshold: 10,
  channels: ['app'],
})

const brandList = ref([
  { id: 1, name: '速换宝' },
  { id: 2, name: '易换电' },
  { id: 3, name: '快换通' },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 7,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const orderColumns = [
  { title: '日期', dataIndex: 'date', key: 'date', width: 120, fixed: 'left' },
  { title: '订单数', dataIndex: 'orders', key: 'orders', width: 100 },
  { title: '订单金额', dataIndex: 'amount', key: 'amount', width: 120 },
  { title: '换电次数', dataIndex: 'swaps', key: 'swaps', width: 100 },
  { title: '退款数', dataIndex: 'refunds', key: 'refunds', width: 80 },
  { title: '退款金额', dataIndex: 'refundAmount', key: 'refundAmount', width: 100 },
  { title: '日环比', dataIndex: 'trend', key: 'trend', width: 80 },
]

const orderData = ref([
  { date: '2026-05-01', orders: 10230, amount: 112530, swaps: 25180, refunds: 23, refundAmount: 345, trend: 5.2 },
  { date: '2026-05-02', orders: 10890, amount: 119790, swaps: 26790, refunds: 25, refundAmount: 380, trend: 6.5 },
  { date: '2026-05-03', orders: 11250, amount: 123750, swaps: 27650, refunds: 28, refundAmount: 420, trend: 3.3 },
  { date: '2026-05-04', orders: 10580, amount: 116380, swaps: 26040, refunds: 20, refundAmount: 300, trend: -5.9 },
  { date: '2026-05-05', orders: 11520, amount: 125680, swaps: 28560, refunds: 30, refundAmount: 450, trend: 8.9 },
  { date: '2026-05-06', orders: 11890, amount: 130790, swaps: 29240, refunds: 32, refundAmount: 480, trend: 3.2 },
  { date: '2026-05-07', orders: 12345, amount: 134560, swaps: 30380, refunds: 35, refundAmount: 525, trend: 3.8 },
])

const deviceColumns = [
  { title: '日期', dataIndex: 'date', key: 'date', width: 120, fixed: 'left' },
  { title: '设备总数', dataIndex: 'total', key: 'total', width: 100 },
  { title: '在线数', dataIndex: 'online', key: 'online', width: 80 },
  { title: '离线数', dataIndex: 'offline', key: 'offline', width: 80 },
  { title: '故障数', dataIndex: 'fault', key: 'fault', width: 80 },
  { title: '在线率', dataIndex: 'onlineRate', key: 'onlineRate', width: 150 },
  { title: '故障率', dataIndex: 'faultRate', key: 'faultRate', width: 80 },
]

const deviceData = ref([
  { date: '2026-05-01', total: 9856, online: 8560, offline: 892, fault: 404, onlineRate: 87, faultRate: 4.1 },
  { date: '2026-05-02', total: 9980, online: 8720, offline: 856, fault: 404, onlineRate: 87, faultRate: 4.0 },
  { date: '2026-05-03', total: 10120, online: 8920, offline: 820, fault: 380, onlineRate: 88, faultRate: 3.8 },
  { date: '2026-05-04', total: 10250, online: 9080, offline: 790, fault: 380, onlineRate: 89, faultRate: 3.7 },
  { date: '2026-05-05', total: 10420, online: 9256, offline: 784, fault: 380, onlineRate: 89, faultRate: 3.6 },
  { date: '2026-05-06', total: 10580, online: 9456, offline: 780, fault: 344, onlineRate: 89, faultRate: 3.3 },
  { date: '2026-05-07', total: 10528, online: 8956, offline: 892, fault: 680, onlineRate: 85, faultRate: 6.5 },
])

const userColumns = [
  { title: '日期', dataIndex: 'date', key: 'date', width: 120, fixed: 'left' },
  { title: '新增用户', dataIndex: 'newUsers', key: 'newUsers', width: 100 },
  { title: '活跃用户', dataIndex: 'activeUsers', key: 'activeUsers', width: 100 },
  { title: '新增会员', dataIndex: 'newMembers', key: 'newMembers', width: 100 },
  { title: '充值用户', dataIndex: 'rechargeUsers', key: 'rechargeUsers', width: 100 },
  { title: '次留率', dataIndex: 'retention', key: 'retention', width: 150 },
]

const userData = ref([
  { date: '2026-05-01', newUsers: 856, activeUsers: 45230, newMembers: 128, rechargeUsers: 1256, retention: 65 },
  { date: '2026-05-02', newUsers: 924, activeUsers: 46890, newMembers: 145, rechargeUsers: 1380, retention: 68 },
  { date: '2026-05-03', newUsers: 1024, activeUsers: 48560, newMembers: 156, rechargeUsers: 1520, retention: 70 },
  { date: '2026-05-04', newUsers: 768, activeUsers: 46230, newMembers: 98, rechargeUsers: 1180, retention: 62 },
  { date: '2026-05-05', newUsers: 1156, activeUsers: 50120, newMembers: 178, rechargeUsers: 1680, retention: 72 },
  { date: '2026-05-06', newUsers: 1280, activeUsers: 53280, newMembers: 198, rechargeUsers: 1820, retention: 75 },
  { date: '2026-05-07', newUsers: 1395, activeUsers: 56892, newMembers: 215, rechargeUsers: 1980, retention: 78 },
])

const financeColumns = [
  { title: '日期', dataIndex: 'date', key: 'date', width: 120, fixed: 'left' },
  { title: '总收入', dataIndex: 'income', key: 'income', width: 120 },
  { title: '总支出', dataIndex: 'expense', key: 'expense', width: 120 },
  { title: '净利润', dataIndex: 'profit', key: 'profit', width: 120 },
  { title: '平台分账', dataIndex: 'platformShare', key: 'platformShare', width: 100 },
  { title: '品牌分账', dataIndex: 'brandShare', key: 'brandShare', width: 100 },
  { title: '退款支出', dataIndex: 'refund', key: 'refund', width: 100 },
]

const financeData = ref([
  { date: '2026-05-01', income: 112530, expense: 89650, profit: 22880, platformShare: 11253, brandShare: 89653, refund: 345 },
  { date: '2026-05-02', income: 119790, expense: 95832, profit: 23958, platformShare: 11979, brandShare: 95832, refund: 380 },
  { date: '2026-05-03', income: 123750, expense: 99000, profit: 24750, platformShare: 12375, brandShare: 99000, refund: 420 },
  { date: '2026-05-04', income: 116380, expense: 93104, profit: 23276, platformShare: 11638, brandShare: 93104, refund: 300 },
  { date: '2026-05-05', income: 125680, expense: 100544, profit: 25136, platformShare: 12568, brandShare: 100544, refund: 450 },
  { date: '2026-05-06', income: 130790, expense: 104632, profit: 26158, platformShare: 13079, brandShare: 104632, refund: 480 },
  { date: '2026-05-07', income: 134560, expense: 107648, profit: 26912, platformShare: 13456, brandShare: 107648, refund: 525 },
])

const handleSearch = () => message.info('查询功能')
const handleReset = () => {
  searchForm.reportType = undefined
  searchForm.brandId = undefined
  searchForm.dateRange = null
}
const handleTypeChange = () => {}
const handleExport = () => message.success('导出Excel成功')
const handleExportPdf = () => message.success('导出PDF成功')
const handleSetAlert = () => { alertVisible.value = true }
const handleSaveAlert = () => { message.success('预警设置成功'); alertVisible.value = false }
</script>

<style scoped>
.text-primary {
  color: #1890ff;
  font-weight: 500;
}
.text-success {
  color: #52c41a;
  font-weight: 500;
}
.text-danger {
  color: #ff4d4f;
  font-weight: 500;
}
.form-tip {
  display: block;
  color: #999;
  font-size: 12px;
  margin-top: 4px;
}
.ml-2 {
  margin-left: 8px;
}
.mb-4 {
  margin-bottom: 16px;
}
</style>
