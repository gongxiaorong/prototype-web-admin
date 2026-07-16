<template>
  <div class="page-container p-5">
    <a-card title="提现统计" :bordered="false" class="mb-4">
      <a-row :gutter="16">
        <a-col :xs="24" :sm="6">
          <a-card hoverable>
            <a-statistic title="可提现余额" :value="stats.balance" prefix="¥" :precision="2" />
          </a-card>
        </a-col>
        <a-col :xs="24" :sm="6">
          <a-card hoverable>
            <a-statistic title="待审核金额" :value="stats.pendingAmount" prefix="¥" :precision="2" :value-style="{ color: '#faad14' }" />
          </a-card>
        </a-col>
        <a-col :xs="24" :sm="6">
          <a-card hoverable>
            <a-statistic title="本月已结算" :value="stats.monthSettled" prefix="¥" :precision="2" :value-style="{ color: '#52c41a' }" />
          </a-card>
        </a-col>
        <a-col :xs="24" :sm="6">
          <a-card hoverable>
            <a-statistic title="待审核笔数" :value="stats.pendingCount" />
          </a-card>
        </a-col>
      </a-row>
    </a-card>

    <a-card title="提现管理" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="PENDING">待审核</a-select-option>
                <a-select-option value="APPROVED">已通过</a-select-option>
                <a-select-option value="REJECTED">已拒绝</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="时间范围">
              <a-range-picker v-model:value="searchForm.dateRange" style="width: 100%" />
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
      <a-table :columns="columns" :data-source="withdrawList" :loading="loading" :pagination="pagination" :scroll="{ x: 1200 }" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'amount'">
            <span class="text-primary">{{ record.amount.toFixed(2) }}</span>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
              <a-popconfirm v-if="record.status === 'PENDING'" title="确认通过?" ok-text="确认" cancel-text="取消" @confirm="handleApprove(record)">
                <a style="color: #52c41a;">通过</a>
              </a-popconfirm>
              <a-popconfirm v-if="record.status === 'PENDING'" title="确认拒绝?" ok-text="确认" cancel-text="取消" @confirm="handleReject(record)">
                <a style="color: #ff4d4f;">拒绝</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="提现详情" v-model:visible="detailVisible" :footer="null" width="600px">
      <a-descriptions :column="2" bordered v-if="currentWithdraw">
        <a-descriptions-item label="提现单号" :span="2">{{ currentWithdraw.withdrawNo }}</a-descriptions-item>
        <a-descriptions-item label="申请金额">{{ currentWithdraw.amount.toFixed(2) }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="getStatusColor(currentWithdraw.status)">{{ getStatusText(currentWithdraw.status) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="申请人">{{ currentWithdraw.applicantName }}</a-descriptions-item>
        <a-descriptions-item label="手机号">{{ currentWithdraw.phone }}</a-descriptions-item>
        <a-descriptions-item label="开户银行">{{ currentWithdraw.bankName }}</a-descriptions-item>
        <a-descriptions-item label="银行账号">{{ currentWithdraw.bankAccount }}</a-descriptions-item>
        <a-descriptions-item label="申请时间">{{ currentWithdraw.createTime }}</a-descriptions-item>
        <a-descriptions-item label="处理时间">{{ currentWithdraw.processTime || '-' }}</a-descriptions-item>
        <a-descriptions-item label="处理备注" :span="2">{{ currentWithdraw.remark || '-' }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const loading = ref(false)
const detailVisible = ref(false)
const currentWithdraw = ref(null)

const searchForm = reactive({ status: undefined, dateRange: null })

const stats = ref({ balance: 568000.00, pendingAmount: 25600.00, monthSettled: 89200.00, pendingCount: 5 })

const columns = [
  { title: '提现单号', dataIndex: 'withdrawNo', key: 'withdrawNo', width: 160, fixed: 'left' },
  { title: '申请人', dataIndex: 'applicantName', key: 'applicantName', width: 100 },
  { title: '手机号', dataIndex: 'phone', key: 'phone', width: 120 },
  { title: '提现金额', dataIndex: 'amount', key: 'amount', width: 120 },
  { title: '开户银行', dataIndex: 'bankName', key: 'bankName', width: 120 },
  { title: '银行账号', dataIndex: 'bankAccount', key: 'bankAccount', width: 180 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 90 },
  { title: '申请时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 160, fixed: 'right' },
]

const withdrawList = ref([
  { id: 1, withdrawNo: 'TX20260507001', applicantName: '张三', phone: '13800138001', amount: 5000.00, bankName: '工商银行', bankAccount: '6222021234567890', status: 'PENDING', createTime: '2026-05-07 10:30:00', processTime: null, remark: null },
  { id: 2, withdrawNo: 'TX20260507002', applicantName: '李四', phone: '13800138002', amount: 8000.00, bankName: '建设银行', bankAccount: '6222021234567891', status: 'APPROVED', createTime: '2026-05-07 09:20:00', processTime: '2026-05-07 11:00:00', remark: '审核通过' },
  { id: 3, withdrawNo: 'TX20260506001', applicantName: '王五', phone: '13800138003', amount: 3000.00, bankName: '农业银行', bankAccount: '6222021234567892', status: 'REJECTED', createTime: '2026-05-06 14:30:00', processTime: '2026-05-06 15:00:00', remark: '银行信息有误' },
])

const pagination = ref({ current: 1, pageSize: 10, total: 3, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'], showTotal: (total) => `共${total}条` })

const getStatusColor = (status) => ({ PENDING: 'orange', APPROVED: 'green', REJECTED: 'red' }[status] || 'default')
const getStatusText = (status) => ({ PENDING: '待审核', APPROVED: '已通过', REJECTED: '已拒绝' }[status] || status)

const handleSearch = () => message.info('查询功能')
const handleReset = () => { searchForm.status = undefined; searchForm.dateRange = null }
const handleExport = () => message.success('导出成功')
const handleViewDetail = (record) => { currentWithdraw.value = record; detailVisible.value = true }
const handleApprove = (record) => { message.success('已通过') }
const handleReject = (record) => { message.success('已拒绝') }
</script>

<style scoped>
.text-primary { color: #1890ff; font-weight: 500; }
.mb-4 { margin-bottom: 16px; }
</style>
