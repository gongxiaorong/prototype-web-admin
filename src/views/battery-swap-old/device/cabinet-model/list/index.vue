<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="型号名称">
              <a-input
                v-model:value="queryParams.name"
                placeholder="请输入"
                :maxlength="64"
                allow-clear
              />
            </a-form-item>
          </a-col>
          <!-- 厂家筛选暂时注释
          <a-col :span="6">
            <a-form-item label="厂家">
              <a-select
                v-model:value="queryParams.factoryId"
                placeholder="请选择"
                allow-clear
                :options="factoryOptions"
              />
            </a-form-item>
          </a-col>
          -->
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

    <a-card title="换电柜型号列表">
      <template #extra>
        <a-button type="primary" @click="handleAdd">新增</a-button>
      </template>
      <a-table :columns="columns" :data-source="dataList" :loading="loading" :pagination="pagination">
        <template #bodyCell="{ column, record }">
          <!-- 厂家、协议列暂时注释
          <template v-if="column.key === 'factoryId'">
            {{ getOptionLabel(factoryOptions, record.factoryId) }}
          </template>
          <template v-else-if="column.key === 'agreementId'">
            {{ getOptionLabel(cabinetAgreementOptions, record.agreementId) }}
          </template>
          -->
          <template v-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a-popconfirm
                v-if="!record.deviceCount"
                title="确认删除该型号？"
                @confirm="handleDelete(record)"
              >
                <a class="text-danger">删除</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="formData.id ? '编辑换电柜型号' : '新增换电柜型号'"
      width="600px"
      :confirm-loading="submitLoading"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item label="型号名称" name="name">
          <a-input v-model:value="formData.name" placeholder="请输入" :maxlength="64" />
        </a-form-item>
        <!-- 厂家、协议暂时注释
        <a-form-item label="厂家" name="factoryId">
          <a-select v-model:value="formData.factoryId" placeholder="请选择" :options="factoryOptions" />
        </a-form-item>
        <a-form-item label="协议" name="agreementId">
          <a-select
            v-model:value="formData.agreementId"
            placeholder="请选择"
            :options="cabinetAgreementOptions"
          />
        </a-form-item>
        -->
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { cabinetDeviceList, cabinetModelList } from '../../../mock.js'

// 换电柜只能绑定换电柜类型的协议（厂家、协议暂时注释）
// const cabinetAgreementOptions = agreementOptions.filter((item) => item.type === 'cabinet')

// 设备数量：统计换电柜列表中绑定该型号的设备数
const getDeviceCount = (modelId) =>
  cabinetDeviceList.filter((item) => item.modelId === modelId).length

// const getOptionLabel = (options, value) => {
//   const target = options.find((item) => item.value === value)
//   return target ? target.label : '-'
// }

const queryParams = reactive({
  name: '',
  // factoryId: undefined,
})

const loading = ref(false)
const allList = ref(cabinetModelList)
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
  { title: '型号名称', dataIndex: 'name', key: 'name', width: 200 },
  // 厂家、协议列暂时注释
  // { title: '厂家', dataIndex: 'factoryId', key: 'factoryId', width: 120 },
  // { title: '协议', dataIndex: 'agreementId', key: 'agreementId', width: 160 },
  { title: '设备数量', dataIndex: 'deviceCount', key: 'deviceCount', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const fetchData = async () => {
  loading.value = true
  try {
    // 模拟请求：按筛选条件过滤
    const filtered = allList.value.filter((item) => {
      const nameMatch = !queryParams.name || item.name.includes(queryParams.name.trim())
      // const factoryMatch = queryParams.factoryId == null || item.factoryId === queryParams.factoryId
      return nameMatch
    })
    dataList.value = filtered.map((item) => ({
      ...item,
      deviceCount: getDeviceCount(item.id),
    }))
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
  queryParams.name = ''
  // queryParams.factoryId = undefined
  pagination.value.current = 1
  fetchData()
}

const modalVisible = ref(false)
const submitLoading = ref(false)
const formRef = ref()

const getEmptyForm = () => ({
  id: null,
  name: '',
  // factoryId: undefined,
  // agreementId: undefined,
})

const formData = reactive(getEmptyForm())

const rules = {
  name: [
    { required: true, message: '请输入型号名称', trigger: 'blur' },
    { max: 64, message: '型号名称不能超过 64 个字符', trigger: 'blur' },
  ],
  // agreementId: [{ required: true, message: '请选择协议', trigger: 'change' }],
}

const handleAdd = () => {
  formRef.value?.clearValidate()
  Object.assign(formData, getEmptyForm())
  modalVisible.value = true
}

const handleEdit = (record) => {
  formRef.value?.clearValidate()
  Object.assign(formData, record)
  modalVisible.value = true
}

const handleDelete = (record) => {
  const index = allList.value.findIndex((item) => item.id === record.id)
  if (index !== -1) {
    allList.value.splice(index, 1)
    message.success('删除成功')
  }
  fetchData()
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
        ...formData,
        id: Date.now(),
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
  formRef.value?.clearValidate()
}

onMounted(() => {
  fetchData()
})
</script>
