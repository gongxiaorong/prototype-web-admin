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
                <a-select-option value="ONLINE">在线</a-select-option>
                <a-select-option value="OFFLINE">离线</a-select-option>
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
      <a-space class="mb-4" style="justify-content: flex-end; display: flex">
        <a-button type="primary" @click="handleAdd">新增电池</a-button>
      </a-space>
      <a-table
        :columns="columns"
        :data-source="batteryList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ONLINE' ? 'green' : (record.status === 'OFFLINE' ? 'orange' : 'red')">
              {{ record.status === 'ONLINE' ? '在线' : (record.status === 'OFFLINE' ? '离线' : '故障') }}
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
        <a-form-item label="备注">
          <a-input v-model:value="formData.remark" placeholder="请输入备注" />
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
  status: undefined,
})

const loading = ref(false)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 10,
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
    remark: 'TL-48V-20Ah 型号A',
    brand: '绿源',
    franchisee: '北京加盟商',
    status: 'ONLINE',
    createTime: '2026-01-10 10:00:00',
  },
  {
    id: 2,
    batteryNo: 'BAT20260002',
    remark: 'TL-48V-20Ah 型号A',
    brand: '绿源',
    franchisee: '北京加盟商',
    status: 'ONLINE',
    createTime: '2026-01-10 11:00:00',
  },
  {
    id: 3,
    batteryNo: 'BAT20260003',
    remark: 'TL-48V-20Ah 型号B',
    brand: '雅迪',
    franchisee: '上海加盟商',
    status: 'ONLINE',
    createTime: '2026-01-15 09:00:00',
  },
  {
    id: 4,
    batteryNo: 'BAT20260004',
    remark: 'TL-36V-15Ah 型号A',
    brand: '爱玛',
    franchisee: '北京加盟商',
    status: 'ONLINE',
    createTime: '2026-02-01 14:00:00',
  },
  {
    id: 5,
    batteryNo: 'BAT20260005',
    remark: 'TL-48V-20Ah 型号A',
    brand: '绿源',
    franchisee: '',
    status: 'OFFLINE',
    createTime: '2026-02-15 10:30:00',
  },
  {
    id: 6,
    batteryNo: 'BAT20260006',
    remark: 'TL-48V-20Ah 型号B',
    brand: '雅迪',
    franchisee: '',
    status: 'ONLINE',
    createTime: '2026-03-01 08:00:00',
  },
  {
    id: 7,
    batteryNo: 'BAT20260007',
    remark: 'TL-36V-15Ah 型号A',
    brand: '爱玛',
    franchisee: '广州加盟商',
    status: 'ONLINE',
    createTime: '2026-03-10 16:00:00',
  },
  {
    id: 8,
    batteryNo: 'BAT20260008',
    remark: 'TL-48V-20Ah 型号A',
    brand: '绿源',
    franchisee: '',
    status: 'FAULT',
    createTime: '2026-04-01 09:00:00',
  },
  {
    id: 9,
    batteryNo: 'BAT20260009',
    remark: 'TL-48V-20Ah 型号B',
    brand: '',
    franchisee: '',
    status: 'OFFLINE',
    createTime: '2026-04-10 11:00:00',
  },
  {
    id: 10,
    batteryNo: 'BAT20260010',
    remark: 'TL-36V-15Ah 型号A',
    brand: '',
    franchisee: '',
    status: 'FAULT',
    createTime: '2026-04-20 15:00:00',
  },
])

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '电池编号', dataIndex: 'batteryNo', key: 'batteryNo', width: 150 },
  { title: '所属品牌', dataIndex: 'brand', key: 'brand', width: 120 },
  { title: '所属加盟商', dataIndex: 'franchisee', key: 'franchisee', width: 150 },
  { title: '备注', dataIndex: 'remark', key: 'remark', width: 150 },
  { title: '状态', key: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const editModalVisible = ref(false)
const currentBattery = ref(null)
const confirmLoading = ref(false)
const formData = reactive({
  batteryNo: '',
  remark: '',
})

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.value = {
    batteryNo: '',
    brand: undefined,
  }
}

const handleAdd = () => {
  currentBattery.value = null
  formData.batteryNo = ''
  formData.remark = ''
  editModalVisible.value = true
}

const handleEdit = (record) => {
  currentBattery.value = record
  formData.batteryNo = record.batteryNo
  formData.remark = record.remark
  editModalVisible.value = true
}

const handleOk = () => {
  if (!formData.batteryNo) {
    message.warning('请输入电池编号')
    return
  }
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    editModalVisible.value = false
    message.success(currentBattery.value ? '修改成功' : '新增成功')
  }, 500)
}

const handleCancel = () => {
  editModalVisible.value = false
}
</script>
