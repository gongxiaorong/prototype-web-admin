<template>
  <div class="station-list p-5">
    <a-card title="换电站管理" class="mb-4">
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
                <a-select-option value="">总部直营运维</a-select-option>
                <a-select-option :value="1">朝阳门店</a-select-option>
                <a-select-option :value="2">海淀门店</a-select-option>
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
        <a-button type="primary" @click="handleAdd">新增换电站</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="stationList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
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
          <template v-else-if="column.key === 'storeName'">
            <span v-if="record.storeName">{{ record.storeName }}</span>
            <a-tag v-else color="default">总部直营运维</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleToggleStatus(record)">
                {{ record.status === 'ONLINE' ? '下线' : '上线' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      :title="currentStation ? '编辑换电站' : '新增换电站'"
      v-model:visible="modalVisible"
      :confirmLoading="confirmLoading"
      @ok="handleOk"
      @cancel="handleCancel"
      width="800px"
    >
      <a-form layout="vertical">
        <a-form-item label="换电站名称" required>
          <a-input v-model:value="formData.name" placeholder="请输入" />
        </a-form-item>
        <a-form-item label="归属门店">
          <a-select v-model:value="formData.storeId" placeholder="选择门店（可选，不选则由总部运维）">
            <a-select-option value="">总部直营运维</a-select-option>
            <a-select-option :value="1">朝阳门店</a-select-option>
            <a-select-option :value="2">海淀门店</a-select-option>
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
import { ref, reactive, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'

const searchForm = ref({
  name: '',
  storeId: undefined,
})

const stationList = ref([
  {
    id: 1,
    name: '科技园站',
    storeName: '朝阳门店',
    address: '朝阳区科技园A座门口',
    totalSlots: 12,
    availableBatteries: 6,
    chargingBatteries: 4,
    status: 'ONLINE',
    createTime: '2026-01-20 10:30:00',
  },
  {
    id: 2,
    name: '国贸站',
    storeName: '朝阳门店',
    address: '朝阳区国贸中心C座',
    totalSlots: 16,
    availableBatteries: 8,
    chargingBatteries: 6,
    status: 'ONLINE',
    createTime: '2026-02-15 14:20:00',
  },
  {
    id: 3,
    name: '中关村站',
    storeName: '海淀门店',
    address: '海淀区中关村大街1号',
    totalSlots: 20,
    availableBatteries: 0,
    chargingBatteries: 18,
    status: 'MAINTENANCE',
    createTime: '2026-03-10 09:15:00',
  },
  {
    id: 4,
    name: '望京总部站',
    storeName: null,
    address: '朝阳区望京SOHO T1楼',
    totalSlots: 30,
    availableBatteries: 21,
    chargingBatteries: 9,
    status: 'ONLINE',
    createTime: '2026-04-01 10:00:00',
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

const modalVisible = ref(false)
const currentStation = ref(null)
const confirmLoading = ref(false)
const formData = reactive({
  name: '',
  storeId: undefined,
  address: '',
  totalSlots: 12,
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '换电站名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '所属门店', dataIndex: 'storeName', key: 'storeName', width: 120 },
  { title: '地址', dataIndex: 'address', key: 'address', width: 250 },
  { title: '仓位总数', dataIndex: 'totalSlots', key: 'totalSlots', width: 100 },
  { title: '电池状态', key: 'batteryInfo', width: 180 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
]

const getStatusColor = (status) => {
  const colors = {
    ONLINE: 'green',
    MAINTENANCE: 'orange',
    OFFLINE: 'red',
  }
  return colors[status] || 'default'
}

const getStatusText = (status) => {
  const texts = {
    ONLINE: '在线',
    MAINTENANCE: '维护中',
    OFFLINE: '离线',
  }
  return texts[status] || status
}

watch(currentStation, (val) => {
  if (val) {
    formData.name = val.name
    formData.storeId = val.storeId
    formData.address = val.address
    formData.totalSlots = val.totalSlots
  } else {
    formData.name = ''
    formData.storeId = undefined
    formData.address = ''
    formData.totalSlots = 12
  }
})

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.value = {
    name: '',
    storeId: undefined,
  }
}

const handleAdd = () => {
  currentStation.value = null
  modalVisible.value = true
}

const handleDetail = (record) => {
  message.info(`查看换电站 ${record.name} 详情`)
}

const handleEdit = (record) => {
  currentStation.value = record
  modalVisible.value = true
}

const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE'
  Modal.confirm({
    title: `${newStatus === 'ONLINE' ? '上线' : '下线'}换电站`,
    content: `确定要${newStatus === 'ONLINE' ? '上线' : '下线'}换电站 ${record.name} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const index = stationList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        stationList.value[index].status = newStatus
        message.success(`换电站 ${record.name} 已${newStatus === 'ONLINE' ? '上线' : '下线'}`)
      }
    },
  })
}

const handleOk = () => {
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    modalVisible.value = false
    message.success(currentStation.value ? '编辑成功' : '新增成功')
  }, 1000)
}

const handleCancel = () => {
  modalVisible.value = false
}
</script>

<style scoped>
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
