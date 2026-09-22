<template>
  <div class="station-list p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="换电站总数" :value="stationList.length" :value-style="{ color: '#1890ff' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="在线数量" :value="onlineCount" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="离线数量" :value="offlineCount" :value-style="{ color: '#ff4d4f' }" />
        </a-card>
      </a-col>
    </a-row>

    <a-card title="换电站管理" :bordered="false" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :xs="24" :sm="8">
            <a-form-item label="换电站名称">
              <a-input placeholder="请输入" v-model:value="searchForm.name" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="8">
            <a-form-item label="归属门店">
              <a-select placeholder="请选择" v-model:value="searchForm.storeId" allow-clear>
                <a-select-option value="">无归属门店</a-select-option>
                <a-select-option v-for="store in storeList" :key="store.id" :value="store.id">
                  {{ store.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="8">
            <a-form-item label="状态">
              <a-select placeholder="请选择" v-model:value="searchForm.status" allow-clear>
                <a-select-option value="ONLINE">在线</a-select-option>
                <a-select-option value="MAINTENANCE">维护中</a-select-option>
                <a-select-option value="OFFLINE">离线</a-select-option>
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
      <template #extra>
        <div class="flex justify-end mb-4">
          <a-button type="primary" @click="handleAdd">新增站点</a-button>
        </div>
      </template>
      <a-table
        :columns="columns"
        :data-source="stationList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'cabinetCount'">
            <a-badge :count="record.cabinetCount" :number-style="{ backgroundColor: '#1890ff' }" :show-zero="true" />
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">
              {{ getStatusText(record.status) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'batteryInfo'">
            <div class="battery-info">
              <span class="available">可用: {{ record.availableBatteries }}</span>
              <span class="charging">充电中: {{ record.chargingBatteries }}</span>
            </div>
          </template>
          <template v-else-if="column.key === 'belongsToStore'">
            <span v-if="record.storeName">{{ record.storeName }}</span>
            <a-tag v-else color="default">总部直营运维</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a-popconfirm :title="`确认${record.status === 'ONLINE' ? '下线' : '上线'}该换电站?`" ok-text="确认" cancel-text="取消" @confirm="handleToggleStatus(record)">
                <a>{{ record.status === 'ONLINE' ? '下线' : '上线' }}</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      :title="modalType === 'edit' ? '编辑换电站' : '换电站详情'"
      v-model:visible="detailVisible"
      :footer="modalType === 'edit' ? null : null"
      width="900px"
    >
      <a-tabs v-if="modalType === 'detail'" v-model:activeKey="activeTab">
        <a-tab-pane key="info" tab="换电站信息">
          <a-descriptions bordered :column="2">
            <a-descriptions-item label="换电站名称">{{ currentStation?.name }}</a-descriptions-item>
            <a-descriptions-item label="状态">
              <a-tag :color="getStatusColor(currentStation?.status)">
                {{ getStatusText(currentStation?.status) }}
              </a-tag>
            </a-descriptions-item>
            <a-descriptions-item label="归属门店">
              <span v-if="currentStation?.storeName">{{ currentStation?.storeName }}</span>
              <a-tag v-else color="default">总部直营运维</a-tag>
            </a-descriptions-item>
            <a-descriptions-item label="所属加盟商">{{ currentStation?.franchiseName }}</a-descriptions-item>
            <a-descriptions-item label="地址" :span="2">{{ currentStation?.address }}</a-descriptions-item>
            <a-descriptions-item label="换电柜数量">{{ currentStation?.cabinetCount }}</a-descriptions-item>
            <a-descriptions-item label="仓位总数">{{ currentStation?.totalSlots }}</a-descriptions-item>
            <a-descriptions-item label="可用电池">{{ currentStation?.availableBatteries }}</a-descriptions-item>
            <a-descriptions-item label="充电中">{{ currentStation?.chargingBatteries }}</a-descriptions-item>
            <a-descriptions-item label="最后检查">{{ currentStation?.lastCheckTime }}</a-descriptions-item>
          </a-descriptions>
        </a-tab-pane>

        <a-tab-pane key="cabinet" tab="换电柜">
          <a-table
            :data-source="currentCabinets"
            :columns="cabinetColumns"
            :pagination="false"
            size="small"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'status'">
                <a-tag :color="getCabinetStatusColor(record.status)">
                  {{ getCabinetStatusText(record.status) }}
                </a-tag>
              </template>
              <template v-else-if="column.key === 'slotInfo'">
                <span>{{ record.availableSlots }}/{{ record.totalSlots }}</span>
              </template>
              <template v-else-if="column.key === 'slots'">
                <a-tag v-for="slot in record.slots" :key="slot.slotNo" :color="getSlotColor(slot.status)" style="margin: 2px">
                  {{ slot.slotNo }}: {{ slot.batteryNo === '-' ? '空' : slot.soc + '%' }}
                </a-tag>
              </template>
            </template>
          </a-table>
        </a-tab-pane>

        <a-tab-pane key="battery" tab="电池">
          <a-table
            :data-source="currentBatteries"
            :columns="batteryColumns"
            :pagination="false"
            size="small"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'soc'">
                <a-progress :percent="record.soc" size="small" :status="record.soc < 30 ? 'exception' : 'normal'" />
              </template>
              <template v-else-if="column.key === 'health'">
                <a-tag :color="getHealthColor(record.health)">{{ record.healthText }}</a-tag>
              </template>
              <template v-else-if="column.key === 'status'">
                <a-tag :color="getBatteryStatusColor(record.status)">
                  {{ getBatteryStatusText(record.status) }}
                </a-tag>
              </template>
            </template>
          </a-table>
        </a-tab-pane>

        <a-tab-pane key="operation" tab="运维">
          <a-descriptions bordered :column="2">
            <a-descriptions-item label="运维状态">
              <a-tag :color="getStatusColor(currentStation?.status)">
                {{ getStatusText(currentStation?.status) }}
              </a-tag>
            </a-descriptions-item>
            <a-descriptions-item label="最后检查">{{ currentStation?.lastCheckTime }}</a-descriptions-item>
            <a-descriptions-item label="今日换电次数">{{ currentStation?.todayExchangeCount || 156 }}</a-descriptions-item>
            <a-descriptions-item label="今日营收">{{ currentStation?.todayRevenue || '¥2,340.00' }}</a-descriptions-item>
            <a-descriptions-item label="故障告警">{{ currentStation?.faultCount || 0 }} 个</a-descriptions-item>
            <a-descriptions-item label="待处理工单">{{ currentStation?.pendingWorkOrder || 2 }} 个</a-descriptions-item>
          </a-descriptions>
          <a-divider>运维操作</a-divider>
          <a-space>
            <a-button size="small">远程重启</a-button>
            <a-button size="small">固件升级</a-button>
            <a-button size="small">参数配置</a-button>
            <a-button size="small">导出数据</a-button>
          </a-space>
        </a-tab-pane>
      </a-tabs>

      <a-form v-else layout="vertical" style="margin-top: 16px">
        <a-form-item label="换电站名称" required>
          <a-input v-model:value="formData.name" placeholder="请输入" />
        </a-form-item>
        <a-form-item label="归属门店">
          <a-select v-model:value="formData.storeId" placeholder="选择门店（可选，不选则由总部运维）">
            <a-select-option value="">总部直营运维</a-select-option>
            <a-select-option v-for="store in storeList" :key="store.id" :value="store.id">
              {{ store.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="地址" required>
          <a-input v-model:value="formData.address" placeholder="请输入地址" />
        </a-form-item>
        <a-form-item label="仓位总数" required>
          <a-input-number v-model:value="formData.totalSlots" :min="1" :max="50" style="width: 100%" />
        </a-form-item>
      </a-form>

      <template #footer v-if="modalType === 'detail'">
        <a-space>
          <a-button @click="handleCloseDetail">关闭</a-button>
          <a-button type="primary" @click="handleEditFromDetail">编辑换电站</a-button>
        </a-space>
      </template>
    </a-modal>

    <a-modal
      :title="currentStation ? '编辑换电站' : '新增换电站'"
      v-model:visible="modalVisible"
      :confirmLoading="confirmLoading"
      @ok="handleOk"
      @cancel="handleCancel"
      width="600px"
    >
      <a-form layout="vertical">
        <a-form-item label="换电站名称" required>
          <a-input v-model:value="formData.name" placeholder="请输入" />
        </a-form-item>
        <a-form-item label="归属门店">
          <a-select v-model:value="formData.storeId" placeholder="选择门店（可选，不选则由总部运维）">
            <a-select-option value="">总部直营运维</a-select-option>
            <a-select-option v-for="store in storeList" :key="store.id" :value="store.id">
              {{ store.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="地址" required>
          <a-input v-model:value="formData.address" placeholder="请输入地址" />
        </a-form-item>
        <a-form-item label="仓位总数" required>
          <a-input-number v-model:value="formData.totalSlots" :min="1" :max="50" style="width: 100%" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { message, Modal } from 'ant-design-vue'

const searchForm = ref({
  name: '',
  storeId: undefined,
  status: undefined,
})

const loading = ref(false)
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
})

const detailVisible = ref(false)
const modalVisible = ref(false)
const modalType = ref('detail')
const activeTab = ref('info')
const currentStation = ref(null)
const confirmLoading = ref(false)
const formData = reactive({
  name: '',
  storeId: '',
  address: '',
  totalSlots: 12,
})

const currentCabinets = ref([])
const currentBatteries = ref([])

const storeList = ref([
  { id: 1, name: '中关村门店' },
  { id: 2, name: '国贸门店' },
  { id: 3, name: '望京门店' },
])

const cabinetColumns = [
  { title: '换电柜编号', dataIndex: 'cabinetNo', key: 'cabinetNo', width: 140 },
  { title: '换电柜名称', dataIndex: 'name', key: 'name', width: 140 },
  { title: '状态', key: 'status', width: 80 },
  { title: '仓位', key: 'slotInfo', width: 80 },
  { title: '仓位详情', key: 'slots' },
]

const batteryColumns = [
  { title: '电池编号', dataIndex: 'batteryNo', key: 'batteryNo', width: 140 },
  { title: '电池型号', dataIndex: 'model', key: 'model', width: 100 },
  { title: '电量', key: 'soc', width: 120 },
  { title: '健康度', key: 'health', width: 80 },
  { title: '循环次数', dataIndex: 'cycleCount', key: 'cycleCount', width: 80 },
  { title: '状态', key: 'status', width: 80 },
  { title: '所属换电柜', dataIndex: 'cabinetName', key: 'cabinetName', width: 140 },
]

const cabinetDataMap = {
  'CAB20260001': {
    cabinetNo: 'CAB20260001', name: '科技园站-A柜', status: 'ONLINE', totalSlots: 12, availableSlots: 8,
    slots: [
      { slotNo: 'A01', batteryNo: 'BAT20260001', soc: 100, status: 'FULL' },
      { slotNo: 'A02', batteryNo: 'BAT20260002', soc: 75, status: 'CHARGING' },
      { slotNo: 'A03', batteryNo: 'BAT20260003', soc: 100, status: 'FULL' },
      { slotNo: 'A04', batteryNo: 'BAT20260004', soc: 45, status: 'CHARGING' },
      { slotNo: 'A05', batteryNo: '-', soc: 0, status: 'EMPTY' },
      { slotNo: 'A06', batteryNo: '-', soc: 0, status: 'EMPTY' },
      { slotNo: 'A07', batteryNo: '-', soc: 0, status: 'EMPTY' },
      { slotNo: 'A08', batteryNo: '-', soc: 0, status: 'EMPTY' },
      { slotNo: 'A09', batteryNo: '-', soc: 0, status: 'EMPTY' },
      { slotNo: 'A10', batteryNo: '-', soc: 0, status: 'EMPTY' },
      { slotNo: 'A11', batteryNo: '-', soc: 0, status: 'EMPTY' },
      { slotNo: 'A12', batteryNo: '-', soc: 0, status: 'EMPTY' },
    ],
  },
  'CAB20260002': {
    cabinetNo: 'CAB20260002', name: '科技园站-B柜', status: 'ONLINE', totalSlots: 8, availableSlots: 3,
    slots: [
      { slotNo: 'A01', batteryNo: 'BAT20260010', soc: 90, status: 'FULL' },
      { slotNo: 'A02', batteryNo: 'BAT20260011', soc: 45, status: 'CHARGING' },
      { slotNo: 'A03', batteryNo: 'BAT20260012', soc: 20, status: 'CHARGING' },
      { slotNo: 'A04', batteryNo: 'BAT20260013', soc: 100, status: 'FULL' },
      { slotNo: 'A05', batteryNo: 'BAT20260014', soc: 60, status: 'CHARGING' },
      { slotNo: 'A06', batteryNo: '-', soc: 0, status: 'EMPTY' },
      { slotNo: 'A07', batteryNo: '-', soc: 0, status: 'EMPTY' },
      { slotNo: 'A08', batteryNo: '-', soc: 0, status: 'EMPTY' },
    ],
  },
}

const batteryDataList = [
  { batteryNo: 'BAT20260001', model: 'TL-48V-20Ah', soc: 100, health: 95, healthText: '优秀', cycleCount: 156, status: 'IN_USE', cabinetName: '科技园站-A柜' },
  { batteryNo: 'BAT20260002', model: 'TL-48V-20Ah', soc: 75, health: 92, healthText: '优秀', cycleCount: 203, status: 'CHARGING', cabinetName: '科技园站-A柜' },
  { batteryNo: 'BAT20260003', model: 'TL-48V-20Ah', soc: 100, health: 88, healthText: '良好', cycleCount: 312, status: 'IN_USE', cabinetName: '科技园站-A柜' },
  { batteryNo: 'BAT20260004', model: 'TL-48V-20Ah', soc: 45, health: 85, healthText: '良好', cycleCount: 267, status: 'CHARGING', cabinetName: '科技园站-A柜' },
  { batteryNo: 'BAT20260010', model: 'TL-48V-20Ah', soc: 90, health: 90, healthText: '优秀', cycleCount: 189, status: 'IN_USE', cabinetName: '科技园站-B柜' },
  { batteryNo: 'BAT20260011', model: 'TL-48V-20Ah', soc: 45, health: 82, healthText: '良好', cycleCount: 445, status: 'CHARGING', cabinetName: '科技园站-B柜' },
]

const getSlotColor = (status) => {
  const colors = { FULL: 'green', CHARGING: 'blue', EMPTY: 'default' }
  return colors[status] || 'default'
}

const getCabinetStatusColor = (status) => {
  const colors = { ONLINE: 'green', MAINTENANCE: 'orange', OFFLINE: 'red' }
  return colors[status] || 'default'
}

const getCabinetStatusText = (status) => {
  const texts = { ONLINE: '在线', MAINTENANCE: '维护中', OFFLINE: '离线' }
  return texts[status] || status
}

const getHealthColor = (health) => {
  if (health >= 90) return 'green'
  if (health >= 80) return 'blue'
  if (health >= 70) return 'orange'
  return 'red'
}

const getBatteryStatusColor = (status) => {
  const colors = { IN_USE: 'green', CHARGING: 'blue', FAULT: 'red' }
  return colors[status] || 'default'
}

const getBatteryStatusText = (status) => {
  const texts = { IN_USE: '使用中', CHARGING: '充电中', FAULT: '故障' }
  return texts[status] || status
}

const stationList = ref([
  {
    id: 1,
    name: '科技园站',
    address: '北京市海淀区中关村科技园A座1层',
    status: 'ONLINE',
    cabinetCount: 2,
    cabinetIds: ['CAB20260001', 'CAB20260002'],
    totalSlots: 20,
    availableBatteries: 3,
    chargingBatteries: 5,
    storeId: 1,
    storeName: '中关村门店',
    franchiseName: '北京加盟商',
    lastCheckTime: '2026-05-05 14:30:00',
  },
  {
    id: 2,
    name: '国贸站',
    address: '北京市朝阳区国贸大厦B座地下1层',
    status: 'ONLINE',
    cabinetCount: 1,
    cabinetIds: ['CAB20260003'],
    totalSlots: 16,
    availableBatteries: 8,
    chargingBatteries: 8,
    storeId: 2,
    storeName: '国贸门店',
    franchiseName: '北京加盟商',
    lastCheckTime: '2026-05-05 14:25:00',
  },
  {
    id: 3,
    name: '望京总部站',
    address: '北京市朝阳区望京SOHO T1楼',
    status: 'ONLINE',
    cabinetCount: 3,
    cabinetIds: ['CAB20260004', 'CAB20260005', 'CAB20260006'],
    totalSlots: 30,
    availableBatteries: 21,
    chargingBatteries: 9,
    storeId: null,
    storeName: null,
    franchiseName: '北京加盟商',
    lastCheckTime: '2026-05-05 14:35:00',
  },
])

const onlineCount = computed(() => {
  return stationList.value.filter(item => item.status === 'ONLINE' || item.status === 'MAINTENANCE').length
})

const offlineCount = computed(() => {
  return stationList.value.filter(item => item.status === 'OFFLINE').length
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '换电站名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '归属门店', key: 'belongsToStore', width: 150 },
  { title: '所属加盟商', dataIndex: 'franchiseName', key: 'franchiseName', width: 150 },
  { title: '地址', dataIndex: 'address', key: 'address', width: 250 },
  { title: '换电柜数量', key: 'cabinetCount', width: 100 },
  { title: '仓位总数', dataIndex: 'totalSlots', key: 'totalSlots', width: 100 },
  { title: '电池状态', key: 'batteryInfo', width: 180 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '最后检查', dataIndex: 'lastCheckTime', key: 'lastCheckTime', width: 180 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
]

const getStatusColor = (status) => {
  const colors = { ONLINE: 'green', MAINTENANCE: 'orange', OFFLINE: 'red' }
  return colors[status] || 'default'
}

const getStatusText = (status) => {
  const texts = { ONLINE: '在线', MAINTENANCE: '维护中', OFFLINE: '离线' }
  return texts[status] || status
}

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.value = {
    name: '',
    storeId: undefined,
    status: undefined,
  }
}

const handleDetail = (record) => {
  currentStation.value = record
  currentCabinets.value = record.cabinetIds.map(id => cabinetDataMap[id]).filter(Boolean)
  currentBatteries.value = batteryDataList.filter(b => record.cabinetIds.some(id => {
    const cabinet = cabinetDataMap[id]
    return cabinet && cabinet.slots.some(slot => slot.batteryNo === b.batteryNo)
  }))
  modalType.value = 'detail'
  activeTab.value = 'info'
  detailVisible.value = true
}

const handleCloseDetail = () => {
  detailVisible.value = false
}

const handleEditFromDetail = () => {
  modalType.value = 'edit'
}

const handleAdd = () => {
  currentStation.value = null
  formData.name = ''
  formData.storeId = ''
  formData.address = ''
  formData.totalSlots = 12
  modalVisible.value = true
}

const handleEdit = (record) => {
  currentStation.value = record
  formData.name = record.name
  formData.storeId = record.storeId || ''
  formData.address = record.address
  formData.totalSlots = record.totalSlots
  modalVisible.value = true
}

const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE'
  Modal.confirm({
    title: `确认${newStatus === 'ONLINE' ? '上线' : '下线'}`,
    content: `确定要将换电站 "${record.name}" ${newStatus === 'ONLINE' ? '上线' : '下线'}吗？`,
    onOk: () => {
      record.status = newStatus
      message.success(`换电站已${newStatus === 'ONLINE' ? '上线' : '下线'}`)
    },
  })
}

const handleOk = () => {
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    modalVisible.value = false
    message.success(currentStation.value ? '修改成功' : '新增成功')
  }, 500)
}

const handleCancel = () => {
  modalVisible.value = false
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
.battery-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.available {
  color: #52c41a;
  font-weight: bold;
}
.charging {
  color: #faad14;
  font-weight: bold;
}
</style>
