<template>
  <div class="battery-list p-5">
    <a-card title="电池管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :xs="24" :sm="8">
            <a-form-item label="电池编号">
              <a-input placeholder="请输入" v-model:value="searchForm.batteryNo" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="8">
            <a-form-item label="状态">
              <a-select placeholder="请选择" v-model:value="searchForm.status" allow-clear>
                <a-select-option value="AVAILABLE">可用</a-select-option>
                <a-select-option value="CHARGING">充电中</a-select-option>
                <a-select-option value="IN_USE">使用中</a-select-option>
                <a-select-option value="FAULT">故障</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="8">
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
          <a-button type="primary" @click="handleAdd">新增电池</a-button>
          <a-button>导出</a-button>
        </a-space>
      </template>
      <a-table
        :columns="columns"
        :data-source="batteryList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">
              {{ getStatusText(record.status) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'soc'">
            <a-progress :percent="record.soc" :status="record.soc < 20 ? 'exception' : 'normal'" :show-info="true" size="small" />
          </template>
          <template v-else-if="column.key === 'healthStatus'">
            <a-tag :color="getHealthColor(record.healthStatus)">
              {{ getHealthText(record.healthStatus) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      :title="currentBattery ? '编辑电池' : '新增电池'"
      v-model:visible="editModalVisible"
      :confirmLoading="confirmLoading"
      @ok="handleOk"
      @cancel="handleCancel"
    >
      <a-form layout="vertical">
        <a-form-item label="电池编号" required>
          <a-input v-model:value="formData.batteryNo" placeholder="请输入电池编号" />
        </a-form-item>
        <a-form-item label="电池型号" required>
          <a-select v-model:value="formData.model" placeholder="请选择电池型号">
            <a-select-option value="48V20AH">48V20AH</a-select-option>
            <a-select-option value="48V30AH">48V30AH</a-select-option>
            <a-select-option value="60V20AH">60V20AH</a-select-option>
            <a-select-option value="60V30AH">60V30AH</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal
      title="电池详情"
      v-model:visible="detailModalVisible"
      :footer="null"
      width="600px"
    >
      <a-descriptions bordered :column="2" size="small">
        <a-descriptions-item label="电池编号">{{ detailData.batteryNo }}</a-descriptions-item>
        <a-descriptions-item label="电池型号">{{ detailData.model }}</a-descriptions-item>
        <a-descriptions-item label="所在换电站">{{ detailData.stationName }}</a-descriptions-item>
        <a-descriptions-item label="仓位号">{{ detailData.slotNo }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="getStatusColor(detailData.status)">{{ getStatusText(detailData.status) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="电量">{{ detailData.soc }}%</a-descriptions-item>
        <a-descriptions-item label="循环次数">{{ detailData.cycleCount }}</a-descriptions-item>
        <a-descriptions-item label="健康状态">
          <a-tag :color="getHealthColor(detailData.healthStatus)">{{ getHealthText(detailData.healthStatus) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="最后更新">{{ detailData.lastUpdateTime }}</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ detailData.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({
  batteryNo: '',
  status: undefined,
})

const batteryList = ref([
  {
    id: 1,
    batteryNo: 'BAT20260001',
    model: '48V30AH',
    stationName: '科技园站',
    slotNo: 'A01',
    status: 'AVAILABLE',
    soc: 100,
    cycleCount: 125,
    healthStatus: 'GOOD',
    lastUpdateTime: '2026-04-30 16:30:00',
    createTime: '2026-01-15 10:30:00',
  },
  {
    id: 2,
    batteryNo: 'BAT20260002',
    model: '48V30AH',
    stationName: '科技园站',
    slotNo: 'A02',
    status: 'CHARGING',
    soc: 75,
    cycleCount: 89,
    healthStatus: 'GOOD',
    lastUpdateTime: '2026-04-30 16:25:00',
    createTime: '2026-01-15 10:30:00',
  },
  {
    id: 3,
    batteryNo: 'BAT20260003',
    model: '60V20AH',
    stationName: '-',
    slotNo: '-',
    status: 'IN_USE',
    soc: 45,
    cycleCount: 234,
    healthStatus: 'NORMAL',
    lastUpdateTime: '2026-04-30 16:20:00',
    createTime: '2026-01-15 10:30:00',
  },
  {
    id: 4,
    batteryNo: 'BAT20260004',
    model: '48V20AH',
    stationName: '国贸站',
    slotNo: 'B05',
    status: 'FAULT',
    soc: 10,
    cycleCount: 567,
    healthStatus: 'BAD',
    lastUpdateTime: '2026-04-30 15:00:00',
    createTime: '2026-01-15 10:30:00',
  },
])

const loading = ref(false)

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

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '电池编号', dataIndex: 'batteryNo', key: 'batteryNo', width: 140 },
  { title: '电池型号', dataIndex: 'model', key: 'model', width: 100 },
  { title: '所在换电站', dataIndex: 'stationName', key: 'stationName', width: 150 },
  { title: '仓位号', dataIndex: 'slotNo', key: 'slotNo', width: 80 },
  { title: '电量', key: 'soc', width: 150 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '循环次数', dataIndex: 'cycleCount', key: 'cycleCount', width: 100 },
  { title: '健康状态', dataIndex: 'healthStatus', key: 'healthStatus', width: 100 },
  { title: '最后更新', dataIndex: 'lastUpdateTime', key: 'lastUpdateTime', width: 180 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
]

const editModalVisible = ref(false)
const detailModalVisible = ref(false)
const currentBattery = ref(null)
const confirmLoading = ref(false)
const detailData = ref({})
const formData = reactive({
  batteryNo: '',
  model: undefined,
})

const getStatusColor = (status) => {
  const colors = {
    AVAILABLE: 'green',
    CHARGING: 'blue',
    IN_USE: 'orange',
    FAULT: 'red',
  }
  return colors[status] || 'default'
}

const getStatusText = (status) => {
  const texts = {
    AVAILABLE: '可用',
    CHARGING: '充电中',
    IN_USE: '使用中',
    FAULT: '故障',
  }
  return texts[status] || status
}

const getHealthColor = (health) => {
  const colors = {
    GOOD: 'green',
    NORMAL: 'blue',
    BAD: 'red',
  }
  return colors[health] || 'default'
}

const getHealthText = (health) => {
  const texts = {
    GOOD: '良好',
    NORMAL: '正常',
    BAD: '异常',
  }
  return texts[health] || health
}

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.value = {
    batteryNo: '',
    status: undefined,
  }
}

const handleAdd = () => {
  currentBattery.value = null
  formData.batteryNo = ''
  formData.model = undefined
  editModalVisible.value = true
}

const handleDetail = (record) => {
  detailData.value = record
  detailModalVisible.value = true
}

const handleEdit = (record) => {
  currentBattery.value = record
  formData.batteryNo = record.batteryNo
  formData.model = record.model
  editModalVisible.value = true
}

const handleOk = () => {
  if (!formData.batteryNo) {
    message.error('请输入电池编号')
    return
  }
  if (!formData.model) {
    message.error('请选择电池型号')
    return
  }

  confirmLoading.value = true
  setTimeout(() => {
    if (currentBattery.value) {
      const index = batteryList.value.findIndex((item) => item.id === currentBattery.value.id)
      if (index !== -1) {
        batteryList.value[index] = {
          ...batteryList.value[index],
          batteryNo: formData.batteryNo,
          model: formData.model,
        }
      }
      message.success('编辑成功')
    } else {
      const maxId = Math.max(...batteryList.value.map((item) => item.id), 0)
      batteryList.value.push({
        id: maxId + 1,
        batteryNo: formData.batteryNo,
        model: formData.model,
        stationName: '-',
        slotNo: '-',
        status: 'AVAILABLE',
        soc: 100,
        cycleCount: 0,
        healthStatus: 'GOOD',
        lastUpdateTime: new Date().toLocaleString(),
        createTime: new Date().toLocaleString(),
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

<style scoped></style>