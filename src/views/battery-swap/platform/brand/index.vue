<template>
  <div class="brand-list p-5">
    <a-card title="品牌管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :xs="24" :sm="8">
            <a-form-item label="品牌名称">
              <a-input placeholder="请输入品牌名称" v-model:value="searchForm.name" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="8">
            <a-form-item label="状态">
              <a-select placeholder="请选择状态" v-model:value="searchForm.status" allow-clear>
                <a-select-option value="1">启用</a-select-option>
                <a-select-option value="0">禁用</a-select-option>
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
        <a-button type="primary" @click="handleAdd">新增品牌</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="brandList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'logo'">
            <a-avatar :size="40">
              <template #icon>
                <shop-outlined />
              </template>
            </a-avatar>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleAccount(record)">账号</a>
              <a @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      :title="currentBrand ? '编辑品牌' : '新增品牌'"
      v-model:visible="modalVisible"
      :confirmLoading="confirmLoading"
      @ok="handleOk"
      @cancel="handleCancel"
    >
      <a-form layout="vertical">
        <a-form-item label="品牌名称" required>
          <a-input v-model:value="formData.name" placeholder="请输入品牌名称" />
        </a-form-item>
        <a-form-item label="客服电话" required>
          <a-input v-model:value="formData.phone" placeholder="请输入客服电话" />
        </a-form-item>
        <a-form-item label="品牌简介">
          <a-textarea v-model:value="formData.description" placeholder="请输入品牌简介" :rows="3" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { ShopOutlined } from '@ant-design/icons-vue'

const searchForm = ref({
  name: '',
  status: undefined,
})

const brandList = ref([
  {
    id: 1,
    name: '速换宝',
    logo: '',
    phone: '400-888-8888',
    franchiseCount: 15,
    storeCount: 89,
    stationCount: 256,
    status: 'ENABLE',
    createTime: '2026-01-15 10:30:00',
  },
  {
    id: 2,
    name: '易换电',
    logo: '',
    phone: '400-999-9999',
    franchiseCount: 12,
    storeCount: 67,
    stationCount: 189,
    status: 'ENABLE',
    createTime: '2026-02-20 14:20:00',
  },
  {
    id: 3,
    name: '快换通',
    logo: '',
    phone: '400-777-7777',
    franchiseCount: 8,
    storeCount: 45,
    stationCount: 123,
    status: 'DISABLE',
    createTime: '2026-03-10 09:15:00',
  },
])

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

const modalVisible = ref(false)
const currentBrand = ref(null)
const confirmLoading = ref(false)
const formData = reactive({
  name: '',
  phone: '',
  description: '',
})

const columns = [
  { title: '品牌ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '品牌Logo', dataIndex: 'logo', key: 'logo', width: 80 },
  { title: '品牌名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '客服电话', dataIndex: 'phone', key: 'phone', width: 150 },
  { title: '加盟商数量', dataIndex: 'franchiseCount', key: 'franchiseCount', width: 120 },
  { title: '门店数量', dataIndex: 'storeCount', key: 'storeCount', width: 100 },
  { title: '换电站数量', dataIndex: 'stationCount', key: 'stationCount', width: 120 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

watch(currentBrand, (val) => {
  if (val) {
    formData.name = val.name
    formData.phone = val.phone
    formData.description = val.description || ''
  } else {
    formData.name = ''
    formData.phone = ''
    formData.description = ''
  }
})

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.value = {
    name: '',
    status: undefined,
  }
}

const handleAdd = () => {
  currentBrand.value = null
  modalVisible.value = true
}

const handleEdit = (record) => {
  currentBrand.value = record
  modalVisible.value = true
}

const handleAccount = (record) => {
  message.info(`管理品牌 ${record.name} 的账号`)
}

const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}品牌`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}品牌 ${record.name} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const index = brandList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        brandList.value[index].status = newStatus
        message.success(`品牌 ${record.name} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
      }
    },
  })
}

const handleOk = () => {
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    modalVisible.value = false
    message.success(currentBrand.value ? '编辑成功' : '新增成功')
  }, 1000)
}

const handleCancel = () => {
  modalVisible.value = false
}
</script>

<style scoped></style>
