<template>
  <div class="page-container p-5">
    <a-card :bordered="false" class="mb-4">
      <a-form layout="inline" :model="searchForm">
        <a-row :gutter="16" style="width: 100%">
          <a-col :span="6">
            <a-form-item label="账户类型">
              <a-select v-model:value="searchForm.accountType" placeholder="请选择类型" allow-clear>
                <a-select-option value="PLATFORM">平台账户</a-select-option>
                <a-select-option value="BRAND">品牌账户</a-select-option>
                <a-select-option value="FRANCHISE">加盟商账户</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="品牌">
              <a-select v-model:value="searchForm.brandId" placeholder="请选择品牌" allow-clear show-search>
                <a-select-option v-for="brand in brandList" :key="brand.id" :value="brand.id">
                  {{ brand.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="资金流向">
              <a-select v-model:value="searchForm.flowType" placeholder="请选择" allow-clear>
                <a-select-option value="IN">收入</a-select-option>
                <a-select-option value="OUT">支出</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item>
              <a-space>
                <a-button type="primary" @click="handleSearch">搜索</a-button>
                <a-button @click="handleReset">重置</a-button>
                <a-button @click="handleExport">导出</a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16" style="width: 100%">
          <a-col :span="8">
            <a-form-item label="时间范围">
              <a-range-picker v-model:value="searchForm.dateRange" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-row :gutter="16" class="mb-4">
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="平台账户余额" :value="stats.platformBalance" prefix="¥" :precision="2" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="今日收入" :value="stats.todayIncome" prefix="¥" :precision="2" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="今日支出" :value="stats.todayExpense" prefix="¥" :precision="2" :value-style="{ color: '#ff4d4f' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="冻结金额" :value="stats.frozenAmount" prefix="¥" :precision="2" :value-style="{ color: '#faad14' }" />
        </a-card>
      </a-col>
    </a-row>

    <a-card :bordered="false">
      <a-table
        :columns="columns"
        :data-source="flowList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1200 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'flowType'">
            <a-tag :color="record.flowType === 'IN' ? 'green' : 'red'">
              {{ record.flowType === 'IN' ? '收入' : '支出' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'amount'">
            <span :class="record.flowType === 'IN' ? 'text-success' : 'text-danger'">
              {{ record.flowType === 'IN' ? '+' : '-' }}¥{{ record.amount.toFixed(2) }}
            </span>
          </template>
          <template v-else-if="column.key === 'balance'">
            ¥{{ record.balance.toFixed(2) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a @click="handleViewDetail(record)">详情</a>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="流水详情" v-model:visible="detailVisible" :footer="null" width="600px">
      <a-descriptions :column="2" bordered v-if="currentFlow">
        <a-descriptions-item label="流水单号" :span="2">{{ currentFlow.flowNo }}</a-descriptions-item>
        <a-descriptions-item label="账户类型">
          <a-tag>{{ getAccountTypeText(currentFlow.accountType) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="资金流向">
          <a-tag :color="currentFlow.flowType === 'IN' ? 'green' : 'red'">
            {{ currentFlow.flowType === 'IN' ? '收入' : '支出' }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="变动金额">
          <span :class="currentFlow.flowType === 'IN' ? 'text-success' : 'text-danger'">
            {{ currentFlow.flowType === 'IN' ? '+' : '-' }}¥{{ currentFlow.amount.toFixed(2) }}
          </span>
        </a-descriptions-item>
        <a-descriptions-item label="变动后余额">¥{{ currentFlow.balance.toFixed(2) }}</a-descriptions-item>
        <a-descriptions-item label="关联单号">{{ currentFlow.refNo }}</a-descriptions-item>
        <a-descriptions-item label="业务类型">{{ currentFlow.businessType }}</a-descriptions-item>
        <a-descriptions-item label="账户名称">{{ currentFlow.accountName }}</a-descriptions-item>
        <a-descriptions-item label="备注" :span="2">{{ currentFlow.remark || '-' }}</a-descriptions-item>
        <a-descriptions-item label="创建时间" :span="2">{{ currentFlow.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const loading = ref(false)
const detailVisible = ref(false)
const currentFlow = ref(null)

const searchForm = reactive({
  accountType: undefined,
  brandId: undefined,
  flowType: undefined,
  dateRange: null,
})

const brandList = ref([
  { id: 1, name: '速换宝' },
  { id: 2, name: '易换电' },
  { id: 3, name: '快换通' },
])

const stats = ref({
  platformBalance: 1256800.00,
  todayIncome: 125680.00,
  todayExpense: 89650.00,
  frozenAmount: 156000.00,
})

const columns = [
  { title: '流水单号', dataIndex: 'flowNo', key: 'flowNo', width: 180 },
  { title: '账户类型', dataIndex: 'accountType', key: 'accountType', width: 100 },
  { title: '账户名称', dataIndex: 'accountName', key: 'accountName', width: 150 },
  { title: '资金流向', dataIndex: 'flowType', key: 'flowType', width: 80 },
  { title: '变动金额', dataIndex: 'amount', key: 'amount', width: 120 },
  { title: '变动后余额', dataIndex: 'balance', key: 'balance', width: 120 },
  { title: '业务类型', dataIndex: 'businessType', key: 'businessType', width: 100 },
  { title: '关联单号', dataIndex: 'refNo', key: 'refNo', width: 160 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' },
]

const flowList = ref([
  { id: 1, flowNo: 'LF20260507001', accountType: 'PLATFORM', accountName: '平台账户', flowType: 'IN', amount: 12568.00, balance: 1256800.00, businessType: '分账收入', refNo: 'FZ20260507001', remark: '跨品牌换电分账', createTime: '2026-05-07 10:30:00' },
  { id: 2, flowNo: 'LF20260507002', accountType: 'BRAND', accountName: '速换宝', flowType: 'OUT', amount: 50000.00, balance: 568000.00, businessType: '提现支出', refNo: 'TX20260507001', remark: '品牌提现', createTime: '2026-05-07 10:25:00' },
  { id: 3, flowNo: 'LF20260507003', accountType: 'FRANCHISE', accountName: '新能源驿站', flowType: 'IN', amount: 5680.00, balance: 256800.00, businessType: '订单收入', refNo: 'SO20260507001', remark: '换电订单收入', createTime: '2026-05-07 10:20:00' },
  { id: 4, flowNo: 'LF20260507004', accountType: 'PLATFORM', accountName: '平台账户', flowType: 'OUT', amount: 8965.00, balance: 1256800.00, businessType: '退款支出', refNo: 'RD20260507001', remark: '订单退款', createTime: '2026-05-07 10:15:00' },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 4,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const getAccountTypeText = (type) => ({ PLATFORM: '平台账户', BRAND: '品牌账户', FRANCHISE: '加盟商账户' }[type] || type)

const handleSearch = () => message.info('搜索功能')
const handleReset = () => {
  searchForm.accountType = undefined
  searchForm.brandId = undefined
  searchForm.flowType = undefined
  searchForm.dateRange = null
}
const handleExport = () => message.success('导出成功')
const handleViewDetail = (record) => { currentFlow.value = record; detailVisible.value = true }
</script>

<style scoped>
.text-success {
  color: #52c41a;
  font-weight: 500;
}
.text-danger {
  color: #ff4d4f;
  font-weight: 500;
}
.mb-4 {
  margin-bottom: 16px;
}
</style>
