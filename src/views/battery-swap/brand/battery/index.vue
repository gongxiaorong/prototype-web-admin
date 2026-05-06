<template>
  <div class="battery-list p-5">
    <a-card title="电池管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :xs="24" :sm="6">
            <a-form-item label="电池编号">
              <a-input placeholder="请输入" v-model:value="searchForm.batteryNo" />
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
                <a-select-option value="AVAILABLE">可用</a-select-option>
                <a-select-option value="CHARGING">充电中</a-select-option>
                <a-select-option value="IN_USE">使用中</a-select-option>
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
          <a-button type="primary" @click="handleAdd">新增电池</a-button>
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
            <a-progress
              :percent="record.soc"
              :status="record.soc < 20 ? 'exception' : 'normal'"
              :show-info="true"
              size="small"
            />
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
      v-model:visible="modalVisible"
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
        <a-form-item label="所属加盟商" required>
          <a-select v-model:value="formData.franchiseId" placeholder="请选择加盟商">
            <a-select-option value="1">科技园加盟商</a-select-option>
            <a-select-option value="2">国贸加盟商</a-select-option>
            <a-select-option value="3">华强北加盟商</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({
  batteryNo: '',
  franchiseId: undefined,
  status: undefined,
})

const loading = ref(false)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 5,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const batteryList = ref([
  {
    id: 1,
    batteryNo: 'BAT20260001',
    model: '48V30AH',
    franchiseName: '科技园加盟商',
    cabinetName: '科技园站-A柜',
    slotNo: 'A01',
    status: 'AVAILABLE',
    soc: 100,
    cycleCount: 125,
    healthStatus: 'GOOD',
    lastUpdateTime: '2026-05-05 10:30:00',
  },
  {
    id: 2,
    batteryNo: 'BAT20260002',
    model: '48V30AH',
    franchiseName: '科技园加盟商',
    cabinetName: '科技园站-A柜',
    slotNo: 'A02',
    status: 'CHARGING',
    soc: 75,
    cycleCount: 89,
    healthStatus: 'GOOD',
    lastUpdateTime: '2026-05-05 10:25:00',
  },
  {
    id: 3,
    batteryNo: 'BAT20260003',
    model: '60V20AH',
    franchiseName: '国贸加盟商',
    cabinetName: '国贸站-B柜',
    slotNo: 'B01',
    status: 'IN_USE',
    soc: 45,
    cycleCount: 234,
    healthStatus: 'NORMAL',
    lastUpdateTime: '2026-05-05 09:20:00',
  },
  {
    id: 4,
    batteryNo: 'BAT20260004',
    model: '48V20AH',
    franchiseName: '国贸加盟商',
    cabinetName: '国贸站-B柜',
    slotNo: 'B02',
    status: 'FAULT',
    soc: 10,
    cycleCount: 567,
    healthStatus: 'BAD',
    lastUpdateTime: '2026-05-05 08:00:00',
  },
  {
    id: 5,
    batteryNo: 'BAT20260005',
    model: '60V30AH',
    franchiseName: '华强北加盟商',
    cabinetName: '华强北站-C柜',
    slotNo: 'C01',
    status: 'AVAILABLE',
    soc: 95,
    cycleCount: 45,
    healthStatus: 'GOOD',
    lastUpdateTime: '2026-05-05 10:28:00',
  },
])

const modalVisible = ref(false)
const currentBattery = ref(null)
const confirmLoading = ref(false)
const formData = reactive({
  batteryNo: '',
  model: undefined,
  franchiseId: undefined,
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '电池编号', dataIndex: 'batteryNo', key: 'batteryNo', width: 140 },
  { title: '电池型号', dataIndex: 'model', key: 'model', width: 100 },
  { title: '所属加盟商', dataIndex: 'franchiseName', key: 'franchiseName', width: 130 },
  { title: '所属换电柜', dataIndex: 'cabinetName', key: 'cabinetName', width: 150 },
  { title: '仓位号', dataIndex: 'slotNo', key: 'slotNo', width: 80 },
  { title: '电量', key: 'soc', width: 150 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '循环次数', dataIndex: 'cycleCount', key: 'cycleCount', width: 100 },
  { title: '健康状态', dataIndex: 'healthStatus', key: 'healthStatus', width: 100 },
  { title: '最后更新', dataIndex: 'lastUpdateTime', key: 'lastUpdateTime', width: 160 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
]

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
    franchiseId: undefined,
    status: undefined,
  }
}

const handleAdd = () => {
  currentBattery.value = null
  formData.batteryNo = ''
  formData.model = undefined
  formData.franchiseId = undefined
  modalVisible.value = true
}

const handleEdit = (record) => {
  currentBattery.value = record
  formData.batteryNo = record.batteryNo
  formData.model = record.model
  formData.franchiseId = record.franchiseId
  modalVisible.value = true
}

const handleDetail = (record) => {
  message.info(`查看电池 ${record.batteryNo} 详情`)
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
  if (!formData.franchiseId) {
    message.error('请选择加盟商')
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
        franchiseName: '新加盟商',
        cabinetName: '新换电柜',
        slotNo: '-',
        status: 'AVAILABLE',
        soc: 100,
        cycleCount: 0,
        healthStatus: 'GOOD',
        lastUpdateTime: new Date().toLocaleString(),
      })
      message.success('新增成功')
    }
    confirmLoading.value = false
    modalVisible.value = false
  }, 500)
}

const handleCancel = () => {
  modalVisible.value = false
}
</script>

<style scoped>
.mt-4 {
  margin-top: 16px;
}
</style>
