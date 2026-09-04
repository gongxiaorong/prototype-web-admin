<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-select
                v-model:value="queryParams.storeId"
                placeholder="请选择"
                allow-clear
                :options="storeOptions"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="账号">
              <a-input v-model:value="queryParams.account" :maxlength="64" placeholder="请输入账号" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="手机号">
              <a-input v-model:value="queryParams.phone" :maxlength="15" placeholder="请输入手机号" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="邮箱">
              <a-input v-model:value="queryParams.email" :maxlength="64" placeholder="请输入邮箱" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="昵称">
              <a-input v-model:value="queryParams.nickName" :maxlength="64" placeholder="请输入昵称" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select
                v-model:value="queryParams.status"
                placeholder="请选择"
                allow-clear
                :options="statusOptions"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="注册时间">
              <a-range-picker
                v-model:value="queryParams.registerTime"
                style="width: 100%"
                @change="onRegisterTimeChange"
              />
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

    <a-card title="用户列表">
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1200 }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'NORMAL' ? 'green' : 'red'">
              {{ record.status === 'NORMAL' ? '正常' : '注销' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="goDetail(record)">详情</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// TODO: 接口接入 - 用户列表查询
const storeOptions = [
  { value: 'S001', label: '门店一' },
  { value: 'S002', label: '门店二' },
  { value: 'S003', label: '门店三' },
]
const statusOptions = [
  { value: 'NORMAL', label: '正常' },
  { value: 'CANCELLED', label: '注销' },
]

const queryParams = reactive({
  storeId: undefined,
  account: '',
  phone: '',
  email: '',
  nickName: '',
  status: undefined,
  registerStartTime: '',
  registerEndTime: '',
  registerTime: [],
})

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

const loading = ref(false)
const dataList = ref([])

const columns = [
  { title: '所属门店', dataIndex: 'storeName', key: 'storeName', width: 120 },
  { title: '账号', dataIndex: 'account', key: 'account', width: 140 },
  { title: '手机号', dataIndex: 'phone', key: 'phone', width: 140 },
  { title: '邮箱', dataIndex: 'email', key: 'email', width: 180 },
  { title: '昵称', dataIndex: 'nickName', key: 'nickName', width: 140 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '注册时间', dataIndex: 'registerTime', key: 'registerTime', width: 180 },
  { title: '操作', key: 'action', fixed: 'right', width: 100 },
]

const onRegisterTimeChange = (dates) => {
  if (dates && dates.length === 2) {
    queryParams.registerStartTime = dates[0].format('YYYY-MM-DD')
    queryParams.registerEndTime = dates[1].format('YYYY-MM-DD')
  } else {
    queryParams.registerStartTime = ''
    queryParams.registerEndTime = ''
  }
}

const mockUsers = [
  {
    account: 'U100001',
    phone: '0812340001',
    email: 'andika.wijaya@mail.com',
    nickName: 'Andika',
    storeName: '门店一',
    status: 'NORMAL',
    registerTime: '2026-08-01 09:12',
  },
  {
    account: 'U100002',
    phone: '0812340002',
    email: 'siti.nurhaliza@mail.com',
    nickName: 'Siti',
    storeName: '门店二',
    status: 'NORMAL',
    registerTime: '2026-08-05 14:30',
  },
  {
    account: 'U100003',
    phone: '0812340003',
    email: 'budi.santoso@mail.com',
    nickName: 'Budi',
    storeName: '门店三',
    status: 'CANCELLED',
    registerTime: '2026-08-10 11:05',
  },
  {
    account: 'U100004',
    phone: '0812340004',
    email: 'dewi.anggraini@mail.com',
    nickName: 'Dewi',
    storeName: '门店一',
    status: 'ENABLED',
    registerTime: '2026-08-15 16:48',
  },
  {
    account: 'U100005',
    phone: '0812340005',
    email: 'rudi.hartono@mail.com',
    nickName: 'Rudi',
    storeName: '门店二',
    status: 'CANCELLED',
    registerTime: '2026-08-20 08:22',
  },
]

const fetchData = async () => {
  loading.value = true
  try {
    // TODO: api.getUserList(queryParams, pagination.value)
    dataList.value = mockUsers
    pagination.value.total = mockUsers.length
  } finally {
    loading.value = false
  }
}

const handleReset = () => {
  Object.assign(queryParams, {
    storeId: undefined,
    account: '',
    phone: '',
    email: '',
    nickName: '',
    status: undefined,
    registerStartTime: '',
    registerEndTime: '',
    registerTime: [],
  })
  pagination.value.current = 1
  fetchData()
}

const handleTableChange = (pag) => {
  pagination.value.current = pag.current
  pagination.value.pageSize = pag.pageSize
  fetchData()
}

const goDetail = (record) => {
  router.push({ name: 'car-rental-user-detail', query: { account: record.account } })
}

fetchData()
</script>
