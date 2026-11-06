<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-input :maxlength="32" placeholder="请输入" />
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
            <a-form-item label="车型">
              <a-select placeholder="请选择" style="width: 100%" allow-clear>
                <a-select-option
                  v-for="(text, value) in vehicleModelMap"
                  :key="value"
                  :value="value"
                >
                  {{ text }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="车架号">
              <a-input :maxlength="32" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="订单状态">
              <a-select
                v-model:value="queryParams.orderStatuses"
                mode="multiple"
                placeholder="请选择"
                style="width: 100%"
                allow-clear
              >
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
              <a-select
                v-model:value="queryParams.rentType"
                placeholder="请选择"
                style="width: 100%"
                allow-clear
              >
                <a-select-option value="hourly">时租</a-select-option>
                <a-select-option value="daily">日租</a-select-option>
                <a-select-option value="weekly">周租</a-select-option>
                <a-select-option value="monthly">月租</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="支付渠道">
              <a-select
                v-model:value="queryParams.payChannel"
                placeholder="请选择"
                style="width: 100%"
                allow-clear
              >
                <a-select-option value="2C2P">2C2P</a-select-option>
                <a-select-option value="OFFLINE">线下支付</a-select-option>
                <a-select-option value="WALLET">钱包</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="支付状态">
              <a-select
                v-model:value="queryParams.payStatus"
                placeholder="请选择"
                style="width: 100%"
                allow-clear
              >
                <a-select-option value="PAID">已支付</a-select-option>
                <a-select-option value="UNPAID">待支付</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="租赁时间">
              <a-range-picker
                v-model:value="queryParams.rentTimeRange"
                style="width: 100%"
                show-time
                format="YYYY-MM-DD HH:mm:ss"
                :placeholder="['开始时间', '结束时间']"
              />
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

    <a-card title="车辆租赁">
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'accountInfo'">
            <a class="contact-link" @click="goUserDetail(record)">{{ record.account }}</a>
            <a class="contact-link" @click="goUserDetail(record)">{{ record.phone }}</a>
            <a class="contact-link" @click="goUserDetail(record)">{{ record.email }}</a>
          </template>
          <template v-else-if="column.key === 'vin'">
            <a v-if="record.vin" @click="goVehicleDetail(record)">{{ record.vin }}</a>
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'orderStatus'">
            <a-tag :color="getOrderStatusColor(record.orderStatus)">
              {{ getOrderStatusText(record.orderStatus) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'rentFee'">
            <div class="amount-text">{{ rentLines(record).paid }}</div>
            <div class="amount-text amount-sub-text">{{ rentLines(record).due }}</div>
          </template>
          <template v-else-if="column.key === 'deposit'">
            <div class="amount-text">{{ depositLines(record).paid }}</div>
            <div class="amount-text amount-sub-text">{{ depositLines(record).due }}</div>
          </template>
          <template v-else-if="column.key === 'total'">
            <div class="amount-text">{{ totalLines(record).paid }}</div>
            <div class="amount-text amount-sub-text">{{ totalLines(record).due }}</div>
          </template>
          <template v-else-if="column.key === 'rentType'">
            <a-tag color="blue"
              >{{ getRentTypeText(record.rentType) }} × {{ record.rentCount
              }}{{ rentTypeUnitMap[record.rentType] }}</a-tag
            >
            <div
              v-if="record.totalPeriods"
              style="margin-top: 2px; font-size: 12px; color: rgba(0, 0, 0, 0.45)"
            >
              已租 {{ record.rentCount }} / {{ record.totalPeriods }} 期
            </div>
          </template>
          <template v-else-if="column.key === 'payStatus'">
            <a-tag :color="payStatusColor(record)">{{ payStatusText(record) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'rentStart'">
            {{ getLeaseRange(record) }}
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
import dayjs from '@/utils/dayjs'
import { formatAmount } from '@/utils/utils'
import {
  getLeasePeriod,
  getLeaseRange,
  getLifecycleDeposit,
  getLifecyclePaidDeposit,
  getLifecyclePaidRent,
  getLifecyclePaidTotal,
  getLifecycleRentFee,
  getLifecycleTotal,
  isMainPaid,
} from '../../utils/orderLifecycle.js'

const router = useRouter()

const orderStatusMap = {
  CREATED: '已创建',
  READY: '待绑定',
  IN_USE: '租赁中',
  TO_RETURN: '即将到期',
  OVERDUE: '已到期',
  BREACH: '违约锁单',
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

const getOrderStatusText = (status) => orderStatusMap[status] || status
const getOrderStatusColor = (status) => orderStatusColorMap[status] || 'default'

// 租赁方案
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

// 支付渠道映射（列表支付信息仅取主订单口径，续租单渠道见订单详情）
const payChannelMap = {
  '2C2P': '2C2P',
  OFFLINE: '线下支付',
  WALLET: '钱包',
  ALIPAY: '支付宝',
  WECHAT: '微信',
}

// 主订单支付状态：以主订单支付时间判断（与金额列的已支付/待支付同源）
const payStatusText = (record) => (isMainPaid(record) ? '已支付' : '待支付')
const payStatusColor = (record) => (isMainPaid(record) ? 'green' : 'orange')

// 金额副行：分「已支付 / 待支付」两行展示（待支付 = 应收 - 已支付）
const paidDueLines = (amount, paid) => ({
  paid: `已支付 ${formatAmount(paid)}`,
  due: `待支付 ${formatAmount(Math.max(amount - paid, 0))}`,
})

const rentLines = (record) =>
  paidDueLines(getLifecycleRentFee(record), getLifecyclePaidRent(record))
const depositLines = (record) =>
  paidDueLines(getLifecycleDeposit(record), getLifecyclePaidDeposit(record))
const totalLines = (record) =>
  paidDueLines(getLifecycleTotal(record), getLifecyclePaidTotal(record))



const vehicleModelMap = {
  V1: '雅迪 V1',
  V2: '雅迪 V2',
  V3: '雅迪 V3',
  V5: '雅迪 V5',
}

const columns = [
  { title: '所属门店', dataIndex: 'storeName', key: 'storeName', width: 120 },
  { title: '订单编号', dataIndex: 'orderNo', key: 'orderNo' },
  { title: '用户账号', key: 'accountInfo' },
  { title: '车型', dataIndex: 'vehicleModel', key: 'vehicleModel' },
  { title: '车架号', dataIndex: 'vin', key: 'vin' },
  { title: '订单状态', dataIndex: 'orderStatus', key: 'orderStatus', width: 100 },
  { title: '租赁方案', dataIndex: 'rentType', key: 'rentType' },
  { title: '租赁时间', dataIndex: 'rentStart', key: 'rentStart' },
  { title: '租金 (IDR)', dataIndex: 'rentFee', key: 'rentFee' },
  { title: '押金 (IDR)', dataIndex: 'deposit', key: 'deposit' },
  { title: '合计 (IDR)', key: 'total' },
  {
    title: '支付渠道',
    dataIndex: 'payChannel',
    key: 'payChannel',
    // 仅主订单渠道（续租单渠道见订单详情）
    customRender: ({ text }) => payChannelMap[text] || text || '-',
  },
  { title: '支付状态', key: 'payStatus' },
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
const queryParams = reactive({
  rentType: undefined, // 租赁方案
  payChannel: undefined, // 支付渠道（仅主订单）
  payStatus: undefined, // 支付状态（仅主订单）
  orderStatuses: [], // 订单状态（多选）
  rentTimeRange: null, // 租赁时间（租赁周期与所选时间段有交集即命中）
})

// 所属门店（原型 mock：与筛选门店选项一致，按行分配）
const storeNames = ['旗舰店', '体验店', '直营店']

const fetchData = async () => {
  loading.value = true
  try {
    // TODO: 接入订单列表接口，当前为模拟数据
    dataList.value = [
      {
        orderNo: 'YD202608240012',
        // 续租单（生命周期口径：租金/合计/租赁时间聚合未取消的续租单）
        renewSubOrders: [
          {
            subOrderNo: 'YD202608260013',
            renewType: 'MANUAL',
            newRentStart: '2026-08-25 09:00:00',
            newRentEnd: '2026-08-28 09:00:00',
            renewRentFee: 150000,
            subPayStatus: '待支付',
          },
          {
            subOrderNo: 'YD202608280014',
            renewType: 'AUTO',
            newRentStart: '2026-08-28 09:00:00',
            newRentEnd: '2026-08-30 09:00:00',
            renewRentFee: 100000,
            subPayStatus: '已支付',
          },
        ],
        account: 'dewi_lestari',
        phone: '081311122233',
        email: 'dewi@example.com',
        vehicleModel: 'V5',
        vin: 'LVFAC2AG5J3000888',
        orderStatus: 'IN_USE',
        rentFee: 150000,
        deposit: 300000,
        rentType: 'daily',
        rentCount: 3,
        rentStart: '2026-08-22 09:00:00',
        rentEnd: '2026-08-25 09:00:00',
        createTime: '2026-08-22 08:40:00',
        payChannel: 'OFFLINE',
        payStatus: 'PAID',
        payTime: '2026-08-22 08:30:00',
      },
      {
        orderNo: 'YD202608160006',
        account: 'rina_saputri',
        phone: '081244455566',
        email: 'rina@example.com',
        vehicleModel: 'V3',
        vin: '',
        orderStatus: 'CREATED',
        rentFee: 80000,
        deposit: 150000,
        rentType: 'hourly',
        rentCount: 2,
        rentStart: '2026-08-16 10:00:00',
        rentEnd: '2026-08-16 12:00:00',
        createTime: '2026-08-16 09:50:00',
        payChannel: '2C2P',
        payTime: '-',
      },
      {
        orderNo: 'YD202608100004',
        account: 'budi_santoso',
        phone: '081277744422',
        email: 'budi@example.com',
        vehicleModel: 'V1',
        vin: '',
        orderStatus: 'READY',
        rentFee: 50000,
        deposit: 100000,
        rentType: 'hourly',
        rentCount: 5,
        rentStart: '2026-08-10 19:00:00',
        rentEnd: '2026-08-10 24:00:00',
        createTime: '2026-08-10 19:05:21',
        payChannel: '2C2P',
        payTime: '-',
      },
      {
        orderNo: 'YD202608130001',
        renewSubOrders: [
          {
            subOrderNo: 'YD202610130023',
            renewType: 'AUTO',
            newRentStart: '2026-10-13 09:00:00',
            newRentEnd: '2026-11-13 09:00:00',
            renewRentFee: 1200000,
            subPayStatus: '已支付',
          },
        ],
        account: 'user_annie',
        phone: '081234567890',
        email: 'annie@example.com',
        vehicleModel: 'V3',
        vin: 'LVFAC2AG5J3000123',
        orderStatus: 'IN_USE',
        rentFee: 1200000,
        deposit: 500000,
        rentType: 'monthly',
        rentCount: 2,
        rentStart: '2026-08-13 09:00:00',
        rentEnd: '2026-10-13 09:00:00',
        createTime: '2026-08-13 09:12:33',
        payChannel: '2C2P',
        payTime: '2026-08-13 09:10:00',
      },
      {
        orderNo: 'YD202608150007',
        account: 'agus_setiawan',
        phone: '081266677788',
        email: 'agus@example.com',
        vehicleModel: 'V5',
        vin: 'LVFAC2AG5J3000303',
        orderStatus: 'TO_RETURN',
        rentFee: 220000,
        deposit: 200000,
        rentType: 'daily',
        rentCount: 1,
        rentStart: '2026-08-15 13:00:00',
        rentEnd: '2026-08-16 13:00:00',
        createTime: '2026-08-15 13:10:00',
        payChannel: '2C2P',
        payTime: '2026-08-15 13:05:00',
      },
      {
        orderNo: 'YD202608140008',
        account: 'dewi_anggraini',
        phone: '081277788899',
        email: 'dewi@example.com',
        vehicleModel: 'V1',
        vin: 'LVFAC2AG5J3000404',
        orderStatus: 'OVERDUE',
        rentFee: 99000,
        deposit: 100000,
        rentType: 'hourly',
        rentCount: 4,
        rentStart: '2026-08-14 15:00:00',
        rentEnd: '2026-08-14 19:00:00',
        createTime: '2026-08-14 15:05:00',
        payChannel: '2C2P',
        payTime: '2026-08-14 14:50:00',
      },
      {
        orderNo: 'YD202608130009',
        account: 'budi_hartono',
        phone: '081288899900',
        email: 'budi2@example.com',
        vehicleModel: 'V2',
        vin: 'LVFAC2AG5J3000505',
        orderStatus: 'BREACH',
        rentFee: 500000,
        deposit: 300000,
        rentType: 'weekly',
        rentCount: 2,
        rentStart: '2026-08-13 10:00:00',
        rentEnd: '2026-08-27 10:00:00',
        createTime: '2026-08-13 10:15:00',
        payChannel: '2C2P',
        payTime: '2026-08-13 10:05:00',
      },
      {
        orderNo: 'YD202608110003',
        renewSubOrders: [
          {
            subOrderNo: 'YD202608250024',
            renewType: 'MANUAL',
            newRentStart: '2026-08-18 08:00:00',
            newRentEnd: '2026-08-25 08:00:00',
            renewRentFee: 450000,
            subPayStatus: '已支付',
          },
          {
            subOrderNo: 'YD202608250025',
            renewType: 'MANUAL',
            newRentStart: '2026-08-25 08:00:00',
            newRentEnd: '2026-09-01 08:00:00',
            renewRentFee: 450000,
            subPayStatus: '待支付',
            cancelRenew: true,
          },
        ],
        account: 'siti_nurhaliza',
        phone: '081255599877',
        email: 'siti@example.com',
        vehicleModel: 'V1',
        vin: 'LVFAC2AG5J3000789',
        orderStatus: 'COMPLETED',
        rentFee: 450000,
        deposit: 300000,
        rentType: 'weekly',
        rentCount: 1,
        rentStart: '2026-08-11 08:00:00',
        rentEnd: '2026-08-18 08:00:00',
        createTime: '2026-08-11 08:30:00',
        payChannel: '2C2P',
        payTime: '2026-08-11 08:25:00',
      },
      {
        orderNo: 'YD202608090005',
        account: 'maya_putri',
        phone: '081233366699',
        email: 'maya@example.com',
        vehicleModel: 'V2',
        vin: 'LVFAC2AG5J3000101',
        orderStatus: 'CANCELLED',
        rentFee: 300000,
        deposit: 200000,
        rentType: 'daily',
        rentCount: 2,
        rentStart: '2026-08-09 11:00:00',
        rentEnd: '2026-08-11 11:00:00',
        createTime: '2026-08-09 11:20:44',
        payChannel: '2C2P',
        payTime: '2026-08-09 11:10:00',
      },
      {
        orderNo: 'YD202608180010',
        account: 'dedi_prasetyo',
        phone: '081299988877',
        email: 'dedi@example.com',
        vehicleModel: 'V2',
        vin: '',
        orderStatus: 'CREATED',
        rentFee: 90000,
        deposit: 150000,
        rentType: 'daily',
        rentCount: 1,
        rentStart: '2026-08-18 14:00:00',
        rentEnd: '2026-08-19 14:00:00',
        createTime: '2026-08-18 13:30:00',
        payChannel: 'OFFLINE',
        payStatus: 'UNPAID',
        payTime: '-',
      },
      {
        orderNo: 'YD202608240015',
        account: 'rika_amalia',
        phone: '081377788899',
        email: 'rika@example.com',
        vehicleModel: 'V4',
        vin: 'LVFAC2AG5J3000666',
        orderStatus: 'READY',
        rentFee: 120000,
        deposit: 200000,
        rentType: 'daily',
        rentCount: 2,
        rentStart: '2026-08-24 14:00:00',
        rentEnd: '2026-08-26 14:00:00',
        createTime: '2026-08-24 13:20:00',
        payChannel: 'OFFLINE',
        payStatus: 'PAID',
        payTime: '2026-08-24 13:10:00',
      },
      {
        orderNo: 'YD202608240016',
        account: 'bagus_pamungkas',
        phone: '081388899900',
        email: 'bagus@example.com',
        vehicleModel: 'V3',
        vin: 'LVFAC2AG5J3000777',
        orderStatus: 'TO_RETURN',
        rentFee: 180000,
        deposit: 250000,
        rentType: 'daily',
        rentCount: 2,
        rentStart: '2026-08-22 10:00:00',
        rentEnd: '2026-08-24 10:00:00',
        createTime: '2026-08-22 09:45:00',
        payChannel: 'OFFLINE',
        payStatus: 'PAID',
        payTime: '2026-08-22 09:30:00',
      },
      {
        orderNo: 'YD202608240017',
        account: 'fitri_handayani',
        phone: '081399900011',
        email: 'fitri@example.com',
        vehicleModel: 'V5',
        vin: 'LVFAC2AG5J3000999',
        orderStatus: 'OVERDUE',
        rentFee: 260000,
        deposit: 300000,
        rentType: 'weekly',
        rentCount: 1,
        rentStart: '2026-08-10 09:00:00',
        rentEnd: '2026-08-17 09:00:00',
        createTime: '2026-08-10 08:30:00',
        payChannel: 'OFFLINE',
        payStatus: 'PAID',
        payTime: '2026-08-10 08:20:00',
      },
      {
        orderNo: 'YD202608240018',
        account: 'hendra_gunawan',
        phone: '081300011122',
        email: 'hendra@example.com',
        vehicleModel: 'V2',
        vin: 'LVFAC2AG5J3000111',
        orderStatus: 'BREACH',
        rentFee: 320000,
        deposit: 200000,
        rentType: 'monthly',
        rentCount: 1,
        rentStart: '2026-08-05 10:00:00',
        rentEnd: '2026-09-05 10:00:00',
        createTime: '2026-08-05 09:50:00',
        payChannel: 'OFFLINE',
        payStatus: 'PAID',
        payTime: '2026-08-05 09:40:00',
      },
      {
        orderNo: 'YD202608240019',
        account: 'indah_permatasari',
        phone: '081311122233',
        email: 'indah@example.com',
        vehicleModel: 'V1',
        vin: 'LVFAC2AG5J3000222',
        orderStatus: 'COMPLETED',
        rentFee: 150000,
        deposit: 150000,
        rentType: 'daily',
        rentCount: 3,
        rentStart: '2026-08-18 09:00:00',
        rentEnd: '2026-08-21 09:00:00',
        createTime: '2026-08-18 08:40:00',
        payChannel: 'OFFLINE',
        payStatus: 'PAID',
        payTime: '2026-08-18 08:30:00',
      },
      {
        orderNo: 'YD202608240020',
        account: 'joko_susilo',
        phone: '081322233344',
        email: 'joko2@example.com',
        vehicleModel: 'V3',
        vin: 'LVFAC2AG5J3000333',
        orderStatus: 'CANCELLED',
        rentFee: 200000,
        deposit: 200000,
        rentType: 'daily',
        rentCount: 2,
        rentStart: '2026-08-20 11:00:00',
        rentEnd: '2026-08-22 11:00:00',
        createTime: '2026-08-20 10:20:00',
        payChannel: 'OFFLINE',
        payStatus: 'UNPAID',
        payTime: '-',
      },
    ]
    // 原型 mock：为每行分配所属门店（接入接口后由后端返回）
    dataList.value = dataList.value.map((item, index) => ({
      ...item,
      storeName: storeNames[index % storeNames.length],
    }))
    // 租赁方案筛选
    if (queryParams.rentType) {
      dataList.value = dataList.value.filter((item) => item.rentType === queryParams.rentType)
    }
    // 支付渠道 / 支付状态筛选（仅主订单口径）
    if (queryParams.payChannel) {
      dataList.value = dataList.value.filter((item) => item.payChannel === queryParams.payChannel)
    }
    if (queryParams.payStatus) {
      const wantPaid = queryParams.payStatus === 'PAID'
      dataList.value = dataList.value.filter((item) => isMainPaid(item) === wantPaid)
    }
    // 按订单状态筛选（多选）
    if (queryParams.orderStatuses.length) {
      dataList.value = dataList.value.filter((item) =>
        queryParams.orderStatuses.includes(item.orderStatus),
      )
    }
    // 按租赁时间筛选：租赁周期（主订单 + 未取消续租单）与所选时间段有交集即命中
    if (queryParams.rentTimeRange && queryParams.rentTimeRange.length === 2) {
      const start = dayjs(queryParams.rentTimeRange[0]).format('YYYY-MM-DD HH:mm:ss')
      const end = dayjs(queryParams.rentTimeRange[1]).format('YYYY-MM-DD HH:mm:ss')
      dataList.value = dataList.value.filter((item) => {
        const period = getLeasePeriod(item)
        return period.start <= end && period.end >= start
      })
    }
    // 按订单状态顺序排列（已创建 → 已取消）
    dataList.value.sort(
      (a, b) => (orderStatusOrder[a.orderStatus] || 99) - (orderStatusOrder[b.orderStatus] || 99),
    )
    pagination.value.total = dataList.value.length
    // 总期数（原型：统一 920 期，实际应来自定价配置快照）
    dataList.value.forEach((item) => {
      item.totalPeriods = 920
    })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchData()
}

const handleReset = () => {
  queryParams.rentType = undefined
  queryParams.payChannel = undefined
  queryParams.payStatus = undefined
  queryParams.orderStatuses = []
  queryParams.rentTimeRange = null
  pagination.value.current = 1
  fetchData()
}

const handleTableChange = (pag) => {
  pagination.value.current = pag.current
  pagination.value.pageSize = pag.pageSize
  fetchData()
}

// 跳转用户详情
const goUserDetail = (record) => {
  router.push({ name: 'car-rental-user-detail', query: { account: record.account } })
}

// 跳转车辆详情（原型以车架号作为定位参数）
const goVehicleDetail = (record) => {
  router.push({ name: 'car-rental-device-vehicle-detail', params: { id: record.vin } })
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

.amount-text {
  font-size: 12px;
  line-height: 20px;
}

.amount-sub-text {
  color: rgba(0, 0, 0, 0.45);
}

.contact-link {
  display: block;
  font-size: 12px;
  line-height: 20px;
}
</style>
