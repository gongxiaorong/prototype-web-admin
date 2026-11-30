<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-select
                v-model:value="queryParams.shopId"
                placeholder="请选择"
                allow-clear
                :options="shopOptions"
                style="width: 100%"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="型号名称">
              <a-input v-model:value="queryParams.modelName" placeholder="请输入" />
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

    <a-card title="电池型号管理">
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'mainImage'">
            <a-image :src="record.mainImage" :preview-src-list="[record.mainImage]" :width="40" />
          </template>
          <template v-else-if="column.key === 'thumbnailImage'">
            <a-image
              :src="record.thumbnailImage"
              :preview-src-list="[record.thumbnailImage]"
              :width="40"
            />
          </template>
          <template v-else-if="column.key === 'action'">
            <a @click="handleDetail(record)">详情</a>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { batteryModelList } from '../mock.js'

const router = useRouter()

const columns = [
  { title: '型号名称', dataIndex: 'modelName', key: 'modelName', width: 120 },
  { title: '电池主图', dataIndex: 'mainImage', key: 'mainImage', width: 80 },
  { title: '缩略图', dataIndex: 'thumbnailImage', key: 'thumbnailImage', width: 80 },
  { title: '电压（V）', dataIndex: 'voltage', key: 'voltage', width: 120 },
  { title: '容量（Ah）', dataIndex: 'capacity', key: 'capacity', width: 120 },
  { title: '数量', dataIndex: 'batteryCount', key: 'batteryCount', width: 100 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 180 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const queryParams = reactive({
  shopId: undefined,
  modelName: '',
})

const shopOptions = [
  { label: '雅迪中心店', value: '1' },
  { label: '雅迪城东店', value: '2' },
  { label: '雅迪城西店', value: '3' },
]

const loading = ref(false)
const dataList = ref(batteryModelList)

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

const handleDetail = (record) => {
  router.push({ name: 'car-rental-basic-data-battery-model-detail', query: { id: record.id } })
}

const handleReset = () => {
  queryParams.shopId = undefined
  queryParams.modelName = ''
  pagination.value.current = 1
  fetchData()
}
</script>

<style scoped>
:deep(.ml-1) {
  margin-left: 4px;
}
</style>
