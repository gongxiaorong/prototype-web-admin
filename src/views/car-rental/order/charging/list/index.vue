<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-select
                v-model:value="queryParams.storeId"
                placeholder="请选择"
                style="width: 100%"
                allow-clear
              >
                <a-select-option v-for="item in storeOptions" :key="item.id" :value="item.id">
                  {{ item.storeName }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="订单编号">
              <a-input v-model:value="queryParams.orderNo" :maxlength="32" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="账号">
              <a-input v-model:value="queryParams.account" :maxlength="64" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="手机号">
              <a-input v-model:value="queryParams.phone" :maxlength="15" placeholder="请输入" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="邮箱">
              <a-input v-model:value="queryParams.email" :maxlength="64" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="订单状态">
              <a-select
                v-model:value="queryParams.orderStatus"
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
            <a-form-item label="支付渠道">
              <a-select
                v-model:value="queryParams.payChannel"
                placeholder="请选择"
                style="width: 100%"
                allow-clear
              >
                <a-select-option v-for="(text, value) in payChannelMap" :key="value" :value="value">
                  {{ text }}
                </a-select-option>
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
                <a-select-option v-for="(text, value) in payStatusMap" :key="value" :value="value">
                  {{ text }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="开始时间">
              <a-range-picker
                v-model:value="queryParams.startTimeRange"
                style="width: 100%"
                show-time
                format="YYYY-MM-DD HH:mm:ss"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="结束时间">
              <a-range-picker
                v-model:value="queryParams.endTimeRange"
                style="width: 100%"
                show-time
                format="YYYY-MM-DD HH:mm:ss"
              />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary" @click="fetchData">搜索</a-button>
              <a-button @click="handleReset">重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card title="充电订单">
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
          <template v-else-if="column.key === 'selectedDuration'">
            {{ record.selectedDuration }} 分钟
          </template>
          <template v-else-if="column.key === 'actualDuration'">
            {{ record.actualDuration }} 分钟
          </template>
          <template v-else-if="column.key === 'unitPrice'">
            {{ getCurrencySymbol() }} 245/分钟
          </template>
          <template v-else-if="column.key === 'orderAmount'">
            {{ getCurrencySymbol() }} {{ record.orderAmount }}
          </template>
          <template v-else-if="column.key === 'payChannel'">
            {{ payChannelMap[record.payChannel] || record.payChannel }}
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
import dayjs from '@/utils/dayjs'
import { getCurrencySymbol } from '@/utils/utils'
import { chargingOrderMock } from '../mock'

const router = useRouter()

const storeOptions = [
  { id: 1, storeName: '旗舰店' },
  { id: 2, storeName: '体验店' },
  { id: 3, storeName: '直营店' },
]

const orderStatusMap = {
  CREATED: '已创建',
  CHARGING: '充电中',
  FINISHED: '已完成',
  CANCELLED: '已取消',
}
const orderStatusColorMap = {
  CREATED: 'default',
  CHARGING: 'cyan',
  FINISHED: 'green',
  CANCELLED: 'default',
}
const getOrderStatusText = (status) => orderStatusMap[status] || status
const getOrderStatusColor = (status) => orderStatusColorMap[status] || 'default'

const payChannelMap = {
  '2C2P': '2C2P',
  OFFLINE: '线下支付',
  WALLET: '钱包',
}

const payStatusMap = {
  UNPAID: '待支付',
  PAYING: '支付中',
  PAID: '已支付',
  REFUNDING: '退款中',
  PARTIAL_REFUND: '部分退款',
  FULL_REFUND: '全部退款',
  CANCELLED: '已取消',
}
const payStatusColorMap = {
  UNPAID: 'orange',
  PAYING: 'blue',
  PAID: 'green',
  REFUNDING: 'purple',
  PARTIAL_REFUND: 'gold',
  FULL_REFUND: 'red',
  CANCELLED: 'default',
}
const getPayStatusText = (status) => payStatusMap[status] || status
const getPayStatusColor = (status) => payStatusColorMap[status] || 'default'

const columns = [
  { title: '所属门店', dataIndex: 'storeName', key: 'storeName', width: 120 },
  { title: '订单编号', dataIndex: 'orderNo', key: 'orderNo', width: 180 },
  { title: '账号', dataIndex: 'account', key: 'account', width: 180 },
  { title: '手机号', dataIndex: 'phone', key: 'phone', width: 140 },
  { title: '邮箱', dataIndex: 'email', key: 'email', width: 200 },
  { title: '设备编号', dataIndex: 'deviceNo', key: 'deviceNo', width: 160 },
  { title: '单价（IDR）', dataIndex: 'unitPrice', key: 'unitPrice', width: 140 },
  { title: '订单状态', dataIndex: 'orderStatus', key: 'orderStatus', width: 100 },
  { title: '选择充电时长', dataIndex: 'selectedDuration', key: 'selectedDuration', width: 140 },
  { title: '实际充电时长', dataIndex: 'actualDuration', key: 'actualDuration', width: 140 },
  { title: '订单金额（IDR）', dataIndex: 'orderAmount', key: 'orderAmount', width: 140 },
  { title: '支付渠道', dataIndex: 'payChannel', key: 'payChannel', width: 120 },
  { title: '支付状态', dataIndex: 'payStatus', key: 'payStatus', width: 100 },
  { title: '支付时间', dataIndex: 'payTime', key: 'payTime', width: 180 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', fixed: 'right', width: 100 },
]

const queryParams = reactive({
  storeId: null,
  orderNo: '',
  account: '',
  phone: '',
  email: '',
  orderStatus: null,
  payChannel: null,
  payStatus: null,
  startTimeRange: null,
  endTimeRange: null,
})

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

// 订单状态先后顺序
const orderStatusOrder = { CREATED: 1, CHARGING: 2, FINISHED: 3, CANCELLED: 4 }

// 支付状态先后顺序
const payStatusOrder = {
  UNPAID: 0,
  PAYING: 1,
  PAID: 2,
  REFUNDING: 3,
  PARTIAL_REFUND: 4,
  FULL_REFUND: 5,
  CANCELLED: 6,
}

// 列表数据来源于 ../mock（与详情页共用同一份）
const fetchData = () => {
  loading.value = true
  try {
    let list = chargingOrderMock.slice()
    if (queryParams.storeId) list = list.filter((i) => i.storeId === queryParams.storeId)
    if (queryParams.orderNo) list = list.filter((i) => i.orderNo.includes(queryParams.orderNo))
    if (queryParams.account) list = list.filter((i) => i.account.includes(queryParams.account))
    if (queryParams.phone) list = list.filter((i) => i.phone.includes(queryParams.phone))
    if (queryParams.email) list = list.filter((i) => i.email.includes(queryParams.email))
    if (queryParams.orderStatus)
      list = list.filter((i) => i.orderStatus === queryParams.orderStatus)
    if (queryParams.payChannel) list = list.filter((i) => i.payChannel === queryParams.payChannel)
    if (queryParams.payStatus) list = list.filter((i) => i.payStatus === queryParams.payStatus)
    if (queryParams.startTimeRange && queryParams.startTimeRange.length === 2) {
      const start = dayjs(queryParams.startTimeRange[0]).format('YYYY-MM-DD HH:mm:ss')
      const end = dayjs(queryParams.startTimeRange[1]).format('YYYY-MM-DD HH:mm:ss')
      list = list.filter((i) => i.startTime >= start && i.startTime <= end)
    }
    if (queryParams.endTimeRange && queryParams.endTimeRange.length === 2) {
      const start = dayjs(queryParams.endTimeRange[0]).format('YYYY-MM-DD HH:mm:ss')
      const end = dayjs(queryParams.endTimeRange[1]).format('YYYY-MM-DD HH:mm:ss')
      list = list.filter((i) => i.endTime >= start && i.endTime <= end)
    }
    list.sort(
      (a, b) =>
        (orderStatusOrder[a.orderStatus] ?? 99) - (orderStatusOrder[b.orderStatus] ?? 99) ||
        (payStatusOrder[a.payStatus] ?? 99) - (payStatusOrder[b.payStatus] ?? 99),
    )
    dataList.value = list
    pagination.value.total = list.length
  } finally {
    loading.value = false
  }
}

const handleReset = () => {
  Object.assign(queryParams, {
    storeId: null,
    orderNo: '',
    account: '',
    phone: '',
    email: '',
    orderStatus: null,
    payChannel: null,
    payStatus: null,
    startTimeRange: null,
    endTimeRange: null,
  })
  pagination.value.current = 1
  fetchData()
}

const handleTableChange = (pag) => {
  pagination.value.current = pag.current
  pagination.value.pageSize = pag.pageSize
  fetchData()
}

const handleView = (record) => {
  router.push({ name: 'car-rental-order-charging-detail', query: { orderNo: record.orderNo } })
}

// 订单操作（取消订单 / 结束订单 / 退款均在订单详情页处理）

fetchData()
</script>
