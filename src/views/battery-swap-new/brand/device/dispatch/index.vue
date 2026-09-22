<template>
  <div class="device-dispatch p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="可调拨设备" :value="stats.available" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="调拨中" :value="stats.dispatching" :value-style="{ color: '#1890ff' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="本月调拨" :value="stats.monthlyDispatch" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="待确认" :value="stats.pending" :value-style="{ color: '#faad14' }" />
        </a-card>
      </a-col>
    </a-row>

    <a-card title="设备调拨" :bordered="false" class="mb-4">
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
            <a-form-item label="所属站点">
              <a-select v-model:value="searchForm.stationId" placeholder="请选择" allow-clear>
                <a-select-option v-for="station in stationList" :key="station.id" :value="station.id">
                  {{ station.name }}
                </a-select-option>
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
        <a-button type="primary" @click="handleCreateDispatch">批量调拨</a-button>
      </div>

      <a-table :columns="columns" :data-source="deviceList" :loading="loading" :pagination="pagination" :row-selection="{ selectedRowKeys, onChange: onSelectChange }" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === 'CABINET' ? 'blue' : 'green'">
              {{ record.type === 'CABINET' ? '换电柜' : '电池' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-badge :status="getStatusBadge(record.status)" :text="getStatusText(record.status)" />
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
              <a @click="handleDispatch(record)" v-if="record.status === 'AVAILABLE'">调拨</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="设备详情" v-model:visible="detailVisible" :footer="null" width="700px">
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
        <a-descriptions-item label="所属站点">{{ currentDevice.stationName }}</a-descriptions-item>
        <a-descriptions-item label="所属加盟商">{{ currentDevice.franchiseName }}</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ currentDevice.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="批量调拨" v-model:visible="dispatchVisible" @ok="handleSubmitDispatch" width="600px">
      <a-form layout="vertical">
        <a-form-item label="目标加盟商" required>
          <a-select v-model:value="dispatchForm.targetFranchiseId" placeholder="请选择目标加盟商">
            <a-select-option v-for="f in franchiseList" :key="f.id" :value="f.id">{{ f.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="目标站点" required>
          <a-select v-model:value="dispatchForm.targetStationId" placeholder="请选择目标站点">
            <a-select-option v-for="s in targetStationList" :key="s.id" :value="s.id">{{ s.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="调拨原因">
          <a-textarea v-model:value="dispatchForm.reason" placeholder="请输入调拨原因" :rows="3" />
        </a-form-item>
        <a-form-item label="已选设备">
          <a-tag v-for="id in selectedRowKeys" :key="id">{{ getDeviceCode(id) }}</a-tag>
          <div>共 {{ selectedRowKeys.length }} 台设备</div>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({ code: '', type: undefined, stationId: undefined })
const loading = ref(false)
const detailVisible = ref(false)
const dispatchVisible = ref(false)
const currentDevice = ref(null)
const selectedRowKeys = ref([])
const dispatchForm = reactive({ targetFranchiseId: undefined, targetStationId: undefined, reason: '' })

const stats = reactive({ available: 156, dispatching: 12, monthlyDispatch: 45, pending: 3 })

const stationList = ref([
  { id: 1, name: '科技园站' },
  { id: 2, name: '国贸站' },
  { id: 3, name: '望京站' },
])

const franchiseList = ref([
  { id: 1, name: '北京加盟商' },
  { id: 2, name: '上海加盟商' },
])

const targetStationList = ref([
  { id: 1, name: '浦东站' },
  { id: 2, name: '浦西站' },
])

const deviceList = ref([
  { id: 1, code: 'CAB-20260001', type: 'CABINET', status: 'AVAILABLE', stationName: '科技园站', franchiseName: '北京加盟商', createTime: '2026-01-01 10:00:00' },
  { id: 2, code: 'BAT-20260001', type: 'BATTERY', status: 'AVAILABLE', stationName: '科技园站', franchiseName: '北京加盟商', createTime: '2026-01-01 10:00:00' },
  { id: 3, code: 'CAB-20260002', type: 'CABINET', status: 'DISPATCHING', stationName: '科技园站', franchiseName: '北京加盟商', createTime: '2026-01-01 10:00:00' },
  { id: 4, code: 'BAT-20260002', type: 'BATTERY', status: 'AVAILABLE', stationName: '国贸站', franchiseName: '北京加盟商', createTime: '2026-01-01 10:00:00' },
])

const pagination = ref({ current: 1, pageSize: 10, total: 4, showSizeChanger: true })

const columns = [
  { title: '设备编号', dataIndex: 'code', key: 'code', width: 140 },
  { title: '设备类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '所属站点', dataIndex: 'stationName', key: 'stationName', width: 120 },
  { title: '所属加盟商', dataIndex: 'franchiseName', key: 'franchiseName', width: 120 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 140, fixed: 'right' },
]

const getStatusBadge = (status) => {
  const map = { AVAILABLE: 'success', DISPATCHING: 'processing', PENDING: 'warning' }
  return map[status] || 'default'
}

const getStatusText = (status) => {
  const map = { AVAILABLE: '可调拨', DISPATCHING: '调拨中', PENDING: '待确认' }
  return map[status] || status
}

const onSelectChange = (keys) => { selectedRowKeys.value = keys }
const getDeviceCode = (id) => deviceList.value.find(d => d.id === id)?.code || id

const handleSearch = () => message.info('搜索')
const handleReset = () => { searchForm.value = { code: '', type: undefined, stationId: undefined } }
const handleViewDetail = (record) => { currentDevice.value = record; detailVisible.value = true }
const handleDispatch = (record) => { currentDevice.value = record; selectedRowKeys.value = [record.id]; dispatchVisible.value = true }
const handleCreateDispatch = () => { if (!selectedRowKeys.value.length) { message.warning('请先选择设备') } else { dispatchVisible.value = true } }
const handleSubmitDispatch = () => {
  if (!dispatchForm.targetFranchiseId || !dispatchForm.targetStationId) {
    message.error('请选择目标和站点')
    return
  }
  message.success('调拨申请已提交')
  dispatchVisible.value = false
}
</script>

<style scoped>
.mb-4 { margin-bottom: 16px; }
</style>
