<template>
  <div class="page-container p-5">
    <a-card :bordered="false" class="mb-4">
      <a-form layout="inline" :model="searchForm">
        <a-row :gutter="16" style="width: 100%">
          <a-col :span="6">
            <a-form-item label="投诉单号">
              <a-input v-model:value="searchForm.complaintNo" placeholder="请输入投诉单号" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="处理状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="PENDING">待处理</a-select-option>
                <a-select-option value="PROCESSING">处理中</a-select-option>
                <a-select-option value="RESOLVED">已解决</a-select-option>
                <a-select-option value="CLOSED">已关闭</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="投诉类型">
              <a-select v-model:value="searchForm.type" placeholder="请选择类型" allow-clear>
                <a-select-option value="DEVICE">设备问题</a-select-option>
                <a-select-option value="SERVICE">服务问题</a-select-option>
                <a-select-option value="BILLING">计费问题</a-select-option>
                <a-select-option value="REFUND">退款问题</a-select-option>
                <a-select-option value="OTHER">其他</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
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

    <a-row :gutter="16" class="mb-4">
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="待处理投诉" :value="stats.pending" :value-style="{ color: '#ff4d4f' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="本月投诉量" :value="stats.monthTotal" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="解决率" :value="stats.resolvedRate" suffix="%" :precision="1" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card hoverable>
          <a-statistic title="平均处理时长" :value="stats.avgTime" suffix="小时" />
        </a-card>
      </a-col>
    </a-row>

    <a-card :bordered="false">
      <template #title>
        <a-space>
          <span>投诉处理列表</span>
          <a-divider type="vertical" />
          <a-button type="link" size="small" @click="handleExport">导出</a-button>
        </a-space>
      </template>

      <a-table
        :columns="columns"
        :data-source="complaintList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1500 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'complaintNo'">
            <a @click="handleViewDetail(record)">{{ record.complaintNo }}</a>
          </template>
          <template v-else-if="column.key === 'type'">
            <a-tag :color="getTypeColor(record.type)">{{ getTypeText(record.type) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-badge :status="getStatusBadge(record.status)" :text="getStatusText(record.status)" />
          </template>
          <template v-else-if="column.key === 'priority'">
            <a-tag :color="getPriorityColor(record.priority)">{{ record.priority }}</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
              <a-divider type="vertical" />
              <a @click="handleProcess(record)" v-if="record.status === 'PENDING'">处理</a>
              <a @click="handleReply(record)" v-if="record.status === 'PROCESSING'">回复</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="投诉详情" v-model:visible="detailVisible" width="800px">
      <a-descriptions :column="2" bordered v-if="currentComplaint">
        <a-descriptions-item label="投诉单号" :span="2">{{ currentComplaint.complaintNo }}</a-descriptions-item>
        <a-descriptions-item label="关联订单">{{ currentComplaint.orderNo || '-' }}</a-descriptions-item>
        <a-descriptions-item label="投诉类型">
          <a-tag :color="getTypeColor(currentComplaint.type)">{{ getTypeText(currentComplaint.type) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="优先级">
          <a-tag :color="getPriorityColor(currentComplaint.priority)">{{ currentComplaint.priority }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处理状态">
          <a-badge :status="getStatusBadge(currentComplaint.status)" :text="getStatusText(currentComplaint.status)" />
        </a-descriptions-item>
        <a-descriptions-item label="用户手机">{{ currentComplaint.phone }}</a-descriptions-item>
        <a-descriptions-item label="所属品牌">{{ currentComplaint.brandName }}</a-descriptions-item>
        <a-descriptions-item label="投诉内容" :span="2">{{ currentComplaint.content }}</a-descriptions-item>
        <a-descriptions-item label="投诉时间" :span="2">{{ currentComplaint.createTime }}</a-descriptions-item>
      </a-descriptions>

      <a-divider>处理记录</a-divider>

      <a-timeline v-if="currentComplaint?.processRecords">
        <a-timeline-item v-for="(record, index) in currentComplaint.processRecords" :key="index" :color="record.type === 'USER' ? 'blue' : 'green'">
          <p><strong>{{ record.type === 'USER' ? '用户' : '客服' }}</strong> - {{ record.time }}</p>
          <p>{{ record.content }}</p>
        </a-timeline-item>
      </a-timeline>
      <a-empty v-else description="暂无处理记录" />

      <a-divider>回复</a-divider>

      <a-form layout="vertical" v-if="currentComplaint?.status !== 'CLOSED'">
        <a-form-item label="回复内容">
          <a-textarea v-model:value="replyContent" :rows="4" placeholder="请输入回复内容" />
        </a-form-item>
      </a-form>
      <template #footer>
        <a-button @click="detailVisible = false">关闭</a-button>
        <a-button type="primary" @click="handleSubmitReply" v-if="currentComplaint?.status !== 'CLOSED'">提交回复</a-button>
      </template>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const loading = ref(false)
const detailVisible = ref(false)
const currentComplaint = ref(null)
const replyContent = ref('')

const searchForm = reactive({
  complaintNo: '',
  status: undefined,
  type: undefined,
})

const stats = ref({
  pending: 15,
  monthTotal: 89,
  resolvedRate: 92.5,
  avgTime: 4.5,
})

const columns = [
  { title: '投诉单号', dataIndex: 'complaintNo', key: 'complaintNo', width: 160, fixed: 'left' },
  { title: '关联订单', dataIndex: 'orderNo', key: 'orderNo', width: 150 },
  { title: '投诉类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '优先级', dataIndex: 'priority', key: 'priority', width: 80 },
  { title: '处理状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '用户手机', dataIndex: 'phone', key: 'phone', width: 120 },
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 100 },
  { title: '投诉内容', dataIndex: 'content', key: 'content', width: 200, ellipsis: true },
  { title: '投诉时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const complaintList = ref([
  { id: 1, complaintNo: 'TS20260507001', orderNo: 'SO202605070001', type: 'DEVICE', priority: '高', status: 'PENDING', phone: '13800138001', brandName: '速换宝', content: '换电柜故障，无法正常还电', createTime: '2026-05-07 10:30:00', processRecords: [] },
  { id: 2, complaintNo: 'TS20260507002', orderNo: 'SO202605070002', type: 'BILLING', priority: '中', status: 'PROCESSING', phone: '13800138002', brandName: '易换电', content: '计费异常，多收了费用', createTime: '2026-05-07 10:25:00', processRecords: [{ type: 'USER', time: '2026-05-07 10:25:00', content: '投诉内容' }, { type: 'SERVICE', time: '2026-05-07 10:30:00', content: '正在处理中' }] },
  { id: 3, complaintNo: 'TS20260507003', orderNo: null, type: 'SERVICE', priority: '低', status: 'RESOLVED', phone: '13800138003', brandName: '快换通', content: '客服态度不好', createTime: '2026-05-07 10:20:00', processRecords: [{ type: 'USER', time: '2026-05-07 10:20:00', content: '投诉内容' }, { type: 'SERVICE', time: '2026-05-07 11:00:00', content: '已道歉并改进' }] },
  { id: 4, complaintNo: 'TS20260507004', orderNo: 'SO202605070003', type: 'REFUND', priority: '高', status: 'PENDING', phone: '13800138004', brandName: '速换宝', content: '退款申请超时未处理', createTime: '2026-05-07 10:15:00', processRecords: [] },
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

const getTypeColor = (type) => ({ DEVICE: 'red', SERVICE: 'blue', BILLING: 'orange', REFUND: 'purple', OTHER: 'default' }[type] || 'default')
const getTypeText = (type) => ({ DEVICE: '设备问题', SERVICE: '服务问题', BILLING: '计费问题', REFUND: '退款问题', OTHER: '其他' }[type] || type)
const getStatusBadge = (status) => ({ PENDING: 'error', PROCESSING: 'processing', RESOLVED: 'success', CLOSED: 'default' }[status] || 'default')
const getStatusText = (status) => ({ PENDING: '待处理', PROCESSING: '处理中', RESOLVED: '已解决', CLOSED: '已关闭' }[status] || status)
const getPriorityColor = (priority) => ({ 高: 'red', 中: 'orange', 低: 'green' }[priority] || 'default')

const handleSearch = () => message.info('搜索功能')
const handleReset = () => {
  searchForm.complaintNo = ''
  searchForm.status = undefined
  searchForm.type = undefined
}
const handleExport = () => message.success('导出成功')
const handleViewDetail = (record) => { currentComplaint.value = record; replyContent.value = ''; detailVisible.value = true }
const handleProcess = (record) => message.info(`处理: ${record.complaintNo}`)
const handleReply = (record) => { currentComplaint.value = record; replyContent.value = ''; detailVisible.value = true }
const handleSubmitReply = () => {
  if (!replyContent.value) {
    message.warning('请输入回复内容')
    return
  }
  message.success('回复成功')
  detailVisible.value = false
}
</script>

<style scoped>
.mb-4 {
  margin-bottom: 16px;
}
</style>
