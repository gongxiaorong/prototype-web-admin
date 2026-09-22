<template>
  <div class="page-container p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="账户余额" :value="stats.balance" prefix="¥" :precision="2" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="今日收入" :value="stats.todayIncome" prefix="¥" :precision="2" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="今日支出" :value="stats.todayExpense" prefix="¥" :precision="2" :value-style="{ color: '#ff4d4f' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="冻结金额" :value="stats.frozenAmount" prefix="¥" :precision="2" :value-style="{ color: '#faad14' }" />
        </a-card>
      </a-col>
    </a-row>

    <a-card title="资金流水" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="流水类型">
              <a-select v-model:value="searchForm.flowType" placeholder="请选择类型" allow-clear>
                <a-select-option value="IN">收入</a-select-option>
                <a-select-option value="OUT">支出</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="业务类型">
              <a-select v-model:value="searchForm.businessType" placeholder="请选择类型" allow-clear>
                <a-select-option value="ORDER">订单收入</a-select-option>
                <a-select-option value="RECHARGE">充值</a-select-option>
                <a-select-option value="WITHDRAW">提现</a-select-option>
                <a-select-option value="REFUND">退款</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary" @click="handleSearch">查询</a-button>
              <a-button @click="handleReset">重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card :bordered="false">
      <div class="flex justify-end mb-4">
        <a-button @click="handleExport">导出</a-button>
      </div>
      <a-table :columns="columns" :data-source="flowList" :loading="loading" :pagination="pagination" :scroll="{ x: 1200 }" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'amount'">
            <span :class="record.flowType === 'IN' ? 'text-success' : 'text-danger'">
              {{ record.flowType === 'IN' ? '+' : '-' }}{{ record.amount.toFixed(2) }}
            </span>
          </template>
          <template v-else-if="column.key === 'flowType'">
            <a-tag :color="record.flowType === 'IN' ? 'green' : 'red'">
              {{ record.flowType === 'IN' ? '收入' : '支出' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'balance'">
            {{ record.balance.toFixed(2) }}
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const loading = ref(false)

const searchForm = reactive({ flowType: undefined, businessType: undefined, dateRange: null })

const stats = ref({ balance: 568000.00, todayIncome: 12580.00, todayExpense: 3560.00, frozenAmount: 25600.00 })

const columns = [
  { title: '流水单号', dataIndex: 'flowNo', key: 'flowNo', width: 160, fixed: 'left' },
  { title: '类型', dataIndex: 'flowType', key: 'flowType', width: 80 },
  { title: '金额', dataIndex: 'amount', key: 'amount', width: 120 },
  { title: '余额', dataIndex: 'balance', key: 'balance', width: 120 },
  { title: '业务类型', dataIndex: 'businessType', key: 'businessType', width: 100 },
  { title: '关联单号', dataIndex: 'refNo', key: 'refNo', width: 160 },
  { title: '备注', dataIndex: 'remark', key: 'remark', width: 150, ellipsis: true },
  { title: '时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
]

const flowList = ref([
  { id: 1, flowNo: 'LF20260507001', flowType: 'IN', amount: 35.00, balance: 568035.00, businessType: 'ORDER', refNo: 'OD20260507001', remark: '订单支付', createTime: '2026-05-07 10:30:00' },
  { id: 2, flowNo: 'LF20260507002', flowType: 'IN', amount: 100.00, balance: 568135.00, businessType: 'RECHARGE', refNo: 'RC20260507001', remark: '用户充值', createTime: '2026-05-07 10:20:00' },
  { id: 3, flowNo: 'LF20260507003', flowType: 'OUT', amount: 5000.00, balance: 563135.00, businessType: 'WITHDRAW', refNo: 'TX20260507001', remark: '提现', createTime: '2026-05-07 10:00:00' },
])

const pagination = ref({ current: 1, pageSize: 10, total: 3, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'], showTotal: (total) => `共${total}条` })

const handleSearch = () => message.info('查询功能')
const handleReset = () => { searchForm.flowType = undefined; searchForm.businessType = undefined; searchForm.dateRange = null }
const handleExport = () => message.success('导出成功')
</script>

<style scoped>
.text-success { color: #52c41a; font-weight: 500; }
.text-danger { color: #ff4d4f; font-weight: 500; }
.mb-4 { margin-bottom: 16px; }
</style>
