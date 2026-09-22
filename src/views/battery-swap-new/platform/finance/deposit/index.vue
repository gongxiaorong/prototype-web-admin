<template>
  <div class="page-container p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="押金总余额" :value="stats.totalBalance" prefix="¥" :precision="2" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic
            title="冻结金额"
            :value="stats.frozenAmount"
            prefix="¥"
            :precision="2"
            :value-style="{ color: '#faad14' }"
          />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic
            title="今日新增押金"
            :value="stats.todayNew"
            prefix="¥"
            :precision="2"
            :value-style="{ color: '#52c41a' }"
          />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic
            title="今日退款"
            :value="stats.todayRefund"
            prefix="¥"
            :precision="2"
            :value-style="{ color: '#ff4d4f' }"
          />
        </a-card>
      </a-col>
    </a-row>

    <a-card :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="品牌">
              <a-select
                v-model:value="searchForm.brandId"
                placeholder="请选择品牌"
                allow-clear
                show-search
              >
                <a-select-option v-for="brand in brandList" :key="brand.id" :value="brand.id">
                  {{ brand.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="押金类型">
              <a-select v-model:value="searchForm.depositType" placeholder="请选择类型" allow-clear>
                <a-select-option value="NEW">新用户押金</a-select-option>
                <a-select-option value="UPGRADE">升级押金</a-select-option>
                <a-select-option value="REFUND">退款</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="NORMAL">正常</a-select-option>
                <a-select-option value="FROZEN">已冻结</a-select-option>
                <a-select-option value="REFUNDED">已退款</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary" @click="handleSearch">搜索</a-button>
              <a-button @click="handleReset">重置</a-button>
              <a-button @click="handleExport">导出</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card :bordered="false">
      <a-table
        :columns="columns"
        :data-source="depositList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1500 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'userPhone'">
            <a @click="handleViewDetail(record)">{{ record.userPhone }}</a>
          </template>
          <template v-else-if="column.key === 'type'">
            <a-tag :color="getTypeColor(record.type)">{{ getTypeText(record.type) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'amount'">
            <span class="text-primary">¥{{ record.amount.toFixed(2) }}</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
              <a @click="handleFreeze(record)" v-if="record.status === 'NORMAL'">冻结</a>
              <a @click="handleUnfreeze(record)" v-if="record.status === 'FROZEN'">解冻</a>
              <a @click="handleRefund(record)" v-if="record.status === 'FROZEN'">退款</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="押金详情" v-model:visible="detailVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentDeposit">
        <a-descriptions-item label="押金单号" :span="2">{{
          currentDeposit.depositNo
        }}</a-descriptions-item>
        <a-descriptions-item label="用户手机">{{ currentDeposit.userPhone }}</a-descriptions-item>
        <a-descriptions-item label="用户昵称">{{ currentDeposit.userName }}</a-descriptions-item>
        <a-descriptions-item label="押金类型">
          <a-tag :color="getTypeColor(currentDeposit.type)">{{
            getTypeText(currentDeposit.type)
          }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="getStatusColor(currentDeposit.status)">{{
            getStatusText(currentDeposit.status)
          }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="押金金额"
          >¥{{ currentDeposit.amount.toFixed(2) }}</a-descriptions-item
        >
        <a-descriptions-item label="所属品牌">{{ currentDeposit.brandName }}</a-descriptions-item>
        <a-descriptions-item label="关联加盟商">{{
          currentDeposit.franchiseName
        }}</a-descriptions-item>
        <a-descriptions-item label="冻结原因" :span="2">{{
          currentDeposit.freezeReason || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="冻结时间">{{
          currentDeposit.freezeTime || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="退款时间">{{
          currentDeposit.refundTime || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ currentDeposit.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message, Modal } from 'ant-design-vue'

const loading = ref(false)
const detailVisible = ref(false)
const currentDeposit = ref(null)

const searchForm = reactive({
  brandId: undefined,
  depositType: undefined,
  status: undefined,
})

const brandList = ref([
  { id: 1, name: '速换宝' },
  { id: 2, name: '易换电' },
  { id: 3, name: '快换通' },
])

const stats = ref({
  totalBalance: 5680000.0,
  frozenAmount: 256000.0,
  todayNew: 12500.0,
  todayRefund: 3500.0,
})

const columns = [
  { title: '押金单号', dataIndex: 'depositNo', key: 'depositNo', width: 160, fixed: 'left' },
  { title: '用户手机', dataIndex: 'userPhone', key: 'userPhone', width: 120 },
  { title: '用户昵称', dataIndex: 'userName', key: 'userName', width: 100 },
  { title: '押金类型', dataIndex: 'type', key: 'type', width: 110 },
  { title: '押金金额', dataIndex: 'amount', key: 'amount', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 90 },
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 100 },
  { title: '关联加盟商', dataIndex: 'franchiseName', key: 'franchiseName', width: 120 },
  { title: '冻结原因', dataIndex: 'freezeReason', key: 'freezeReason', width: 150, ellipsis: true },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
]

const depositList = ref([
  {
    id: 1,
    depositNo: 'DJ20260507001',
    userPhone: '13800138001',
    userName: '张三',
    type: 'NEW',
    amount: 299.0,
    status: 'NORMAL',
    brandName: '速换宝',
    franchiseName: '新能源驿站',
    freezeReason: null,
    freezeTime: null,
    refundTime: null,
    createTime: '2026-05-07 10:30:00',
  },
  {
    id: 2,
    depositNo: 'DJ20260507002',
    userPhone: '13800138002',
    userName: '李四',
    type: 'NEW',
    amount: 299.0,
    status: 'FROZEN',
    brandName: '易换电',
    franchiseName: '城市换电中心',
    freezeReason: '涉嫌违规操作',
    freezeTime: '2026-05-07 10:25:00',
    refundTime: null,
    createTime: '2026-05-07 10:20:00',
  },
  {
    id: 3,
    depositNo: 'DJ20260506001',
    userPhone: '13800138003',
    userName: '王五',
    type: 'REFUND',
    amount: 299.0,
    status: 'REFUNDED',
    brandName: '快换通',
    franchiseName: '绿色出行站',
    freezeReason: null,
    freezeTime: null,
    refundTime: '2026-05-06 14:30:00',
    createTime: '2026-05-01 10:15:00',
  },
  {
    id: 4,
    depositNo: 'DJ20260506002',
    userPhone: '13800138004',
    userName: '赵六',
    type: 'UPGRADE',
    amount: 499.0,
    status: 'NORMAL',
    brandName: '速换宝',
    franchiseName: '新能源驿站',
    freezeReason: null,
    freezeTime: null,
    refundTime: null,
    createTime: '2026-05-06 10:10:00',
  },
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

const getTypeColor = (type) =>
  ({ NEW: 'blue', UPGRADE: 'orange', REFUND: 'green' })[type] || 'default'
const getTypeText = (type) =>
  ({ NEW: '新用户押金', UPGRADE: '升级押金', REFUND: '退款' })[type] || type
const getStatusColor = (status) =>
  ({ NORMAL: 'green', FROZEN: 'orange', REFUNDED: 'default' })[status] || 'default'
const getStatusText = (status) =>
  ({ NORMAL: '正常', FROZEN: '已冻结', REFUNDED: '已退款' })[status] || status

const handleSearch = () => message.info('搜索功能')
const handleReset = () => {
  searchForm.brandId = undefined
  searchForm.depositType = undefined
  searchForm.status = undefined
}
const handleExport = () => message.success('导出成功')
const handleViewDetail = (record) => {
  currentDeposit.value = record
  detailVisible.value = true
}
const handleFreeze = (record) => {
  Modal.confirm({
    title: '冻结押金',
    content: `确定要冻结用户 ${record.userPhone} 的押金吗？`,
    onOk() {
      message.success('押金已冻结')
    },
  })
}
const handleUnfreeze = (record) => {
  Modal.confirm({
    title: '解冻押金',
    content: `确定要解冻用户 ${record.userPhone} 的押金吗？`,
    onOk() {
      message.success('押金已解冻')
    },
  })
}
const handleRefund = (record) => {
  Modal.confirm({
    title: '押金',
    content: `确定要为用户 ${record.userPhone} 办理押金吗？退款金额：¥${record.amount.toFixed(2)}`,
    onOk() {
      message.success('退款申请已提交')
    },
  })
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
