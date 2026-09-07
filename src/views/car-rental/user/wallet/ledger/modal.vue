<template>
  <a-modal
    :open="visible"
    :title="typeTitleMap[currentType] || ''"
    width="1280px"
    :footer="null"
    @cancel="handleCancel"
  >
    <!-- 筛选区：流水类型 / 创建时间 -->
    <a-card class="mb-3" :bordered="false">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="流水类型">
              <a-select
                v-model:value="filters.txnType"
                placeholder="全部"
                allow-clear
                :options="txnTypeOptions"
              />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="创建时间">
              <a-range-picker
                v-model:value="filters.timeRange"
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

    <a-table
      :columns="columns"
      :data-source="list"
      :loading="loading"
      :pagination="pagination"
      size="small"
      @change="handleChange"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'relatedOrderNo'">
          <a
            v-if="record.relatedOrderNo && record.relatedOrderNo !== '-'"
            @click="goOrderDetail(record.relatedOrderNo)"
            >{{ record.relatedOrderNo }}</a
          >
          <template v-else>-</template>
        </template>
      </template>
    </a-table>
  </a-modal>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'

const visible = ref(false)
const currentAccount = ref(null)
const currentType = ref('recharge')
const typeTitleMap = { recharge: '充值余额流水', gift: '赠送余额流水' }
const list = ref([])
const loading = ref(false)
const filters = reactive({
  txnType: undefined,
  timeRange: [],
})
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  position: ['bottomCenter'],
  showTotal: (total) => `共 ${total} 条`,
})

const columns = [
  { title: '流水类型', dataIndex: 'txnType', key: 'txnType' },
  { title: '金额', dataIndex: 'amount', key: 'amount' },
  { title: '变动后余额', dataIndex: 'balanceAfter', key: 'balanceAfter' },
  { title: '关联订单', dataIndex: 'relatedOrderNo', key: 'relatedOrderNo' },
  { title: '操作账号', dataIndex: 'operator', key: 'operator' },
  { title: '备注', dataIndex: 'remark', key: 'remark', width: 200, ellipsis: true },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime' },
]

// 模拟流水（充值 + 赠送，按时间倒序）
const mockList = [
  {
    ledgerNo: 'L20260901001',
    txnType: '消费',
    amount: '-135000',
    balanceAfter: 315000,
    relatedOrderNo: 'YD202608260013',
    operator: 'system',
    remark: 'Potongan Perpanjangan Otomatis - Pesanan YD202608260013 Siklus Perpanjangan ke-2',
    createTime: '2026-09-01 00:00:00',
  },
  {
    ledgerNo: 'L20260831001',
    txnType: '消费',
    amount: '-135000',
    balanceAfter: 450000,
    relatedOrderNo: 'YD202608260013',
    operator: 'system',
    remark: 'Potongan Perpanjangan Otomatis - Pesanan YD202608260013 Siklus Perpanjangan ke-1',
    createTime: '2026-08-31 00:00:00',
  },
  {
    ledgerNo: 'L20260826002',
    txnType: '消费',
    amount: '-135000',
    balanceAfter: 585000,
    relatedOrderNo: 'YD202608260013',
    operator: 'system',
    remark: 'Potongan Perpanjangan Otomatis - Pesanan YD202608260013 Siklus Perpanjangan Pertama',
    createTime: '2026-08-26 00:00:00',
  },
  {
    ledgerNo: 'L20260830001',
    txnType: '提现',
    amount: '-10000',
    balanceAfter: 40000,
    relatedOrderNo: '-',
    operator: 'system',
    remark: 'Penarikan Manual Merchant',
    createTime: '2026-08-30 15:00:00',
  },
  {
    ledgerNo: 'G20260829001',
    txnType: '消费',
    amount: '-800',
    balanceAfter: 200,
    relatedOrderNo: 'ORD20260829001',
    operator: 'system',
    remark: '',
    createTime: '2026-08-29 10:20:00',
  },
  {
    ledgerNo: 'L20260828001',
    txnType: '消费',
    amount: '-250000',
    balanceAfter: 50000,
    relatedOrderNo: 'ORD20260828001',
    operator: 'system',
    remark: '',
    createTime: '2026-08-28 09:30:00',
  },
  {
    ledgerNo: 'G20260828001',
    txnType: '退款',
    amount: '+300',
    balanceAfter: 1000,
    relatedOrderNo: 'ORD20260815002',
    operator: 'system',
    remark: '',
    createTime: '2026-08-28 11:00:00',
  },
  {
    ledgerNo: 'L20260825001',
    txnType: '退款',
    amount: '+300000',
    balanceAfter: 300000,
    relatedOrderNo: 'ORD20260815002',
    operator: 'system',
    remark: '',
    createTime: '2026-08-25 11:00:00',
  },
  {
    ledgerNo: 'G20260822001',
    txnType: '充值',
    amount: '+1500',
    balanceAfter: 2700,
    relatedOrderNo: '-',
    operator: 'admin',
    remark: '新用户注册赠送',
    createTime: '2026-08-22 15:30:00',
  },
  {
    ledgerNo: 'L20260820001',
    txnType: '消费',
    amount: '-300000',
    balanceAfter: 0,
    relatedOrderNo: 'ORD20260815002',
    operator: 'system',
    remark: '',
    createTime: '2026-08-20 08:22:00',
  },
  {
    ledgerNo: 'L20260812001',
    txnType: '充值',
    amount: '+300000',
    balanceAfter: 300000,
    relatedOrderNo: 'RE20260812001',
    operator: 'system',
    remark: '',
    createTime: '2026-08-12 14:00:00',
  },
  {
    ledgerNo: 'L20260810001',
    txnType: '消费',
    amount: '-450000',
    balanceAfter: 0,
    relatedOrderNo: 'ORD20260801001',
    operator: 'system',
    remark: '',
    createTime: '2026-08-10 09:12:00',
  },
  {
    ledgerNo: 'G20260815001',
    txnType: '扣减',
    amount: '-1000',
    balanceAfter: 1200,
    relatedOrderNo: '-',
    operator: 'admin',
    remark: '运营手动扣减',
    createTime: '2026-08-15 16:48:00',
  },
  {
    ledgerNo: 'L20260805001',
    txnType: '提现',
    amount: '-20000',
    balanceAfter: 450000,
    relatedOrderNo: '-',
    operator: 'system',
    remark: 'Penarikan Manual Merchant',
    createTime: '2026-08-05 16:40:00',
  },
  {
    ledgerNo: 'G20260812001',
    txnType: '消费',
    amount: '-500',
    balanceAfter: 2200,
    relatedOrderNo: 'ORD20260801001',
    operator: 'system',
    remark: '',
    createTime: '2026-08-12 09:12:00',
  },
  {
    ledgerNo: 'L20260801001',
    txnType: '充值',
    amount: '+50000',
    balanceAfter: 50000,
    relatedOrderNo: 'RE20260801001',
    operator: 'system',
    remark: '',
    createTime: '2026-08-01 10:00:00',
  },
  {
    ledgerNo: 'G20260810001',
    txnType: '充值',
    amount: '+800',
    balanceAfter: 2700,
    relatedOrderNo: '-',
    operator: 'admin',
    remark: '充值活动返赠',
    createTime: '2026-08-10 14:00:00',
  },
  {
    ledgerNo: 'G20260802001',
    txnType: '充值',
    amount: '+2000',
    balanceAfter: 2200,
    relatedOrderNo: '-',
    operator: 'admin',
    remark: '运营赠送入账',
    createTime: '2026-08-02 14:30:00',
  },
]

