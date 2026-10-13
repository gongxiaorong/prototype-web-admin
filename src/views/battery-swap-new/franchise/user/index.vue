<template>
  <div class="user-list p-5">
    <a-card title="用户管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :xs="24" :sm="8">
            <a-form-item label="用户昵称">
              <a-input placeholder="请输入" v-model:value="searchForm.nickname" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="8">
            <a-form-item label="手机号">
              <a-input placeholder="请输入" v-model:value="searchForm.phone" />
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
      <a-table
        :columns="columns"
        :data-source="userList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'balance'">
            <span class="balance">¥{{ record.balance }}</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({
  nickname: '',
  phone: '',
})

const userList = ref([
  {
    id: 1,
    nickname: '张三',
    phone: '13800138000',
    registerTime: '2026-01-15 10:30:00',
    totalSwapCount: 123,
    balance: 99.50,
    remainingSwapCount: 45,
    activePackage: '月卡Pro',
    lastSwapTime: '2026-04-30 16:30:00',
  },
  {
    id: 2,
    nickname: '李四',
    phone: '13900139000',
    registerTime: '2026-02-20 14:20:00',
    totalSwapCount: 89,
    balance: 50.00,
    remainingSwapCount: 20,
    activePackage: '月卡基础版',
    lastSwapTime: '2026-04-30 15:25:00',
  },
  {
    id: 3,
    nickname: '王五',
    phone: '13700137000',
    registerTime: '2026-03-10 09:15:00',
    totalSwapCount: 45,
    balance: 10.00,
    remainingSwapCount: 0,
    activePackage: '-',
    lastSwapTime: '2026-04-28 12:30:00',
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

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '用户昵称', dataIndex: 'nickname', key: 'nickname', width: 120 },
  { title: '手机号', dataIndex: 'phone', key: 'phone', width: 130 },
  { title: '注册时间', dataIndex: 'registerTime', key: 'registerTime', width: 180 },
  { title: '总换电次数', dataIndex: 'totalSwapCount', key: 'totalSwapCount', width: 120 },
  { title: '账户余额', dataIndex: 'balance', key: 'balance', width: 100 },
  { title: '剩余换电次数', dataIndex: 'remainingSwapCount', key: 'remainingSwapCount', width: 130 },
  { title: '有效套餐', dataIndex: 'activePackage', key: 'activePackage', width: 150 },
  { title: '最后换电', dataIndex: 'lastSwapTime', key: 'lastSwapTime', width: 180 },
  { title: '操作', key: 'action', width: 100, fixed: 'right' },
]

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.value = {
    nickname: '',
    phone: '',
  }
}

const handleDetail = (record) => {
  message.info(`查看用户 ${record.nickname} 详情`)
}
</script>

<style scoped>
.balance {
  color: #ff4d4f;
  font-weight: bold;
}
</style>
