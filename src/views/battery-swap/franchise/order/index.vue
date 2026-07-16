<template>
  <div class="order-list p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="今日订单" :value="stats.todayOrders" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="订单金额" :value="stats.todayAmount" prefix="¥" :precision="2" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="待支付" :value="stats.pendingCount" :value-style="{ color: '#faad14' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="退款订单" :value="stats.refundCount" :value-style="{ color: '#ff4d4f' }" />
        </a-card>
      </a-col>
    </a-row>

    <a-card title="订单管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :xs="24" :sm="8">
            <a-form-item label="订单号">
              <a-input placeholder="请输入" v-model:value="searchForm.orderNo" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="8">
            <a-form-item label="状态">
              <a-select placeholder="请选择" v-model:value="searchForm.status" allow-clear>
                <a-select-option value="PENDING">待支付</a-select-option>
                <a-select-option value="COMPLETED">已完成</a-select-option>
                <a-select-option value="CANCELLED">已取消</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :xs="24" :sm="8">
            <a-form-item label="日期范围">
              <a-range-picker v-model:value="searchForm.dateRange" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="8">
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

    <a-card>
      <a-table
        :columns="columns"
        :data-source="orderList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">
              {{ getStatusText(record.status) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'amount'">
            <span class="amount">¥{{ record.amount }}</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="订单详情" v-model:visible="detailModalVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentOrder">
        <a-descriptions-item label="订单编号" :span="2">{{ currentOrder.orderNo }}</a-descriptions-item>
        <a-descriptions-item label="用户姓名">{{ currentOrder.userName }}</a-descriptions-item>
        <a-descriptions-item label="手机号">{{ currentOrder.phone }}</a-descriptions-item>
        <a-descriptions-item label="换电站">{{ currentOrder.stationName }}</a-descriptions-item>
        <a-descriptions-item label="门店">{{ currentOrder.storeName }}</a-descriptions-item>
        <a-descriptions-item label="换电类型">{{ currentOrder.swapType === 'NORMAL' ? '普通换电' : '套餐换电' }}</a-descriptions-item>
        <a-descriptions-item label="订单金额" :span="2">¥{{ currentOrder.amount }}</a-descriptions-item>
        <a-descriptions-item label="订单状态">
          <a-tag :color="getStatusColor(currentOrder.status)">{{ getStatusText(currentOrder.status) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ currentOrder.createTime }}</a-descriptions-item>
        <a-descriptions-item label="完成时间" :span="2">{{ currentOrder.completeTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({
  orderNo: '',
  status: undefined,
  dateRange: undefined,
})

const stats = ref({
  todayOrders: 156,
  todayAmount: 892.50,
  pendingCount: 8,
  refundCount: 3,
})

const orderList = ref([
  {
    id: 1,
    orderNo: 'ORD202604300001',
    userName: '张三',
    phone: '13800138000',
    stationName: '科技园站',
    storeName: '朝阳门店',
    swapType: 'NORMAL',
    amount: 2,
    status: 'COMPLETED',
    createTime: '2026-04-30 16:30:00',
    completeTime: '2026-04-30 16:32:00',
  },
  {
    id: 2,
    orderNo: 'ORD202604300002',
    userName: '李四',
    phone: '13900139000',
    stationName: '国贸站',
    storeName: '朝阳门店',
    swapType: 'PACKAGE',
    amount: 0,
    status: 'COMPLETED',
    createTime: '2026-04-30 16:25:00',
    completeTime: '2026-04-30 16:27:00',
  },
  {
    id: 3,
    orderNo: 'ORD202604300003',
    userName: '王五',
    phone: '13700137000',
    stationName: '-',
    storeName: '-',
    swapType: 'NORMAL',
    amount: 2,
    status: 'CANCELLED',
    createTime: '2026-04-30 16:20:00',
    completeTime: '-',
  },
])

const loading = ref(false)
const detailModalVisible = ref(false)
const currentOrder = ref(null)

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

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '订单号', dataIndex: 'orderNo', key: 'orderNo', width: 180 },
  { title: '用户', dataIndex: 'userName', key: 'userName', width: 100 },
  { title: '手机号', dataIndex: 'phone', key: 'phone', width: 130 },
  { title: '换电站', dataIndex: 'stationName', key: 'stationName', width: 150 },
  { title: '门店', dataIndex: 'storeName', key: 'storeName', width: 120 },
  { title: '类型', dataIndex: 'swapType', key: 'swapType', width: 100 },
  { title: '金额', dataIndex: 'amount', key: 'amount', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '完成时间', dataIndex: 'completeTime', key: 'completeTime', width: 180 },
  { title: '操作', key: 'action', width: 100, fixed: 'right' },
]

const getStatusColor = (status) => {
  const colors = {
    PENDING: 'orange',
    COMPLETED: 'green',
    CANCELLED: 'red',
  }
  return colors[status] || 'default'
}

const getStatusText = (status) => {
  const texts = {
    PENDING: '待支付',
    COMPLETED: '已完成',
    CANCELLED: '已取消',
  }
  return texts[status] || status
}

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.value = {
    orderNo: '',
    status: undefined,
    dateRange: undefined,
  }
}

const handleDetail = (record) => {
  currentOrder.value = record
  detailModalVisible.value = true
}
</script>

<style scoped>
.amount {
  color: #ff4d4f;
  font-weight: bold;
}
.mb-4 {
  margin-bottom: 16px;
}
</style>
