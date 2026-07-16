<template>
  <div class="device-battery p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="电池总数" :value="stats.total" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="在线数量" :value="stats.online" :value-style="{ color: '#52c41a' }">
            <template #suffix>
              <span class="stat-suffix">节</span>
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="离线数量" :value="stats.offline" :value-style="{ color: '#ff4d4f' }">
            <template #suffix>
              <span class="stat-suffix">节</span>
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="故障数量" :value="stats.fault" :value-style="{ color: '#faad14' }">
            <template #suffix>
              <span class="stat-suffix">节</span>
            </template>
          </a-statistic>
        </a-card>
      </a-col>
    </a-row>

    <a-card title="电池管理" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="电池编号">
              <a-input v-model:value="searchForm.code" placeholder="请输入电池编号" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="所属品牌">
              <a-select v-model:value="searchForm.brandId" placeholder="请选择品牌" allow-clear>
                <a-select-option v-for="b in brandOptions" :key="b.id" :value="b.id">{{ b.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="电池状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="IN_USE">使用中</a-select-option>
                <a-select-option value="CHARGING">充电中</a-select-option>
                <a-select-option value="IDLE">空闲</a-select-option>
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

    <a-card>
      <template #extra>
        <a-button type="primary" @click="handleAdd">新增电池</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="batteryList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1200 }"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'brandId'">
            <span>{{ getBrandName(record.brandId) }}</span>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">
              {{ getStatusText(record.status) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleView(record)">查看</a>
              <a @click="handleTrack(record)">追踪</a>
              <a @click="handleCreateOrder(record)">报修</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal :title="currentBattery ? '编辑电池' : '新增电池'" v-model:visible="modalVisible" @ok="handleSubmit" :confirm-loading="confirmLoading" width="600px">
      <a-form :model="formData" layout="vertical">
        <a-form-item label="电池编号" required>
          <a-input v-model:value="formData.code" placeholder="请输入电池编号" />
        </a-form-item>
        <a-form-item label="电池型号" required>
          <a-input v-model:value="formData.model" placeholder="请输入电池型号" />
        </a-form-item>
        <a-form-item label="所属品牌">
          <a-select v-model:value="formData.brandId" placeholder="请选择品牌">
            <a-select-option v-for="b in brandOptions" :key="b.id" :value="b.id">{{ b.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="容量(Wh)">
          <a-input-number v-model:value="formData.capacity" :min="0" placeholder="容量" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal title="电池追踪" v-model:visible="trackModalVisible" width="800px">
      <a-descriptions :column="2" :data="currentBattery">
        <a-descriptions-item label="电池编号">{{ currentBattery?.code }}</a-descriptions-item>
        <a-descriptions-item label="电池型号">{{ currentBattery?.model }}</a-descriptions-item>
        <a-descriptions-item label="当前状态">{{ getStatusText(currentBattery?.status) }}</a-descriptions-item>
        <a-descriptions-item label="剩余电量">{{ currentBattery?.remainingPower }}%</a-descriptions-item>
        <a-descriptions-item label="当前位置">{{ currentBattery?.location }}</a-descriptions-item>
        <a-descriptions-item label="所属换电柜">{{ currentBattery?.cabinetCode }}</a-descriptions-item>
      </a-descriptions>
      <div class="mt-4">
        <a-alert message="追踪轨迹" type="info" show-icon class="mb-4" />
        <div class="bg-gray-50 p-4 rounded">
          <p>2026-05-13 14:30:00 - 离开北京市朝阳区换电柜 CAB-001</p>
          <p>2026-05-13 14:45:00 - 到达上海市浦东新区换电柜 CAB-002</p>
          <p>2026-05-13 15:00:00 - 开始充电</p>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { message, Modal } from 'ant-design-vue'

const searchForm = ref({
  code: '',
  brandId: undefined,
  status: undefined,
})

const modalVisible = ref(false)
const trackModalVisible = ref(false)
const currentBattery = ref(null)
const confirmLoading = ref(false)
const formData = reactive({
  code: '',
  model: '',
  brandId: undefined,
  capacity: 0,
})

const brandOptions = [
  { id: 1, name: '速电品牌' },
  { id: 2, name: '测试品牌' },
]

const batteryList = ref([
  { id: 1, code: 'BAT-001', model: 'BT-500', brandId: 1, capacity: 5000, status: 'IN_USE', remainingPower: 75, location: '北京市朝阳区', cabinetCode: 'CAB-001', createTime: '2026-01-15 10:30:00' },
  { id: 2, code: 'BAT-002', model: 'BT-500', brandId: 1, capacity: 5000, status: 'CHARGING', remainingPower: 30, location: '上海市浦东新区', cabinetCode: 'CAB-002', createTime: '2026-01-16 09:00:00' },
  { id: 3, code: 'BAT-003', model: 'BT-800', brandId: 2, capacity: 8000, status: 'FAULT', remainingPower: 0, location: '广东省广州市', cabinetCode: 'CAB-003', createTime: '2026-01-17 14:20:00' },
])

const stats = computed(() => {
  return {
    total: batteryList.value.length,
    online: batteryList.value.filter(item => item.status === 'IN_USE' || item.status === 'CHARGING' || item.status === 'IDLE').length,
    offline: batteryList.value.filter(item => item.status === 'FAULT').length,
    fault: batteryList.value.filter(item => item.status === 'FAULT').length,
  }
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

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '电池编号', dataIndex: 'code', key: 'code', width: 120 },
  { title: '电池型号', dataIndex: 'model', key: 'model', width: 120 },
  { title: '所属品牌', key: 'brandId', width: 120 },
  { title: '容量(Wh)', dataIndex: 'capacity', key: 'capacity', width: 120 },
  { title: '电池状态', key: 'status', width: 100 },
  { title: '剩余电量', dataIndex: 'remainingPower', key: 'remainingPower', width: 100, customRender: (text) => `${text}%` },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
]

const getStatusColor = (status) => {
  const colors = { IN_USE: 'blue', CHARGING: 'green', IDLE: 'gray', FAULT: 'red' }
  return colors[status] || 'default'
}

const getStatusText = (status) => {
  const texts = { IN_USE: '使用中', CHARGING: '充电中', IDLE: '空闲', FAULT: '故障' }
  return texts[status] || status
}

const getBrandName = (id) => {
  const b = brandOptions.find((item) => item.id === id)
  return b ? b.name : id
}

const handleSearch = () => {
  message.success('搜索成功')
}

const handleReset = () => {
  searchForm.value = {
    code: '',
    brandId: undefined,
    status: undefined,
  }
}

const handleAdd = () => {
  currentBattery.value = null
  Object.assign(formData, { code: '', model: '', brandId: undefined, capacity: 0 })
  modalVisible.value = true
}

const handleView = (record) => {
  currentBattery.value = record
  modalVisible.value = true
}

const handleTrack = (record) => {
  currentBattery.value = record
  trackModalVisible.value = true
}

const handleCreateOrder = (record) => {
  Modal.confirm({
    title: '创建报修工单',
    content: `确定要为电池 ${record.code} 创建报修工单吗？`,
    onOk() {
      message.success(`已为电池 ${record.code} 创建报修工单`)
    },
  })
}

const handleSubmit = () => {
  if (!formData.code) {
    message.error('请输入电池编号')
    return
  }
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    modalVisible.value = false
    message.success(currentBattery.value ? '编辑成功' : '创建成功')
  }, 500)
}
</script>

<style scoped></style>
