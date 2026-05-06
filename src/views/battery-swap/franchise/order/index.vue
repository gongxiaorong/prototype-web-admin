<template>
  <div class="order-list p-5">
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
          <a-col :xs="24" :sm="8">
            <a-form-item label="日期范围">
              <a-range-picker v-model:value="searchForm.dateRange" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary" @click="handleSearch">搜索</a-button>
              <a-button @click="handleReset">重置</a-button>
            </a-space>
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
  message.info(`查看订单 ${record.orderNo} 详情`)
}
</script>

<style scoped>
.amount {
  color: #ff4d4f;
  font-weight: bold;
}
</style>
