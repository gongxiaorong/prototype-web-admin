<template>
  <div class="page-container p-5">
    <a-card :bordered="false" class="mb-4">
      <a-form layout="inline" :model="searchForm">
        <a-row :gutter="16" style="width: 100%">
          <a-col :span="6">
            <a-form-item label="申请主体">
              <a-input v-model:value="searchForm.applicantName" placeholder="请输入申请主体" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="发票类型">
              <a-select v-model:value="searchForm.invoiceType" placeholder="请选择类型" allow-clear>
                <a-select-option value="VAT_SPECIAL">增值税专用发票</a-select-option>
                <a-select-option value="VAT_NORMAL">增值税普通发票</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="审核状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="PENDING">待审核</a-select-option>
                <a-select-option value="APPROVED">已通过</a-select-option>
                <a-select-option value="REJECTED">已驳回</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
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
          <a-statistic title="待开票金额" :value="stats.pendingAmount" prefix="¥" :precision="2" :value-style="{ color: '#faad14' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="本月已开票" :value="stats.monthIssued" prefix="¥" :precision="2" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="待审核申请" :value="stats.pendingCount" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="累计开票金额" :value="stats.totalIssued" prefix="¥" :precision="2" />
        </a-card>
      </a-col>
    </a-row>

    <a-card :bordered="false">
      <template #title>
        <a-space>
          <span>发票申请列表</span>
          <a-divider type="vertical" />
          <a-button type="link" size="small" @click="handleCreate">新增平台发票</a-button>
          <a-button type="link" size="small" @click="handleExport">导出</a-button>
        </a-space>
      </template>

      <a-table
        :columns="columns"
        :data-source="invoiceList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1500 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'invoiceNo'">
            <a @click="handleViewDetail(record)">{{ record.invoiceNo }}</a>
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
            <span class="text-primary">¥{{ record.amount.toFixed(2) }}</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
              <a-divider type="vertical" />
              <a @click="handleApprove(record)" v-if="record.status === 'PENDING'">审核</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="发票详情" v-model:visible="detailVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentInvoice">
        <a-descriptions-item label="发票单号" :span="2">{{ currentInvoice.invoiceNo }}</a-descriptions-item>
        <a-descriptions-item label="发票类型">
          <a-tag :color="currentInvoice.invoiceType === 'VAT_SPECIAL' ? 'blue' : 'green'">
            {{ getInvoiceTypeText(currentInvoice.invoiceType) }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="审核状态">
          <a-badge :status="getStatusBadge(currentInvoice.status)" :text="getStatusText(currentInvoice.status)" />
        </a-descriptions-item>
        <a-descriptions-item label="发票金额">¥{{ currentInvoice.amount.toFixed(2) }}</a-descriptions-item>
        <a-descriptions-item label="税率">{{ currentInvoice.taxRate }}%</a-descriptions-item>
        <a-descriptions-item label="税额">¥{{ currentInvoice.taxAmount.toFixed(2) }}</a-descriptions-item>
        <a-descriptions-item label="不含税金额">¥{{ currentInvoice.exTaxAmount.toFixed(2) }}</a-descriptions-item>
        <a-descriptions-item label="申请主体">{{ currentInvoice.applicantName }}</a-descriptions-item>
        <a-descriptions-item label="税号">{{ currentInvoice.taxNo }}</a-descriptions-item>
        <a-descriptions-item label="开户银行">{{ currentInvoice.bankName }}</a-descriptions-item>
        <a-descriptions-item label="银行账号">{{ currentInvoice.bankAccount }}</a-descriptions-item>
        <a-descriptions-item label="联系电话">{{ currentInvoice.phone }}</a-descriptions-item>
        <a-descriptions-item label="发票内容" :span="2">{{ currentInvoice.content }}</a-descriptions-item>
        <a-descriptions-item label="申请时间">{{ currentInvoice.createTime }}</a-descriptions-item>
        <a-descriptions-item label="审核时间">{{ currentInvoice.approveTime || '-' }}</a-descriptions-item>
        <a-descriptions-item label="审核备注" :span="2">{{ currentInvoice.approveRemark || '-' }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="审核发票" v-model:visible="approveVisible" @ok="handleSubmitApprove" :confirm-loading="confirmLoading" width="500px">
      <a-form layout="vertical">
        <a-form-item label="审核结果">
          <a-radio-group v-model:value="approveForm.status">
            <a-radio value="APPROVED">通过</a-radio>
            <a-radio value="REJECTED">驳回</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="开票备注">
          <a-textarea v-model:value="approveForm.remark" :rows="4" placeholder="请输入审核备注" />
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
const approveVisible = ref(false)
const confirmLoading = ref(false)
const currentInvoice = ref(null)

const searchForm = reactive({
  applicantName: '',
  invoiceType: undefined,
  status: undefined,
})

const approveForm = reactive({
  status: 'APPROVED',
  remark: '',
})

const stats = ref({
  pendingAmount: 568000.00,
  monthIssued: 892000.00,
  pendingCount: 12,
  totalIssued: 5680000.00,
})

const columns = [
  { title: '发票单号', dataIndex: 'invoiceNo', key: 'invoiceNo', width: 160, fixed: 'left' },
  { title: '发票类型', dataIndex: 'invoiceType', key: 'invoiceType', width: 130 },
  { title: '审核状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '发票金额', dataIndex: 'amount', key: 'amount', width: 120 },
  { title: '税率', dataIndex: 'taxRate', key: 'taxRate', width: 80 },
  { title: '税额', dataIndex: 'taxAmount', key: 'taxAmount', width: 100 },
  { title: '申请主体', dataIndex: 'applicantName', key: 'applicantName', width: 180 },
  { title: '税号', dataIndex: 'taxNo', key: 'taxNo', width: 180 },
  { title: '联系电话', dataIndex: 'phone', key: 'phone', width: 120 },
  { title: '申请时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const invoiceList = ref([
  { id: 1, invoiceNo: 'FP20260507001', invoiceType: 'VAT_SPECIAL', status: 'PENDING', amount: 50000.00, taxRate: 13, taxAmount: 6500.00, exTaxAmount: 43500.00, applicantName: '速换宝科技有限公司', taxNo: '91110000123456789X', bankName: '中国工商银行', bankAccount: '6222021234567890', phone: '13800138001', content: '换电服务费', createTime: '2026-05-07 10:30:00', approveTime: null, approveRemark: null },
  { id: 2, invoiceNo: 'FP20260507002', invoiceType: 'VAT_NORMAL', status: 'PENDING', amount: 30000.00, taxRate: 6, taxAmount: 1800.00, exTaxAmount: 28200.00, applicantName: '易换电网购网络有限公司', taxNo: '9111000023456789X', bankName: '中国建设银行', bankAccount: '6222021234567891', phone: '13800138002', content: '技术服务费', createTime: '2026-05-07 10:25:00', approveTime: null, approveRemark: null },
  { id: 3, invoiceNo: 'FP20260506001', invoiceType: 'VAT_SPECIAL', status: 'APPROVED', amount: 80000.00, taxRate: 13, taxAmount: 10400.00, exTaxAmount: 69600.00, applicantName: '速换宝科技有限公司', taxNo: '91110000123456789X', bankName: '中国工商银行', bankAccount: '6222021234567890', phone: '13800138001', content: '换电服务费', createTime: '2026-05-06 10:20:00', approveTime: '2026-05-06 14:30:00', approveRemark: '审核通过' },
  { id: 4, invoiceNo: 'FP20260506002', invoiceType: 'VAT_NORMAL', status: 'REJECTED', amount: 20000.00, taxRate: 6, taxAmount: 1200.00, exTaxAmount: 18800.00, applicantName: '快换通科技有限公司', taxNo: '911100003456789X', bankName: '招商银行', bankAccount: '6222021234567892', phone: '13800138003', content: '信息服务费', createTime: '2026-05-06 10:15:00', approveTime: '2026-05-06 11:00:00', approveRemark: '发票内容与实际业务不符' },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 4,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const getInvoiceTypeText = (type) => ({ VAT_SPECIAL: '增值税专用发票', VAT_NORMAL: '增值税普通发票' }[type] || type)
const getStatusBadge = (status) => ({ PENDING: 'warning', APPROVED: 'success', REJECTED: 'error' }[status] || 'default')
const getStatusText = (status) => ({ PENDING: '待审核', APPROVED: '已通过', REJECTED: '已驳回' }[status] || status)

const handleSearch = () => message.info('搜索功能')
const handleReset = () => {
  searchForm.applicantName = ''
  searchForm.invoiceType = undefined
  searchForm.status = undefined
}
const handleExport = () => message.success('导出成功')
const handleCreate = () => message.info('新增平台发票')
const handleViewDetail = (record) => { currentInvoice.value = record; detailVisible.value = true }
const handleApprove = (record) => {
  currentInvoice.value = record
  approveForm.status = 'APPROVED'
  approveForm.remark = ''
  approveVisible.value = true
}
const handleSubmitApprove = () => {
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    approveVisible.value = false
    message.success('审核提交成功')
  }, 1000)
}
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
