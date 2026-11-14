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
              <a-select
                v-model:value="queryParams.packageNames"
                mode="multiple"
                placeholder="请选择"
                style="width: 100%"
                :allow-clear="true"
              >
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
            <a-form-item label="车型">
              <a-select
                v-model:value="queryParams.carModel"
                placeholder="请选择"
                allow-clear
                style="width: 100%"
                :options="carModelOptions"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="电池型号">
              <a-select
                v-model:value="queryParams.batteryModel"
                placeholder="请选择"
                allow-clear
                style="width: 100%"
                :options="batteryModelOptions"
              />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="车架号">
              <a-input :maxlength="32" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="电池编号">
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
                :allow-clear="true"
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
            <a-form-item label="业务类型">
              <a-select
                v-model:value="queryParams.businessModes"
                mode="multiple"
                placeholder="请选择"
                style="width: 100%"
                allow-clear
              >
                <a-select-option value="lease">租赁</a-select-option>
                <a-select-option value="rentToOwn">以租代购</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="租赁方案">
              <a-select
                v-model:value="queryParams.rentTypes"
                mode="multiple"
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
            <a-form-item label="租期">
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
          <template v-if="column.key === 'accountInfo'">
            <a class="contact-link" @click="goUserDetail(record)">{{ record.account }}</a>
            <a class="contact-link" @click="goUserDetail(record)">{{ record.phone }}</a>
            <a class="contact-link" @click="goUserDetail(record)">{{ record.email }}</a>
          </template>
          <template v-else-if="column.key === 'carModel'">
            <div>{{ record.carModel || '-' }}</div>
            <a v-if="record.vin" class="contact-link" @click="goVehicleDetail(record)">
              {{ record.vin }}
            </a>
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'batteryModel'">
            <div>{{ record.batteryModel || '-' }}</div>
            <a v-if="record.batteryNo" class="contact-link" @click="goBatteryDetail(record)">
              {{ record.batteryNo }}
            </a>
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
          <template v-else-if="column.key === 'businessMode'">
            <a-tag :color="businessModeColorMap[record.businessMode || 'lease']">
              {{ businessModeTextMap[record.businessMode || 'lease'] }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'rentType'">
            <a-tag color="blue">
              {{ getRentTypeText(record.rentType) }}
              <template v-if="record.businessMode !== 'rentToOwn'">
                × {{ record.rentCount }}{{ rentTypeUnitMap[record.rentType] }}
              </template>
            </a-tag>
            <div
              v-if="record.businessMode === 'rentToOwn' && record.totalPeriods"
              style="margin-top: 2px; font-size: 12px; color: rgba(0, 0, 0, 0.45)"
            >
              {{ record.rentCount }} / {{ record.totalPeriods }} 期
            </div>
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
import dayjs from '@/utils/dayjs'
import {
  businessModeColorMap,
  businessModeTextMap,
  carOrderStatusColorMap as orderStatusColorMap,
  carOrderStatusOrder as orderStatusOrder,
  carOrderStatusTextMap as orderStatusMap,
  formatAmount,
} from '@/utils/utils'
import {
  attachMockInstallmentBills,
  getLeasePeriod,
  getLeaseRange,
  getLifecycleDeposit,
  getLifecyclePaidDeposit,
  getLifecyclePaidRent,
  getLifecyclePaidTotal,
  getLifecycleRentFee,
  getLifecycleTotal,
} from '../../../utils/orderLifecycle.js'

const router = useRouter()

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

// 搜索：车型 / 电池型号选项
const carModelOptions = [
  { label: 'YD-E-Bike Lite', value: 'YD-E-Bike Lite' },
  { label: 'YD-E-Bike Pro', value: 'YD-E-Bike Pro' },
]
const batteryModelOptions = [
  { label: 'YD-BAT-001', value: 'YD-BAT-001' },
  { label: 'YD-BAT-002', value: 'YD-BAT-002' },
  { label: 'YD-BAT-003', value: 'YD-BAT-003' },
]

// 搜索条件
const queryParams = reactive({
  shopId: undefined,
  carModel: undefined, // 车型
  batteryModel: undefined, // 电池型号
  packageNames: [], // 套餐名称（多选）
  businessModes: [], // 业务类型（多选：租赁 / 以租代购）
  rentTypes: [], // 租赁方案（多选）
  orderStatuses: [], // 订单状态（多选）
  rentTimeRange: null, // 租赁时间（租赁周期与所选时间段有交集即命中）
})
const getOrderStatusText = (s) => orderStatusMap[s] || s
const getOrderStatusColor = (s) => orderStatusColorMap[s] || 'default'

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



const columns = [
  { title: '所属门店', dataIndex: 'shopName', key: 'shopName', width: 120 },
  { title: '订单编号', dataIndex: 'orderNo', key: 'orderNo' },
  { title: '用户信息', key: 'accountInfo' },
  { title: '套餐名称', dataIndex: 'packageName', key: 'packageName' },
  { title: '车型 / 车架号', dataIndex: 'carModel', key: 'carModel' },
  { title: '电池型号 / 电池编号', dataIndex: 'batteryModel', key: 'batteryModel' },
  { title: '业务类型', key: 'businessMode', width: 110 },
  { title: '租赁方案', dataIndex: 'rentType', key: 'rentType' },
  { title: '租期', dataIndex: 'rentStart', key: 'rentStart' },
  { title: '订单状态', dataIndex: 'orderStatus', key: 'orderStatus' },
  { title: '租金 (IDR)', dataIndex: 'rentFee', key: 'rentFee' },
  { title: '押金 (IDR)', dataIndex: 'deposit', key: 'deposit' },
  { title: '合计 (IDR)', key: 'total' },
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
        // 续租单（生命周期口径：租金/合计/租赁时间聚合未取消的续租单）
        renewSubOrders: [
          {
            subOrderNo: 'PKG202608260015',
            renewType: 'MANUAL',
            newRentStart: '2026-08-25 09:00:00',
            newRentEnd: '2026-08-30 09:00:00',
            renewRentFee: 100000,
            subPayStatus: '待支付',
          },
          {
            subOrderNo: 'PKG202608300016',
            renewType: 'AUTO',
            newRentStart: '2026-08-30 09:00:00',
            newRentEnd: '2026-09-04 09:00:00',
            renewRentFee: 100000,
            subPayStatus: '已支付',
          },
        ],
        account: 'agus_pratama',
        phone: '081322233344',
        email: 'agus@example.com',
        packageName: '标准骑行套餐',
        carModel: 'YD-E-Bike Lite',
        batteryModel: 'YD-BAT-001',
        orderStatus: 'IN_USE',
        rentFee: 100000,
        deposit: 90000,
        // 改价记录（主订单）：押金 100000 → 90000，列表展示现价并划线原价
        priceChanges: [
          {
            changeNo: 'GJ202608190001',
            changeType: 'DEPOSIT',
            oldAmount: 100000,
            newAmount: 100000,
            diffAmount: 0,
            oldDeposit: 100000,
            newDeposit: 90000,
            diffDeposit: -10000,
            reason: '套餐押金优惠',
            operator: 'op_admin',
            status: 'EFFECTIVE',
            createTime: '2026-08-19 10:00:00',
          },
        ],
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
        renewSubOrders: [
          {
            subOrderNo: 'PKG202609100017',
            renewType: 'AUTO',
            newRentStart: '2026-08-27 09:00:00',
            newRentEnd: '2026-09-10 09:00:00',
            renewRentFee: 300000,
            subPayStatus: '已支付',
          },
        ],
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
        renewSubOrders: [
          {
            subOrderNo: 'PKG202608250024',
            renewType: 'MANUAL',
            newRentStart: '2026-08-18 08:00:00',
            newRentEnd: '2026-08-25 08:00:00',
            renewRentFee: 100000,
            subPayStatus: '已支付',
          },
          {
            subOrderNo: 'PKG202608250025',
            renewType: 'MANUAL',
            newRentStart: '2026-08-25 08:00:00',
            newRentEnd: '2026-09-01 08:00:00',
            renewRentFee: 100000,
            subPayStatus: '待支付',
            cancelRenew: true,
          },
        ],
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
    // 模拟数据补充车架号/电池编号（与车辆/电池订单列表及套餐详情同源；未绑定的订单为空）
    const deviceMap = {
      PKG202608240014: { vin: 'LVFAC2AG5J3000606', batteryNo: 'BAT-80002' },
      PKG202608130003: { vin: 'LVFAC2AG5J3000202', batteryNo: 'BAT-80003' },
      PKG202608150007: { vin: 'LVFAC2AG5J3000303', batteryNo: 'BAT-80007' },
      PKG202608140008: { vin: 'LVFAC2AG5J3000404', batteryNo: 'BAT-80008' },
      PKG202608130009: { vin: 'LVFAC2AG5J3000505', batteryNo: 'BAT-80009' },
      PKG202608110004: { vin: 'LVFAC2AG5J3000789', batteryNo: 'BAT-80004' },
      PKG202608090005: { vin: 'LVFAC2AG5J3000101', batteryNo: 'BAT-80005' },
      PKG202608240015: { vin: 'LVFAC2AG5J3000666', batteryNo: 'BAT-80011' },
      PKG202608240016: { vin: 'LVFAC2AG5J3000777', batteryNo: 'BAT-80012' },
      PKG202608240017: { vin: 'LVFAC2AG5J3000999', batteryNo: 'BAT-80013' },
      PKG202608240018: { vin: 'LVFAC2AG5J3000111', batteryNo: 'BAT-80014' },
      PKG202608240019: { vin: 'LVFAC2AG5J3000222', batteryNo: 'BAT-80015' },
      PKG202608240020: { vin: 'LVFAC2AG5J3000333', batteryNo: 'BAT-80016' },
    }
    dataList.value = dataList.value.map((item, index) => {
      const shopId = shopIds[index % shopIds.length]
      const device = deviceMap[item.orderNo] || {}
      return {
        ...item,
        shopId,
        shopName: shopNameMap[shopId],
        vin: device.vin || '',
        batteryNo: device.batteryNo || '',
      }
    })
    // 按所属门店筛选
    if (queryParams.shopId) {
      dataList.value = dataList.value.filter((item) => item.shopId === queryParams.shopId)
    }
    // 按车型筛选
    if (queryParams.carModel) {
      dataList.value = dataList.value.filter((item) => item.carModel === queryParams.carModel)
    }
    // 按电池型号筛选
    if (queryParams.batteryModel) {
      dataList.value = dataList.value.filter(
        (item) => item.batteryModel === queryParams.batteryModel,
      )
    }
    // 套餐名称筛选（多选）
    if (queryParams.packageNames.length) {
      dataList.value = dataList.value.filter((item) =>
        queryParams.packageNames.includes(item.packageName),
      )
    }
    // 业务类型筛选（多选，缺省视为租赁）
    if (queryParams.businessModes.length) {
      dataList.value = dataList.value.filter((item) =>
        queryParams.businessModes.includes(item.businessMode || 'lease'),
      )
    }
    // 租赁方案筛选（多选）
    if (queryParams.rentTypes.length) {
      dataList.value = dataList.value.filter((item) =>
        queryParams.rentTypes.includes(item.rentType),
      )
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
    // 套餐总期数（原型：统一 920 期，实际应来自套餐定价配置快照）
    // 原型演示：固定订单为以租代购，生成 2..12 期账期（与详情页 mock 保持同一单）
    dataList.value.forEach((item) => {
      item.totalPeriods = 920
      if (item.orderNo === 'PKG202608240014') attachMockInstallmentBills(item, 12)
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
  queryParams.shopId = undefined
  queryParams.carModel = undefined
  queryParams.batteryModel = undefined
  queryParams.packageNames = []
  queryParams.businessModes = []
  queryParams.rentTypes = []
  queryParams.orderStatuses = []
  queryParams.rentTimeRange = null
  pagination.value.current = 1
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

// 跳转电池详情（原型以电池编号作为定位参数）
const goBatteryDetail = (record) => {
  router.push({ name: 'car-rental-device-battery-detail', params: { id: record.batteryNo } })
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
