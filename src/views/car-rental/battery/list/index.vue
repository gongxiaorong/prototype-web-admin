<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="电池编号">
              <a-input v-model:value="queryParams.batteryNo" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="所属型号">
              <a-select v-model:value="queryParams.modelId" placeholder="请选择" style="width: 100%">
                <a-select-option value="">全部</a-select-option>
                <a-select-option value="1">YD-BAT-001</a-select-option>
                <a-select-option value="2">YD-BAT-002</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="排序">
              <a-input-number v-model:value="queryParams.sort" placeholder="请输入" style="width: 100%" :min="0" />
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

    <a-card title="电池列表">
      <template #extra>
        <a-button type="primary" @click="handleAdd">新增</a-button>
      </template>
      <a-table :columns="columns" :data-source="dataList" :loading="loading" :pagination="pagination" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a-popconfirm title="确认删除该电池？" @confirm="handleDelete(record)">
                <a class="danger-text">删除</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 详情弹窗 -->
    <a-modal
      v-model:open="detailVisible"
      title="电池详情"
      width="720px"
      :footer="null"
      @cancel="detailVisible = false"
    >
      <a-space direction="vertical" style="width: 100%">
        <a-descriptions title="基本信息" :column="2">
          <a-descriptions-item label="电池编号">{{ detailData.batteryNo }}</a-descriptions-item>
          <a-descriptions-item label="所属型号">{{ detailData.modelName }}</a-descriptions-item>
          <a-descriptions-item label="排序">{{ detailData.sort ?? '-' }}</a-descriptions-item>
        </a-descriptions>
      </a-space>
    </a-modal>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="formData.id ? '编辑电池' : '新增电池'"
      width="600px"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <a-form ref="formRef" :model="formData" :rules="rules" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="电池编号" name="batteryNo">
              <a-input v-model:value="formData.batteryNo" placeholder="请输入电池编号" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="所属型号" name="modelId">
              <a-select v-model:value="formData.modelId" placeholder="请选择">
                <a-select-option value="1">YD-BAT-001</a-select-option>
                <a-select-option value="2">YD-BAT-002</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="排序" name="sort">
              <a-input-number v-model:value="formData.sort" style="width: 100%" :min="0" placeholder="请输入排序值" />
            </a-form-item>
          </a-col>

        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const columns = [
  { title: '电池编号', dataIndex: 'batteryNo', key: 'batteryNo', width: 180 },
  { title: '所属型号', dataIndex: 'modelName', key: 'modelName', width: 160 },
  { title: '排序', dataIndex: 'sort', key: 'sort', width: 80 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

const queryParams = reactive({
  batteryNo: '',
  modelId: '',
  sort: null,
})

const loading = ref(false)
const dataList = ref([
  {
    id: 1,
    batteryNo: 'BAT-2024-0001',
    modelId: '1',
    modelName: 'YD-BAT-001',
    sort: 1,
  },
  {
    id: 2,
    batteryNo: 'BAT-2024-0002',
    modelId: '1',
    modelName: 'YD-BAT-001',
    sort: 2,
  },
  {
    id: 3,
    batteryNo: 'BAT-2024-0003',
    modelId: '2',
    modelName: 'YD-BAT-002',
    sort: 3,
  },
])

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
const detailVisible = ref(false)
const formRef = ref()
const detailData = ref({})

const formData = reactive({
  id: null,
  batteryNo: '',
  modelId: '',
  sort: null,
})

const rules = {
  batteryNo: [{ required: true, message: '请输入电池编号', trigger: 'blur' }],
  modelId: [{ required: true, message: '请选择所属型号', trigger: 'change' }],
  sort: [{ required: true, message: '请输入排序值', trigger: 'blur' }],
}

const fetchData = async () => {
  loading.value = true
  try {
    // 模拟请求
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchData()
}

const handleReset = () => {
  queryParams.batteryNo = ''
  queryParams.modelId = ''
  queryParams.sort = null
  pagination.value.current = 1
  fetchData()
}

const modelOptions = [
  { value: '1', label: 'YD-BAT-001' },
  { value: '2', label: 'YD-BAT-002' },
]

const handleDetail = (record) => {
  detailData.value = { ...record }
  detailVisible.value = true
}

const handleAdd = () => {
  Object.assign(formData, {
    id: null,
    batteryNo: '',
    modelId: '',
    sort: null,
  })
  modalVisible.value = true
}

const handleEdit = (record) => {
  Object.assign(formData, { ...record })
  modalVisible.value = true
}

const handleDelete = (record) => {
  dataList.value = dataList.value.filter((item) => item.id !== record.id)
  message.success('删除成功')
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  if (formData.id) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = { ...dataList.value[index], ...formData }
    }
    message.success('编辑成功')
  } else {
    const newRecord = {
      ...formData,
      id: Date.now(),
      modelName: modelOptions.find((m) => m.value === formData.modelId)?.label || '',
    }
    dataList.value.push(newRecord)
    message.success('新增成功')
  }
  modalVisible.value = false
}

const handleModalCancel = () => {
  modalVisible.value = false
}
</script>

<style scoped>
.danger-text {
  color: #ff4d4f;
}
</style>


