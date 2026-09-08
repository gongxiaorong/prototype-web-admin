<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-select
                v-model:value="queryParams.shopId"
                placeholder="请选择"
                allow-clear
                :options="shopOptions"
                style="width: 100%"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="订单编号">
              <a-input :maxlength="32" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="账号">
              <a-input :maxlength="64" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="手机号">
              <a-input :maxlength="15" placeholder="请输入" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="邮箱">
              <a-input :maxlength="64" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="套餐名称">
              <a-select placeholder="请选择" style="width: 100%" :allow-clear="true">
                <a-select-option
                  v-for="(text, value) in packageNameMap"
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
                <a-select-option
                  v-for="(text, value) in rentTypeMap"
                  :key="value"
                  :value="value"
                >
                  {{ text }}
                </a-select-option>
              </a-select>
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
                <a-button type="primary" @click="handleSearch">搜索</a-button>
                <a-button @click="handleReset">重置</a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card title="车电套餐">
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

    <a-modal
      title="绑定车辆"
      :open="assignVehicleVisible"
      width="600px"
      @cancel="handleAssignVehicleCancel"
      @ok="handleAssignVehicleConfirm"
    >
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="车型">
          <span>{{ assignVehicleRecord?.carModel || '-' }}</span>
        </a-form-item>
        <a-form-item label="车架号">
          <a-select
            v-model:value="assignVehicleForm.vin"
            show-search
            placeholder="请选择车架号"
            style="width: 100%"
            :options="vinOptions"
          />
        </a-form-item>
      </a-form>
    </a-modal>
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
const orderStatusOrder = {
  CREATED: 1,
  READY: 2,
  IN_USE: 3,
  TO_RETURN: 4,
  OVERDUE: 5,
  BREACH: 6,
  COMPLETED: 7,
  CANCELLED: 8,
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
const packageNameMap = {
  标准骑行套餐: '标准骑行套餐',
  长租尊享套餐: '长租尊享套餐',
  周末畅骑套餐: '周末畅骑套餐',
}

// 搜索：所属门店选项
const shopOptions = [
  { label: '雅迪总店', value: '1' },
  { label: '雅迪代理商A', value: '2' },
  { label: '雅迪门店B', value: '3' },
]
const shopNameMap = {
  1: '雅迪总店',
  2: '雅迪代理商A',
  3: '雅迪门店B',
}

// 搜索条件
const queryParams = reactive({
  shopId: undefined,
})
const getOrderStatusText = (s) => orderStatusMap[s] || s
const getOrderStatusColor = (s) => orderStatusColorMap[s] || 'default'
const getPayStatusText = (_s, orderStatus) => (orderStatus === 'CREATED' ? '待支付' : '已支付')
const getPayStatusColor = (_s, orderStatus) => (orderStatus === 'CREATED' ? 'orange' : 'green')
const getRentTypeText = (t) => rentTypeMap[t] || t

const columns = [
  { title: '所属门店', dataIndex: 'shopName', key: 'shopName', width: 120 },
  { title: '订单编号', dataIndex: 'orderNo', key: 'orderNo' },
  { title: '账号', dataIndex: 'account', key: 'account' },
  { title: '手机号', dataIndex: 'phone', key: 'phone' },
  { title: '邮箱', dataIndex: 'email', key: 'email' },
  { title: '套餐名称', dataIndex: 'packageName', key: 'packageName' },
  { title: '订单状态', dataIndex: 'orderStatus', key: 'orderStatus' },
  { title: '租赁方案', dataIndex: 'rentType', key: 'rentType' },
  { title: '租赁时间', dataIndex: 'rentStart', key: 'rentStart' },
  { title: '租金(IDR)', dataIndex: 'rentFee', key: 'rentFee' },
  { title: '押金(IDR)', dataIndex: 'deposit', key: 'deposit' },
  {
    title: '合计(IDR)',
    key: 'total',
    customRender: ({ record }) =>
      ((Number(record.rentFee) || 0) + (Number(record.deposit) || 0)).toFixed(2),
  },
  {
    title: '支付渠道',
    dataIndex: 'payChannel',
    key: 'payChannel',
    customRender: ({ text }) => payChannelMap[text] || text,
  },
  { title: '支付状态', dataIndex: 'payStatus', key: 'payStatus' },
  { title: '支付时间', dataIndex: 'payTime', key: 'payTime' },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime' },
  { title: '操作', key: 'action', fixed: 'right', width: 100 },
]

const pagination = ref({
  current: 1,
  pageSize: 20,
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
    // TODO: 接入车电套餐列表接口，当前为模拟数据
    dataList.value = [
      {
        orderNo: 'PKG202608240014',
        account: 'agus_pratama',
        phone: '081322233344',
        email: 'agus@example.com',
        packageName: '标准骑行套餐',
        carModel: 'YD-E-Bike Lite',
        batteryModel: 'YD-BAT-001',
        orderStatus: 'IN_USE',
        rentFee: 100000,
        deposit: 100000,
        rentType: 'daily',
        rentCount: 7,
        rentStart: '2026-08-18 09:00:00',
        rentEnd: '2026-08-25 09:00:00',
        payChannel: 'OFFLINE',
        payStatus: 'PAID',
        payTime: '2026-08-18 08:50:00',
        createTime: '2026-08-18 08:40:00',
      },
      {
        orderNo: 'PKG202608240011',
        account: 'joko_widodo',
        phone: '081299988877',
        email: 'joko@example.com',
        packageName: '长租尊享套餐',
        carModel: 'YD-E-Bike Pro',
        batteryModel: 'YD-BAT-002',
        orderStatus: 'CREATED',
        rentFee: 800000,
        deposit: 300000,
        rentType: 'monthly',
        rentCount: 1,
        rentStart: '2026-08-25 09:00:00',
        rentEnd: '2026-09-25 09:00:00',
        payChannel: 'OFFLINE',
        payTime: '-',
        createTime: '2026-08-24 11:30:12',
      },
      {
        orderNo: 'PKG202608160006',
        account: 'rina_saputri',
        phone: '081244455566',
        email: 'rina@example.com',
        packageName: '标准骑行套餐',
        carModel: 'YD-E-Bike Lite',
        batteryModel: 'YD-BAT-001',
        orderStatus: 'CREATED',
        rentFee: 100000,
        deposit: 100000,
        rentType: 'daily',
        rentCount: 3,
        rentStart: '2026-08-16 10:00:00',
        rentEnd: '2026-08-19 10:00:00',
        payChannel: '2C2P',
        payTime: '-',
        createTime: '2026-08-16 09:50:00',
      },
      {
        orderNo: 'PKG202608100001',
        account: 'budi_santoso',
        phone: '081277744422',
        email: 'budi@example.com',
        packageName: '标准骑行套餐',
        carModel: 'YD-E-Bike Lite',
        batteryModel: 'YD-BAT-001',
        orderStatus: 'READY',
        rentFee: 100000,
        deposit: 100000,
        rentType: 'daily',
        rentCount: 7,
        rentStart: '2026-08-10 19:00:00',
        rentEnd: '2026-08-17 19:00:00',
        payChannel: '2C2P',
        payTime: '2026-08-10 19:06:05',
        createTime: '2026-08-10 19:05:21',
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
        payChannel: '2C2P',
        payTime: '2026-08-13 09:13:10',
        createTime: '2026-08-13 09:12:33',
      },
      {
        orderNo: 'PKG202608150007',
        account: 'agus_setiawan',
        phone: '081266677788',
        email: 'agus@example.com',
        packageName: '周末畅骑套餐',
        carModel: 'YD-E-Bike Pro',
        batteryModel: 'YD-BAT-002',
        orderStatus: 'TO_RETURN',
        rentFee: 150000,
        deposit: 100000,
        rentType: 'weekly',
        rentCount: 1,
        rentStart: '2026-08-15 13:00:00',
        rentEnd: '2026-08-22 13:00:00',
        payChannel: '2C2P',
        payTime: '2026-08-15 13:10:42',
        createTime: '2026-08-15 13:10:00',
      },
      {
        orderNo: 'PKG202608140008',
        account: 'dewi_anggraini',
        phone: '081277788899',
        email: 'dewi@example.com',
        packageName: '长租尊享套餐',
        carModel: 'YD-E-Bike Lite',
        batteryModel: 'YD-BAT-003',
        orderStatus: 'OVERDUE',
        rentFee: 800000,
        deposit: 300000,
        rentType: 'monthly',
        rentCount: 2,
        rentStart: '2026-08-14 15:00:00',
        rentEnd: '2026-10-14 15:00:00',
        payChannel: '2C2P',
        payTime: '2026-08-14 15:05:38',
        createTime: '2026-08-14 15:05:00',
      },
      {
        orderNo: 'PKG202608130009',
        account: 'budi_hartono',
        phone: '081288899900',
        email: 'budi2@example.com',
        packageName: '标准骑行套餐',
        carModel: 'YD-E-Bike Pro',
        batteryModel: 'YD-BAT-001',
        orderStatus: 'BREACH',
        rentFee: 150000,
        deposit: 100000,
        rentType: 'weekly',
        rentCount: 2,
        rentStart: '2026-08-13 10:00:00',
        rentEnd: '2026-08-27 10:00:00',
        payChannel: '2C2P',
        payTime: '2026-08-13 10:15:33',
        createTime: '2026-08-13 10:15:00',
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
        payTime: '2026-08-11 08:30:55',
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
        payChannel: '2C2P',
        payTime: '-',
        createTime: '2026-08-09 11:20:44',
      },
      {
        orderNo: 'PKG202608240015',
        account: 'rika_amalia',
        phone: '081377788899',
        email: 'rika@example.com',
        packageName: '标准骑行套餐',
        carModel: 'YD-E-Bike Lite',
        batteryModel: 'YD-BAT-001',
        orderStatus: 'READY',
        rentFee: 100000,
        deposit: 100000,
        rentType: 'daily',
        rentCount: 2,
        rentStart: '2026-08-24 14:00:00',
        rentEnd: '2026-08-26 14:00:00',
        payChannel: 'OFFLINE',
        payStatus: 'PAID',
        payTime: '2026-08-24 13:20:00',
        createTime: '2026-08-24 13:15:00',
      },
      {
        orderNo: 'PKG202608240016',
        account: 'bagus_pamungkas',
        phone: '081388899900',
        email: 'bagus@example.com',
        packageName: '周末畅骑套餐',
        carModel: 'YD-E-Bike Pro',
        batteryModel: 'YD-BAT-003',
        orderStatus: 'TO_RETURN',
        rentFee: 150000,
        deposit: 100000,
        rentType: 'weekly',
        rentCount: 1,
        rentStart: '2026-08-20 10:00:00',
        rentEnd: '2026-08-27 10:00:00',
        payChannel: 'OFFLINE',
        payStatus: 'PAID',
        payTime: '2026-08-20 09:45:00',
        createTime: '2026-08-20 09:40:00',
      },
      {
        orderNo: 'PKG202608240017',
        account: 'fitri_handayani',
        phone: '081399900011',
        email: 'fitri@example.com',
        packageName: '长租尊享套餐',
        carModel: 'YD-E-Bike Lite',
        batteryModel: 'YD-BAT-002',
        orderStatus: 'OVERDUE',
        rentFee: 800000,
        deposit: 300000,
        rentType: 'monthly',
        rentCount: 1,
        rentStart: '2026-08-10 09:00:00',
        rentEnd: '2026-09-10 09:00:00',
        payChannel: 'OFFLINE',
        payStatus: 'PAID',
        payTime: '2026-08-10 08:30:00',
        createTime: '2026-08-10 08:25:00',
      },
      {
        orderNo: 'PKG202608240018',
        account: 'hendra_gunawan',
        phone: '081300011122',
        email: 'hendra@example.com',
        packageName: '标准骑行套餐',
        carModel: 'YD-E-Bike Pro',
        batteryModel: 'YD-BAT-001',
        orderStatus: 'BREACH',
        rentFee: 100000,
        deposit: 100000,
        rentType: 'daily',
        rentCount: 7,
        rentStart: '2026-08-08 10:00:00',
        rentEnd: '2026-08-15 10:00:00',
        payChannel: 'OFFLINE',
        payStatus: 'PAID',
        payTime: '2026-08-08 09:50:00',
        createTime: '2026-08-08 09:45:00',
      },
      {
        orderNo: 'PKG202608240019',
        account: 'indah_permatasari',
        phone: '081311122233',
        email: 'indah@example.com',
        packageName: '标准骑行套餐',
        carModel: 'YD-E-Bike Lite',
        batteryModel: 'YD-BAT-001',
        orderStatus: 'COMPLETED',
        rentFee: 100000,
        deposit: 100000,
        rentType: 'daily',
        rentCount: 3,
        rentStart: '2026-08-18 09:00:00',
        rentEnd: '2026-08-21 09:00:00',
        payChannel: 'OFFLINE',
        payStatus: 'PAID',
        payTime: '2026-08-18 08:40:00',
        createTime: '2026-08-18 08:35:00',
      },
      {
        orderNo: 'PKG202608240020',
        account: 'joko_susilo',
        phone: '081322233344',
        email: 'joko2@example.com',
        packageName: '周末畅骑套餐',
        carModel: 'YD-E-Bike Pro',
        batteryModel: 'YD-BAT-002',
        orderStatus: 'CANCELLED',
        rentFee: 150000,
        deposit: 100000,
        rentType: 'weekly',
        rentCount: 2,
        rentStart: '2026-08-22 11:00:00',
        rentEnd: '2026-09-05 11:00:00',
        payChannel: 'OFFLINE',
        payStatus: 'UNPAID',
        payTime: '-',
        createTime: '2026-08-22 10:20:00',
      },
    ]
    // 模拟数据补充所属门店（按记录轮换分配，接入接口后由后端返回 shopId）
    const shopIds = ['1', '2', '3']
    dataList.value = dataList.value.map((item, index) => {
      const shopId = shopIds[index % shopIds.length]
      return { ...item, shopId, shopName: shopNameMap[shopId] }
    })
    // 按所属门店筛选
    if (queryParams.shopId) {
      dataList.value = dataList.value.filter((item) => item.shopId === queryParams.shopId)
    }
    // 按订单状态顺序排列（已创建 → 已取消）
    dataList.value.sort(
      (a, b) => (orderStatusOrder[a.orderStatus] || 99) - (orderStatusOrder[b.orderStatus] || 99),
    )
    pagination.value.total = dataList.value.length
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchData()
}

const handleReset = () => {
  queryParams.shopId = undefined
  pagination.value.current = 1
  fetchData()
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
