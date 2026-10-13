<template>
  <div class="franchise-cabinet p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="换电柜总数" :value="stats.total" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="在线数量" :value="stats.online" :value-style="{ color: '#52c41a' }">
            <template #suffix>台</template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="离线数量" :value="stats.offline" :value-style="{ color: '#ff4d4f' }">
            <template #suffix>台</template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="故障数量" :value="stats.fault" :value-style="{ color: '#faad14' }">
            <template #suffix>台</template>
          </a-statistic>
        </a-card>
      </a-col>
    </a-row>

    <a-card title="换电柜管理" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="换电柜编号">
              <a-input v-model:value="searchForm.code" placeholder="请输入换电柜编号" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="设备状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="OFFLINE">离线</a-select-option>
                <a-select-option value="ONLINE">在线</a-select-option>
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
        :data-source="cabinetList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1600 }"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'stationId'">
            <span>{{ getStationName(record.stationId) }}</span>
          </template>
          <template v-else-if="column.key === 'slots'">
            <span>{{ record.availableSlots }}/{{ record.totalSlots }}</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleView(record)">详情</a>
              <a @click="handleMonitor(record)">监控</a>
              <a @click="handleCreateOrder(record)">报修</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="换电柜详情" v-model:visible="detailModalVisible" width="800px" :footer="null">
      <a-descriptions :column="2" bordered v-if="currentCabinet">
        <a-descriptions-item label="换电柜编号">{{ currentCabinet.code }}</a-descriptions-item>
        <a-descriptions-item label="换电柜型号">{{ currentCabinet.model }}</a-descriptions-item>
        <a-descriptions-item label="所属站点">{{ getStationName(currentCabinet.stationId) }}</a-descriptions-item>
        <a-descriptions-item label="详细地址">{{ currentCabinet.address || '-' }}</a-descriptions-item>
        <a-descriptions-item label="仓位情况">{{ currentCabinet.availableSlots }}/{{ currentCabinet.totalSlots }}</a-descriptions-item>
        <a-descriptions-item label="电池数量">{{ currentCabinet.batteryCount }}</a-descriptions-item>
        <a-descriptions-item label="设备状态">
          <a-tag :color="getStatusColor(currentCabinet.status)">{{ getStatusText(currentCabinet.status) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="最后心跳">{{ currentCabinet.lastHeartbeat || '-' }}</a-descriptions-item>
        <a-descriptions-item label="分配时间">{{ currentCabinet.allocateTime || '-' }}</a-descriptions-item>
      </a-descriptions>

      <a-divider>仓位详情</a-divider>
      <a-table :columns="slotColumns" :data-source="slotList" :pagination="false" size="small" />
    </a-modal>

    <a-modal title="换电柜监控" v-model:visible="monitorModalVisible" :footer="null" width="1000px">
      <a-tabs v-model:activeKey="monitorTab">
        <a-tab-pane key="realTime" tab="实时状态">
          <a-row :gutter="16" class="mb-4">
            <a-col :xs="24" :sm="8">
              <a-card hoverable>
                <a-statistic title="设备状态" :value="currentCabinet?.status" :value-style="{ color: getStatusColor(currentCabinet?.status) }">
                  <template #suffix>{{ getStatusText(currentCabinet?.status) }}</template>
                </a-statistic>
              </a-card>
            </a-col>
            <a-col :xs="24" :sm="8">
              <a-card hoverable>
                <a-statistic title="在线电池" :value="currentCabinet?.batteryCount || 0" />
              </a-card>
            </a-col>
            <a-col :xs="24" :sm="8">
              <a-card hoverable>
                <a-statistic title="可用仓位" :value="currentCabinet?.availableSlots || 0" />
              </a-card>
            </a-col>
          </a-row>

          <a-descriptions :column="2" bordered class="mb-4">
            <a-descriptions-item label="环境温度">25°C</a-descriptions-item>
            <a-descriptions-item label="环境湿度">55%</a-descriptions-item>
            <a-descriptions-item label="电压">220V</a-descriptions-item>
            <a-descriptions-item label="功率">1.2kW</a-descriptions-item>
          </a-descriptions>

          <a-divider>仓位状态</a-divider>
          <div class="slot-grid">
            <div v-for="slot in slotList" :key="slot.slotNo" class="slot-item" :class="getSlotClass(slot.status)">
              <div class="slot-label">{{ slot.slotNo }}</div>
              <div v-if="slot.status !== 'EMPTY'" class="slot-info">
                <div>{{ slot.batteryCode }}</div>
                <a-progress :percent="slot.soc" size="small" :status="slot.soc < 30 ? 'exception' : slot.soc < 80 ? 'active' : 'normal'" />
              </div>
              <div v-else class="slot-empty">空闲</div>
            </div>
          </div>
        </a-tab-pane>

        <a-tab-pane key="logs" tab="操作日志">
          <a-table :columns="logColumns" :data-source="logData" :pagination="{ pageSize: 10 }" size="small" />
        </a-tab-pane>

        <a-tab-pane key="maintenance" tab="维护记录">
          <a-table :columns="maintenanceColumns" :data-source="maintenanceData" :pagination="{ pageSize: 10 }" size="small" />
        </a-tab-pane>
      </a-tabs>
    </a-modal>

    <a-modal title="创建报修工单" v-model:visible="orderModalVisible" @ok="handleSubmitOrder" :confirm-loading="orderLoading" width="500px">
      <a-form :model="orderForm" layout="vertical">
        <a-form-item label="换电柜编号">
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
import { ref, reactive, computed, h } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({
  code: '',
  status: undefined,
  stationId: undefined,
})

const stats = computed(() => {
  return {
    total: cabinetList.value.length,
    online: cabinetList.value.filter(item => item.status === 'ONLINE').length,
    offline: cabinetList.value.filter(item => item.status === 'OFFLINE' || item.status === 'FAULT').length,
    fault: cabinetList.value.filter(item => item.status === 'FAULT').length,
  }
})

const cabinetList = ref([
  { id: 1, code: 'CAB-20260001', model: 'CAB-12S', stationId: 1, address: '科技园南区A1栋', totalSlots: 12, availableSlots: 8, batteryCount: 4, status: 'ONLINE', lastHeartbeat: '2026-05-15 10:30:00', allocateTime: '2026-02-01' },
  { id: 2, code: 'CAB-20260002', model: 'CAB-8S', stationId: 1, address: '科技园南区B2栋', totalSlots: 8, availableSlots: 3, batteryCount: 5, status: 'ONLINE', lastHeartbeat: '2026-05-15 10:28:00', allocateTime: '2026-02-01' },
  { id: 3, code: 'CAB-20260003', model: 'CAB-12S', stationId: 2, address: '国贸大厦C座', totalSlots: 12, availableSlots: 5, batteryCount: 7, status: 'FAULT', lastHeartbeat: '2026-05-15 08:15:00', allocateTime: '2026-03-15' },
  { id: 4, code: 'CAB-20260004', model: 'CAB-8S', stationId: 2, address: '国贸大厦D座', totalSlots: 8, availableSlots: 6, batteryCount: 2, status: 'OFFLINE', lastHeartbeat: '2026-05-14 18:00:00', allocateTime: '2026-03-20' },
])

const slotList = ref([
  { slotNo: 'A01', batteryCode: 'BAT-20260001', soc: 100, status: 'FULL' },
  { slotNo: 'A02', batteryCode: 'BAT-20260002', soc: 45, status: 'CHARGING' },
  { slotNo: 'A03', batteryCode: 'BAT-20260003', soc: 90, status: 'FULL' },
  { slotNo: 'A04', batteryCode: 'BAT-20260004', soc: 20, status: 'CHARGING' },
  { slotNo: 'A05', batteryCode: '-', soc: 0, status: 'EMPTY' },
  { slotNo: 'A06', batteryCode: '-', soc: 0, status: 'EMPTY' },
])

const slotColumns = [
  { title: '仓位号', dataIndex: 'slotNo', key: 'slotNo', width: 100 },
  { title: '电池编号', dataIndex: 'batteryCode', key: 'batteryCode', width: 160 },
  { title: '电量', dataIndex: 'soc', key: 'soc', width: 100, customRender: ({ value }) => h('a-progress', { percent: value, size: 'small' }) },
  { title: '状态', key: 'status', width: 100, customRender: ({ record }) => {
    const colors = { EMPTY: 'default', CHARGING: 'blue', FULL: 'green' }
    const texts = { EMPTY: '空闲', CHARGING: '充电中', FULL: '满电' }
    return h('a-tag', { color: colors[record.status] }, texts[record.status])
  } },
]

const logData = ref([
  { id: 1, time: '2026-05-15 10:30:00', type: 'STATUS', typeText: '状态变更', content: '设备上线', operator: '系统' },
  { id: 2, time: '2026-05-15 09:15:00', type: 'BATTERY', typeText: '电池操作', content: '完成换电1次', operator: '系统' },
  { id: 3, time: '2026-05-14 18:00:00', type: 'STATUS', typeText: '状态变更', content: '设备下线', operator: '系统' },
])

const logColumns = [
  { title: '时间', dataIndex: 'time', key: 'time', width: 180 },
  { title: '操作类型', key: 'typeText', width: 120 },
  { title: '操作内容', dataIndex: 'content', key: 'content' },
  { title: '操作人员', dataIndex: 'operator', key: 'operator', width: 120 },
]

const maintenanceData = ref([
  { id: 1, time: '2026-05-10 10:00:00', type: '常规检查', content: '设备常规检查，一切正常', operator: '张工', status: '已完成' },
  { id: 2, time: '2026-04-25 14:30:00', type: '固件升级', content: '设备固件升级到v2.1.0', operator: '李工', status: '已完成' },
])

const maintenanceColumns = [
  { title: '时间', dataIndex: 'time', key: 'time', width: 180 },
  { title: '维护类型', dataIndex: 'type', key: 'type', width: 120 },
  { title: '维护内容', dataIndex: 'content', key: 'content' },
  { title: '维护人员', dataIndex: 'operator', key: 'operator', width: 120 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
]

const stationOptions = [
  { id: 1, name: '科技园站' },
  { id: 2, name: '国贸站' },
]

const loading = ref(false)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 12,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const detailModalVisible = ref(false)
const monitorModalVisible = ref(false)
const orderModalVisible = ref(false)
const monitorTab = ref('realTime')
const currentCabinet = ref(null)
const orderLoading = ref(false)

const orderForm = reactive({
  code: '',
  type: undefined,
  description: '',
  priority: 'MEDIUM',
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '换电柜编号', dataIndex: 'code', key: 'code', width: 140 },
  { title: '换电柜型号', dataIndex: 'model', key: 'model', width: 120 },
  { title: '所属站点', key: 'stationId', width: 140 },
  { title: '仓位情况', key: 'slots', width: 120 },
  { title: '电池数量', dataIndex: 'batteryCount', key: 'batteryCount', width: 100 },
  { title: '设备状态', key: 'status', width: 100 },
  { title: '最后心跳', dataIndex: 'lastHeartbeat', key: 'lastHeartbeat', width: 180 },
  { title: '分配时间', dataIndex: 'allocateTime', key: 'allocateTime', width: 160 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

const getStatusColor = (status) => {
  const colors = { ONLINE: 'green', OFFLINE: 'default', FAULT: 'red' }
  return colors[status] || 'default'
}

const getStatusText = (status) => {
  const texts = { ONLINE: '在线', OFFLINE: '离线', FAULT: '故障' }
  return texts[status] || status
}

const getStationName = (id) => {
  if (!id) return '-'
  const s = stationOptions.find((item) => item.id === id)
  return s ? s.name : id
}

const getSlotClass = (status) => {
  const classes = { EMPTY: 'slot-empty', CHARGING: 'slot-charging', FULL: 'slot-full' }
  return classes[status] || 'slot-full'
}

const handleSearch = () => {
  message.success('搜索成功')
}

const handleReset = () => {
  searchForm.value = { code: '', status: undefined, stationId: undefined }
}

const handleView = (record) => {
  currentCabinet.value = record
  detailModalVisible.value = true
}

const handleMonitor = (record) => {
  currentCabinet.value = record
  monitorTab.value = 'realTime'
  monitorModalVisible.value = true
}

const handleCreateOrder = (record) => {
  currentCabinet.value = record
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

<style scoped>
.slot-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
}
.slot-item {
  border: 2px solid #e8e8e8;
  border-radius: 8px;
  padding: 12px;
  text-align: center;
  min-height: 100px;
}
.slot-item.slot-empty {
  border-color: #d9d9d9;
  background-color: #fafafa;
}
.slot-item.slot-charging {
  border-color: #1890ff;
  background-color: #e6f7ff;
}
.slot-item.slot-full {
  border-color: #52c41a;
  background-color: #f6ffed;
}
.slot-label {
  font-weight: bold;
  margin-bottom: 8px;
  color: #1890ff;
}
.slot-info div {
  font-size: 12px;
  margin-bottom: 4px;
  word-break: break-all;
}
.slot-empty {
  color: #999;
  line-height: 70px;
}
</style>
