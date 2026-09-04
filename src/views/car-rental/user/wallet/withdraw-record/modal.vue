<template>
  <a-modal :open="visible" title="提现记录" width="1100px" :footer="null" @cancel="handleCancel">
    <!-- 筛选区：创建时间 -->
    <a-card class="mb-3" :bordered="false">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="提现类型">
              <a-select
                v-model:value="filters.withdrawType"
                placeholder="请选择提现类型"
                style="width: 100%"
                allow-clear
              >
                <a-select-option value="MERCHANT">商户提现</a-select-option>
                <a-select-option value="USER">用户提现</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="提现状态">
              <a-select
                v-model:value="filters.status"
                placeholder="请选择提现状态"
                style="width: 100%"
                allow-clear
              >
                <a-select-option value="PROCESSING">提现中</a-select-option>
                <a-select-option value="SUCCESS">提现成功</a-select-option>
                <a-select-option value="FAILED">提现失败</a-select-option>
              </a-select>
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
      :pagination="false"
      size="small"
      row-key="withdrawNo"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'amount'">
          <span>Rp {{ record.amount }}</span>
        </template>
        <template v-else-if="column.key === 'status'">
          <a-tag :color="getStatusColor(record.status)">
            {{ getStatusText(record.status) }}
          </a-tag>
        </template>
      </template>
    </a-table>
  </a-modal>

  <!-- 手动提现弹窗：线下给现金后，商户手动扣减充值余额并记一笔（独立于记录弹窗） -->
  <a-modal
    :open="manualVisible"
    title="手动提现"
    width="640px"
    :confirm-loading="manualSubmitting"
    @ok="submitManualWithdraw"
    @cancel="manualVisible = false"
  >
    <a-form layout="horizontal" :label-col="{ span: 8 }" :wrapper-col="{ span: 14 }">
      <a-form-item label="充值余额">
        <span>Rp {{ rechargeBalance }}</span>
      </a-form-item>
      <a-form-item label="提现金额" required>
        <a-space compact style="width: 100%">
          <a-input-number
            v-model:value="manualAmount"
            :min="1"
            :max="rechargeBalance"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
            placeholder="请输入提现金额"
          />
          <a-button @click="handleManualWithdrawAll">全部</a-button>
        </a-space>
      </a-form-item>
      <a-form-item label="备注">
        <a-textarea
          v-model:value="manualRemark"
          :rows="3"
          :maxlength="255"
          :show-count="true"
          placeholder="请输入提现备注"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { getCurrencySymbol } from '@/utils/utils'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'

const emit = defineEmits(['balanceChange'])

const visible = ref(false)
const currentAccount = ref(null)
const rechargeBalance = ref(0)
const manualVisible = ref(false)
const manualSubmitting = ref(false)
const manualAmount = ref(0)
const manualRemark = ref('')
let withdrawSeq = 1
const filters = reactive({
  timeRange: [],
  withdrawType: undefined,
  status: undefined,
})

