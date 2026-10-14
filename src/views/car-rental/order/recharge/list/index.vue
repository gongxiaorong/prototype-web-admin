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
          <a-col :span="6">
            <a-form-item label="创建时间">
              <a-range-picker
                v-model:value="queryParams.createTimeRange"
                style="width: 100%"
                :allow-clear="true"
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

    <a-card title="充值订单">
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
          <template v-else-if="column.key === 'amount'">
            {{ getCurrencySymbol() }} {{ record.amount }}
          </template>
          <template v-else-if="column.key === 'giftAmount'">
            {{ record.giftAmount ? `${getCurrencySymbol()} ${record.giftAmount}` : '-' }}
          </template>
          <template v-else-if="column.key === 'payChannel'">
            {{ payChannelMap[record.payChannel] || record.payChannel }}
          </template>
          <template v-else-if="column.key === 'payStatus'">
            <a-tag :color="getPayStatusColor(record.payStatus)">
              {{ getPayStatusText(record.payStatus) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'cancelTime'">
            {{ record.cancelTime || '-' }}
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
import { rechargeOrderMock } from '../mock'
import { getCurrencySymbol } from '@/utils/utils'

const router = useRouter()

const storeOptions = [
  { id: 1, storeName: '旗舰店' },
  { id: 2, storeName: '体验店' },
  { id: 3, storeName: '直营店' },
]

const payChannelMap = {
  '2C2P': '2C2P',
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

// 列表默认按状态排序（生命周期：待支付→支付中→已支付→退款中→部分退款→全部退款→已取消）
const payStatusOrder = {
  UNPAID: 0,
  PAYING: 1,
  PAID: 2,
  REFUNDING: 3,
  PARTIAL_REFUND: 4,
  FULL_REFUND: 5,
  CANCELLED: 6,
}

const columns = [
  { title: '所属门店', dataIndex: 'storeName', key: 'storeName', width: 120 },
  { title: '订单编号', dataIndex: 'orderNo', key: 'orderNo', width: 160 },
  { title: '用户账号', key: 'accountInfo', width: 220 },
  { title: '充值金额（IDR）', dataIndex: 'amount', key: 'amount', width: 140 },
  { title: '赠送金额（IDR）', dataIndex: 'giftAmount', key: 'giftAmount', width: 140 },
  { title: '支付渠道', dataIndex: 'payChannel', key: 'payChannel', width: 120 },
  { title: '支付状态', dataIndex: 'payStatus', key: 'payStatus', width: 100 },
  { title: '支付时间', dataIndex: 'payTime', key: 'payTime', width: 180 },
  { title: '取消时间', dataIndex: 'cancelTime', key: 'cancelTime', width: 180 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', fixed: 'right', width: 100 },
]

const queryParams = reactive({
  storeId: null,
  orderNo: '',
  account: '',
  phone: '',
  email: '',
  payChannel: null,
  payStatus: null,
  createTimeRange: null,
})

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

// TODO: 接入充值订单列表接口，当前为模拟数据 + 前端筛选
const mockData = rechargeOrderMock

const fetchData = () => {
  loading.value = true
  try {
    // TODO: 接入充值订单列表接口，当前为模拟数据 + 前端筛选
    let list = mockData.slice()
    if (queryParams.storeId) list = list.filter((i) => i.storeId === queryParams.storeId)
    if (queryParams.orderNo) list = list.filter((i) => i.orderNo.includes(queryParams.orderNo))
    if (queryParams.account) list = list.filter((i) => i.account.includes(queryParams.account))
    if (queryParams.phone) list = list.filter((i) => i.phone.includes(queryParams.phone))
    if (queryParams.email) list = list.filter((i) => i.email.includes(queryParams.email))
    if (queryParams.payChannel) list = list.filter((i) => i.payChannel === queryParams.payChannel)
    if (queryParams.payStatus) list = list.filter((i) => i.payStatus === queryParams.payStatus)
    if (queryParams.createTimeRange && queryParams.createTimeRange.length === 2) {
      const start = dayjs(queryParams.createTimeRange[0]).format('YYYY-MM-DD')
      const end = dayjs(queryParams.createTimeRange[1]).format('YYYY-MM-DD')
      list = list.filter((i) => {
        const d = i.createTime.slice(0, 10)
        return d >= start && d <= end
      })
    }
    list.sort((a, b) => (payStatusOrder[a.payStatus] ?? 99) - (payStatusOrder[b.payStatus] ?? 99))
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
    payChannel: null,
    payStatus: null,
    createTimeRange: null,
  })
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

const handleView = (record) => {
  router.push({ name: 'car-rental-order-recharge-detail', query: { orderNo: record.orderNo } })
}

fetchData()
</script>

<style scoped>
.contact-link {
  display: block;
  font-size: 12px;
  line-height: 20px;
}
</style>
