<template>
  <div class="device-monitor p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="设备总数" :value="stats.total" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="在线设备" :value="stats.online" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="离线设备" :value="stats.offline" :value-style="{ color: '#faad14' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="故障设备" :value="stats.fault" :value-style="{ color: '#ff4d4f' }" />
        </a-card>
      </a-col>
    </a-row>

    <a-card title="设备监控" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="设备编号">
              <a-input v-model:value="searchForm.code" placeholder="请输入设备编号" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="设备类型">
              <a-select v-model:value="searchForm.type" placeholder="请选择" allow-clear>
                <a-select-option value="CABINET">换电柜</a-select-option>
                <a-select-option value="BATTERY">电池</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="设备状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择" allow-clear>
                <a-select-option value="ONLINE">在线</a-select-option>
                <a-select-option value="OFFLINE">离线</a-select-option>
                <a-select-option value="FAULT">故障</a-select-option>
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

    <a-card :bordered="false">
      <div class="flex justify-end mb-4">
        <a-button @click="handleExport">导出</a-button>
      </div>
      <a-table :columns="columns" :data-source="deviceList" :loading="loading" :pagination="pagination" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === 'CABINET' ? 'blue' : 'green'">
              {{ record.type === 'CABINET' ? '换电柜' : '电池' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-badge :status="getStatusBadge(record.status)" :text="getStatusText(record.status)" />
          </template>
          <template v-else-if="column.key === 'batteryLevel'">
            <a-progress :percent="record.batteryLevel" :stroke-color="getBatteryColor(record.batteryLevel)" size="small" />
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">查看详情</a>
              <a @click="handleRemoteControl(record)" v-if="record.status === 'ONLINE'">远程控制</a>
              <a danger @click="handleReportFault(record)" v-if="record.status !== 'FAULT'">上报故障</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="设备详情" v-model:open="detailModalVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentDevice">
        <a-descriptions-item label="设备编号">{{ currentDevice.code }}</a-descriptions-item>
        <a-descriptions-item label="设备类型">
          <a-tag :color="currentDevice.type === 'CABINET' ? 'blue' : 'green'">
            {{ currentDevice.type === 'CABINET' ? '换电柜' : '电池' }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="设备状态">
          <a-badge :status="getStatusBadge(currentDevice.status)" :text="getStatusText(currentDevice.status)" />
        </a-descriptions-item>
        <a-descriptions-item label="电量">{{ currentDevice.batteryLevel }}%</a-descriptions-item>
        <a-descriptions-item label="所属站点">{{ currentDevice.stationName }}</a-descriptions-item>
        <a-descriptions-item label="最后在线时间">{{ currentDevice.lastOnlineTime }}</a-descriptions-item>
        <a-descriptions-item label="位置坐标">{{ currentDevice.longitude }}, {{ currentDevice.latitude }}</a-descriptions-item>
        <a-descriptions-item label="信号强度">{{ currentDevice.signalStrength }} dBm</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal :title="`远程控制 - ${currentDevice?.code || ''}`" v-model:open="remoteControlModalVisible" @ok="handleRemoteControlSubmit" width="500px">
      <a-form layout="vertical">
        <a-form-item label="控制类型" required>
          <a-select v-model:value="remoteControlForm.type" placeholder="请选择">
            <a-select-option value="RESTART">重启设备</a-select-option>
            <a-select-option value="SYNC">同步数据</a-select-option>
            <a-select-option value="REBOOT">重启模块</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="remoteControlForm.remark" placeholder="请输入备注" :rows="2" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal :title="`上报故障 - ${currentDevice?.code || ''}`" v-model:open="reportFaultModalVisible" @ok="handleReportFaultSubmit" width="500px">
      <a-form layout="vertical">
        <a-form-item label="故障类型" required>
          <a-select v-model:value="reportFaultForm.type" placeholder="请选择">
            <a-select-option value="OFFLINE">离线故障</a-select-option>
            <a-select-option value="COMMUNICATION">通信故障</a-select-option>
            <a-select-option value="HARDWARE">硬件故障</a-select-option>
            <a-select-option value="OTHER">其他故障</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="故障描述" required>
          <a-textarea v-model:value="reportFaultForm.description" placeholder="请描述故障情况" :rows="3" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({ code: '', type: undefined, status: undefined })
const loading = ref(false)
const detailModalVisible = ref(false)
const remoteControlModalVisible = ref(false)
const reportFaultModalVisible = ref(false)
const currentDevice = ref(null)
const remoteControlForm = reactive({ type: undefined, remark: '' })
const reportFaultForm = reactive({ type: undefined, description: '' })

const stats = reactive({ total: 1256, online: 1189, offline: 45, fault: 22 })

const deviceList = ref([
  { id: 1, code: 'CAB-20260001', type: 'CABINET', status: 'ONLINE', batteryLevel: 85, stationName: '国贸站', lastOnlineTime: '2026-01-20 10:30:00', longitude: '116.4551', latitude: '39.9201', signalStrength: -65 },
  { id: 2, code: 'BAT-20260001', type: 'BATTERY', status: 'ONLINE', batteryLevel: 92, stationName: '国贸站', lastOnlineTime: '2026-01-20 10:28:00', longitude: '116.4551', latitude: '39.9201', signalStrength: -70 },
  { id: 3, code: 'CAB-20260002', type: 'CABINET', status: 'OFFLINE', batteryLevel: 0, stationName: '望京站', lastOnlineTime: '2026-01-19 18:00:00', longitude: '116.2982', latitude: '39.9593', signalStrength: 0 },
  { id: 4, code: 'BAT-20260002', type: 'BATTERY', status: 'FAULT', batteryLevel: 15, stationName: '望京站', lastOnlineTime: '2026-01-20 09:00:00', longitude: '116.2982', latitude: '39.9593', signalStrength: -85 },
])

const pagination = ref({ current: 1, pageSize: 10, total: 4, showSizeChanger: true })

const columns = [
  { title: '设备编号', dataIndex: 'code', key: 'code', width: 140 },
  { title: '设备类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '电量', dataIndex: 'batteryLevel', key: 'batteryLevel', width: 120 },
  { title: '所属站点', dataIndex: 'stationName', key: 'stationName', width: 120 },
  { title: '最后在线时间', dataIndex: 'lastOnlineTime', key: 'lastOnlineTime', width: 180 },
  { title: '操作', key: 'action', width: 220, fixed: 'right' },
]

const getStatusBadge = (status) => {
  const map = { ONLINE: 'success', OFFLINE: 'warning', FAULT: 'error' }
  return map[status] || 'default'
}

const getStatusText = (status) => {
  const map = { ONLINE: '在线', OFFLINE: '离线', FAULT: '故障' }
  return map[status] || status
}

const getBatteryColor = (level) => {
  if (level >= 60) return '#52c41a'
  if (level >= 30) return '#faad14'
  return '#ff4d4f'
}

const handleSearch = () => message.info('搜索')
const handleReset = () => { searchForm.value = { code: '', type: undefined, status: undefined } }
const handleExport = () => message.success('导出成功')
const handleViewDetail = (record) => { currentDevice.value = record; detailModalVisible.value = true }
const handleRemoteControl = (record) => {
  currentDevice.value = record
  Object.assign(remoteControlForm, { type: undefined, remark: '' })
  remoteControlModalVisible.value = true
}
const handleReportFault = (record) => {
  currentDevice.value = record
  Object.assign(reportFaultForm, { type: undefined, description: '' })
  reportFaultModalVisible.value = true
}
const handleRemoteControlSubmit = () => {
  if (!remoteControlForm.type) {
    message.error('请选择控制类型')
    return
  }
  message.success('控制指令已发送')
  remoteControlModalVisible.value = false
}
const handleReportFaultSubmit = () => {
  if (!reportFaultForm.type || !reportFaultForm.description) {
    message.error('请填写完整信息')
    return
  }
  message.success('故障已上报')
  reportFaultModalVisible.value = false
}
</script>

<style scoped>
.mb-4 { margin-bottom: 16px; }
</style>
