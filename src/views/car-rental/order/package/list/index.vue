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
            <a-form-item label="套餐名称">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="关联车型">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="订单状态">
              <a-select placeholder="请选择" :allow-clear="true">
                <a-select-option
                  v-for="(text, value) in orderStatusMap"
                  :key="value"
                  :value="value"
                >
                  {{ text }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="关联电池">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="支付渠道">
              <a-select placeholder="请选择" :allow-clear="true">
                <a-select-option v-for="(text, value) in payChannelMap" :key="value" :value="value">
                  {{ text }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="支付状态">
              <a-select placeholder="请选择" :allow-clear="true">
                <a-select-option v-for="(text, value) in payStatusMap" :key="value" :value="value">
                  {{ text }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="开始时间">
              <a-range-picker style="width: 100%" placeholder="开始日期" :allow-clear="true" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="结束时间">
              <a-range-picker style="width: 100%" placeholder="结束日期" :allow-clear="true" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item>
              <a-space>
                <a-button type="primary">搜索</a-button>
                <a-button>重置</a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card title="套餐订单">
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'orderStatus'">
            <a-tag :color="getOrderStatusColor(record.orderStatus)">
              {{ getOrderStatusText(record.orderStatus) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'rentFee'">
            IDR {{ record.rentFee.toLocaleString() }}
          </template>
          <template v-else-if="column.key === 'deposit'">
            IDR {{ record.deposit.toLocaleString() }}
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
          <template v-else-if="column.key === 'payStatus'">
            <a-tag :color="getPayStatusColor(record.payStatus)">
              {{ getPayStatusText(record.payStatus) }}
            </a-tag>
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
  IN_USE: 'green',
  COMPLETED: 'default',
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
const payChannelMap = {
  '2C2P': '2C2P',
  ALIPAY: '支付宝',
  WECHAT: '微信',
}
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
const getOrderStatusText = (s) => orderStatusMap[s] || s
const getOrderStatusColor = (s) => orderStatusColorMap[s] || 'default'
const getPayStatusText = (s) => payStatusMap[s] || s
const getPayStatusColor = (s) => payStatusColorMap[s] || 'default'
const getRentTypeText = (t) => rentTypeMap[t] || t

const columns = [
  { title: '订单编号', dataIndex: 'orderNo', key: 'orderNo' },
  { title: '账号', dataIndex: 'account', key: 'account' },
  { title: '手机号', dataIndex: 'phone', key: 'phone' },
  { title: '邮箱', dataIndex: 'email', key: 'email' },
  { title: '套餐名称', dataIndex: 'packageName', key: 'packageName' },
  { title: '关联车型', dataIndex: 'carModel', key: 'carModel' },
  { title: '关联电池', dataIndex: 'batteryModel', key: 'batteryModel' },
  { title: '订单状态', dataIndex: 'orderStatus', key: 'orderStatus' },
  { title: '租金(IDR)', dataIndex: 'rentFee', key: 'rentFee' },
  { title: '押金(IDR)', dataIndex: 'deposit', key: 'deposit' },
  { title: '租赁方案', dataIndex: 'rentType', key: 'rentType' },
  { title: '租期', dataIndex: 'rentStart', key: 'rentStart' },
  { title: '支付渠道', dataIndex: 'payChannel', key: 'payChannel' },
  { title: '支付状态', dataIndex: 'payStatus', key: 'payStatus' },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime' },
  { title: '操作', key: 'action', fixed: 'right', width: 120 },
]

const queryParams = reactive({})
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
    // TODO: 接入套餐订单列表接口，当前为模拟数据
    dataList.value = [
      {
        orderNo: 'PKG202608100001',
        account: 'budi_santoso',
        phone: '081277744422',
        email: 'budi@example.com',
        packageName: '标准骑行套餐',
        carModel: 'YD-E-Bike Lite',
        batteryModel: 'YD-BAT-001',
        orderStatus: 'PENDING',
        rentFee: 100000,
        deposit: 100000,
        rentType: 'daily',
        rentCount: 7,
        rentStart: '2026-08-10 19:00:00',
        rentEnd: '2026-08-17 19:00:00',
        payChannel: '2C2P',
        payStatus: 'UNPAID',
        createTime: '2026-08-10 19:05:21',
      },
      {
        orderNo: 'PKG202608120002',
        account: 'kevin_wong',
        phone: '081298765432',
        email: 'kevin@example.com',
        packageName: '长租尊享套餐',
        carModel: 'YD-E-Bike Pro',
        batteryModel: 'YD-BAT-002',
        orderStatus: 'PAID',
        rentFee: 800000,
        deposit: 300000,
        rentType: 'monthly',
        rentCount: 3,
        rentStart: '2026-08-12 14:00:00',
        rentEnd: '2026-11-12 14:00:00',
        payChannel: 'ALIPAY',
        payStatus: 'PAID',
        createTime: '2026-08-12 14:45:10',
      },
      {
        orderNo: 'PKG202608130003',
        account: 'user_annie',
        phone: '081234567890',
        email: 'annie@example.com',
        packageName: '周末畅骑套餐',
        carModel: 'YD-E-Bike Lite',
        batteryModel: 'YD-BAT-003',
        orderStatus: 'IN_USE',
        rentFee: 150000,
        deposit: 100000,
        rentType: 'weekly',
        rentCount: 2,
        rentStart: '2026-08-13 09:00:00',
        rentEnd: '2026-08-27 09:00:00',
        payChannel: 'WECHAT',
        payStatus: 'PAID',
        createTime: '2026-08-13 09:12:33',
      },
      {
        orderNo: 'PKG202608110004',
        account: 'siti_nurhaliza',
        phone: '081255599877',
        email: 'siti@example.com',
        packageName: '标准骑行套餐',
        carModel: 'YD-E-Bike Lite',
        batteryModel: 'YD-BAT-001',
        orderStatus: 'COMPLETED',
        rentFee: 100000,
        deposit: 100000,
        rentType: 'daily',
        rentCount: 7,
        rentStart: '2026-08-11 08:00:00',
        rentEnd: '2026-08-18 08:00:00',
        payChannel: '2C2P',
        payStatus: 'PAID',
        createTime: '2026-08-11 08:30:00',
      },
      {
        orderNo: 'PKG202608090005',
        account: 'maya_putri',
        phone: '081233366699',
        email: 'maya@example.com',
        packageName: '长租尊享套餐',
        carModel: 'YD-E-Bike Pro',
        batteryModel: 'YD-BAT-002',
        orderStatus: 'CANCELLED',
        rentFee: 800000,
        deposit: 300000,
        rentType: 'monthly',
        rentCount: 1,
        rentStart: '2026-08-09 11:00:00',
        rentEnd: '2026-09-09 11:00:00',
        payChannel: 'ALIPAY',
        payStatus: 'REFUND',
        createTime: '2026-08-09 11:20:44',
      },
    ]
    pagination.value.total = dataList.value.length
  } finally {
    loading.value = false
  }
}

const handleView = (record) => {
  router.push({
    name: 'car-rental-order-package-detail',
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
