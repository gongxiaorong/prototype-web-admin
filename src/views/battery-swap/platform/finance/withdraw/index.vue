<template>
  <div class="page-container p-5">
    <a-card :bordered="false" class="mb-4">
      <a-form layout="inline" :model="searchForm">
        <a-row :gutter="16" style="width: 100%">
          <a-col :span="6">
            <a-form-item label="品牌">
              <a-select v-model:value="searchForm.brandId" placeholder="请选择品牌" allow-clear show-search>
                <a-select-option v-for="brand in brandList" :key="brand.id" :value="brand.id">
                  {{ brand.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="结算状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="PENDING">待审核</a-select-option>
                <a-select-option value="APPROVED">已通过</a-select-option>
                <a-select-option value="REJECTED">已驳回</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="申请时间">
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
          <a-statistic title="待审核金额" :value="stats.pendingAmount" prefix="¥" :precision="2" :value-style="{ color: '#faad14' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="本月已结算" :value="stats.monthSettled" prefix="¥" :precision="2" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="待审核笔数" :value="stats.pendingCount" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="累计结算金额" :value="stats.totalSettled" prefix="¥" :precision="2" />
        </a-card>
      </a-col>
    </a-row>

    <a-card :bordered="false">
      <template #title>
        <a-space>
          <span>提现申请列表</span>
          <a-divider type="vertical" />
          <a-button type="link" size="small" @click="handleBatchApprove">批量审核</a-button>
          <a-button type="link" size="small" @click="handleExport">导出</a-button>
        </a-space>
      </template>

      <a-table
        :columns="columns"
        :data-source="withdrawList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1500 }"
        :row-selection="{ selectedRowKeys, onChange: onSelectChange }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'withdrawNo'">
            <a @click="handleViewDetail(record)">{{ record.withdrawNo }}</a>
          </template>
          <template v-else-if="column.key === 'type'">
            <a-tag :color="getTypeColor(record.type)">{{ getTypeText(record.type) }}</a-tag>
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

    <a-modal title="提现详情" v-model:visible="detailVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentWithdraw">
        <a-descriptions-item label="提现单号" :span="2">{{ currentWithdraw.withdrawNo }}</a-descriptions-item>
        <a-descriptions-item label="申请类型">
          <a-tag :color="getTypeColor(currentWithdraw.type)">{{ getTypeText(currentWithdraw.type) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="申请状态">
          <a-badge :status="getStatusBadge(currentWithdraw.status)" :text="getStatusText(currentWithdraw.status)" />
        </a-descriptions-item>
        <a-descriptions-item label="申请金额">¥{{ currentWithdraw.amount.toFixed(2) }}</a-descriptions-item>
        <a-descriptions-item label="实际到账">¥{{ currentWithdraw.actualAmount.toFixed(2) }}</a-descriptions-item>
        <a-descriptions-item label="账户名称">{{ currentWithdraw.accountName }}</a-descriptions-item>
        <a-descriptions-item label="账户号码">{{ currentWithdraw.accountNo }}</a-descriptions-item>
        <a-descriptions-item label="开户银行">{{ currentWithdraw.bankName }}</a-descriptions-item>
        <a-descriptions-item label="申请主体">{{ currentWithdraw.applicantName }}</a-descriptions-item>
        <a-descriptions-item label="联系电话">{{ currentWithdraw.phone }}</a-descriptions-item>
        <a-descriptions-item label="申请时间">{{ currentWithdraw.createTime }}</a-descriptions-item>
        <a-descriptions-item label="审核时间">{{ currentWithdraw.approveTime || '-' }}</a-descriptions-item>
        <a-descriptions-item label="审核备注" :span="2">{{ currentWithdraw.approveRemark || '-' }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="审核提现" v-model:visible="approveVisible" @ok="handleSubmitApprove" :confirm-loading="confirmLoading" width="500px">
      <a-form layout="vertical">
        <a-form-item label="审核结果">
          <a-radio-group v-model:value="approveForm.status">
            <a-radio value="APPROVED">通过</a-radio>
            <a-radio value="REJECTED">驳回</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="审核备注">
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
const currentWithdraw = ref(null)
const selectedRowKeys = ref([])

const searchForm = reactive({
  brandId: undefined,
  status: undefined,
  dateRange: null,
})

const approveForm = reactive({
  status: 'APPROVED',
  remark: '',
})

const brandList = ref([
  { id: 1, name: '速换宝' },
  { id: 2, name: '易换电' },
  { id: 3, name: '快换通' },
])

const stats = ref({
  pendingAmount: 256800.00,
  monthSettled: 1890000.00,
  pendingCount: 45,
  totalSettled: 25680000.00,
})

const columns = [
  { title: '提现单号', dataIndex: 'withdrawNo', key: 'withdrawNo', width: 160, fixed: 'left' },
  { title: '申请类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '申请状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '申请金额', dataIndex: 'amount', key: 'amount', width: 120 },
  { title: '实际到账', dataIndex: 'actualAmount', key: 'actualAmount', width: 120 },
  { title: '账户名称', dataIndex: 'accountName', key: 'accountName', width: 120 },
  { title: '申请主体', dataIndex: 'applicantName', key: 'applicantName', width: 150 },
  { title: '联系电话', dataIndex: 'phone', key: 'phone', width: 120 },
  { title: '申请时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const withdrawList = ref([
  { id: 1, withdrawNo: 'TX20260507001', type: 'BRAND', status: 'PENDING', amount: 50000.00, actualAmount: 49750.00, accountName: '速换宝科技', accountNo: '6222021234567890', bankName: '中国工商银行', applicantName: '速换宝科技有限公司', phone: '13800138001', createTime: '2026-05-07 10:30:00', approveTime: null, approveRemark: null },
  { id: 2, withdrawNo: 'TX20260507002', type: 'FRANCHISE', status: 'PENDING', amount: 25000.00, actualAmount: 24875.00, accountName: '新能源驿站', accountNo: '6222021234567891', bankName: '中国建设银行', applicantName: '新能源驿站', phone: '13800138002', createTime: '2026-05-07 10:25:00', approveTime: null, approveRemark: null },
  { id: 3, withdrawNo: 'TX20260506001', type: 'BRAND', status: 'APPROVED', amount: 80000.00, actualAmount: 79600.00, accountName: '易换电网络', accountNo: '6222021234567892', bankName: '中国农业银行', applicantName: '易换电网购网络有限公司', phone: '13800138003', createTime: '2026-05-06 10:20:00', approveTime: '2026-05-06 14:30:00', approveRemark: '审核通过' },
  { id: 4, withdrawNo: 'TX20260506002', type: 'FRANCHISE', status: 'REJECTED', amount: 15000.00, actualAmount: 0, accountName: '城市换电', accountNo: '6222021234567893', bankName: '招商银行', applicantName: '城市换电中心', phone: '13800138004', createTime: '2026-05-06 10:15:00', approveTime: '2026-05-06 11:00:00', approveRemark: '账户信息不符' },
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

const getTypeColor = (type) => ({ BRAND: 'blue', FRANCHISE: 'green' }[type] || 'default')
const getTypeText = (type) => ({ BRAND: '品牌', FRANCHISE: '加盟商' }[type] || type)
const getStatusBadge = (status) => ({ PENDING: 'warning', APPROVED: 'success', REJECTED: 'error' }[status] || 'default')
const getStatusText = (status) => ({ PENDING: '待审核', APPROVED: '已通过', REJECTED: '已驳回' }[status] || status)

const onSelectChange = (keys) => { selectedRowKeys.value = keys }
const handleSearch = () => message.info('搜索功能')
const handleReset = () => {
  searchForm.brandId = undefined
  searchForm.status = undefined
  searchForm.dateRange = null
}
const handleBatchApprove = () => {
  if (selectedRowKeys.value.length === 0) {
    message.warning('请先选择要审核的项')
    return
  }
  message.info(`批量审核 ${selectedRowKeys.value.length} 项`)
}
const handleExport = () => message.success('导出成功')
const handleViewDetail = (record) => { currentWithdraw.value = record; detailVisible.value = true }
const handleApprove = (record) => {
  currentWithdraw.value = record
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
