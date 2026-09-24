<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="厂家名称">
              <a-input
                v-model:value="queryParams.name"
                placeholder="请输入"
                :maxlength="64"
                allow-clear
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

    <a-card title="厂家列表">
      <template #extra>
        <a-button type="primary" @click="handleAdd">新增</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a-popconfirm title="确定删除该厂家吗？" @confirm="handleDelete(record)">
                <a class="danger-link">删除</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="formData.id ? '编辑厂家' : '新增厂家'"
      width="600px"
      :confirm-loading="submitLoading"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <a-form ref="formRef" :model="formData" :rules="rules" :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="厂家名称" name="name">
          <a-input v-model:value="formData.name" placeholder="请输入" :maxlength="64" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { message } from 'ant-design-vue'

const queryParams = reactive({
  name: '',
})

const loading = ref(false)
const allList = ref([
  { id: 1, name: '新能安科技有限公司', createTime: '2026-07-20 10:30:00' },
  { id: 2, name: '智租科技集团有限公司', createTime: '2026-07-25 14:20:00' },
])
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
  { title: '厂家名称', dataIndex: 'name', key: 'name', width: 220 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const fetchData = async () => {
  loading.value = true
  try {
    // 模拟请求：按筛选条件过滤
    const filtered = allList.value.filter(
      (item) => !queryParams.name || item.name.includes(queryParams.name.trim())
    )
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
  queryParams.name = ''
  pagination.value.current = 1
  fetchData()
}

const modalVisible = ref(false)
const submitLoading = ref(false)
const formRef = ref()

const formData = reactive({
  id: null,
  name: '',
})

const rules = {
  name: [
    { required: true, message: '请输入厂家名称', trigger: 'blur' },
    { max: 64, message: '厂家名称不能超过 64 个字符', trigger: 'blur' },
  ],
}

const handleAdd = () => {
  formRef.value?.resetFields()
  Object.assign(formData, { id: null, name: '' })
  modalVisible.value = true
}

const handleEdit = (record) => {
  formRef.value?.resetFields()
  Object.assign(formData, {
    id: record.id,
    name: record.name,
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
        name: formData.name,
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

const handleDelete = (record) => {
  allList.value = allList.value.filter((item) => item.id !== record.id)
  message.success('删除成功')
  fetchData()
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.danger-link {
  color: #ff4d4f;
}
</style>