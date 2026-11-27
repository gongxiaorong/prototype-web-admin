<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-select v-model:value="queryParams.shopId" placeholder="请选择" allow-clear>
                <a-select-option v-for="item in shopOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="车型名称">
              <a-input v-model:value="queryParams.modelName" placeholder="请输入" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary" @click="fetchData">搜索</a-button>
              <a-button @click="handleReset">重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card title="车型列表">
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'modelImage'">
            <a-image
              :src="record.modelImage"
              :width="40"
              style="object-fit: cover; border-radius: 4px"
            />
          </template>
          <template v-else-if="column.key === 'thumbnailImage'">
            <a-image
              :src="record.thumbnailImage"
              :width="40"
              style="object-fit: cover; border-radius: 4px"
            />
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

    <!-- 编辑弹窗：仅维护基础信息 -->
    <a-modal
      v-model:open="modalVisible"
      title="编辑车型"
      width="600px"
      destroy-on-close
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <a-form ref="formRef" :model="formData" :rules="rules" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="排序" name="sort">
              <a-input-number
                v-model:value="formData.sort"
                style="width: 100%"
                :min="0"
                :precision="0"
                placeholder="请输入排序"
              />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import dayjs from '@/utils/dayjs'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { vehicleModelList } from '../mock.js'

const router = useRouter()
const route = useRoute()

// 门店选项（实际应从接口获取）
const shopOptions = [
  { label: '雅迪中心店', value: '1' },
  { label: '爱玛旗舰店', value: '2' },
  { label: '台铃体验店', value: '3' },
]

const queryParams = reactive({
  shopId: undefined,
  modelName: '',
})

const columns = [
  { title: '车型名称', dataIndex: 'modelName', key: 'modelName', width: 120 },
  { title: '车型主图', dataIndex: 'modelImage', key: 'modelImage', width: 80 },
  { title: '缩略图', dataIndex: 'thumbnailImage', key: 'thumbnailImage', width: 80 },
  { title: '车辆数量', dataIndex: 'vehicleCount', key: 'vehicleCount', width: 100 },
  { title: '排序', dataIndex: 'sort', key: 'sort', width: 100 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 180 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

const loading = ref(false)
const dataList = ref(vehicleModelList)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: dataList.value.length,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 300)
}

const handleReset = () => {
  queryParams.shopId = undefined
  queryParams.modelName = ''
  fetchData()
}

const handleDetail = (record) => {
  router.push({ name: 'car-rental-basic-data-vehicle-model-detail', query: { id: record.id } })
}

onMounted(() => {
  if (route.query.edit === '1' && route.query.id) {
    const target = dataList.value.find((item) => String(item.id) === String(route.query.id))
    if (target) handleEdit(target)
    router.replace({ name: 'car-rental-basic-data-vehicle-model-list' })
  }
})

const modalVisible = ref(false)
const formRef = ref()

const formData = reactive({
  id: null,
  sort: 0,
})

const rules = {
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }],
}

const handleEdit = (record) => {
  Object.assign(formData, { ...record })
  modalVisible.value = true
}

const doSave = () => {
  const submitData = {
    ...formData,
  }
  const index = dataList.value.findIndex((item) => item.id === formData.id)
  if (index !== -1) {
    dataList.value[index] = {
      ...dataList.value[index],
      ...submitData,
      updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    }
  }
  message.success('编辑成功')
  modalVisible.value = false
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  doSave()
}

const handleModalCancel = () => {
  modalVisible.value = false
}
</script>

<style scoped>
:deep(.ml-1) {
  margin-left: 4px;
}
</style>
