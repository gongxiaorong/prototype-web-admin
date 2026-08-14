<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="订单编号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="账号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="手机号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="邮箱">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="车架号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="订单状态">
              <a-select placeholder="请选择" style="width: 100%" allow-clear>
                <a-select-option value="PENDING">待支付</a-select-option>
                <a-select-option value="PAID">已支付</a-select-option>
                <a-select-option value="IN_USE">使用中</a-select-option>
                <a-select-option value="COMPLETED">已完成</a-select-option>
                <a-select-option value="CANCELLED">已取消</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="租赁方案">
              <a-select placeholder="请选择" style="width: 100%" allow-clear>
                <a-select-option value="hourly">时租</a-select-option>
                <a-select-option value="daily">日租</a-select-option>
                <a-select-option value="weekly">周租</a-select-option>
                <a-select-option value="monthly">月租</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="支付渠道">
              <a-select placeholder="请选择" style="width: 100%" allow-clear>
                <a-select-option value="2C2P">2C2P</a-select-option>
                <a-select-option value="ALIPAY">支付宝</a-select-option>
                <a-select-option value="WECHAT">微信</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="支付状态">
              <a-select placeholder="请选择" style="width: 100%" allow-clear>
                <a-select-option value="UNPAID">未支付</a-select-option>
                <a-select-option value="PAID">已支付</a-select-option>
                <a-select-option value="REFUND">已退款</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="开始时间">
              <a-range-picker style="width: 100%" placeholder="开始日期" :allow-clear="true" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="结束时间">
              <a-range-picker style="width: 100%" placeholder="结束日期" :allow-clear="true" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary">搜索</a-button>
              <a-button>重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card title="租车订单">
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'orderStatus'">
            <a-tag :color="getOrderStatusColor(record.orderStatus)">
              {{ getOrderStatusText(record.orderStatus) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'payStatus'">
            <a-tag :color="getPayStatusColor(record.payStatus)">
              {{ getPayStatusText(record.payStatus) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'rentType'">
            <a-tag color="blue"
              >{{ getRentTypeText(record.rentType) }} × {{ record.rentCount
              }}{{ rentTypeUnitMap[record.rentType] }}</a-tag
            >
          </template>
          <template v-else-if="column.key === 'rentStart'">
            {{ record.rentStart }} ~ {{ record.rentEnd }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a @click="handleView(record)">订单详情</a>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const orderStatusMap = {
  PENDING: '待支付',
  PAID: '已支付',
  IN_USE: '使用中',
  COMPLETED: '已完成',
  CANCELLED: '已取消',
}

const orderStatusColorMap = {
  PENDING: 'orange',
  PAID: 'blue',
  IN_USE: 'cyan',
  COMPLETED: 'green',
  CANCELLED: 'red',
}

const payStatusMap = {
  UNPAID: '未支付',
  PAID: '已支付',
  REFUND: '已退款',
}

const payStatusColorMap = {
  UNPAID: 'orange',
  PAID: 'green',
  REFUND: 'red',
}

const getOrderStatusText = (status) => orderStatusMap[status] || status
const getOrderStatusColor = (status) => orderStatusColorMap[status] || 'default'
const getPayStatusText = (status) => payStatusMap[status] || status
const getPayStatusColor = (status) => payStatusColorMap[status] || 'default'

const rentTypeMap = {
  hourly: '时租',
  daily: '日租',
  weekly: '周租',
  monthly: '月租',
}
const rentTypeUnitMap = {
  hourly: '小时',
  daily: '天',
  weekly: '周',
  monthly: '月',
}
const getRentTypeText = (type) => rentTypeMap[type] || type

const columns = [
  { title: '订单编号', dataIndex: 'orderNo', key: 'orderNo' },
  { title: '账号', dataIndex: 'account', key: 'account' },
  { title: '手机号', dataIndex: 'phone', key: 'phone' },
  { title: '邮箱', dataIndex: 'email', key: 'email' },
  { title: '车架号', dataIndex: 'vin', key: 'vin' },
  { title: '订单状态', dataIndex: 'orderStatus', key: 'orderStatus', width: 100 },
  { title: '租金（IDR）', dataIndex: 'rentFee', key: 'rentFee' },
  { title: '押金（IDR）', dataIndex: 'deposit', key: 'deposit' },
  { title: '租赁方案', dataIndex: 'rentType', key: 'rentType' },
  { title: '租期', dataIndex: 'rentStart', key: 'rentStart' },
  { title: '支付渠道', dataIndex: 'payChannel', key: 'payChannel' },
  { title: '支付状态', dataIndex: 'payStatus', key: 'payStatus', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime' },
  { title: '操作', key: 'action', fixed: 'right', width: 180 },
]

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const loading = ref(false)
const dataList = ref([])

const fetchData = async () => {
  loading.value = true
  try {
    // TODO: 接入订单列表接口，当前为模拟数据
    dataList.value = [
      {
        orderNo: 'YD202608100004',
        account: 'budi_santoso',
        phone: '081277744422',
        email: 'budi@example.com',
        vin: 'LVFAC2AG5J3000990',
        orderStatus: 'PENDING',
        rentFee: 50000,
        deposit: 100000,
        rentType: 'hourly',
        rentCount: 5,
        rentStart: '2026-08-10 19:00:00',
        rentEnd: '2026-08-10 24:00:00',
        createTime: '2026-08-10 19:05:21',
      },
      {
        orderNo: 'YD202608120002',
        account: 'kevin_wong',
        phone: '081298765432',
        email: 'kevin@example.com',
        vin: 'LVFAC2AG5J3000456',
        orderStatus: 'PAID',
        rentFee: 150000,
        deposit: 200000,
        rentType: 'daily',
        rentCount: 3,
        rentStart: '2026-08-12 14:00:00',
        rentEnd: '2026-08-15 14:00:00',
        createTime: '2026-08-12 14:45:10',
      },
      {
        orderNo: 'YD202608130001',
        account: 'user_annie',
        phone: '081234567890',
        email: 'annie@example.com',
        vin: 'LVFAC2AG5J3000123',
        orderStatus: 'IN_USE',
        rentFee: 1200000,
        deposit: 500000,
        rentType: 'monthly',
        rentCount: 2,
        rentStart: '2026-08-13 09:00:00',
        rentEnd: '2026-10-13 09:00:00',
        createTime: '2026-08-13 09:12:33',
      },
      {
        orderNo: 'YD202608110003',
        account: 'siti_nurhaliza',
        phone: '081255599877',
        email: 'siti@example.com',
        vin: 'LVFAC2AG5J3000789',
        orderStatus: 'COMPLETED',
        rentFee: 450000,
        deposit: 300000,
        rentType: 'weekly',
        rentCount: 1,
        rentStart: '2026-08-11 08:00:00',
        rentEnd: '2026-08-18 08:00:00',
        createTime: '2026-08-11 08:30:00',
      },
      {
        orderNo: 'YD202608090005',
        account: 'maya_putri',
        phone: '081233366699',
        email: 'maya@example.com',
        vin: 'LVFAC2AG5J3000101',
        orderStatus: 'CANCELLED',
        rentFee: 300000,
        deposit: 200000,
        rentType: 'daily',
        rentCount: 2,
        rentStart: '2026-08-09 11:00:00',
        rentEnd: '2026-08-11 11:00:00',
        createTime: '2026-08-09 11:20:44',
      },
    ]
    pagination.value.total = dataList.value.length
  } finally {
    loading.value = false
  }
}

const handleTableChange = (pag) => {
  pagination.value.current = pag.current
  pagination.value.pageSize = pag.pageSize
  fetchData()
}

const handleView = (record) => {
  router.push({
    name: 'car-rental-order-detail',
    query: { orderNo: record.orderNo },
  })
}

fetchData()
</script>

<style scoped>
.danger-text {
  color: #ff4d4f;
}
</style>
