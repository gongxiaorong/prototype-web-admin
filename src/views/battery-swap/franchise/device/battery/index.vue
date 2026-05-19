<template>
  <div class="franchise-battery p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="电池总数" :value="stats.total" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="在线电池" :value="stats.online" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="故障电池" :value="stats.fault" :value-style="{ color: '#ff4d4f' }" />
        </a-card>
      </a-col>
    </a-row>

    <a-card title="电池管理" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="电池编号">
              <a-input v-model:value="searchForm.code" placeholder="请输入电池编号" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="设备状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="IDLE">空闲</a-select-option>
                <a-select-option value="CHARGING">充电中</a-select-option>
                <a-select-option value="IN_USE">使用中</a-select-option>
                <a-select-option value="FAULT">故障</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="所属站点">
              <a-select v-model:value="searchForm.stationId" placeholder="请选择站点" allow-clear>
                <a-select-option v-for="s in stationOptions" :key="s.id" :value="s.id">{{ s.name }}</a-select-option>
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
      <a-table
        :columns="columns"
        :data-source="batteryList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1400 }"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'soc'">
            <a-progress :percent="record.soc" :status="record.soc < 20 ? 'exception' : 'normal'" size="small" />
          </template>
          <template v-else-if="column.key === 'healthStatus'">
            <a-tag :color="getHealthColor(record.healthStatus)">{{ getHealthText(record.healthStatus) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'stationId'">
            <span>{{ getStationName(record.stationId) }}</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleView(record)">详情</a>
              <a @click="handleTrack(record)">追踪</a>
              <a @click="handleCreateOrder(record)">报修</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="电池详情" v-model:visible="detailModalVisible" width="700px" :footer="null">
      <a-descriptions :column="2" bordered v-if="currentBattery">
        <a-descriptions-item label="电池编号">{{ currentBattery.code }}</a-descriptions-item>
        <a-descriptions-item label="电池型号">{{ currentBattery.model }}</a-descriptions-item>
        <a-descriptions-item label="所属站点">{{ getStationName(currentBattery.stationId) }}</a-descriptions-item>
        <a-descriptions-item label="电量">
          <a-progress :percent="currentBattery.soc" :status="currentBattery.soc < 20 ? 'exception' : 'normal'" size="small" />
        </a-descriptions-item>
        <a-descriptions-item label="健康状态">
          <a-tag :color="getHealthColor(currentBattery.healthStatus)">{{ getHealthText(currentBattery.healthStatus) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="设备状态">
          <a-tag :color="getStatusColor(currentBattery.status)">{{ getStatusText(currentBattery.status) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="序列号">{{ currentBattery.sn || '-' }}</a-descriptions-item>
        <a-descriptions-item label="生产日期">{{ currentBattery.manufactureDate || '-' }}</a-descriptions-item>
        <a-descriptions-item label="分配时间">{{ currentBattery.allocateTime || '-' }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="电池追踪" v-model:visible="trackModalVisible" :footer="null" width="1000px">
      <a-tabs v-model:activeKey="trackTab">
        <a-tab-pane key="current" tab="当前位置">
          <a-descriptions :column="2" bordered v-if="currentBattery">
            <a-descriptions-item label="当前站点">{{ getStationName(currentBattery.stationId) }}</a-descriptions-item>
            <a-descriptions-item label="当前换电柜">{{ currentBattery.cabinetName || '-' }}</a-descriptions-item>
            <a-descriptions-item label="仓位号">{{ currentBattery.slotNo || '-' }}</a-descriptions-item>
            <a-descriptions-item label="最新更新时间">{{ currentBattery.lastUpdateTime || '-' }}</a-descriptions-item>
          </a-descriptions>
        </a-tab-pane>
        <a-tab-pane key="history" tab="位置历史">
          <a-table :columns="historyColumns" :data-source="locationHistory" :pagination="{ pageSize: 10 }" size="small" />
        </a-tab-pane>
        <a-tab-pane key="battery" tab="电池历史">
          <a-table :columns="batteryHistoryColumns" :data-source="batteryHistory" :pagination="{ pageSize: 10 }" size="small" />
        </a-tab-pane>
      </a-tabs>
    </a-modal>

    <a-modal title="创建报修工单" v-model:visible="orderModalVisible" @ok="handleSubmitOrder" :confirm-loading="orderLoading" width="500px">
      <a-form :model="orderForm" layout="vertical">
        <a-form-item label="电池编号">
          <a-input v-model:value="orderForm.code" disabled />
        </a-form-item>
        <a-form-item label="工单类型" required>
          <a-select v-model:value="orderForm.type" placeholder="请选择">
            <a-select-option value="FAULT_REPORT">故障报修</a-select-option>
            <a-select-option value="MAINTENANCE">维护保养</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="问题描述" required>
          <a-textarea v-model:value="orderForm.description" placeholder="请描述问题" :rows="3" />
        </a-form-item>
        <a-form-item label="优先级">
          <a-select v-model:value="orderForm.priority">
            <a-select-option value="HIGH">高</a-select-option>
            <a-select-option value="MEDIUM">中</a-select-option>
            <a-select-option value="LOW">低</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({
  code: '',
  status: undefined,
  stationId: undefined,
})

const stats = computed(() => {
  return {
    total: batteryList.value.length,
    online: batteryList.value.filter(item => item.status === 'IDLE' || item.status === 'CHARGING' || item.status === 'IN_USE').length,
    offline: batteryList.value.filter(item => item.status === 'FAULT').length,
    fault: batteryList.value.filter(item => item.status === 'FAULT').length,
  }
})

const batteryList = ref([
  { id: 1, code: 'BAT-20260001', model: 'BAT-500', stationId: 1, cabinetName: 'CAB-CAB-001', slotNo: 'A01', soc: 92, healthStatus: 'EXCELLENT', status: 'IN_USE', sn: 'SN20260001', manufactureDate: '2026-01-15', allocateTime: '2026-02-01', lastUpdateTime: '2026-05-15 10:30:00' },
  { id: 2, code: 'BAT-20260002', model: 'BAT-500', stationId: 1, cabinetName: 'CAB-CAB-001', slotNo: 'A02', soc: 45, healthStatus: 'GOOD', status: 'CHARGING', sn: 'SN20260002', manufactureDate: '2026-01-15', allocateTime: '2026-02-01', lastUpdateTime: '2026-05-15 10:25:00' },
  { id: 3, code: 'BAT-20260003', model: 'BAT-600', stationId: 2, cabinetName: 'CAB-CAB-002', slotNo: 'A01', soc: 88, healthStatus: 'GOOD', status: 'IDLE', sn: 'SN20260003', manufactureDate: '2026-02-20', allocateTime: '2026-03-01', lastUpdateTime: '2026-05-15 09:45:00' },
  { id: 4, code: 'BAT-20260004', model: 'BAT-500', stationId: 2, cabinetName: 'CAB-CAB-002', slotNo: 'A02', soc: 12, healthStatus: 'POOR', status: 'FAULT', sn: 'SN20260004', manufactureDate: '2025-12-10', allocateTime: '2026-01-15', lastUpdateTime: '2026-05-15 08:20:00' },
])

const stationOptions = [
  { id: 1, name: '科技园站' },
  { id: 2, name: '国贸站' },
]

const loading = ref(false)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 56,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const detailModalVisible = ref(false)
const trackModalVisible = ref(false)
const orderModalVisible = ref(false)
const trackTab = ref('current')
const currentBattery = ref(null)
const orderLoading = ref(false)

const orderForm = reactive({
  code: '',
  type: undefined,
  description: '',
  priority: 'MEDIUM',
})

const locationHistory = ref([
  { id: 1, stationName: '科技园站', cabinetName: 'CAB-CAB-001', slotNo: 'A01', inTime: '2026-05-14 08:30:00', outTime: '2026-05-14 15:45:00' },
  { id: 2, stationName: '科技园站', cabinetName: 'CAB-CAB-002', slotNo: 'B03', inTime: '2026-05-12 12:20:00', outTime: '2026-05-14 08:10:00' },
])

const batteryHistory = ref([
  { id: 1, type: 'CHARGE', typeText: '充电', description: '完成充电，SOC从20%到100%', time: '2026-05-14 15:45:00' },
  { id: 2, type: 'SWAP', typeText: '换电', description: '用户换电，SOC从98%到20%', time: '2026-05-14 12:30:00' },
])

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '电池编号', dataIndex: 'code', key: 'code', width: 140 },
  { title: '电池型号', dataIndex: 'model', key: 'model', width: 120 },
  { title: '电量', key: 'soc', width: 100 },
  { title: '健康状态', key: 'healthStatus', width: 100 },
  { title: '所属站点', key: 'stationId', width: 140 },
  { title: '设备状态', key: 'status', width: 100 },
  { title: '分配时间', dataIndex: 'allocateTime', key: 'allocateTime', width: 160 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

const historyColumns = [
  { title: '站点名称', dataIndex: 'stationName', key: 'stationName', width: 160 },
  { title: '换电柜', dataIndex: 'cabinetName', key: 'cabinetName', width: 160 },
  { title: '仓位号', dataIndex: 'slotNo', key: 'slotNo', width: 100 },
  { title: '进入时间', dataIndex: 'inTime', key: 'inTime', width: 180 },
  { title: '离开时间', dataIndex: 'outTime', key: 'outTime', width: 180 },
]

const batteryHistoryColumns = [
  { title: '类型', dataIndex: 'typeText', key: 'type', width: 120 },
  { title: '描述', dataIndex: 'description', key: 'description' },
  { title: '时间', dataIndex: 'time', key: 'time', width: 180 },
]

const getStatusColor = (status) => {
  const colors = { IDLE: 'blue', CHARGING: 'processing', IN_USE: 'green', FAULT: 'error' }
  return colors[status] || 'default'
}

const getStatusText = (status) => {
  const texts = { IDLE: '空闲', CHARGING: '充电中', IN_USE: '使用中', FAULT: '故障' }
  return texts[status] || status
}

const getHealthColor = (status) => {
  const colors = { EXCELLENT: 'green', GOOD: 'blue', AVERAGE: 'orange', POOR: 'red' }
  return colors[status] || 'default'
}

const getHealthText = (status) => {
  const texts = { EXCELLENT: '优秀', GOOD: '良好', AVERAGE: '一般', POOR: '较差' }
  return texts[status] || status
}

const getStationName = (id) => {
  if (!id) return '-'
  const s = stationOptions.find((item) => item.id === id)
  return s ? s.name : id
}

const handleSearch = () => {
  message.success('搜索成功')
}

const handleReset = () => {
  searchForm.value = { code: '', status: undefined, stationId: undefined }
}

const handleView = (record) => {
  currentBattery.value = record
  detailModalVisible.value = true
}

const handleTrack = (record) => {
  currentBattery.value = record
  trackTab.value = 'current'
  trackModalVisible.value = true
}

const handleCreateOrder = (record) => {
  currentBattery.value = record
  orderForm.code = record.code
  orderForm.type = undefined
  orderForm.description = ''
  orderForm.priority = 'MEDIUM'
  orderModalVisible.value = true
}

const handleSubmitOrder = () => {
  if (!orderForm.type || !orderForm.description) {
    message.error('请填写必填项')
    return
  }
  orderLoading.value = true
  setTimeout(() => {
    orderLoading.value = false
    orderModalVisible.value = false
    message.success('工单创建成功')
  }, 500)
}
</script>

<style scoped></style>
