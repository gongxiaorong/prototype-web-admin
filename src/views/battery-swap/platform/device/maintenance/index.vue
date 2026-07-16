<template>
  <div class="device-maintenance p-5">
    <a-card title="" class="mb-4">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-statistic title="待处理" :value="stats.pending" :value-style="{ color: '#faad14' }" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="处理中" :value="stats.processing" :value-style="{ color: '#1890ff' }" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="已完成" :value="stats.completed" :value-style="{ color: '#52c41a' }" />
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
            <a-form-item label="所属品牌">
              <a-select v-model:value="searchForm.brandId" placeholder="请选择" allow-clear>
                <a-select-option v-for="b in brandOptions" :key="b.id" :value="b.id">{{ b.name }}</a-select-option>
              </a-select>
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
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal :title="`工单详情 - ${currentOrder?.orderNo || ''}`" v-model:open="detailModalVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentOrder">
        <a-descriptions-item label="工单编号">{{ currentOrder.orderNo }}</a-descriptions-item>
        <a-descriptions-item label="设备编码">{{ currentOrder.deviceCode }}</a-descriptions-item>
        <a-descriptions-item label="所属品牌">{{ currentOrder.brandName || '-' }}</a-descriptions-item>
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
        <a-descriptions-item label="处理结果" :span="2" v-if="currentOrder.result">{{ currentOrder.result }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({ orderNo: '', deviceCode: '', brandId: undefined, status: undefined })

const stats = ref({ pending: 5, processing: 3, completed: 42, monthlyNew: 12 })

const orderList = ref([
  {
    id: 1,
    orderNo: 'WD202605150001',
    deviceCode: 'CAB-20260001',
    brandName: '某品牌A',
    type: 'REPAIR',
    status: 'PENDING',
    priority: 'HIGH',
    assignee: '-',
    createTime: '2026-05-15 10:30:00',
    description: '换电柜门损坏无法打开',
  },
  {
    id: 2,
    orderNo: 'WD202605150002',
    deviceCode: 'BAT-20260002',
    brandName: '某品牌A',
    type: 'MAINTAIN',
    status: 'PROCESSING',
    priority: 'MEDIUM',
    assignee: '张三',
    createTime: '2026-05-15 09:15:00',
    description: '电池定期保养',
  },
  {
    id: 3,
    orderNo: 'WD202605140001',
    deviceCode: 'CAB-20260003',
    brandName: '某品牌B',
    type: 'INSPECT',
    status: 'COMPLETED',
    priority: 'LOW',
    assignee: '李四',
    createTime: '2026-05-14 14:30:00',
    description: '设备巡检',
    result: '巡检完成，一切正常',
  },
  {
    id: 4,
    orderNo: 'WD202605130001',
    deviceCode: 'BAT-20260004',
    brandName: '某品牌B',
    type: 'REPAIR',
    status: 'PENDING',
    priority: 'HIGH',
    assignee: '-',
    createTime: '2026-05-13 08:20:00',
    description: '电池无法充电',
  },
])

const brandOptions = [
  { id: 1, name: '某品牌A' },
  { id: 2, name: '某品牌B' },
  { id: 3, name: '某品牌C' },
]

const loading = ref(false)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 50,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const detailModalVisible = ref(false)
const currentOrder = ref(null)

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '工单编号', dataIndex: 'orderNo', key: 'orderNo', width: 160 },
  { title: '设备编码', dataIndex: 'deviceCode', key: 'deviceCode', width: 140 },
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 120 },
  { title: '工单类型', key: 'type', width: 100 },
  { title: '优先级', key: 'priority', width: 100 },
  { title: '处理人', dataIndex: 'assignee', key: 'assignee', width: 100 },
  { title: '状态', key: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 100, fixed: 'right' },
]

const getTypeText = (type) => {
  const texts = { REPAIR: '维修', MAINTAIN: '保养', INSPECT: '巡检' }
  return texts[type] || type
}

const getStatusBadge = (status) => {
  const badges = { PENDING: 'warning', PROCESSING: 'processing', COMPLETED: 'success' }
  return badges[status] || 'default'
}

const getStatusText = (status) => {
  const texts = { PENDING: '待处理', PROCESSING: '处理中', COMPLETED: '已完成' }
  return texts[status] || status
}

const getPriorityColor = (priority) => {
  const colors = { HIGH: 'red', MEDIUM: 'orange', LOW: 'green' }
  return colors[priority] || 'default'
}

const getPriorityText = (priority) => {
  const texts = { HIGH: '高', MEDIUM: '中', LOW: '低' }
  return texts[priority] || priority
}

const handleSearch = () => {
  message.success('搜索成功')
}

const handleReset = () => {
  searchForm.value = { orderNo: '', deviceCode: '', brandId: undefined, status: undefined }
}

const handleViewDetail = (record) => {
  currentOrder.value = record
  detailModalVisible.value = true
}
</script>

<style scoped>
.mb-4 {
  margin-bottom: 16px;
}
.flex {
  display: flex;
}
.justify-end {
  justify-content: flex-end;
}
</style>
