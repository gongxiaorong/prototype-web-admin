<template>
  <div class="page-container p-5">
    <a-card title="发票统计" :bordered="false" class="mb-4">
      <a-row :gutter="16">
        <a-col :xs="24" :sm="6">
          <a-card hoverable>
            <a-statistic title="可开票金额" :value="stats.availableAmount" prefix="¥" :precision="2" />
          </a-card>
        </a-col>
        <a-col :xs="24" :sm="6">
          <a-card hoverable>
            <a-statistic title="待审核金额" :value="stats.pendingAmount" prefix="¥" :precision="2" :value-style="{ color: '#faad14' }" />
          </a-card>
        </a-col>
        <a-col :xs="24" :sm="6">
          <a-card hoverable>
            <a-statistic title="本月已开票" :value="stats.monthIssued" prefix="¥" :precision="2" :value-style="{ color: '#52c41a' }" />
          </a-card>
        </a-col>
        <a-col :xs="24" :sm="6">
          <a-card hoverable>
            <a-statistic title="待审核笔数" :value="stats.pendingCount" />
          </a-card>
        </a-col>
      </a-row>
    </a-card>

    <a-card title="发票管理" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="发票类型">
              <a-select v-model:value="searchForm.invoiceType" placeholder="请选择发票类型" allow-clear>
                <a-select-option value="VAT_SPECIAL">增值税专票</a-select-option>
                <a-select-option value="VAT_NORMAL">增值税普票</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="PENDING">待审核</a-select-option>
                <a-select-option value="APPROVED">已开票</a-select-option>
                <a-select-option value="REJECTED">已拒绝</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary" @click="handleSearch">查询</a-button>
              <a-button @click="handleReset">重置</a-button>
              <a-button @click="handleExport">导出</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card :bordered="false">
      <div class="flex justify-end mb-4">
        <a-button type="primary" @click="handleApply">申请开票</a-button>
      </div>
      <a-table :columns="columns" :data-source="invoiceList" :loading="loading" :pagination="pagination" :scroll="{ x: 1200 }" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'invoiceNo'">
            <a-button size="small" @click="handleViewDetail(record)">{{ record.invoiceNo }}</a-button>
          </template>
          <template v-else-if="column.key === 'invoiceType'">
            <a-tag :color="record.invoiceType === 'VAT_SPECIAL' ? 'blue' : 'green'">
              {{ getInvoiceTypeText(record.invoiceType) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-badge :status="getStatusBadge(record.status)" :text="getStatusText(record.status)" />
          </template>
          <template v-else-if="column.key === 'amount'">
            <span class="text-primary">{{ record.amount.toFixed(2) }}</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a @click="handleViewDetail(record)">详情</a>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="发票详情" v-model:visible="detailVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentInvoice">
        <a-descriptions-item label="发票编号" :span="2">{{ currentInvoice.invoiceNo }}</a-descriptions-item>
        <a-descriptions-item label="发票类型">
          <a-tag :color="currentInvoice.invoiceType === 'VAT_SPECIAL' ? 'blue' : 'green'">
            {{ getInvoiceTypeText(currentInvoice.invoiceType) }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-badge :status="getStatusBadge(currentInvoice.status)" :text="getStatusText(currentInvoice.status)" />
        </a-descriptions-item>
        <a-descriptions-item label="开票金额">{{ currentInvoice.amount.toFixed(2) }}</a-descriptions-item>
        <a-descriptions-item label="税率">{{ currentInvoice.taxRate }}%</a-descriptions-item>
        <a-descriptions-item label="申请人">{{ currentInvoice.applicantName }}</a-descriptions-item>
        <a-descriptions-item label="税号">{{ currentInvoice.taxNo }}</a-descriptions-item>
        <a-descriptions-item label="申请时间">{{ currentInvoice.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="申请开票" v-model:visible="applyVisible" @ok="handleSubmitApply" :confirm-loading="confirmLoading" width="600px">
      <a-form layout="vertical">
        <a-form-item label="发票类型" required>
          <a-select v-model:value="applyForm.invoiceType" placeholder="请选择发票类型">
            <a-select-option value="VAT_SPECIAL">增值税专票</a-select-option>
            <a-select-option value="VAT_NORMAL">增值税普票</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="开票金额" required>
          <a-input-number v-model:value="applyForm.amount" :min="0" :precision="2" style="width: 100%" placeholder="请输入开票金额" />
        </a-form-item>
        <a-form-item label="申请人">
          <a-input v-model:value="applyForm.applicantName" placeholder="请输入申请人" />
        </a-form-item>
        <a-form-item label="税号">
          <a-input v-model:value="applyForm.taxNo" placeholder="请输入税号" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const loading = ref(false)
const detailVisible = ref(false)
const applyVisible = ref(false)
const confirmLoading = ref(false)
const currentInvoice = ref(null)

const searchForm = reactive({ invoiceType: undefined, status: undefined })

const applyForm = reactive({ invoiceType: undefined, amount: null, applicantName: '', taxNo: '' })

const stats = ref({ availableAmount: 568000.00, pendingAmount: 50000.00, monthIssued: 89200.00, pendingCount: 2 })

const columns = [
  { title: '发票编号', dataIndex: 'invoiceNo', key: 'invoiceNo', width: 160, fixed: 'left' },
  { title: '发票类型', dataIndex: 'invoiceType', key: 'invoiceType', width: 130 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '开票金额', dataIndex: 'amount', key: 'amount', width: 120 },
  { title: '税率', dataIndex: 'taxRate', key: 'taxRate', width: 80 },
  { title: '申请人', dataIndex: 'applicantName', key: 'applicantName', width: 100 },
  { title: '税号', dataIndex: 'taxNo', key: 'taxNo', width: 180 },
  { title: '申请时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' },
]

const invoiceList = ref([
  { id: 1, invoiceNo: 'FP20260507001', invoiceType: 'VAT_SPECIAL', status: 'PENDING', amount: 50000.00, taxRate: 13, applicantName: '张三', taxNo: '91110000123456789X', createTime: '2026-05-07 10:30:00' },
  { id: 2, invoiceNo: 'FP20260506001', invoiceType: 'VAT_SPECIAL', status: 'APPROVED', amount: 80000.00, taxRate: 13, applicantName: '李四', taxNo: '91110000123456789X', createTime: '2026-05-06 10:20:00' },
])

const pagination = ref({ current: 1, pageSize: 10, total: 2, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'], showTotal: (total) => `共${total}条` })

const getInvoiceTypeText = (type) => ({ VAT_SPECIAL: '增值税专票', VAT_NORMAL: '增值税普票' }[type] || type)
const getStatusBadge = (status) => ({ PENDING: 'warning', APPROVED: 'success', REJECTED: 'error' }[status] || 'default')
const getStatusText = (status) => ({ PENDING: '待审核', APPROVED: '已开票', REJECTED: '已拒绝' }[status] || status)

const handleSearch = () => message.info('查询功能')
const handleReset = () => { searchForm.invoiceType = undefined; searchForm.status = undefined }
const handleExport = () => message.success('导出成功')
const handleViewDetail = (record) => { currentInvoice.value = record; detailVisible.value = true }
const handleApply = () => { applyForm.invoiceType = undefined; applyForm.amount = null; applyForm.applicantName = ''; applyForm.taxNo = ''; applyVisible.value = true }
const handleSubmitApply = () => { if (!applyForm.invoiceType || !applyForm.amount) { message.warning('请填写完整信息'); return }; confirmLoading.value = true; setTimeout(() => { confirmLoading.value = false; applyVisible.value = false; message.success('申请成功') }, 1000) }
</script>

<style scoped>
.text-primary { color: #1890ff; font-weight: 500; }
.mb-4 { margin-bottom: 16px; }
</style>