// 类型筛选选项（从流水数据中提取去重，按业务顺序排序；充值余额排除"扣减"）
const txnTypeOrder = ['充值', '消费', '退款', '提现', '扣减']
const txnTypeOptions = computed(() => {
  const types = new Set(mockList.map((item) => item.txnType))
  // 充值余额流水不包含"扣减"类型
  if (currentType.value === 'recharge') types.delete('扣减')
  // 赠送余额流水不包含"提现"类型
  if (currentType.value === 'gift') types.delete('提现')
  return [...types]
    .sort((a, b) => {
      const ia = txnTypeOrder.indexOf(a)
      const ib = txnTypeOrder.indexOf(b)
      // 未在排序表中出现的排在末尾
      return (ia === -1 ? txnTypeOrder.length : ia) - (ib === -1 ? txnTypeOrder.length : ib)
    })
    .map((t) => ({
      value: t,
      label: t,
    }))
})

const resetFilters = () => {
  Object.assign(filters, { txnType: undefined, timeRange: [] })
  pagination.current = 1
}

const open = (account, type = 'recharge') => {
  currentAccount.value = account
  currentType.value = type
  resetFilters()
  visible.value = true
  fetchData()
}

const handleCancel = () => {
  visible.value = false
}

const handleReset = () => {
  resetFilters()
  fetchData()
}

const fetchData = async () => {
  loading.value = true
  try {
    // TODO: api.getLedger(currentAccount.value, currentType.value, { ...filters }, pagination)
    const prefix = currentType.value === 'gift' ? 'G' : 'L'
    const [start, end] = filters.timeRange || []

    list.value = mockList
      .filter((item) => {
        if (!String(item.ledgerNo).startsWith(prefix)) return false
        if (filters.txnType && item.txnType !== filters.txnType) return false
        if (start || end) {
          const t = dayjs(item.createTime)
          if (start && t.isBefore(start, 'day')) return false
          if (end && t.isAfter(end, 'day')) return false
        }
        return true
      })
      .sort((a, b) => String(b.createTime).localeCompare(String(a.createTime)))
    pagination.total = list.value.length
  } finally {
    loading.value = false
  }
}

const handleChange = (pag) => {
  pagination.current = pag.current
  pagination.pageSize = pag.pageSize
}

const router = useRouter()
// 关联订单跳转对应订单详情：RE 前缀为充值订单，其余视为租赁订单
const goOrderDetail = (orderNo) => {
  if (!orderNo || orderNo === '-') return
  if (orderNo.startsWith('RE')) {
    router.push({ name: 'car-rental-order-recharge-detail', query: { orderNo } })
  } else {
    router.push({ name: 'car-rental-order-detail', query: { orderNo } })
  }
}

defineExpose({ open })
</script>
