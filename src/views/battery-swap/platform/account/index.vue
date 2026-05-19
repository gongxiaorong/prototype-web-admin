<template>
  <div class="page-container p-5">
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

    <a-card title="平台账号管理" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="账号名称">
              <a-input v-model:value="searchForm.name" placeholder="请输入账号名称" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="ENABLE">启用</a-select-option>
                <a-select-option value="DISABLE">禁用</a-select-option>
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

    <a-card :bordered="false">
      <div class="flex justify-end mb-4">
        <a-button type="primary" @click="handleAdd">新增账号</a-button>
      </div>
      <a-table :columns="columns" :data-source="accountList" :loading="loading" :pagination="pagination" :scroll="{ x: 1200 }" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'loginType'">
            <a-tag v-if="record.email" color="blue">邮箱</a-tag>
            <a-tag v-if="record.phone" color="green">手机</a-tag>
            <a-tag v-if="record.account" color="default">账号</a-tag>
          </template>
          <template v-else-if="column.key === 'roleNames'">
            <a-tag v-for="role in record.roles" :key="role" color="blue">{{ role }}</a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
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

    <a-modal :title="isEdit ? '编辑账号' : '新增账号'" v-model:visible="modalVisible" :confirm-loading="confirmLoading" @ok="handleSubmit" width="600px">
      <a-form :model="formData" :label-col="{ span: 5 }">
        <a-form-item label="账号">
          <a-input v-model:value="formData.account" placeholder="请输入账号" />
        </a-form-item>
        <a-form-item label="手机号">
          <a-input v-model:value="formData.phone" placeholder="请输入手机号">
            <template #addonBefore>
              <a-select v-model:value="formData.phonePrefix" style="width: 80px">
                <a-select-option value="+86">+86</a-select-option>
                <a-select-option value="+1">+1</a-select-option>
                <a-select-option value="+44">+44</a-select-option>
              </a-select>
            </template>
          </a-input>
        </a-form-item>
        <a-form-item label="邮箱">
          <a-input v-model:value="formData.email" placeholder="请输入邮箱" />
        </a-form-item>
        <a-form-item label="真实姓名">
          <a-input v-model:value="formData.realName" placeholder="请输入真实姓名" />
        </a-form-item>
        <a-form-item label="角色">
          <a-select mode="multiple" v-model:value="formData.roles" placeholder="请选择角色" allow-clear>
            <a-select-option value="超级管理员">超级管理员</a-select-option>
            <a-select-option value="运营管理员">运营管理员</a-select-option>
            <a-select-option value="财务管理员">财务管理员</a-select-option>
            <a-select-option value="运维管理员">运维管理员</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="密码">
          <a-input-password v-model:value="formData.password" placeholder="请输入密码" />
        </a-form-item>
        <a-form-item label="确认密码">
          <a-input-password v-model:value="formData.confirmPassword" placeholder="请确认密码" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message, Modal } from 'ant-design-vue'

const searchForm = ref({
  name: '',
  status: undefined,
})

const stats = ref({ total: 15, enabled: 12, disabled: 3 })

const accountList = ref([
  {
    id: 1,
    account: 'admin',
    realName: '平台管理员',
    phone: '13800138000',
    email: 'admin@example.com',
    phonePrefix: '+86',
    roles: ['超级管理员'],
    status: 'ENABLE',
    createTime: '2026-01-01 00:00:00',
    lastLoginTime: '2026-04-30 10:30:00',
  },
  {
    id: 2,
    account: 'operator',
    realName: '运营专员',
    phone: '',
    email: 'operator@example.com',
    phonePrefix: '+86',
    roles: ['运营管理员'],
    status: 'ENABLE',
    createTime: '2026-02-15 10:30:00',
    lastLoginTime: '2026-04-29 15:20:00',
  },
  {
    id: 3,
    account: 'finance',
    realName: '财务专员',
    phone: '13900139000',
    email: 'finance@example.com',
    phonePrefix: '+86',
    roles: ['财务管理员', '运营管理员'],
    status: 'ENABLE',
    createTime: '2026-03-20 09:00:00',
    lastLoginTime: '2026-04-28 14:10:00',
  },
  {
    id: 4,
    account: 'ops',
    realName: '运维专员',
    phone: '',
    email: 'ops@example.com',
    phonePrefix: '+86',
    roles: ['运维管理员'],
    status: 'DISABLE',
    createTime: '2026-04-01 11:00:00',
    lastLoginTime: '2026-04-15 09:30:00',
  },
])

const loading = ref(false)
const modalVisible = ref(false)
const confirmLoading = ref(false)
const isEdit = ref(false)

const formData = reactive({
  account: '',
  phone: '',
  phonePrefix: '+86',
  email: '',
  realName: '',
  roles: [],
  password: '',
  confirmPassword: '',
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 4,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '账号', dataIndex: 'account', key: 'account', width: 120 },
  { title: '真实姓名', dataIndex: 'realName', key: 'realName', width: 100 },
  { title: '登录方式', key: 'loginType', width: 150 },
  { title: '手机号', dataIndex: 'phone', key: 'phone', width: 130 },
  { title: '邮箱', dataIndex: 'email', key: 'email', width: 180 },
  { title: '角色', key: 'roleNames', width: 200 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '最后登录', dataIndex: 'lastLoginTime', key: 'lastLoginTime', width: 160 },
  { title: '操作', key: 'action', width: 220, fixed: 'right' },
]

const handleSearch = () => message.info('搜索功能')

const handleReset = () => {
  searchForm.value = {
    name: '',
    status: undefined,
  }
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(formData, {
    account: '',
    phone: '',
    phonePrefix: '+86',
    email: '',
    realName: '',
    roles: [],
    password: '',
    confirmPassword: '',
  })
  modalVisible.value = true
}

const handleEdit = (record) => {
  isEdit.value = true
  Object.assign(formData, {
    account: record.account,
    phone: record.phone,
    phonePrefix: record.phonePrefix,
    email: record.email,
    realName: record.realName,
    roles: [...record.roles],
    password: '',
    confirmPassword: '',
  })
  modalVisible.value = true
}

const handleSubmit = () => {
  if (!formData.account && !formData.phone && !formData.email) {
    message.error('请填写账号、手机号或邮箱至少一项')
    return
  }
  if (!isEdit.value && !formData.password) {
    message.error('请填写密码')
    return
  }
  if (formData.password !== formData.confirmPassword) {
    message.error('两次密码输入不一致')
    return
  }
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    modalVisible.value = false
    message.success(isEdit.value ? '编辑成功' : '新增成功')
  }, 1000)
}

const handleResetPassword = (record) => {
  Modal.confirm({
    title: '重置密码',
    content: `确定要重置账号 ${record.account} 的密码吗？新密码将发送至注册邮箱。`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      message.success(`账号 ${record.account} 的密码已重置`)
    },
  })
}

const handleToggleStatus = (record) => {
  if (record.roles.includes('超级管理员')) {
    message.warning('超级管理员账号不可禁用')
    return
  }
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}账号`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}账号 ${record.account} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const index = accountList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        accountList.value[index].status = newStatus
        message.success(`账号 ${record.account} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
      }
    },
  })
}
</script>

<style scoped>
.mb-4 { margin-bottom: 16px; }
</style>
