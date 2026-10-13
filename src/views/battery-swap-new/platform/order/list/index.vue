<template>
  <div class="page-container p-5">
    <a-card :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="订单编号">
              <a-input v-model:value="searchForm.orderNo" placeholder="请输入订单编号" />
            </a-form-item>
          </a-col>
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
            <a-form-item label="订单状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="PENDING">待支付</a-select-option>
                <a-select-option value="PAID">已支付</a-select-option>
                <a-select-option value="COMPLETED">已完成</a-select-option>
                <a-select-option value="REFUNDED">已退款</a-select-option>
                <a-select-option value="CANCELLED">已取消</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="订单类型">
              <a-select v-model:value="searchForm.type" placeholder="请选择类型" allow-clear>
                <a-select-option value="SWAP">换电订单</a-select-option>
                <a-select-option value="RECHARGE">充值订单</a-select-option>
                <a-select-option value="DEPOSIT">押金订单</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="下单时间">
              <a-range-picker v-model:value="searchForm.dateRange" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="用户手机">
              <a-input v-model:value="searchForm.phone" placeholder="请输入手机号" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item>
              <a-space>
                <a-button type="primary" @click="handleSearch">搜索</a-button>
                <a-button @click="handleReset">重置</a-button>
                <a-button @click="handleExport">导出</a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card :bordered="false" class="mb-4">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-statistic title="今日订单数" :value="todayStats.orderCount" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="今日订单金额" :value="todayStats.amount" prefix="¥" :precision="2" />
        </a-col>
        <a-col :span="6">
          <a-statistic
            title="待支付订单"
            :value="todayStats.pendingCount"
            :value-style="{ color: '#faad14' }"
          />
        </a-col>
        <a-col :span="6">
          <a-statistic
            title="退款订单"
            :value="todayStats.refundCount"
            :value-style="{ color: '#ff4d4f' }"
          />
        </a-col>
      </a-row>
    </a-card>

    <a-card :bordered="false">
      <a-table
        :columns="columns"
        :data-source="orderList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1500 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'orderNo'">
            <a @click="handleViewDetail(record)">{{ record.orderNo }}</a>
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
              <a-dropdown>
                <a>更多</a>
                <template #overlay>
                  <a-menu>
                    <a-menu-item key="export" @click="handleExportSingle(record)">导出</a-menu-item>
                    <a-menu-item key="complaint" @click="handleComplaint(record)">投诉</a-menu-item>
                  </a-menu>
                </template>
              </a-dropdown>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="订单详情" v-model:visible="detailVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentOrder">
        <a-descriptions-item label="订单编号" :span="2">{{
          currentOrder.orderNo
        }}</a-descriptions-item>
        <a-descriptions-item label="订单类型">{{
          getTypeText(currentOrder.type)
        }}</a-descriptions-item>
        <a-descriptions-item label="订单状态">
          <a-tag :color="getStatusColor(currentOrder.status)">{{
            getStatusText(currentOrder.status)
          }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="用户手机">{{ currentOrder.phone }}</a-descriptions-item>
        <a-descriptions-item label="用户昵称">{{ currentOrder.userName }}</a-descriptions-item>
        <a-descriptions-item label="所属品牌">{{ currentOrder.brandName }}</a-descriptions-item>
        <a-descriptions-item label="所属加盟商">{{
          currentOrder.franchiseName
        }}</a-descriptions-item>
        <a-descriptions-item label="换电站">{{ currentOrder.stationName }}</a-descriptions-item>
        <a-descriptions-item label="设备编号">{{ currentOrder.deviceNo }}</a-descriptions-item>
        <a-descriptions-item label="电池编号">{{ currentOrder.batteryNo }}</a-descriptions-item>
        <a-descriptions-item label="订单金额"
          >¥{{ currentOrder.amount.toFixed(2) }}</a-descriptions-item
        >
        <a-descriptions-item label="支付方式">{{ currentOrder.payMethod }}</a-descriptions-item>
        <a-descriptions-item label="支付时间">{{ currentOrder.payTime }}</a-descriptions-item>
        <a-descriptions-item label="下单时间">{{ currentOrder.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const loading = ref(false)
const detailVisible = ref(false)
const currentOrder = ref(null)

const searchForm = reactive({
  orderNo: '',
  brandId: undefined,
  status: undefined,
  type: undefined,
  dateRange: null,
  phone: '',
})

const brandList = ref([
  { id: 1, name: '速换宝' },
  { id: 2, name: '易换电' },
  { id: 3, name: '快换通' },
])

const todayStats = ref({
  orderCount: 12345,
  amount: 134560.0,
  pendingCount: 234,
  refundCount: 45,
})

const columns = [
  { title: '订单编号', dataIndex: 'orderNo', key: 'orderNo', width: 160, fixed: 'left' },
  { title: '订单类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '订单状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '用户手机', dataIndex: 'phone', key: 'phone', width: 120 },
  { title: '用户昵称', dataIndex: 'userName', key: 'userName', width: 100 },
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 100 },
  { title: '所属加盟商', dataIndex: 'franchiseName', key: 'franchiseName', width: 120 },
  { title: '换电站', dataIndex: 'stationName', key: 'stationName', width: 150 },
  { title: '订单金额', dataIndex: 'amount', key: 'amount', width: 100 },
  { title: '支付方式', dataIndex: 'payMethod', key: 'payMethod', width: 80 },
  { title: '下单时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const orderList = ref([
  {
    id: 1,
    orderNo: 'SO202605070001',
    type: 'SWAP',
    status: 'COMPLETED',
    phone: '13800138001',
    userName: '张三',
    brandName: '速换宝',
    franchiseName: '新能源驿站',
    stationName: '朝阳区换电站A',
    amount: 5.0,
    payMethod: '微信支付',
    createTime: '2026-05-07 10:30:00',
    payTime: '2026-05-07 10:30:15',
    deviceNo: 'CAB123456',
    batteryNo: 'BT789012',
  },
  {
    id: 2,
    orderNo: 'SO202605070002',
    type: 'SWAP',
    status: 'PAID',
    phone: '13800138002',
    userName: '李四',
    brandName: '易换电',
    franchiseName: '城市换电中心',
    stationName: '浦东换电站B',
    amount: 5.0,
    payMethod: '支付宝',
    createTime: '2026-05-07 10:25:00',
    payTime: '2026-05-07 10:25:30',
    deviceNo: 'CAB234567',
    batteryNo: 'BT890123',
  },
  {
    id: 3,
    orderNo: 'SO202605070003',
    type: 'RECHARGE',
    status: 'COMPLETED',
    phone: '13800138003',
    userName: '王五',
    brandName: '快换通',
    franchiseName: '绿色出行站',
    stationName: '-',
    amount: 100.0,
    payMethod: '微信支付',
    createTime: '2026-05-07 10:20:00',
    payTime: '2026-05-07 10:20:10',
    deviceNo: '-',
    batteryNo: '-',
  },
  {
    id: 4,
    orderNo: 'SO202605070004',
    type: 'SWAP',
    status: 'PENDING',
    phone: '13800138004',
    userName: '赵六',
    brandName: '速换宝',
    franchiseName: '新能源驿站',
    stationName: '朝阳换电站A',
    amount: 5.0,
    payMethod: '-',
    createTime: '2026-05-07 10:15:00',
    payTime: '-',
    deviceNo: 'CAB123456',
    batteryNo: 'BT901234',
  },
  {
    id: 5,
    orderNo: 'SO202605070005',
    type: 'DEPOSIT',
    status: 'COMPLETED',
    phone: '13800138005',
    userName: '钱七',
    brandName: '易换电',
    franchiseName: '城市换电中心',
    stationName: '-',
    amount: 299.0,
    payMethod: '微信支付',
    createTime: '2026-05-07 10:10:00',
    payTime: '2026-05-07 10:10:05',
    deviceNo: '-',
    batteryNo: '-',
  },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 5,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const getTypeColor = (type) =>
  ({ SWAP: 'blue', RECHARGE: 'green', DEPOSIT: 'orange' })[type] || 'default'
const getTypeText = (type) =>
  ({ SWAP: '换电订单', RECHARGE: '充值订单', DEPOSIT: '押金订单' })[type] || type
const getStatusColor = (status) =>
  ({ PENDING: 'orange', PAID: 'blue', COMPLETED: 'green', REFUNDED: 'red', CANCELLED: 'default' })[
    status
  ] || 'default'
const getStatusText = (status) =>
  ({
    PENDING: '待支付',
    PAID: '已支付',
    COMPLETED: '已完成',
    REFUNDED: '已退款',
    CANCELLED: '已取消',
  })[status] || status

const handleSearch = () => message.info('搜索功能')
const handleReset = () => {
  searchForm.orderNo = ''
  searchForm.brandId = undefined
  searchForm.status = undefined
  searchForm.type = undefined
  searchForm.dateRange = null
  searchForm.phone = ''
}
const handleExport = () => message.success('导出成功')
const handleViewDetail = (record) => {
  currentOrder.value = record
  detailVisible.value = true
}
const handleExportSingle = (record) => message.success(`导出订单 ${record.orderNo}`)
const handleComplaint = (record) => message.info('投诉功能')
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
