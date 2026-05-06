<template>
  <div class="cabinet-list p-5">
    <a-card title="换电柜管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :xs="24" :sm="6">
            <a-form-item label="换电柜编号">
              <a-input placeholder="请输入" v-model:value="searchForm.cabinetNo" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="6">
            <a-form-item label="所属加盟商">
              <a-select placeholder="请选择" v-model:value="searchForm.franchiseId" allow-clear>
                <a-select-option value="1">科技园加盟商</a-select-option>
                <a-select-option value="2">国贸加盟商</a-select-option>
                <a-select-option value="3">华强北加盟商</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="6">
            <a-form-item label="状态">
              <a-select placeholder="请选择" v-model:value="searchForm.status" allow-clear>
                <a-select-option value="ONLINE">在线</a-select-option>
                <a-select-option value="OFFLINE">离线</a-select-option>
                <a-select-option value="FAULT">故障</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="6">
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

    <a-card>
      <template #extra>
        <a-space>
          <a-button type="primary" @click="handleAdd">新增换电柜</a-button>
        </a-space>
      </template>
      <a-table
        :columns="columns"
        :data-source="cabinetList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'cabinetNo'">
            {{ record.cabinetNo }}
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">
              {{ getStatusText(record.status) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'slots'">
            <span>{{ record.availableSlots }}/{{ record.totalSlots }}</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleMonitor(record)">监控</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      :title="currentCabinet ? '编辑换电柜' : '新增换电柜'"
      v-model:visible="editModalVisible"
      :confirmLoading="confirmLoading"
      @ok="handleOk"
      @cancel="handleCancel"
    >
      <a-form layout="vertical">
        <a-form-item label="换电柜编号" required>
          <a-input v-model:value="formData.cabinetNo" placeholder="请输入换电柜编号" />
        </a-form-item>
        <a-form-item label="换电柜名称" required>
          <a-input v-model:value="formData.name" placeholder="请输入换电柜名称" />
        </a-form-item>
        <a-form-item label="所属加盟商" required>
          <a-select v-model:value="formData.franchiseId" placeholder="请选择加盟商">
            <a-select-option value="1">科技园加盟商</a-select-option>
            <a-select-option value="2">国贸加盟商</a-select-option>
            <a-select-option value="3">华强北加盟商</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="详细地址" required>
          <a-input v-model:value="formData.address" placeholder="请输入详细地址" />
        </a-form-item>
        <a-form-item label="仓位数量" required>
          <a-input-number v-model:value="formData.slotCount" :min="1" :max="20" placeholder="请输入" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal
      title="换电柜详情"
      v-model:visible="detailModalVisible"
      :footer="null"
      width="800px"
    >
      <a-descriptions bordered :column="2" size="small">
        <a-descriptions-item label="换电柜编号">{{ detailData.cabinetNo }}</a-descriptions-item>
        <a-descriptions-item label="换电柜名称">{{ detailData.name }}</a-descriptions-item>
        <a-descriptions-item label="所属加盟商">{{ detailData.franchiseName }}</a-descriptions-item>
        <a-descriptions-item label="详细地址" :span="2">{{ detailData.address }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="getStatusColor(detailData.status)">{{ getStatusText(detailData.status) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="仓位情况">{{ detailData.availableSlots }}/{{ detailData.totalSlots }}</a-descriptions-item>
        <a-descriptions-item label="电池数量">{{ detailData.batteryCount }}</a-descriptions-item>
        <a-descriptions-item label="最后心跳">{{ detailData.lastHeartbeat }}</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ detailData.createTime }}</a-descriptions-item>
      </a-descriptions>

      <a-divider>仓位详情</a-divider>
      <a-table
        :columns="slotColumns"
        :data-source="slotList"
        :pagination="false"
        size="small"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag v-if="record.status === 'EMPTY'" color="default">空闲</a-tag>
            <a-tag v-else-if="record.status === 'CHARGING'" color="blue">{{ record.soc }}%</a-tag>
            <a-tag v-else color="green">{{ record.soc }}%</a-tag>
          </template>
        </template>
      </a-table>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({
  cabinetNo: '',
  franchiseId: undefined,
  status: undefined,
})

const loading = ref(false)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 3,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const cabinetList = ref([
  {
    id: 1,
    cabinetNo: 'CAB20260001',
    name: '科技园站-A柜',
    franchiseName: '科技园加盟商',
    address: '科技园南区A1栋',
    status: 'ONLINE',
    totalSlots: 12,
    availableSlots: 8,
    batteryCount: 4,
    lastHeartbeat: '2026-05-05 10:30:00',
    createTime: '2026-01-15 00:00:00',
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
  {
    id: 2,
    cabinetNo: 'CAB20260002',
    name: '国贸站-B柜',
    franchiseName: '国贸加盟商',
    address: '国贸大厦B座',
    status: 'ONLINE',
    totalSlots: 8,
    availableSlots: 3,
    batteryCount: 5,
    lastHeartbeat: '2026-05-05 10:29:00',
    createTime: '2026-02-01 00:00:00',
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
  {
    id: 3,
    cabinetNo: 'CAB20260003',
    name: '华强北站-C柜',
    franchiseName: '华强北加盟商',
    address: '华强北电子市场',
    status: 'OFFLINE',
    totalSlots: 16,
    availableSlots: 0,
    batteryCount: 16,
    lastHeartbeat: '2026-05-04 22:15:00',
    createTime: '2026-02-10 00:00:00',
    slots: [
      { slotNo: 'A01', batteryNo: 'BAT20260020', soc: 100, status: 'FULL' },
      { slotNo: 'A02', batteryNo: 'BAT20260021', soc: 100, status: 'FULL' },
      { slotNo: 'A03', batteryNo: 'BAT20260022', soc: 80, status: 'CHARGING' },
      { slotNo: 'A04', batteryNo: 'BAT20260023', soc: 65, status: 'CHARGING' },
      { slotNo: 'A05', batteryNo: 'BAT20260024', soc: 100, status: 'FULL' },
      { slotNo: 'A06', batteryNo: 'BAT20260025', soc: 50, status: 'CHARGING' },
      { slotNo: 'A07', batteryNo: 'BAT20260026', soc: 95, status: 'FULL' },
      { slotNo: 'A08', batteryNo: 'BAT20260027', soc: 30, status: 'CHARGING' },
      { slotNo: 'A09', batteryNo: 'BAT20260028', soc: 100, status: 'FULL' },
      { slotNo: 'A10', batteryNo: 'BAT20260029', soc: 70, status: 'CHARGING' },
      { slotNo: 'A11', batteryNo: 'BAT20260030', soc: 100, status: 'FULL' },
      { slotNo: 'A12', batteryNo: 'BAT20260031', soc: 40, status: 'CHARGING' },
      { slotNo: 'A13', batteryNo: 'BAT20260032', soc: 100, status: 'FULL' },
      { slotNo: 'A14', batteryNo: 'BAT20260033', soc: 85, status: 'FULL' },
      { slotNo: 'A15', batteryNo: 'BAT20260034', soc: 25, status: 'CHARGING' },
      { slotNo: 'A16', batteryNo: 'BAT20260035', soc: 90, status: 'FULL' },
    ],
  },
])

const slotColumns = [
  { title: '仓位号', dataIndex: 'slotNo', key: 'slotNo', width: 100 },
  { title: '电池编号', dataIndex: 'batteryNo', key: 'batteryNo', width: 160 },
  { title: '电量', key: 'soc', width: 120 },
  { title: '状态', key: 'status', width: 120 },
]

const editModalVisible = ref(false)
const detailModalVisible = ref(false)
const currentCabinet = ref(null)
const confirmLoading = ref(false)
const detailData = ref({})
const slotList = ref([])
const formData = reactive({
  cabinetNo: '',
  name: '',
  franchiseId: undefined,
  address: '',
  slotCount: 8,
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '换电柜编号', key: 'cabinetNo', width: 140 },
  { title: '换电柜名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '所属加盟商', dataIndex: 'franchiseName', key: 'franchiseName', width: 130 },
  { title: '详细地址', dataIndex: 'address', key: 'address', width: 180 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '仓位情况（可用/总数）', key: 'slots', width: 130 },
  { title: '电池数量', dataIndex: 'batteryCount', key: 'batteryCount', width: 100 },
  { title: '最后心跳', dataIndex: 'lastHeartbeat', key: 'lastHeartbeat', width: 160 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
]

const getStatusColor = (status) => {
  const colors = {
    ONLINE: 'green',
    OFFLINE: 'gray',
    FAULT: 'red',
  }
  return colors[status] || 'default'
}

const getStatusText = (status) => {
  const texts = {
    ONLINE: '在线',
    OFFLINE: '离线',
    FAULT: '故障',
  }
  return texts[status] || status
}

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.value = {
    cabinetNo: '',
    franchiseId: undefined,
    status: undefined,
  }
}

const handleAdd = () => {
  currentCabinet.value = null
  formData.cabinetNo = ''
  formData.name = ''
  formData.franchiseId = undefined
  formData.address = ''
  formData.slotCount = 8
  editModalVisible.value = true
}

const handleEdit = (record) => {
  currentCabinet.value = record
  formData.cabinetNo = record.cabinetNo
  formData.name = record.name
  formData.franchiseId = record.franchiseId
  formData.address = record.address
  formData.slotCount = record.totalSlots
  editModalVisible.value = true
}

const handleDetail = (record) => {
  detailData.value = record
  slotList.value = record.slots
  detailModalVisible.value = true
}

const handleMonitor = (record) => {
  message.info(`监控换电柜 ${record.name}`)
}

const handleOk = () => {
  if (!formData.cabinetNo) {
    message.error('请输入换电柜编号')
    return
  }
  if (!formData.name) {
    message.error('请输入换电柜名称')
    return
  }
  if (!formData.franchiseId) {
    message.error('请选择加盟商')
    return
  }

  confirmLoading.value = true
  setTimeout(() => {
    if (currentCabinet.value) {
      const index = cabinetList.value.findIndex((item) => item.id === currentCabinet.value.id)
      if (index !== -1) {
        cabinetList.value[index] = {
          ...cabinetList.value[index],
          cabinetNo: formData.cabinetNo,
          name: formData.name,
          address: formData.address,
          totalSlots: formData.slotCount,
        }
      }
      message.success('编辑成功')
    } else {
      const maxId = Math.max(...cabinetList.value.map((item) => item.id), 0)
      cabinetList.value.push({
        id: maxId + 1,
        cabinetNo: formData.cabinetNo,
        name: formData.name,
        franchiseName: '新加盟商',
        address: formData.address,
        status: 'ONLINE',
        totalSlots: formData.slotCount,
        availableSlots: formData.slotCount,
        batteryCount: 0,
        lastHeartbeat: new Date().toLocaleString(),
        createTime: new Date().toLocaleString(),
        slots: [],
      })
      message.success('新增成功')
    }
    confirmLoading.value = false
    editModalVisible.value = false
  }, 500)
}

const handleCancel = () => {
  editModalVisible.value = false
}
</script>

<style scoped>
</style>
