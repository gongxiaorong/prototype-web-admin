<template>
  <div class="page-container p-5">
    <a-card title="押金统计" :bordered="false" class="mb-4">
      <a-row :gutter="16">
        <a-col :xs="24" :sm="6">
          <a-card hoverable>
            <a-statistic title="押金余额" :value="stats.totalBalance" prefix="¥" :precision="2" />
          </a-card>
        </a-col>
        <a-col :xs="24" :sm="6">
          <a-card hoverable>
            <a-statistic title="冻结金额" :value="stats.frozenAmount" prefix="¥" :precision="2" :value-style="{ color: '#faad14' }" />
          </a-card>
        </a-col>
        <a-col :xs="24" :sm="6">
          <a-card hoverable>
            <a-statistic title="今日新增" :value="stats.todayNew" prefix="¥" :precision="2" :value-style="{ color: '#52c41a' }" />
          </a-card>
        </a-col>
        <a-col :xs="24" :sm="6">
          <a-card hoverable>
            <a-statistic title="今日退款" :value="stats.todayRefund" prefix="¥" :precision="2" :value-style="{ color: '#ff4d4f' }" />
          </a-card>
        </a-col>
      </a-row>
    </a-card>

    <a-card title="押金管理" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="押金类型">
              <a-select v-model:value="searchForm.depositType" placeholder="请选择押金类型" allow-clear>
                <a-select-option value="NEW">新增</a-select-option>
                <a-select-option value="UPGRADE">升级</a-select-option>
                <a-select-option value="REFUND">退款</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="NORMAL">正常</a-select-option>
                <a-select-option value="FROZEN">冻结</a-select-option>
                <a-select-option value="REFUNDED">已退款</a-select-option>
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
      <a-table :columns="columns" :data-source="depositList" :loading="loading" :pagination="pagination" :scroll="{ x: 1200 }" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'userPhone'">
            <a-button size="small" @click="handleViewDetail(record)">{{ record.userPhone }}</a-button>
          </template>
          <template v-else-if="column.key === 'type'">
            <a-tag :color="getTypeColor(record.type)">{{ getTypeText(record.type) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'amount'">
            <span class="text-primary">{{ record.amount.toFixed(2) }}</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
              <a @click="handleFreeze(record)" v-if="record.status === 'NORMAL'">冻结</a>
              <a-popconfirm v-if="record.status === 'FROZEN'" title="确认退款?" ok-text="确认" cancel-text="取消" @confirm="handleRefund(record)">
                <a style="color: #ff4d4f;">退款</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="押金详情" v-model:visible="detailVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentDeposit">
        <a-descriptions-item label="押金编号" :span="2">{{ currentDeposit.depositNo }}</a-descriptions-item>
        <a-descriptions-item label="用户手机号">{{ currentDeposit.userPhone }}</a-descriptions-item>
        <a-descriptions-item label="用户姓名">{{ currentDeposit.userName }}</a-descriptions-item>
        <a-descriptions-item label="押金类型">
          <a-tag :color="getTypeColor(currentDeposit.type)">{{ getTypeText(currentDeposit.type) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="getStatusColor(currentDeposit.status)">{{ getStatusText(currentDeposit.status) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="押金金额">{{ currentDeposit.amount.toFixed(2) }}</a-descriptions-item>
        <a-descriptions-item label="所属加盟商">{{ currentDeposit.franchiseName }}</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ currentDeposit.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="冻结押金" v-model:visible="freezeVisible" @ok="handleSubmitFreeze" :confirm-loading="confirmLoading" width="400px">
      <a-form layout="vertical">
        <a-form-item label="冻结原因" required>
          <a-textarea v-model:value="freezeForm.reason" :rows="4" placeholder="请输入冻结原因" />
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
const freezeVisible = ref(false)
const confirmLoading = ref(false)
const currentDeposit = ref(null)

const searchForm = reactive({ depositType: undefined, status: undefined })
const freezeForm = reactive({ reason: '' })

const stats = ref({ totalBalance: 568000.00, frozenAmount: 25600.00, todayNew: 1250.00, todayRefund: 350.00 })

const columns = [
  { title: '押金编号', dataIndex: 'depositNo', key: 'depositNo', width: 160, fixed: 'left' },
  { title: '用户手机号', dataIndex: 'userPhone', key: 'userPhone', width: 120 },
  { title: '用户姓名', dataIndex: 'userName', key: 'userName', width: 100 },
  { title: '押金类型', dataIndex: 'type', key: 'type', width: 110 },
  { title: '押金金额', dataIndex: 'amount', key: 'amount', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 90 },
  { title: '所属加盟商', dataIndex: 'franchiseName', key: 'franchiseName', width: 120 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 160, fixed: 'right' },
]

const depositList = ref([
  { id: 1, depositNo: 'DJ20260507001', userPhone: '13800138001', userName: '张三', type: 'NEW', amount: 299.00, status: 'NORMAL', franchiseName: '加盟商A', createTime: '2026-05-07 10:30:00' },
  { id: 2, depositNo: 'DJ20260507002', userPhone: '13800138002', userName: '李四', type: 'NEW', amount: 299.00, status: 'FROZEN', franchiseName: '加盟商B', createTime: '2026-05-07 10:20:00' },
  { id: 3, depositNo: 'DJ20260506001', userPhone: '13800138003', userName: '王五', type: 'REFUND', amount: 299.00, status: 'REFUNDED', franchiseName: '加盟商A', createTime: '2026-05-01 10:15:00' },
])

const pagination = ref({ current: 1, pageSize: 10, total: 3, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'], showTotal: (total) => `共${total}条` })

const getTypeColor = (type) => ({ NEW: 'blue', UPGRADE: 'orange', REFUND: 'green' }[type] || 'default')
const getTypeText = (type) => ({ NEW: '新增', UPGRADE: '升级', REFUND: '退款' }[type] || type)
const getStatusColor = (status) => ({ NORMAL: 'green', FROZEN: 'orange', REFUNDED: 'default' }[status] || 'default')
const getStatusText = (status) => ({ NORMAL: '正常', FROZEN: '冻结', REFUNDED: '已退款' }[status] || status)

const handleSearch = () => message.info('查询功能')
const handleReset = () => { searchForm.depositType = undefined; searchForm.status = undefined }
const handleExport = () => message.success('导出成功')
const handleViewDetail = (record) => { currentDeposit.value = record; detailVisible.value = true }
const handleFreeze = (record) => { currentDeposit.value = record; freezeForm.reason = ''; freezeVisible.value = true }
const handleSubmitFreeze = () => { if (!freezeForm.reason) { message.warning('请输入冻结原因'); return }; confirmLoading.value = true; setTimeout(() => { confirmLoading.value = false; freezeVisible.value = false; message.success('冻结成功') }, 1000) }
const handleRefund = (record) => { message.success('退款成功') }
</script>

<style scoped>
.text-primary { color: #1890ff; font-weight: 500; }
.mb-4 { margin-bottom: 16px; }
</style>
