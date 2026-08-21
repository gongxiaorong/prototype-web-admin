<template>
  <div class="device-register p-5">
    <a-card title="设备录入" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="设备编号">
              <a-input v-model:value="searchForm.code" placeholder="请输入设备编号" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="设备类型">
              <a-select v-model:value="searchForm.type" placeholder="请选择类型" allow-clear>
                <a-select-option value="CABINET">换电柜</a-select-option>
                <a-select-option value="BATTERY">电池</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="鉴权状态">
              <a-select v-model:value="searchForm.authStatus" placeholder="请选择鉴权状态" allow-clear>
                <a-select-option value="PENDING">待鉴权</a-select-option>
                <a-select-option value="AUTHED">鉴权成功</a-select-option>
                <a-select-option value="FAILED">鉴权失败</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="位置状态">
              <a-select v-model:value="searchForm.locationStatus" placeholder="请选择位置状态" allow-clear>
                <a-select-option value="INSTOCK">在库</a-select-option>
                <a-select-option value="DEPLOYED">已下发</a-select-option>
                <a-select-option value="INUSE">使用中</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属品牌">
              <a-select v-model:value="searchForm.brandId" placeholder="请选择品牌" allow-clear>
                <a-select-option v-for="b in brandOptions" :key="b.id" :value="b.id">{{ b.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="录入时间">
              <a-range-picker v-model:value="searchForm.dateRange" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item>
              <a-space>
                <a-button type="primary" @click="handleSearch">搜索</a-button>
                <a-button @click="handleReset">重置</a-button>
                <a-button @click="handleBatchDeploy">批量下发</a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card>
      <template #extra>
        <a-button type="primary" @click="handleAdd">录入设备</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="deviceList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1800 }"
        :row-selection="{ type: 'checkbox' }"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === 'CABINET' ? 'blue' : 'green'">
              {{ record.type === 'CABINET' ? '换电柜' : '电池' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'authStatus'">
            <a-tag :color="getAuthStatusColor(record.authStatus)">
              {{ getAuthStatusText(record.authStatus) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'locationStatus'">
            <a-tag :color="getLocationStatusColor(record.locationStatus)">
              {{ getLocationStatusText(record.locationStatus) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleView(record)">详情</a>
              <a @click="handleRetryAuth(record)" v-if="record.authStatus === 'FAILED'">重新鉴权</a>
              <a @click="handleDeploy(record)" v-if="record.authStatus === 'AUTHED' && record.locationStatus === 'INSTOCK'">下发</a>
              <a @click="handleRecall(record)" v-if="record.locationStatus === 'DEPLOYED'">召回</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal :title="currentDevice ? '编辑设备' : '录入设备'" v-model:visible="modalVisible" @ok="handleSubmit" :confirm-loading="confirmLoading" width="600px">
      <a-form :model="formData" layout="vertical">
        <a-form-item label="设备编号" required>
          <a-input v-model:value="formData.code" placeholder="请输入设备编号" />
        </a-form-item>
        <a-form-item label="设备类型" required>
          <a-select v-model:value="formData.type" placeholder="请选择类型">
            <a-select-option value="CABINET">换电柜</a-select-option>
            <a-select-option value="BATTERY">电池</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="设备型号">
          <a-input v-model:value="formData.model" placeholder="请输入设备型号" />
        </a-form-item>
        <a-form-item label="所属品牌">
          <a-select v-model:value="formData.brandId" placeholder="请选择品牌">
            <a-select-option v-for="b in brandOptions" :key="b.id" :value="b.id">{{ b.name }}</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal title="设备详情" v-model:visible="detailModalVisible" width="600px" :footer="null">
      <a-descriptions :column="2" bordered v-if="currentDevice">
        <a-descriptions-item label="设备编号">{{ currentDevice.code }}</a-descriptions-item>
        <a-descriptions-item label="设备类型">{{ currentDevice.type === 'CABINET' ? '换电柜' : '电池' }}</a-descriptions-item>
        <a-descriptions-item label="设备型号">{{ currentDevice.model || '-' }}</a-descriptions-item>
        <a-descriptions-item label="所属品牌">{{ getBrandName(currentDevice.brandId) }}</a-descriptions-item>
        <a-descriptions-item label="鉴权状态">
          <a-tag :color="getAuthStatusColor(currentDevice.authStatus)">{{ getAuthStatusText(currentDevice.authStatus) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="位置状态">
          <a-tag :color="getLocationStatusColor(currentDevice.locationStatus)">{{ getLocationStatusText(currentDevice.locationStatus) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="录入时间">{{ currentDevice.createTime }}</a-descriptions-item>
        <a-descriptions-item label="鉴权时间" v-if="currentDevice.authTime">{{ currentDevice.authTime }}</a-descriptions-item>
        <a-descriptions-item label="下发时间" v-if="currentDevice.deployTime">{{ currentDevice.deployTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="下发设备" v-model:visible="deployModalVisible" @ok="handleDeploySubmit" :confirm-loading="deployLoading" width="500px">
      <a-form :model="deployForm" layout="vertical">
        <a-form-item label="设备编号">
          <a-input v-model:value="deployForm.code" disabled />
        </a-form-item>
        <a-form-item label="目标品牌" required>
          <a-select v-model:value="deployForm.brandId" placeholder="请选择品牌">
            <a-select-option v-for="b in brandOptions" :key="b.id" :value="b.id">{{ b.name }}</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message, Modal } from 'ant-design-vue'

const searchForm = ref({
  code: '',
  type: undefined,
  authStatus: undefined,
  locationStatus: undefined,
  brandId: undefined,
  dateRange: [],
})

const modalVisible = ref(false)
const detailModalVisible = ref(false)
const deployModalVisible = ref(false)
const currentDevice = ref(null)
const confirmLoading = ref(false)
const deployLoading = ref(false)

const formData = reactive({
  code: '',
  type: 'CABINET',
  model: '',
  brandId: undefined,
})

const deployForm = reactive({
  code: '',
  brandId: undefined,
})

const brandOptions = [
  { id: 1, name: '速电品牌' },
  { id: 2, name: '测试品牌' },
]



const deviceList = ref([
  { id: 1, code: 'DEV-CAB-001', type: 'CABINET', model: 'SC-2000', brandId: 1, authStatus: 'AUTHED', locationStatus: 'INUSE', createTime: '2026-01-15 10:30:00', authTime: '2026-01-15 11:00:00', deployTime: '2026-01-15 14:00:00' },
  { id: 2, code: 'DEV-BAT-001', type: 'BATTERY', model: 'BT-500', brandId: 1, authStatus: 'AUTHED', locationStatus: 'INUSE', createTime: '2026-01-16 09:00:00', authTime: '2026-01-16 09:30:00', deployTime: '2026-01-16 11:00:00' },
  { id: 3, code: 'DEV-CAB-002', type: 'CABINET', model: 'SC-2000', brandId: 2, authStatus: 'AUTHED', locationStatus: 'DEPLOYED', createTime: '2026-05-01 09:00:00', authTime: '2026-05-01 10:00:00', deployTime: '2026-05-02 10:00:00' },
  { id: 4, code: 'DEV-CAB-003', type: 'CABINET', model: 'SC-3000', brandId: null, authStatus: 'PENDING', locationStatus: 'INSTOCK', createTime: '2026-05-10 10:30:00' },
  { id: 5, code: 'DEV-BAT-002', type: 'BATTERY', model: 'BT-600', brandId: null, authStatus: 'PENDING', locationStatus: 'INSTOCK', createTime: '2026-05-11 14:20:00' },
  { id: 6, code: 'DEV-CAB-004', type: 'CABINET', model: 'SC-2000', brandId: 1, authStatus: 'AUTHED', locationStatus: 'INSTOCK', createTime: '2026-05-05 10:00:00', authTime: '2026-05-05 11:00:00' },
  { id: 7, code: 'DEV-BAT-003', type: 'BATTERY', model: 'BT-500', brandId: 2, authStatus: 'AUTHED', locationStatus: 'INSTOCK', createTime: '2026-05-06 09:00:00', authTime: '2026-05-06 10:00:00' },
  { id: 8, code: 'DEV-CAB-005', type: 'CABINET', model: 'SC-3000', brandId: null, authStatus: 'FAILED', locationStatus: 'INSTOCK', createTime: '2026-05-10 11:00:00' },
])

const loading = ref(false)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 8,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '设备编号', dataIndex: 'code', key: 'code', width: 140 },
  { title: '设备类型', key: 'type', width: 100 },
  { title: '设备型号', dataIndex: 'model', key: 'model', width: 120 },
  { title: '所属品牌', key: 'brandId', width: 120, customRender: (text) => getBrandName(text) },
  { title: '鉴权状态', key: 'authStatus', width: 100 },
  { title: '位置状态', key: 'locationStatus', width: 100 },
  { title: '录入时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
]

const getAuthStatusColor = (status) => {
  const colors = {
    PENDING: 'orange',
    AUTHED: 'green',
    FAILED: 'red',
  }
  return colors[status] || 'default'
}

const getAuthStatusText = (status) => {
  const texts = {
    PENDING: '待鉴权',
    AUTHED: '鉴权成功',
    FAILED: '鉴权失败',
  }
  return texts[status] || status
}

const getLocationStatusColor = (status) => {
  const colors = {
    INSTOCK: 'blue',
    DEPLOYED: 'cyan',
    INUSE: 'green',
  }
  return colors[status] || 'default'
}

const getLocationStatusText = (status) => {
  const texts = {
    INSTOCK: '在库',
    DEPLOYED: '已下发',
    INUSE: '使用中',
  }
  return texts[status] || status
}

const getBrandName = (id) => {
  if (!id) return '-'
  const b = brandOptions.find((item) => item.id === id)
  return b ? b.name : id
}



const handleSearch = () => {
  message.success('搜索成功')
}

const handleReset = () => {
  searchForm.value = {
    code: '',
    type: undefined,
    authStatus: undefined,
    locationStatus: undefined,
    brandId: undefined,
    dateRange: [],
  }
}

const handleAdd = () => {
  currentDevice.value = null
  Object.assign(formData, { code: '', type: 'CABINET', model: '', brandId: undefined })
  modalVisible.value = true
}

const handleView = (record) => {
  currentDevice.value = record
  detailModalVisible.value = true
}

const handleEdit = (record) => {
  currentDevice.value = record
  Object.assign(formData, {
    code: record.code,
    type: record.type,
    model: record.model,
    brandId: record.brandId,
  })
  modalVisible.value = true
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
    if (!currentDevice.value) {
      const maxId = Math.max(...deviceList.value.map((item) => item.id), 0)
      deviceList.value.push({
        id: maxId + 1,
        code: formData.code,
        type: formData.type,
        model: formData.model,
        brandId: formData.brandId,
        authStatus: 'PENDING',
        locationStatus: 'INSTOCK',
        createTime: '2026-05-15 10:30:00',
      })
    }
    message.success(currentDevice.value ? '编辑成功' : '录入成功，设备自动进入鉴权流程')
  }, 500)
}

const handleRetryAuth = (record) => {
  Modal.confirm({
    title: '重新鉴权',
    content: `确定要对设备 ${record.code} 进行重新鉴权吗？`,
    onOk() {
      const index = deviceList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        deviceList.value[index].authStatus = 'AUTHED'
        deviceList.value[index].authTime = '2026-05-15 10:30:00'
      }
      message.success(`设备 ${record.code} 重新鉴权成功`)
    },
  })
}

const handleDeploy = (record) => {
  currentDevice.value = record
  deployForm.code = record.code
  deployForm.brandId = undefined
  deployModalVisible.value = true
}

const handleDeploySubmit = () => {
  if (!deployForm.brandId) {
    message.error('请选择目标品牌')
    return
  }
  deployLoading.value = true
  setTimeout(() => {
    deployLoading.value = false
    const index = deviceList.value.findIndex((item) => item.id === currentDevice.value.id)
    if (index !== -1) {
      deviceList.value[index].locationStatus = 'DEPLOYED'
      deviceList.value[index].brandId = deployForm.brandId
      deviceList.value[index].deployTime = '2026-05-15 10:30:00'
    }
    deployModalVisible.value = false
    message.success(`设备 ${currentDevice.value.code} 已下发至品牌 ${getBrandName(deployForm.brandId)}`)
  }, 500)
}

const handleRecall = (record) => {
  Modal.confirm({
    title: '召回设备',
    content: `确定要召回设备 ${record.code} 吗？`,
    onOk() {
      const index = deviceList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        deviceList.value[index].locationStatus = 'INSTOCK'
        deviceList.value[index].brandId = null
      }
      message.success(`设备 ${record.code} 已召回`)
    },
  })
}

const handleBatchDeploy = () => {
  Modal.confirm({
    title: '批量下发',
    content: '确定要对选中的设备进行批量下发吗？',
    onOk() {
      message.success('批量下发成功')
    },
  })
}
</script>

<style scoped></style>
