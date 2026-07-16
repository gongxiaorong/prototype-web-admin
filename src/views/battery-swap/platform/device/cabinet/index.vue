<template>
  <div class="device-cabinet p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="换电柜总数" :value="stats.total" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="在线数量" :value="stats.online" :value-style="{ color: '#52c41a' }">
            <template #suffix>
              <span class="stat-suffix">台</span>
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="离线数量" :value="stats.offline" :value-style="{ color: '#ff4d4f' }">
            <template #suffix>
              <span class="stat-suffix">台</span>
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="故障数量" :value="stats.fault" :value-style="{ color: '#faad14' }">
            <template #suffix>
              <span class="stat-suffix">台</span>
            </template>
          </a-statistic>
        </a-card>
      </a-col>
    </a-row>

    <a-card title="换电柜管理" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="设备编号">
              <a-input v-model:value="searchForm.code" placeholder="请输入设备编号" />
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
            <a-form-item label="设备状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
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

    <a-card>
      <template #extra>
        <a-button type="primary" @click="handleAdd">新增换电柜</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="cabinetList"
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
              <a @click="handleMonitor(record)">监控</a>
              <a @click="handleCreateOrder(record)">报修</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal :title="currentCabinet ? '编辑换电柜' : '新增换电柜'" v-model:visible="modalVisible" @ok="handleSubmit" :confirm-loading="confirmLoading" width="600px">
      <a-form :model="formData" layout="vertical">
        <a-form-item label="设备编号" required>
          <a-input v-model:value="formData.code" placeholder="请输入设备编号" />
        </a-form-item>
        <a-form-item label="设备型号" required>
          <a-input v-model:value="formData.model" placeholder="请输入设备型号" />
        </a-form-item>
        <a-form-item label="所属品牌">
          <a-select v-model:value="formData.brandId" placeholder="请选择品牌">
            <a-select-option v-for="b in brandOptions" :key="b.id" :value="b.id">{{ b.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="安装地址">
          <a-input v-model:value="formData.address" placeholder="请输入安装地址" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal title="设备监控" v-model:visible="monitorModalVisible" width="800px">
      <a-descriptions :column="2" :data="currentCabinet">
        <a-descriptions-item label="设备编号">{{ currentCabinet?.code }}</a-descriptions-item>
        <a-descriptions-item label="设备型号">{{ currentCabinet?.model }}</a-descriptions-item>
        <a-descriptions-item label="当前状态">{{ getStatusText(currentCabinet?.status) }}</a-descriptions-item>
        <a-descriptions-item label="运行时长">{{ currentCabinet?.runTime }}</a-descriptions-item>
        <a-descriptions-item label="温度">{{ currentCabinet?.temperature }}°C</a-descriptions-item>
        <a-descriptions-item label="电量">{{ currentCabinet?.battery }}%</a-descriptions-item>
      </a-descriptions>
      <div class="mt-4">
        <a-button size="small" @click="handleRemoteControl">远程控制</a-button>
        <a-button size="small" @click="handleReboot">重启设备</a-button>
      </div>
    </a-modal>

    <a-modal title="创建工单" v-model:visible="orderModalVisible" @ok="handleCreateOrderSubmit" :confirm-loading="orderLoading" width="500px">
      <a-form :model="orderForm" layout="vertical">
        <a-form-item label="工单类型" required>
          <a-select v-model:value="orderForm.type" placeholder="请选择工单类型">
            <a-select-option value="REPAIR">维修</a-select-option>
            <a-select-option value="MAINTENANCE">保养</a-select-option>
            <a-select-option value="INSPECTION">巡检</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="问题描述">
          <a-textarea v-model:value="orderForm.description" placeholder="请描述问题" :rows="4" />
        </a-form-item>
      </a-form>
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
const monitorModalVisible = ref(false)
const orderModalVisible = ref(false)
const currentCabinet = ref(null)
const confirmLoading = ref(false)
const orderLoading = ref(false)
const formData = reactive({
  code: '',
  model: '',
  brandId: undefined,
  address: '',
})
const orderForm = reactive({
  type: 'REPAIR',
  description: '',
})

const brandOptions = [
  { id: 1, name: '速电品牌' },
  { id: 2, name: '测试品牌' },
]

const cabinetList = ref([
  { id: 1, code: 'CAB-001', model: 'SC-2000', brandId: 1, address: '北京市朝阳区', status: 'ONLINE', runTime: '120小时', temperature: 25, battery: 85, createTime: '2026-01-15 10:30:00' },
  { id: 2, code: 'CAB-002', model: 'SC-2000', brandId: 1, address: '上海市浦东新区', status: 'OFFLINE', runTime: '96小时', temperature: 28, battery: 45, createTime: '2026-01-16 09:00:00' },
  { id: 3, code: 'CAB-003', model: 'SC-3000', brandId: 2, address: '广东省广州市', status: 'FAULT', runTime: '72小时', temperature: 45, battery: 30, createTime: '2026-01-17 14:20:00' },
])

const stats = computed(() => {
  return {
    total: cabinetList.value.length,
    online: cabinetList.value.filter(item => item.status === 'ONLINE').length,
    offline: cabinetList.value.filter(item => item.status === 'OFFLINE' || item.status === 'FAULT').length,
    fault: cabinetList.value.filter(item => item.status === 'FAULT').length,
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
  { title: '设备编号', dataIndex: 'code', key: 'code', width: 120 },
  { title: '设备型号', dataIndex: 'model', key: 'model', width: 120 },
  { title: '所属品牌', key: 'brandId', width: 120 },
  { title: '安装地址', dataIndex: 'address', key: 'address', width: 180 },
  { title: '设备状态', key: 'status', width: 100 },
  { title: '运行时长', dataIndex: 'runTime', key: 'runTime', width: 120 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
]

const getStatusColor = (status) => {
  const colors = { ONLINE: 'green', OFFLINE: 'red', FAULT: 'orange' }
  return colors[status] || 'default'
}

const getStatusText = (status) => {
  const texts = { ONLINE: '在线', OFFLINE: '离线', FAULT: '故障' }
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
  currentCabinet.value = null
  Object.assign(formData, { code: '', model: '', brandId: undefined, address: '' })
  modalVisible.value = true
}

const handleView = (record) => {
  currentCabinet.value = record
  modalVisible.value = true
}

const handleMonitor = (record) => {
  currentCabinet.value = record
  monitorModalVisible.value = true
}

const handleCreateOrder = (record) => {
  currentCabinet.value = record
  orderForm.type = 'REPAIR'
  orderForm.description = ''
  orderModalVisible.value = true
}

const handleSubmit = () => {
  if (!formData.code) {
    message.error('请输入设备编号')
    return
  }
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    modalVisible.value = false
    message.success(currentCabinet.value ? '编辑成功' : '创建成功')
  }, 500)
}

const handleCreateOrderSubmit = () => {
  orderLoading.value = true
  setTimeout(() => {
    orderLoading.value = false
    orderModalVisible.value = false
    message.success('工单创建成功')
  }, 500)
}

const handleRemoteControl = () => {
  Modal.confirm({
    title: '远程控制',
    content: '确定要对该设备进行远程控制吗？',
    onOk() {
      message.success('远程控制指令已发送')
    },
  })
}

const handleReboot = () => {
  Modal.confirm({
    title: '重启设备',
    content: '确定要重启该设备吗？',
    onOk() {
      message.success('设备重启指令已发送')
    },
  })
}
</script>

<style scoped></style>
