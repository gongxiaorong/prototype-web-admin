<template>
  <div class="package-list p-5">
    <a-card title="套餐管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :xs="24" :sm="8">
            <a-form-item label="套餐名称">
              <a-input placeholder="请输入" v-model:value="searchForm.name" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="8">
            <a-form-item label="状态">
              <a-select placeholder="请选择" v-model:value="searchForm.status" allow-clear>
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
        <a-button type="primary" @click="handleAdd">新增套餐</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="packageList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'price'">
            <span class="price">¥{{ record.price }}</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a :class="record.status === 'ENABLE' ? 'text-danger' : ''" @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      :title="currentPackage ? '编辑套餐' : '新增套餐'"
      v-model:visible="modalVisible"
      :confirmLoading="confirmLoading"
      @ok="handleOk"
      @cancel="handleCancel"
      width="800px"
    >
      <a-form layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="套餐名称" required>
              <a-input v-model:value="formData.name" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="套餐类型" required>
              <a-select v-model:value="formData.type" placeholder="请选择">
                <a-select-option value="MONTHLY">月卡</a-select-option>
                <a-select-option value="QUARTERLY">季卡</a-select-option>
                <a-select-option value="YEARLY">年卡</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="有效期(天)" required>
              <a-input-number v-model:value="formData.duration" :min="1" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="换电次数" required>
              <a-input-number v-model:value="formData.swapCount" :min="1" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="价格" required>
              <a-input-number v-model:value="formData.price" :min="0" :precision="2" style="width: 100%" addon-before="¥" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="原价">
              <a-input-number v-model:value="formData.originalPrice" :min="0" :precision="2" style="width: 100%" addon-before="¥" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="套餐描述">
          <a-textarea v-model:value="formData.description" placeholder="请输入" :rows="3" />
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
  status: undefined,
})

const packageList = ref([
  {
    id: 1,
    name: '月卡基础版',
    type: 'MONTHLY',
    duration: 30,
    swapCount: 60,
    price: 199,
    originalPrice: 299,
    description: '每月60次换电',
    soldCount: 1234,
    status: 'ENABLE',
    createTime: '2026-01-15 10:30:00',
  },
  {
    id: 2,
    name: '月卡Pro',
    type: 'MONTHLY',
    duration: 30,
    swapCount: 120,
    price: 299,
    originalPrice: 399,
    description: '每月120次换电，更划算',
    soldCount: 567,
    status: 'ENABLE',
    createTime: '2026-02-20 14:20:00',
  },
  {
    id: 3,
    name: '季卡',
    type: 'QUARTERLY',
    duration: 90,
    swapCount: 300,
    price: 499,
    originalPrice: 699,
    description: '季度套餐，优惠更多',
    soldCount: 234,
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
const currentPackage = ref(null)
const confirmLoading = ref(false)
const formData = reactive({
  name: '',
  type: 'MONTHLY',
  duration: 30,
  swapCount: 60,
  price: 199,
  originalPrice: 299,
  description: '',
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '套餐名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '套餐类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '有效期(天)', dataIndex: 'duration', key: 'duration', width: 100 },
  { title: '换电次数', dataIndex: 'swapCount', key: 'swapCount', width: 100 },
  { title: '价格', dataIndex: 'price', key: 'price', width: 100 },
  { title: '原价', dataIndex: 'originalPrice', key: 'originalPrice', width: 100 },
  { title: '已售', dataIndex: 'soldCount', key: 'soldCount', width: 80 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
]

watch(currentPackage, (val) => {
  if (val) {
    formData.name = val.name
    formData.type = val.type
    formData.duration = val.duration
    formData.swapCount = val.swapCount
    formData.price = val.price
    formData.originalPrice = val.originalPrice
    formData.description = val.description || ''
  } else {
    formData.name = ''
    formData.type = 'MONTHLY'
    formData.duration = 30
    formData.swapCount = 60
    formData.price = 199
    formData.originalPrice = 299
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
  currentPackage.value = null
  modalVisible.value = true
}

const handleEdit = (record) => {
  currentPackage.value = record
  modalVisible.value = true
}

const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}套餐`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}套餐 ${record.name} 吗？`,
    onOk() {
      const index = packageList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        packageList.value[index].status = newStatus
        message.success(`套餐 ${record.name} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
      }
    },
  })
}

const handleOk = () => {
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    modalVisible.value = false
    message.success(currentPackage.value ? '编辑成功' : '新增成功')
  }, 1000)
}

const handleCancel = () => {
  modalVisible.value = false
}
</script>

<style scoped>
.price {
  color: #ff4d4f;
  font-weight: bold;
  font-size: 16px;
}
</style>
