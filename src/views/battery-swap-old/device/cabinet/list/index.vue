<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="换电柜编号">
              <a-input
                v-model:value="queryParams.code"
                placeholder="请输入"
                :maxlength="64"
                allow-clear
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="型号">
              <a-select
                v-model:value="queryParams.modelId"
                placeholder="请选择"
                allow-clear
                :options="cabinetModelOptions"
              />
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

    <a-card title="换电柜列表">
      <template #extra>
        <a-space>
          <a-button type="primary" @click="handleAdd">新增</a-button>
          <a-button @click="handleImport">批量导入</a-button>
        </a-space>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'modelId'">
            {{ getOptionLabel(cabinetModelOptions, record.modelId) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a @click="handleEdit(record)">编辑</a>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="formData.id ? '编辑换电柜' : '新增换电柜'"
      width="600px"
      :confirm-loading="submitLoading"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <a-form ref="formRef" :model="formData" :rules="rules" :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="换电柜编号" name="code">
          <a-input v-model:value="formData.code" placeholder="请输入" :maxlength="64" />
        </a-form-item>
        <a-form-item label="硬件编号" name="deviceId">
          <a-input v-model:value="formData.deviceId" placeholder="请输入" :maxlength="64" />
        </a-form-item>
        <a-form-item label="型号" name="modelId">
          <a-select v-model:value="formData.modelId" placeholder="请选择" :options="cabinetModelOptions" />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 批量导入弹窗 -->
    <a-modal
      v-model:open="importVisible"
      title="批量导入"
      width="500px"
      :confirm-loading="importLoading"
      @ok="handleImportOk"
      @cancel="importVisible = false"
    >
      <a-upload-dragger
        name="file"
        accept=".xlsx,.xls"
        :max-count="1"
        :before-upload="handleBeforeUpload"
        :file-list="fileList"
        @remove="handleRemoveFile"
      >
        <p class="ant-upload-drag-icon">
          <inbox-outlined />
        </p>
        <p class="ant-upload-text">点击或拖拽文件到此处上传</p>
      </a-upload-dragger>
      <p class="import-tip">
        注：请根据模板上传excel格式的文件，<a @click="handleDownloadTemplate">下载模板</a>。
      </p>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { InboxOutlined } from '@ant-design/icons-vue'
import { cabinetDeviceList, cabinetModelOptions } from '../../../mock.js'

const getOptionLabel = (options, value) => {
  const target = options.find((item) => item.value === value)
  return target ? target.label : '-'
}

const queryParams = reactive({
  code: '',
  modelId: undefined,
})

const loading = ref(false)
const allList = ref(cabinetDeviceList)
const dataList = ref([])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const columns = [
  { title: '换电柜编号', dataIndex: 'code', key: 'code', width: 200 },
  { title: '硬件编号', dataIndex: 'deviceId', key: 'deviceId', width: 120 },
  { title: '型号', dataIndex: 'modelId', key: 'modelId', width: 200 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' },
]

const fetchData = async () => {
  loading.value = true
  try {
    // 模拟请求：按筛选条件过滤
    const filtered = allList.value.filter((item) => {
      const codeMatch = !queryParams.code || item.code.includes(queryParams.code.trim())
      const modelMatch = queryParams.modelId == null || item.modelId === queryParams.modelId
      return codeMatch && modelMatch
    })
    dataList.value = filtered
    pagination.value.total = filtered.length
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchData()
}

const handleReset = () => {
  queryParams.code = ''
  queryParams.modelId = undefined
  pagination.value.current = 1
  fetchData()
}

const modalVisible = ref(false)
const submitLoading = ref(false)
const formRef = ref()

const formData = reactive({
  id: null,
  code: '',
  deviceId: '',
  modelId: undefined,
})

const rules = {
  code: [
    { required: true, message: '请输入换电柜编号', trigger: 'blur' },
    { max: 64, message: '换电柜编号不能超过 64 个字符', trigger: 'blur' },
  ],
  deviceId: [
    { required: true, message: '请输入硬件编号', trigger: 'blur' },
    { max: 64, message: '硬件编号不能超过 64 个字符', trigger: 'blur' },
  ],
  modelId: [{ required: true, message: '请选择型号', trigger: 'change' }],
}

const handleAdd = () => {
  formRef.value?.resetFields()
  Object.assign(formData, {
    id: null,
    code: '',
    deviceId: '',
    modelId: undefined,
  })
  modalVisible.value = true
}

const handleEdit = (record) => {
  formRef.value?.resetFields()
  Object.assign(formData, {
    id: record.id,
    code: record.code,
    deviceId: record.deviceId,
    modelId: record.modelId,
  })
  modalVisible.value = true
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  submitLoading.value = true
  try {
    // 模拟请求
    if (formData.id) {
      const index = allList.value.findIndex((item) => item.id === formData.id)
      if (index !== -1) {
        allList.value[index] = { ...allList.value[index], ...formData }
      }
      message.success('编辑成功')
    } else {
      allList.value.unshift({
        id: Date.now(),
        code: formData.code,
        deviceId: formData.deviceId,
        modelId: formData.modelId,
        createTime: '2026-09-23 10:00:00',
      })
      message.success('新增成功')
    }
    modalVisible.value = false
    fetchData()
  } finally {
    submitLoading.value = false
  }
}

const handleModalCancel = () => {
  modalVisible.value = false
  formRef.value?.resetFields()
}

const importVisible = ref(false)
const importLoading = ref(false)
const fileList = ref([])

const handleImport = () => {
  fileList.value = []
  importVisible.value = true
}

const handleBeforeUpload = (file) => {
  fileList.value = [file]
  return false
}

const handleRemoveFile = () => {
  fileList.value = []
}

const handleDownloadTemplate = () => {
  message.info('下载模板')
}

const handleImportOk = async () => {
  if (!fileList.value.length) {
    message.warning('请先选择文件')
    return
  }
  importLoading.value = true
  try {
    // 模拟请求
    message.success('导入成功')
    importVisible.value = false
    fetchData()
  } finally {
    importLoading.value = false
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.import-tip {
  margin-top: 12px;
  margin-bottom: 0;
  color: rgba(0, 0, 0, 0.45);
}
</style>