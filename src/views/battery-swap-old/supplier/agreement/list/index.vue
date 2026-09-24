<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="设备类型">
              <a-select
                v-model:value="queryParams.type"
                placeholder="请选择"
                allow-clear
                :options="typeOptions"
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

    <a-card title="协议列表">
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            {{ getTypeText(record.type) }}
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'

const typeOptions = [
  { label: '换电柜', value: 'cabinet' },
  { label: '电池', value: 'battery' },
]

const typeMap = {
  cabinet: '换电柜',
  battery: '电池',
}

const getTypeText = (type) => typeMap[type] || '-'

const queryParams = reactive({
  type: undefined,
})

const loading = ref(false)
const allList = ref([
  { id: 1, name: '乐迪标准协议', type: 'cabinet' },
  { id: 2, name: '新能安电池协议', type: 'battery' },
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
  { title: '协议名称', dataIndex: 'name', key: 'name', width: 240 },
  { title: '设备类型', dataIndex: 'type', key: 'type', width: 160 },
]

const fetchData = async () => {
  loading.value = true
  try {
    // 模拟请求：按筛选条件过滤
    const filtered = allList.value.filter(
      (item) => queryParams.type == null || item.type === queryParams.type,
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
  queryParams.type = undefined
  pagination.value.current = 1
  fetchData()
}

onMounted(() => {
  fetchData()
})
</script>