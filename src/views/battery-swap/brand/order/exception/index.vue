<template>
  <div class="page-container p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="待处理" :value="stats.pending" :value-style="{ color: '#ff4d4f' }">
            <template #suffix>
              <span style="font-size: 14px">/ {{ stats.total }}</span>
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="今日新增" :value="stats.todayNew" :value-style="{ color: '#faad14' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="已解决" :value="stats.resolved" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="平均处理时间" :value="stats.avgHandleTime" suffix="小时" />
        </a-card>
      </a-col>
    </a-row>

    <a-card title="异常订单" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="异常类型">
              <a-select v-model:value="searchForm.exceptionType" placeholder="请选择类型" allow-clear>
                <a-select-option value="PRICE_ABNORMAL">价格异常</a-select-option>
                <a-select-option value="TIME_ABNORMAL">时长异常</a-select-option>
                <a-select-option value="AMOUNT_ABNORMAL">金额异常</a-select-option>
                <a-select-option value="PAY_ABNORMAL">支付异常</a-select-option>
                <a-select-option value="DEVICE_ABNORMAL">设备异常</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="处理状态">
              <a-select v-model:value="searchForm.handleStatus" placeholder="请选择状态" allow-clear>
                <a-select-option value="PENDING">待处理</a-select-option>
                <a-select-option value="PROCESSING">处理中</a-select-option>
                <a-select-option value="RESOLVED">已解决</a-select-option>
                <a-select-option value="IGNORED">已忽略</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="时间范围">
              <a-range-picker v-model:value="searchForm.dateRange" style="width: 100%" />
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
        <a-space>
          <a-button type="primary" @click="handleSetRules">规则设置</a-button>
          <a-button @click="handleExport">导出</a-button>
        </a-space>
      </div>

      <a-table
        :columns="columns"
        :data-source="exceptionList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1500 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'exceptionType'">
            <a-tag :color="getExceptionColor(record.exceptionType)">
              {{ getExceptionText(record.exceptionType) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'handleStatus'">
            <a-badge :status="getStatusBadge(record.handleStatus)" :text="getStatusText(record.handleStatus)" />
          </template>
          <template v-else-if="column.key === 'priority'">
            <a-tag :color="getPriorityColor(record.priority)">{{ record.priority }}</a-tag>
          </template>
          <template v-else-if="column.key === 'orderAmount'">
            <span class="text-primary">{{ record.orderAmount.toFixed(2) }}</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
              <a @click="handleArbitration(record)" v-if="record.handleStatus === 'PENDING'">仲裁</a>
              <a @click="handleResolve(record)" v-if="record.handleStatus === 'PROCESSING'">确认解决</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="异常详情" v-model:visible="detailVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentException">
        <a-descriptions-item label="异常编号" :span="2">{{ currentException.exceptionNo }}</a-descriptions-item>
        <a-descriptions-item label="关联订单">{{ currentException.orderNo }}</a-descriptions-item>
        <a-descriptions-item label="异常类型">
          <a-tag :color="getExceptionColor(currentException.exceptionType)">
            {{ getExceptionText(currentException.exceptionType) }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="优先级">
          <a-tag :color="getPriorityColor(currentException.priority)">{{ currentException.priority }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处理状态">
          <a-badge :status="getStatusBadge(currentException.handleStatus)" :text="getStatusText(currentException.handleStatus)" />
        </a-descriptions-item>
        <a-descriptions-item label="异常描述" :span="2">{{ currentException.description }}</a-descriptions-item>
        <a-descriptions-item label="异常金额">{{ currentException.exceptionAmount.toFixed(2) }}</a-descriptions-item>
        <a-descriptions-item label="订单金额">{{ currentException.orderAmount.toFixed(2) }}</a-descriptions-item>
        <a-descriptions-item label="发现时间">{{ currentException.createTime }}</a-descriptions-item>
        <a-descriptions-item label="所属品牌">{{ currentException.brandName }}</a-descriptions-item>
        <a-descriptions-item label="用户手机号">{{ currentException.phone }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="规则设置" v-model:visible="rulesVisible" :footer="null" width="600px">
      <a-form layout="vertical">
        <a-form-item label="价格阈值">
          <a-input-number v-model:value="rules.priceThreshold" :min="0" :precision="2" style="width: 100%" />
          <span class="form-tip">超过此金额的订单将触发异常检测</span>
        </a-form-item>
        <a-form-item label="时长阈值">
          <a-input-number v-model:value="rules.timeThreshold" :min="0" style="width: 100%" />
          <span class="form-tip">单位：秒</span>
        </a-form-item>
        <a-form-item label="金额阈值">
          <a-input-number v-model:value="rules.amountThreshold" :min="0" :precision="2" style="width: 100%" />
          <span class="form-tip">异常金额超过此值将触发通知</span>
        </a-form-item>
        <a-form-item label="通知渠道">
          <a-checkbox-group v-model:value="rules.notifyChannels">
            <a-checkbox value="sms">短信</a-checkbox>
            <a-checkbox value="email">邮件</a-checkbox>
            <a-checkbox value="app">APP推送</a-checkbox>
          </a-checkbox-group>
        </a-form-item>
      </a-form>
      <template #footer>
        <a-button @click="rulesVisible = false">取消</a-button>
        <a-button type="primary" @click="handleSaveRules">保存设置</a-button>
      </template>
    </a-modal>

    <a-modal :title="`仲裁处理 - ${currentException?.exceptionNo || ''}`" v-model:visible="arbitrationModalVisible" @ok="handleArbitrationSubmit" width="500px">
      <a-form layout="vertical">
        <a-form-item label="处理意见" required>
          <a-textarea v-model:value="arbitrationForm.reason" placeholder="请输入处理意见" :rows="3" />
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="arbitrationForm.remark" placeholder="请输入备注信息" :rows="2" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const loading = ref(false)
const detailVisible = ref(false)
const rulesVisible = ref(false)
const arbitrationModalVisible = ref(false)
const currentException = ref(null)
const arbitrationForm = reactive({ reason: '', remark: '' })

const searchForm = reactive({
  exceptionType: undefined,
  handleStatus: undefined,
  dateRange: null,
})

const stats = ref({
  pending: 23,
  total: 156,
  todayNew: 45,
  resolved: 133,
  avgHandleTime: 2.5,
})

const rules = reactive({
  priceThreshold: 1000,
  timeThreshold: 600,
  amountThreshold: 500,
  notifyChannels: ['sms', 'app'],
})

const columns = [
  { title: '异常编号', dataIndex: 'exceptionNo', key: 'exceptionNo', width: 150, fixed: 'left' },
  { title: '关联订单', dataIndex: 'orderNo', key: 'orderNo', width: 150 },
  { title: '异常类型', dataIndex: 'exceptionType', key: 'exceptionType', width: 100 },
  { title: '优先级', dataIndex: 'priority', key: 'priority', width: 80 },
  { title: '异常描述', dataIndex: 'description', key: 'description', width: 200, ellipsis: true },
  { title: '订单金额', dataIndex: 'orderAmount', key: 'orderAmount', width: 100 },
  { title: '异常金额', dataIndex: 'exceptionAmount', key: 'exceptionAmount', width: 100 },
  { title: '处理状态', dataIndex: 'handleStatus', key: 'handleStatus', width: 100 },
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 100 },
  { title: '发现时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
]

const exceptionList = ref([
  { id: 1, exceptionNo: 'EX202605070001', orderNo: 'SO202605070001', exceptionType: 'PRICE_ABNORMAL', priority: '高', description: '价格计算异常', orderAmount: 1280.00, exceptionAmount: 1275.00, handleStatus: 'PENDING', brandName: '品牌A', phone: '13800138001', createTime: '2026-05-07 10:30:00' },
  { id: 2, exceptionNo: 'EX202605070002', orderNo: 'SO202605070002', exceptionType: 'TIME_ABNORMAL', priority: '中', description: '换电时长异常', orderAmount: 5.00, exceptionAmount: 0, handleStatus: 'PROCESSING', brandName: '品牌A', phone: '13800138002', createTime: '2026-05-07 10:25:00' },
  { id: 3, exceptionNo: 'EX202605070003', orderNo: 'SO202605070003', exceptionType: 'AMOUNT_ABNORMAL', priority: '高', description: '金额异常波动', orderAmount: 100.00, exceptionAmount: 100.00, handleStatus: 'PENDING', brandName: '品牌B', phone: '13800138003', createTime: '2026-05-07 10:20:00' },
  { id: 4, exceptionNo: 'EX202605070004', orderNo: 'SO202605070004', exceptionType: 'DEVICE_ABNORMAL', priority: '低', description: '设备状态异常', orderAmount: 5.00, exceptionAmount: 0, handleStatus: 'RESOLVED', brandName: '品牌B', phone: '13800138004', createTime: '2026-05-07 10:15:00' },
  { id: 5, exceptionNo: 'EX202605070005', orderNo: 'SO202605070005', exceptionType: 'PAY_ABNORMAL', priority: '高', description: '支付状态异常', orderAmount: 299.00, exceptionAmount: 0, handleStatus: 'PENDING', brandName: '品牌C', phone: '13800138005', createTime: '2026-05-07 10:10:00' },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 5,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共${total}条`,
})

const getExceptionColor = (type) => ({ PRICE_ABNORMAL: 'red', TIME_ABNORMAL: 'orange', AMOUNT_ABNORMAL: 'purple', PAY_ABNORMAL: 'blue', DEVICE_ABNORMAL: 'cyan' }[type] || 'default')
const getExceptionText = (type) => ({ PRICE_ABNORMAL: '价格异常', TIME_ABNORMAL: '时长异常', AMOUNT_ABNORMAL: '金额异常', PAY_ABNORMAL: '支付异常', DEVICE_ABNORMAL: '设备异常' }[type] || type)
const getStatusBadge = (status) => ({ PENDING: 'error', PROCESSING: 'processing', RESOLVED: 'success', IGNORED: 'default' }[status] || 'default')
const getStatusText = (status) => ({ PENDING: '待处理', PROCESSING: '处理中', RESOLVED: '已解决', IGNORED: '已忽略' }[status] || status)
const getPriorityColor = (priority) => ({ '高': 'red', '中': 'orange', '低': 'green' }[priority] || 'default')

const handleSearch = () => message.info('查询功能')
const handleReset = () => {
  searchForm.exceptionType = undefined
  searchForm.handleStatus = undefined
  searchForm.dateRange = null
}
const handleExport = () => message.success('导出功能')
const handleViewDetail = (record) => { currentException.value = record; detailVisible.value = true }
const handleArbitration = (record) => {
  currentException.value = record
  Object.assign(arbitrationForm, { reason: '', remark: '' })
  arbitrationModalVisible.value = true
}
const handleArbitrationSubmit = () => {
  if (!arbitrationForm.reason) {
    message.error('请输入处理意见')
    return
  }
  currentException.value.handleStatus = 'PROCESSING'
  message.success('仲裁提交成功')
  arbitrationModalVisible.value = false
}
const handleResolve = (record) => message.success(`异常已解决: ${record.exceptionNo}`)
const handleSetRules = () => { rulesVisible.value = true }
const handleSaveRules = () => { message.success('规则保存成功'); rulesVisible.value = false }
</script>

<style scoped>
.text-primary {
  color: #1890ff;
  font-weight: 500;
}
.mb-4 {
  margin-bottom: 16px;
}
.form-tip {
  display: block;
  color: #999;
  font-size: 12px;
  margin-top: 4px;
}
</style>
