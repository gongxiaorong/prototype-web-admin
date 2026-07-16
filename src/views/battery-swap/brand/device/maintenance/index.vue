<template>
  <div class="device-maintenance p-5">
    <a-card title="" class="mb-4">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-statistic title="待处理" :value="stats.pending" :value-style="{ color: '#faad14' }" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="处理中" :value="stats.processing" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="已完成" :value="stats.completed" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="本月新增" :value="stats.monthlyNew" />
        </a-col>
      </a-row>
    </a-card>

    <a-card class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="工单编号">
              <a-input v-model:value="searchForm.orderNo" placeholder="请输入工单编号" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="设备编码">
              <a-input v-model:value="searchForm.deviceCode" placeholder="请输入设备编码" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择" allow-clear>
                <a-select-option value="PENDING">待处理</a-select-option>
                <a-select-option value="PROCESSING">处理中</a-select-option>
                <a-select-option value="COMPLETED">已完成</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary" @click="handleSearch">搜索</a-button>
              <a-button @click="handleReset">重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card>
      <div class="flex justify-end mb-4">
        <a-button type="primary" @click="handleCreateOrder">创建工单</a-button>
      </div>

      <a-table :columns="columns" :data-source="orderList" :loading="loading" :pagination="pagination" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag>{{ getTypeText(record.type) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-badge :status="getStatusBadge(record.status)" :text="getStatusText(record.status)" />
          </template>
          <template v-else-if="column.key === 'priority'">
            <a-tag :color="getPriorityColor(record.priority)">{{ getPriorityText(record.priority) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">查看</a>
              <a @click="handleProcess(record)" v-if="record.status === 'PENDING'">处理</a>
              <a @click="handleComplete(record)" v-if="record.status === 'PROCESSING'">完成</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="创建工单" v-model:open="createModalVisible" @ok="handleCreateSubmit" width="600px">
      <a-form :model="createForm" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="设备编码" required>
              <a-input v-model:value="createForm.deviceCode" placeholder="请输入设备编码" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="工单类型" required>
              <a-select v-model:value="createForm.type" placeholder="请选择">
                <a-select-option value="REPAIR">维修</a-select-option>
                <a-select-option value="MAINTAIN">保养</a-select-option>
                <a-select-option value="INSPECT">巡检</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="优先级" required>
              <a-select v-model:value="createForm.priority" placeholder="请选择">
                <a-select-option value="HIGH">高</a-select-option>
                <a-select-option value="MEDIUM">中</a-select-option>
                <a-select-option value="LOW">低</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="处理人">
              <a-select v-model:value="createForm.assignee" placeholder="请选择" allow-clear>
                <a-select-option value="user1">张三</a-select-option>
                <a-select-option value="user2">李四</a-select-option>
                <a-select-option value="user3">王五</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="问题描述" required>
          <a-textarea v-model:value="createForm.description" placeholder="请描述问题" :rows="3" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal :title="`工单详情 - ${currentOrder?.orderNo || ''}`" v-model:open="detailModalVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentOrder">
        <a-descriptions-item label="工单编号">{{ currentOrder.orderNo }}</a-descriptions-item>
        <a-descriptions-item label="设备编码">{{ currentOrder.deviceCode }}</a-descriptions-item>
        <a-descriptions-item label="工单类型">
          <a-tag>{{ getTypeText(currentOrder.type) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="优先级">
          <a-tag :color="getPriorityColor(currentOrder.priority)">{{ getPriorityText(currentOrder.priority) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="处理人">{{ currentOrder.assignee || '-' }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-badge :status="getStatusBadge(currentOrder.status)" :text="getStatusText(currentOrder.status)" />
        </a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ currentOrder.createTime }}</a-descriptions-item>
        <a-descriptions-item label="问题描述" :span="2">{{ currentOrder.description || '-' }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({ orderNo: '', deviceCode: '', status: undefined })
const loading = ref(false)
const createModalVisible = ref(false)
const detailModalVisible = ref(false)
const currentOrder = ref(null)

const stats = reactive({ pending: 12, processing: 8, completed: 156, monthlyNew: 45 })

const orderList = ref([
  { id: 1, orderNo: 'WO20260001', deviceCode: 'CAB-20260001', type: 'REPAIR', status: 'PENDING', priority: 'HIGH', assignee: '', createTime: '2026-01-20 10:30:00' },
  { id: 2, orderNo: 'WO20260002', deviceCode: 'BAT-20260002', type: 'REPAIR', status: 'PROCESSING', priority: 'MEDIUM', assignee: '张三', createTime: '2026-01-19 14:20:00' },
  { id: 3, orderNo: 'WO20260003', deviceCode: 'CAB-20260003', type: 'MAINTAIN', status: 'COMPLETED', priority: 'LOW', assignee: '李四', createTime: '2026-01-18 09:00:00' },
])

const createForm = reactive({
  deviceCode: '',
  type: undefined,
  priority: undefined,
  assignee: undefined,
  description: '',
})

const pagination = ref({ current: 1, pageSize: 10, total: 3, showSizeChanger: true })

const columns = [
  { title: '工单编号', dataIndex: 'orderNo', key: 'orderNo', width: 120 },
  { title: '设备编码', dataIndex: 'deviceCode', key: 'deviceCode', width: 140 },
  { title: '工单类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '优先级', dataIndex: 'priority', key: 'priority', width: 80 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '处理人', dataIndex: 'assignee', key: 'assignee', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
]

const getTypeText = (type) => ({ REPAIR: '维修', MAINTAIN: '保养', INSPECT: '巡检' }[type] || type)
const getStatusBadge = (status) => ({ PENDING: 'warning', PROCESSING: 'processing', COMPLETED: 'success' }[status] || 'default')
const getStatusText = (status) => ({ PENDING: '待处理', PROCESSING: '处理中', COMPLETED: '已完成' }[status] || status)
const getPriorityColor = (priority) => ({ HIGH: 'red', MEDIUM: 'orange', LOW: 'green' }[priority] || 'default')
const getPriorityText = (priority) => ({ HIGH: '高', MEDIUM: '中', LOW: '低' }[priority] || priority)

const handleSearch = () => message.info('搜索')
const handleReset = () => { searchForm.value = { orderNo: '', deviceCode: '', status: undefined } }
const handleCreateOrder = () => { createModalVisible.value = true }

const handleCreateSubmit = () => {
  if (!createForm.deviceCode || !createForm.type || !createForm.priority || !createForm.description) {
    message.error('请填写完整信息')
    return
  }
  message.success('创建成功')
  createModalVisible.value = false
  Object.assign(createForm, { deviceCode: '', type: undefined, priority: undefined, assignee: undefined, description: '' })
}

const handleViewDetail = (record) => { currentOrder.value = record; detailModalVisible.value = true }
const handleProcess = (record) => { record.status = 'PROCESSING'; message.success('已开始处理') }
const handleComplete = (record) => { record.status = 'COMPLETED'; message.success('已完成') }
</script>

<style scoped>
.mb-4 { margin-bottom: 16px; }
</style>
