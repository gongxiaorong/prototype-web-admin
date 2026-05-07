<template>
  <div class="page-container p-5">
    <a-card :bordered="false" class="mb-4">
      <a-form layout="inline" :model="searchForm">
        <a-row :gutter="16" style="width: 100%">
          <a-col :span="6">
            <a-form-item label="清算批次">
              <a-input v-model:value="searchForm.batchNo" placeholder="请输入批次号" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="清算状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="PENDING">待清算</a-select-option>
                <a-select-option value="PROCESSING">清算中</a-select-option>
                <a-select-option value="COMPLETED">已完成</a-select-option>
                <a-select-option value="FAILED">失败</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="清算日期">
              <a-range-picker v-model:value="searchForm.dateRange" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="4">
            <a-form-item>
              <a-space>
                <a-button type="primary" @click="handleSearch">搜索</a-button>
                <a-button @click="handleReset">重置</a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-row :gutter="16" class="mb-4">
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="待清算金额" :value="stats.pendingAmount" prefix="¥" :precision="2" :value-style="{ color: '#faad14' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="本月已清算" :value="stats.monthSettled" prefix="¥" :precision="2" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="跨品牌订单数" :value="stats.crossBrandOrders" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="清算笔数" :value="stats.settlementCount" suffix="笔" />
        </a-card>
      </a-col>
    </a-row>

    <a-card :bordered="false">
      <template #title>
        <a-space>
          <span>跨品牌订单清算列表</span>
          <a-divider type="vertical" />
          <a-button type="link" size="small" @click="handleCreateSettlement">发起清算</a-button>
          <a-button type="link" size="small" @click="handleExport">导出报表</a-button>
        </a-space>
      </template>

      <a-table
        :columns="columns"
        :data-source="settlementList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1500 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'batchNo'">
            <a @click="handleViewDetail(record)">{{ record.batchNo }}</a>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'totalAmount'">
            <span class="text-primary">¥{{ record.totalAmount.toFixed(2) }}</span>
          </template>
          <template v-else-if="column.key === 'platformAmount'">
            ¥{{ record.platformAmount.toFixed(2) }}
          </template>
          <template v-else-if="column.key === 'brandAmount'">
            ¥{{ record.brandAmount.toFixed(2) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
              <a-divider type="vertical" />
              <a @click="handleReconcile(record)" v-if="record.status === 'COMPLETED'">对账</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="清算详情" v-model:visible="detailVisible" :footer="null" width="800px">
      <a-descriptions :column="2" bordered v-if="currentSettlement">
        <a-descriptions-item label="清算批次" :span="2">{{ currentSettlement.batchNo }}</a-descriptions-item>
        <a-descriptions-item label="清算日期">{{ currentSettlement.settlementDate }}</a-descriptions-item>
        <a-descriptions-item label="清算状态">
          <a-tag :color="getStatusColor(currentSettlement.status)">{{ getStatusText(currentSettlement.status) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="订单总数">{{ currentSettlement.orderCount }}</a-descriptions-item>
        <a-descriptions-item label="跨品牌订单">{{ currentSettlement.crossBrandCount }}</a-descriptions-item>
        <a-descriptions-item label="清算总额">¥{{ currentSettlement.totalAmount.toFixed(2) }}</a-descriptions-item>
        <a-descriptions-item label="平台收益">¥{{ currentSettlement.platformAmount.toFixed(2) }}</a-descriptions-item>
        <a-descriptions-item label="品牌收益">¥{{ currentSettlement.brandAmount.toFixed(2) }}</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ currentSettlement.createTime }}</a-descriptions-item>
        <a-descriptions-item label="完成时间">{{ currentSettlement.completeTime || '-' }}</a-descriptions-item>
      </a-descriptions>

      <a-divider>品牌分账明细</a-divider>

      <a-table
        :columns="brandColumns"
        :data-source="currentSettlement?.brandDetails || []"
        :pagination="false"
        size="small"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'amount'">
            <span class="text-primary">¥{{ record.amount.toFixed(2) }}</span>
          </template>
        </template>
      </a-table>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const loading = ref(false)
const detailVisible = ref(false)
const currentSettlement = ref(null)

const searchForm = reactive({
  batchNo: '',
  status: undefined,
  dateRange: null,
})

const stats = ref({
  pendingAmount: 125680.00,
  monthSettled: 892340.00,
  crossBrandOrders: 5623,
  settlementCount: 128,
})

const columns = [
  { title: '清算批次', dataIndex: 'batchNo', key: 'batchNo', width: 160, fixed: 'left' },
  { title: '清算日期', dataIndex: 'settlementDate', key: 'settlementDate', width: 120 },
  { title: '订单总数', dataIndex: 'orderCount', key: 'orderCount', width: 100 },
  { title: '跨品牌订单', dataIndex: 'crossBrandCount', key: 'crossBrandCount', width: 110 },
  { title: '清算总额', dataIndex: 'totalAmount', key: 'totalAmount', width: 120 },
  { title: '平台收益', dataIndex: 'platformAmount', key: 'platformAmount', width: 120 },
  { title: '品牌收益', dataIndex: 'brandAmount', key: 'brandAmount', width: 120 },
  { title: '清算状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const brandColumns = [
  { title: '品牌名称', dataIndex: 'brandName', key: 'brandName', width: 150 },
  { title: '分账金额', dataIndex: 'amount', key: 'amount', width: 120 },
  { title: '分账比例', dataIndex: 'ratio', key: 'ratio', width: 100 },
  { title: '订单数', dataIndex: 'orderCount', key: 'orderCount', width: 80 },
]

const settlementList = ref([
  { id: 1, batchNo: 'CL20260507001', settlementDate: '2026-05-07', orderCount: 1234, crossBrandCount: 156, totalAmount: 125680.00, platformAmount: 12568.00, brandAmount: 113112.00, status: 'PENDING', createTime: '2026-05-07 10:00:00', completeTime: null, brandDetails: [{ brandName: '速换宝', amount: 50272.00, ratio: '40%', orderCount: 62 }, { brandName: '易换电', amount: 37668.00, ratio: '30%', orderCount: 48 }, { brandName: '快换通', amount: 25172.00, ratio: '20%', orderCount: 46 }] },
  { id: 2, batchNo: 'CL20260506001', settlementDate: '2026-05-06', orderCount: 1456, crossBrandCount: 178, totalAmount: 134560.00, platformAmount: 13456.00, brandAmount: 121104.00, status: 'COMPLETED', createTime: '2026-05-06 10:00:00', completeTime: '2026-05-06 12:30:00', brandDetails: [{ brandName: '速换宝', amount: 53824.00, ratio: '40%', orderCount: 72 }, { brandName: '易换电', amount: 40368.00, ratio: '30%', orderCount: 56 }, { brandName: '快换通', amount: 26912.00, ratio: '20%', orderCount: 50 }] },
  { id: 3, batchNo: 'CL20260505001', settlementDate: '2026-05-05', orderCount: 1389, crossBrandCount: 165, totalAmount: 128900.00, platformAmount: 12890.00, brandAmount: 116010.00, status: 'COMPLETED', createTime: '2026-05-05 10:00:00', completeTime: '2026-05-05 12:15:00', brandDetails: [] },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 3,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const getStatusColor = (status) => ({ PENDING: 'orange', PROCESSING: 'blue', COMPLETED: 'green', FAILED: 'red' }[status] || 'default')
const getStatusText = (status) => ({ PENDING: '待清算', PROCESSING: '清算中', COMPLETED: '已完成', FAILED: '失败' }[status] || status)

const handleSearch = () => message.info('搜索功能')
const handleReset = () => {
  searchForm.batchNo = ''
  searchForm.status = undefined
  searchForm.dateRange = null
}
const handleCreateSettlement = () => message.info('发起清算')
const handleExport = () => message.success('导出成功')
const handleViewDetail = (record) => { currentSettlement.value = record; detailVisible.value = true }
const handleReconcile = (record) => message.info(`对账: ${record.batchNo}`)
</script>

<style scoped>
.text-primary {
  color: #1890ff;
  font-weight: 500;
}
.mb-4 {
  margin-bottom: 16px;
}
</style>
