<template>
  <div class="page-container">
    <a-card title="平台账号管理" :bordered="false">
      <div class="search-bar">
        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="账号名称">
              <a-input v-model:value="searchForm.name" placeholder="请输入账号名称" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态">
                <a-select-option value="ENABLE">启用</a-select-option>
                <a-select-option value="DISABLE">禁用</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item>
              <a-button type="primary" @click="handleSearch" class="mr-2">搜 索</a-button>
              <a-button @click="handleReset">重 置</a-button>
            </a-form-item>
          </a-col>
        </a-row>
      </div>

      <div class="action-bar">
        <a-button type="primary" @click="handleAdd">新增账号</a-button>
      </div>

      <a-table
        :columns="columns"
        :data-source="accountList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1200 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'role'">
            <a-tag color="blue">{{ record.role === 'SUPER_ADMIN' ? '超级管理员' : '子账号' }}</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a-button size="small" @click="handleEdit(record)">编辑</a-button>
              <a-button size="small" @click="handleResetPassword(record)">重置密码</a-button>
              <a-button
                size="small"
                :type="record.status === 'ENABLE' ? 'danger' : 'primary'"
                @click="handleToggleStatus(record)"
              >
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      :title="currentAccount ? '编辑账号' : '新增账号'"
      v-model:visible="modalVisible"
      :confirmLoading="confirmLoading"
      @ok="handleOk"
      @cancel="handleCancel"
      width="600px"
    >
      <a-form layout="vertical">
        <a-form-item label="账号名称" required>
          <a-input v-model:value="formData.name" placeholder="请输入账号名称" />
        </a-form-item>
        <a-form-item label="账号类型" required>
          <a-select v-model:value="formData.role" placeholder="请选择">
            <a-select-option value="SUB_ADMIN">子账号</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="密码" :required="!currentAccount">
          <a-input-password v-model:value="formData.password" placeholder="请输入密码" />
        </a-form-item>
        <a-form-item label="确认密码" :required="!currentAccount">
          <a-input-password v-model:value="formData.confirmPassword" placeholder="请确认密码" />
        </a-form-item>
        <a-form-item label="数据权限">
          <a-select mode="multiple" v-model:value="formData.permissions" placeholder="请选择">
            <a-select-option value="brand">品牌管理</a-select-option>
            <a-select-option value="franchise">加盟商管理</a-select-option>
            <a-select-option value="city">城市管理</a-select-option>
            <a-select-option value="settlement">结算管理</a-select-option>
            <a-select-option value="monitor">数据监控</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'

const searchForm = ref({
  name: '',
  status: undefined,
})

const accountList = ref([
  {
    id: 1,
    name: '平台管理员',
    role: 'SUPER_ADMIN',
    permissions: ['brand', 'franchise', 'city', 'settlement', 'monitor'],
    status: 'ENABLE',
    createTime: '2026-01-01 00:00:00',
    lastLoginTime: '2026-04-30 10:30:00',
  },
  {
    id: 2,
    name: '运营专员',
    role: 'SUB_ADMIN',
    permissions: ['brand', 'franchise'],
    status: 'ENABLE',
    createTime: '2026-02-15 10:30:00',
    lastLoginTime: '2026-04-29 15:20:00',
  },
  {
    id: 3,
    name: '财务专员',
    role: 'SUB_ADMIN',
    permissions: ['settlement'],
    status: 'ENABLE',
    createTime: '2026-03-20 09:00:00',
    lastLoginTime: '2026-04-28 14:10:00',
  },
  {
    id: 4,
    name: '监控专员',
    role: 'SUB_ADMIN',
    permissions: ['monitor'],
    status: 'DISABLE',
    createTime: '2026-04-01 11:00:00',
    lastLoginTime: '2026-04-15 09:30:00',
  },
])

const loading = ref(false)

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

const modalVisible = ref(false)
const currentAccount = ref(null)
const confirmLoading = ref(false)
const formData = reactive({
  name: '',
  role: 'SUB_ADMIN',
  password: '',
  confirmPassword: '',
  permissions: [],
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '账号名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '账号类型', dataIndex: 'role', key: 'role', width: 120 },
  { title: '权限范围', dataIndex: 'permissions', key: 'permissions', width: 200 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '最后登录', dataIndex: 'lastLoginTime', key: 'lastLoginTime', width: 180 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
]

watch(currentAccount, (val) => {
  if (val) {
    formData.name = val.name
    formData.role = val.role
    formData.password = ''
    formData.confirmPassword = ''
    formData.permissions = [...val.permissions]
  } else {
    formData.name = ''
    formData.role = 'SUB_ADMIN'
    formData.password = ''
    formData.confirmPassword = ''
    formData.permissions = []
  }
})

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.value = {
    name: '',
    status: undefined,
  }
}

const handleAdd = () => {
  currentAccount.value = null
  modalVisible.value = true
}

const handleEdit = (record) => {
  currentAccount.value = record
  modalVisible.value = true
}

const handleResetPassword = (record) => {
  Modal.confirm({
    title: '重置密码',
    content: `确定要重置账号 ${record.name} 的密码吗？新密码将发送至注册邮箱。`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      message.success(`账号 ${record.name} 的密码已重置`)
    },
  })
}

const handleToggleStatus = (record) => {
  if (record.role === 'SUPER_ADMIN') {
    message.warning('超级管理员账号不可禁用')
    return
  }
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}账号`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}账号 ${record.name} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const index = accountList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        accountList.value[index].status = newStatus
        message.success(`账号 ${record.name} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
      }
    },
  })
}

const handleOk = () => {
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    modalVisible.value = false
    message.success(currentAccount.value ? '编辑成功' : '新增成功')
  }, 1000)
}

const handleCancel = () => {
  modalVisible.value = false
}
</script>