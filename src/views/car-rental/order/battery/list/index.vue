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
            <a-form-item label="电池型号">
              <a-select placeholder="请选择" style="width: 100%" :allow-clear="true">
                <a-select-option
                  v-for="(text, value) in batteryModelMap"
                  :key="value"
                  :value="value"
                >
                  {{ text }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="电池编号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="订单状态">
              <a-select placeholder="请选择" style="width: 100%" :allow-clear="true">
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
          <a-col :span="6">
            <a-form-item label="租赁方案">
              <a-select placeholder="请选择" style="width: 100%" :allow-clear="true">
                <a-select-option v-for="(text, value) in rentTypeMap" :key="value" :value="value">
                  {{ text }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="支付渠道">
              <a-select placeholder="请选择" style="width: 100%" :allow-clear="true">
                <a-select-option v-for="(text, value) in payChannelMap" :key="value" :value="value">
                  {{ text }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="支付状态">
              <a-select placeholder="请选择" style="width: 100%" :allow-clear="true">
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
          <a-col :span="6">
            <a-form-item label="结束时间">
              <a-range-picker style="width: 100%" placeholder="结束日期" :allow-clear="true" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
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

    <a-card title="电池租赁">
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
            <a-tag :color="getPayStatusColor(record.payStatus, record.orderStatus)">
              {{ getPayStatusText(record.payStatus, record.orderStatus) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleView(record)">订单详情</a>
            </a-space>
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
  CREATED: '已创建',
  READY: '待取用',
  IN_USE: '进行中',
  TO_RETURN: '待归还',
  OVERDUE: '已超期',
  BREACH: '已违约',
  COMPLETED: '已完成',
  CANCELLED: '已取消',
}
const orderStatusColorMap = {
  CREATED: 'default',
  READY: 'blue',
  IN_USE: 'cyan',
  TO_RETURN: 'purple',
  OVERDUE: 'red',
  BREACH: 'volcano',
  COMPLETED: 'green',
  CANCELLED: 'default',
}
const payStatusMap = {
  UNPAID: '待支付',
  PAID: '已支付',
}
const payStatusColorMap = {
  UNPAID: 'orange',
  PAID: 'green',
}
const payChannelMap = {
  '2C2P': '2C2P',
  ALIPAY: '支付宝',
  WECHAT: '微信',
  OFFLINE: '线下支付',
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
const batteryModelMap = {
  'YD-BAT-001': 'YD-BAT-001',
  'YD-BAT-002': 'YD-BAT-002',
  'YD-BAT-003': 'YD-BAT-003',
}
const getOrderStatusText = (s) => orderStatusMap[s] || s
const getOrderStatusColor = (s) => orderStatusColorMap[s] || 'default'
const getPayStatusText = (_s, orderStatus) => (orderStatus === 'CREATED' ? '待支付' : '已支付')
const getPayStatusColor = (_s, orderStatus) => (orderStatus === 'CREATED' ? 'orange' : 'green')
const getRentTypeText = (t) => rentTypeMap[t] || t

const columns = [
  { title: '订单编号', dataIndex: 'orderNo', key: 'orderNo' },
  { title: '账号', dataIndex: 'account', key: 'account' },
  { title: '手机号', dataIndex: 'phone', key: 'phone' },
  { title: '邮箱', dataIndex: 'email', key: 'email' },
  { title: '电池型号', dataIndex: 'batteryModel', key: 'batteryModel' },
  { title: '电池编号', dataIndex: 'batteryNo', key: 'batteryNo' },
  { title: '订单状态', dataIndex: 'orderStatus', key: 'orderStatus' },
  { title: '租金(IDR)', dataIndex: 'rentFee', key: 'rentFee' },
  { title: '押金(IDR)', dataIndex: 'deposit', key: 'deposit' },
  { title: '租赁方案', dataIndex: 'rentType', key: 'rentType' },
  { title: '租赁时间', dataIndex: 'rentStart', key: 'rentStart' },
  {
    title: '支付渠道',
    dataIndex: 'payChannel',
    key: 'payChannel',
    customRender: ({ text }) => payChannelMap[text] || text,
  },
  { title: '支付状态', dataIndex: 'payStatus', key: 'payStatus' },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime' },
  { title: '操作', key: 'action', fixed: 'right', width: 100 },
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
    // TODO: 接入电池租赁列表接口，当前为模拟数据
    dataList.value = [
      {
        orderNo: 'BAT202608240013',
        account: 'siti_rahayu',
        phone: '081344455566',
        email: 'siti@example.com',
        batteryModel: 'YD-BAT-002',
        batteryNo: 'BAT-80010',
        orderStatus: 'IN_USE',
        rentFee: 20000,
        deposit: 100000,
        rentType: 'daily',
        rentCount: 5,
        rentStart: '2026-08-20 09:00:00',
        rentEnd: '2026-08-25 09:00:00',
        payChannel: 'OFFLINE',
        payStatus: 'PAID',
        createTime: '2026-08-20 08:35:00',
      },
      {
        orderNo: 'BAT202608160006',
        account: 'rina_saputri',
        phone: '081244455566',
        email: 'rina@example.com',
        batteryModel: 'YD-BAT-001',
        batteryNo: '',
        orderStatus: 'CREATED',
        rentFee: 20000,
        deposit: 100000,
        rentType: 'daily',
        rentCount: 3,
        rentStart: '2026-08-16 10:00:00',
        rentEnd: '2026-08-19 10:00:00',
        payChannel: '2C2P',
        createTime: '2026-08-16 09:50:00',
      },
      {
        orderNo: 'BAT202608100001',
        account: 'budi_santoso',
        phone: '081277744422',
        email: 'budi@example.com',
        batteryModel: 'YD-BAT-001',
        batteryNo: '',
        orderStatus: 'READY',
        rentFee: 20000,
        deposit: 50000,
        rentType: 'hourly',
        rentCount: 5,
        rentStart: '2026-08-10 19:00:00',
        rentEnd: '2026-08-10 24:00:00',
        payChannel: '2C2P',
        createTime: '2026-08-10 19:05:21',
      },
      {
        orderNo: 'BAT202608130003',
        account: 'user_annie',
        phone: '081234567890',
        email: 'annie@example.com',
        batteryModel: 'YD-BAT-001',
        batteryNo: 'BAT-80003',
        orderStatus: 'IN_USE',
        rentFee: 400000,
        deposit: 200000,
        rentType: 'monthly',
        rentCount: 2,
        rentStart: '2026-08-13 09:00:00',
        rentEnd: '2026-10-13 09:00:00',
        payChannel: '2C2P',
        createTime: '2026-08-13 09:12:33',
      },
      {
        orderNo: 'BAT202608150007',
        account: 'agus_setiawan',
        phone: '081266677788',
        email: 'agus@example.com',
        batteryModel: 'YD-BAT-002',
        batteryNo: 'BAT-80007',
        orderStatus: 'TO_RETURN',
        rentFee: 40000,
        deposit: 100000,
        rentType: 'weekly',
        rentCount: 1,
        rentStart: '2026-08-15 13:00:00',
        rentEnd: '2026-08-22 13:00:00',
        payChannel: '2C2P',
        createTime: '2026-08-15 13:10:00',
      },
      {
        orderNo: 'BAT202608140008',
        account: 'dewi_anggraini',
        phone: '081277788899',
        email: 'dewi@example.com',
        batteryModel: 'YD-BAT-003',
        batteryNo: 'BAT-80008',
        orderStatus: 'OVERDUE',
        rentFee: 40000,
        deposit: 100000,
        rentType: 'monthly',
        rentCount: 2,
        rentStart: '2026-08-14 15:00:00',
        rentEnd: '2026-10-14 15:00:00',
        payChannel: '2C2P',
        createTime: '2026-08-14 15:05:00',
      },
      {
        orderNo: 'BAT202608130009',
        account: 'budi_hartono',
        phone: '081288899900',
        email: 'budi2@example.com',
        batteryModel: 'YD-BAT-001',
        batteryNo: 'BAT-80009',
        orderStatus: 'BREACH',
        rentFee: 20000,
        deposit: 100000,
        rentType: 'weekly',
        rentCount: 2,
        rentStart: '2026-08-13 10:00:00',
        rentEnd: '2026-08-27 10:00:00',
        payChannel: '2C2P',
        createTime: '2026-08-13 10:15:00',
      },
      {
        orderNo: 'BAT202608110004',
        account: 'siti_nurhaliza',
        phone: '081255599877',
        email: 'siti@example.com',
        batteryModel: 'YD-BAT-003',
        batteryNo: 'BAT-80004',
        orderStatus: 'COMPLETED',
        rentFee: 120000,
        deposit: 150000,
        rentType: 'weekly',
        rentCount: 1,
        rentStart: '2026-08-11 08:00:00',
        rentEnd: '2026-08-18 08:00:00',
        payChannel: '2C2P',
        createTime: '2026-08-11 08:30:00',
      },
      {
        orderNo: 'BAT202608090005',
        account: 'maya_putri',
        phone: '081233366699',
        email: 'maya@example.com',
        batteryModel: 'YD-BAT-002',
        batteryNo: 'BAT-80005',
        orderStatus: 'CANCELLED',
        rentFee: 40000,
        deposit: 100000,
        rentType: 'daily',
        rentCount: 2,
        rentStart: '2026-08-09 11:00:00',
        rentEnd: '2026-08-11 11:00:00',
        payChannel: '2C2P',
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
    name: 'car-rental-order-battery-detail',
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
