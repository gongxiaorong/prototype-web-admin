<template>
  <div class="page-container p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="今日告警数" :value="stats.todayAlerts" :value-style="{ color: '#ff4d4f' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="待处理告警" :value="stats.pendingAlerts" :value-style="{ color: '#faad14' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="本月触发规则" :value="stats.monthTriggered" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="拦截订单" :value="stats.blockedOrders" />
        </a-card>
      </a-col>
    </a-row>

    <a-card :bordered="false" class="mb-4">
      <a-form layout="inline" :model="searchForm">
        <a-row :gutter="16" style="width: 100%">
          <a-col :span="6">
            <a-form-item label="告警类型">
              <a-select v-model:value="searchForm.type" placeholder="请选择类型" allow-clear>
                <a-select-option value="DEVICE">设备告警</a-select-option>
                <a-select-option value="ORDER">订单告警</a-select-option>
                <a-select-option value="ACCOUNT">账号告警</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="处理状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="PENDING">待处理</a-select-option>
                <a-select-option value="PROCESSED">已处理</a-select-option>
                <a-select-option value="IGNORED">已忽略</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="发生时间">
              <a-range-picker v-model:value="searchForm.dateRange" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="4">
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

    <a-card :bordered="false">
      <a-table
        :columns="columns"
        :data-source="alertList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1500 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="getTypeColor(record.type)">{{ getTypeText(record.type) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'level'">
            <a-tag :color="getLevelColor(record.level)">{{ record.level }}</a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-badge :status="getStatusBadge(record.status)" :text="getStatusText(record.status)" />
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
              <a-divider type="vertical" />
              <a @click="handleProcess(record)" v-if="record.status === 'PENDING'">处理</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="告警详情" v-model:visible="detailVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentAlert">
        <a-descriptions-item label="告警编号" :span="2">{{ currentAlert.alertNo }}</a-descriptions-item>
        <a-descriptions-item label="告警类型">
          <a-tag :color="getTypeColor(currentAlert.type)">{{ getTypeText(currentAlert.type) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="告警等级">
          <a-tag :color="getLevelColor(currentAlert.level)">{{ currentAlert.level }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处理状态">
          <a-badge :status="getStatusBadge(currentAlert.status)" :text="getStatusText(currentAlert.status)" />
        </a-descriptions-item>
        <a-descriptions-item label="触发规则">{{ currentAlert.ruleName }}</a-descriptions-item>
        <a-descriptions-item label="关联对象">{{ currentAlert.target }}</a-descriptions-item>
        <a-descriptions-item label="告警内容" :span="2">{{ currentAlert.content }}</a-descriptions-item>
        <a-descriptions-item label="发生时间">{{ currentAlert.createTime }}</a-descriptions-item>
        <a-descriptions-item label="处理时间">{{ currentAlert.processTime || '-' }}</a-descriptions-item>
        <a-descriptions-item label="处理备注" :span="2">{{ currentAlert.remark || '-' }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="处理告警" v-model:visible="processVisible" @ok="handleSubmitProcess" width="500px">
      <a-form layout="vertical">
        <a-form-item label="处理方式">
          <a-radio-group v-model:value="processForm.action">
            <a-radio value="RESOLVED">已解决</a-radio>
            <a-radio value="IGNORED">忽略</a-radio>
            <a-radio value="BLOCKED">已拦截</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="处理备注">
          <a-textarea v-model:value="processForm.remark" :rows="4" placeholder="请输入处理备注" />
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
const processVisible = ref(false)
const currentAlert = ref(null)

const searchForm = reactive({
  type: undefined,
  status: undefined,
  dateRange: null,
})

const processForm = reactive({
  action: 'RESOLVED',
  remark: '',
})

const stats = ref({
  todayAlerts: 56,
  pendingAlerts: 12,
  monthTriggered: 892,
  blockedOrders: 45,
})

const columns = [
  { title: '告警编号', dataIndex: 'alertNo', key: 'alertNo', width: 160, fixed: 'left' },
  { title: '告警类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '告警等级', dataIndex: 'level', key: 'level', width: 80 },
  { title: '触发规则', dataIndex: 'ruleName', key: 'ruleName', width: 150 },
  { title: '关联对象', dataIndex: 'target', key: 'target', width: 150 },
  { title: '告警内容', dataIndex: 'content', key: 'content', width: 200, ellipsis: true },
  { title: '处理状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '发生时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const alertList = ref([
  { id: 1, alertNo: 'AL20260507001', type: 'DEVICE', level: '中', ruleName: '设备离线告警', target: 'CAB123456', content: '设备连续离线超过30分钟', status: 'PENDING', createTime: '2026-05-07 10:30:00', processTime: null, remark: null },
  { id: 2, alertNo: 'AL20260507002', type: 'ORDER', level: '高', ruleName: '订单金额异常', target: 'SO202605070001', content: '单笔订单金额超过正常值3倍', status: 'PENDING', createTime: '2026-05-07 10:25:00', processTime: null, remark: null },
  { id: 3, alertNo: 'AL20260507003', type: 'ORDER', level: '高', ruleName: '频繁退单检测', target: '13800138003', content: '同一用户24小时内退单超过3次', status: 'PROCESSED', createTime: '2026-05-07 10:20:00', processTime: '2026-05-07 11:00:00', remark: '已核实为正常退单' },
  { id: 4, alertNo: 'AL20260507004', type: 'ACCOUNT', level: '高', ruleName: '账号异常登录', target: '13800138004', content: '同一账号异地登录间隔小于10分钟', status: 'PROCESSED', createTime: '2026-05-07 10:15:00', processTime: '2026-05-07 10:30:00', remark: '已冻结账号' },
  { id: 5, alertNo: 'AL20260507005', type: 'DEVICE', level: '低', ruleName: '设备故障频发', target: 'CAB789012', content: '设备7天内故障超过5次', status: 'IGNORED', createTime: '2026-05-07 10:10:00', processTime: '2026-05-07 11:30:00', remark: '已知晓，暂不处理' },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 5,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const getTypeColor = (type) => ({ DEVICE: 'blue', ORDER: 'orange', ACCOUNT: 'purple' }[type] || 'default')
const getTypeText = (type) => ({ DEVICE: '设备告警', ORDER: '订单告警', ACCOUNT: '账号告警' }[type] || type)
const getLevelColor = (level) => ({ 高: 'red', 中: 'orange', 低: 'green' }[level] || 'default')
const getStatusBadge = (status) => ({ PENDING: 'error', PROCESSED: 'success', IGNORED: 'default' }[status] || 'default')
const getStatusText = (status) => ({ PENDING: '待处理', PROCESSED: '已处理', IGNORED: '已忽略' }[status] || status)

const handleSearch = () => message.info('搜索功能')
const handleReset = () => {
  searchForm.type = undefined
  searchForm.status = undefined
  searchForm.dateRange = null
}
const handleViewDetail = (record) => { currentAlert.value = record; detailVisible.value = true }
const handleProcess = (record) => {
  currentAlert.value = record
  processForm.action = 'RESOLVED'
  processForm.remark = ''
  processVisible.value = true
}
const handleSubmitProcess = () => {
  message.success('处理成功')
  processVisible.value = false
}
</script>

<style scoped>
.mb-4 {
  margin-bottom: 16px;
}
</style>