const columns = [
  {
    title: '提现类型',
    dataIndex: 'withdrawType',
    key: 'withdrawType',
    width: 110,
    customRender: ({ text }) =>
      text === 'MERCHANT' ? '商户提现' : text === 'USER' ? '用户提现' : '-',
  },
  { title: '金额', dataIndex: 'amount', key: 'amount', width: 120 },
  { title: '提现状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'applyTime', key: 'applyTime', width: 160 },
  { title: '完成时间', dataIndex: 'finishTime', key: 'finishTime', width: 160 },
  { title: '备注', dataIndex: 'remark', key: 'remark', width: 200, ellipsis: true },
]

// 提现记录原始数据（手动提现均为提现成功，按申请时间倒序）
const mockList = [
  {
    withdrawNo: 'W20260901001',
    amount: 15000,
    status: 'PROCESSING',
    withdrawType: 'USER',
    applyTime: '2026-09-01 14:20:00',
    finishTime: '-',
  },
  {
    withdrawNo: 'W20260828001',
    amount: 20000,
    status: 'SUCCESS',
    withdrawType: 'USER',
    applyTime: '2026-08-28 09:00:00',
    finishTime: '2026-08-28 09:30:00',
  },
  {
    withdrawNo: 'W20260815001',
    amount: 8000,
    status: 'SUCCESS',
    withdrawType: 'MERCHANT',
    applyTime: '2026-08-15 10:05:00',
    finishTime: '2026-08-15 10:20:00',
  },
  {
    withdrawNo: 'W20260820001',
    amount: 12000,
    status: 'FAILED',
    withdrawType: 'MERCHANT',
    applyTime: '2026-08-20 16:40:00',
    finishTime: '2026-08-20 16:55:00',
  },
  {
    withdrawNo: 'W20260810001',
    amount: 5000,
    status: 'SUCCESS',
    withdrawType: 'USER',
    applyTime: '2026-08-10 09:10:00',
    finishTime: '2026-08-10 09:15:00',
  },
  {
    withdrawNo: 'W20260802001',
    amount: 10000,
    status: 'SUCCESS',
    withdrawType: 'MERCHANT',
    applyTime: '2026-08-02 11:20:00',
    finishTime: '2026-08-02 11:30:00',
  },
]
const list = ref([...mockList])

const statusColorMap = { PROCESSING: 'blue', SUCCESS: 'green', FAILED: 'red' }
const statusTextMap = { PROCESSING: '提现中', SUCCESS: '提现成功', FAILED: '提现失败' }
const getStatusColor = (s) => statusColorMap[s] || 'default'
const getStatusText = (s) => statusTextMap[s] || s || '-'

const open = (account, balance) => {
  currentAccount.value = account
  if (typeof balance === 'number') rechargeBalance.value = balance
  resetFilters()
  visible.value = true
  fetchData()
}

const handleCancel = () => {
  visible.value = false
}

const openManualWithdraw = (balance) => {
  if (typeof balance === 'number') rechargeBalance.value = balance
  manualAmount.value = 0
  manualRemark.value = ''
  manualVisible.value = true
}

const handleManualWithdrawAll = () => {
  manualAmount.value = rechargeBalance.value
}

const submitManualWithdraw = () => {
  if (!manualAmount.value || manualAmount.value <= 0) {
    message.warning('请输入提现金额')
    return
  }
  if (manualAmount.value > rechargeBalance.value) {
    message.warning('提现金额不能超过充值余额')
    return
  }
  manualSubmitting.value = true
  const amount = manualAmount.value
  rechargeBalance.value -= amount
  const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
  const newRecord = {
    withdrawNo: `W${String(Date.now()).slice(-6)}${withdrawSeq++}`,
    amount,
    status: 'SUCCESS',
    withdrawType: 'MERCHANT',
    applyTime: now,
    finishTime: now,
    remark: manualRemark.value.trim(),
  }
  mockList.unshift(newRecord)
  list.value.unshift(newRecord)
  manualSubmitting.value = false
  manualVisible.value = false
  message.success('提现已到账，充值余额已扣减')
  emit('balanceChange', rechargeBalance.value)
}

const resetFilters = () => {
  Object.assign(filters, { timeRange: [], withdrawType: undefined, status: undefined })
}

const handleReset = () => {
  resetFilters()
  fetchData()
}

const fetchData = async () => {
  const [start, end] = filters.timeRange || []
  list.value = mockList.filter((item) => {
    if (start || end) {
      const t = dayjs(item.applyTime)
      if (start && t.isBefore(start, 'day')) return false
      if (end && t.isAfter(end, 'day')) return false
    }
    if (filters.withdrawType && item.withdrawType !== filters.withdrawType) return false
    if (filters.status && item.status !== filters.status) return false
    return true
  })
}

defineExpose({ open, openManualWithdraw })
</script>
