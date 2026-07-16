<template>
  <div class="account-list p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="账号总数" :value="stats.total" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="启用账号" :value="stats.enabled" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="禁用账号" :value="stats.disabled" :value-style="{ color: '#ff4d4f' }" />
        </a-card>
      </a-col>
    </a-row>

    <a-card title="账号管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :xs="24" :sm="8">
            <a-form-item label="账号名称">
              <a-input placeholder="请输入" v-model:value="searchForm.accountName" />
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

    <a-card>
      <template #extra>
        <a-button type="primary" @click="handleAdd">新增账号</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="accountList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleResetPassword(record)">重置密码</a>
              <a @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { message, Modal } from 'ant-design-vue'

const searchForm = ref({
  accountName: '',
  status: undefined,
})

const stats = ref({
  total: 12,
  enabled: 10,
  disabled: 2,
})

const accountList = ref([
  {
    id: 1,
    accountName: 'admin_city',
    realName: '加盟商管理员',
    phone: '13800138000',
    role: '加盟商管理员',
    storeName: '-',
    status: 'ENABLE',
    createTime: '2026-01-20 10:30:00',
    lastLoginTime: '2026-04-30 14:20:00',
  },
  {
    id: 2,
    accountName: 'wang_chaoyang',
    realName: '王店长',
    phone: '13900139000',
    role: '门店管理员',
    storeName: '朝阳门店',
    status: 'ENABLE',
    createTime: '2026-01-20 14:20:00',
    lastLoginTime: '2026-04-30 09:15:00',
  },
])

const loading = ref(false)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 2,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '账号名称', dataIndex: 'accountName', key: 'accountName', width: 150 },
  { title: '真实姓名', dataIndex: 'realName', key: 'realName', width: 120 },
  { title: '手机号', dataIndex: 'phone', key: 'phone', width: 130 },
  { title: '角色', dataIndex: 'role', key: 'role', width: 150 },
  { title: '所属门店', dataIndex: 'storeName', key: 'storeName', width: 150 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '最后登录', dataIndex: 'lastLoginTime', key: 'lastLoginTime', width: 180 },
  { title: '操作', key: 'action', width: 220, fixed: 'right' },
]

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.value = {
    accountName: '',
    status: undefined,
  }
}

const handleAdd = () => {
  message.info('新增账号功能')
}

const handleEdit = (record) => {
  message.info(`编辑账号 ${record.accountName}`)
}

const handleResetPassword = (record) => {
  Modal.confirm({
    title: '重置密码',
    content: `确定要重置账号 ${record.accountName} 的密码吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      message.success('密码重置成功，新密码已发送')
    },
  })
}

const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}账号`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}账号 ${record.accountName} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const index = accountList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        accountList.value[index].status = newStatus
        message.success(`账号 ${record.accountName} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
      }
    },
  })
}
</script>

<style scoped>
.mb-4 {
  margin-bottom: 16px;
}
</style>
