<template>
  <div class="account-list p-5">
    <a-card title="账号管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="用户名">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="手机号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="邮箱">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="姓名">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select placeholder="请选择">
                <a-select-option value="1">启用</a-select-option>
                <a-select-option value="0">禁用</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary">搜索</a-button>
              <a-button>重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card>
      <div class="flex justify-end mb-4">
        <a-button type="primary" @click="handleAdd">新增</a-button>
      </div>
      <a-table
        :columns="columns"
        :data-source="accountList"
        :loading="loading"
        :pagination="pagination"
        row-key="id"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'isSystem'">
            {{ record.isSystem === 'YES' ? '是' : '否' }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a v-if="record.isSystem !== 'YES'" @click="handleDelete(record)">删除</a>
              <a @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
              <a @click="handleChangePassword(record)">修改密码</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 账号配置弹窗 -->
    <account-modal v-model:visible="modalVisible" :account="currentAccount" />
    <!-- 修改密码弹窗 -->
    <change-password-modal v-model:visible="passwordModalVisible" :accountId="currentAccountId" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { message, Modal } from 'ant-design-vue'
import AccountModal from './components/AccountModal.vue'
import ChangePasswordModal from './components/ChangePasswordModal.vue'

// 账号列表数据
const accountList = ref([
  {
    id: 1,
    username: 'admin',
    password: 'encrypted_password',
    nickname: '管理员',
    countryCode: '+86',
    phone: '13800138000',
    email: 'admin@example.com',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 2,
    username: 'test',
    password: 'encrypted_password',
    nickname: '测试用户',
    countryCode: '+86',
    phone: '13800138000',
    email: 'test@example.com',
    status: 'DISABLE',
    isSystem: 'NO',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
])

// 加载状态
const loading = ref(false)

// 分页配置
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 1,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

// 弹窗状态
const modalVisible = ref(false)
const passwordModalVisible = ref(false)
const currentAccount = ref(null)
const currentAccountId = ref(null)

// 表格列配置
const columns = [
  {
    title: '用户名',
    dataIndex: 'username',
    key: 'username',
    width: 150,
  },
  {
    title: '手机号',
    dataIndex: 'phone',
    key: 'phone',
    width: 150,
  },
  {
    title: '邮箱',
    dataIndex: 'email',
    key: 'phone',
    width: 150,
  },
  {
    title: '姓名',
    dataIndex: 'nickname',
    key: 'nickname',
    width: 100,
  },
  {
    title: '邮箱',
    dataIndex: 'email',
    key: 'email',
    width: 200,
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 80,
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 180,
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 120,
    fixed: 'right',
  },
]

// 新增账号
const handleAdd = () => {
  currentAccount.value = null
  modalVisible.value = true
}

// 编辑账号
const handleEdit = (record) => {
  currentAccount.value = record
  modalVisible.value = true
}

// 修改密码
const handleChangePassword = (record) => {
  currentAccountId.value = record.id
  passwordModalVisible.value = true
}

// 切换状态
const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}账号`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}账号 ${record.username} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      record.status = newStatus
      message.success(`账号 ${record.username} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
    },
  })
}

// 删除账号
const handleDelete = (record) => {
  Modal.confirm({
    title: '删除账号',
    content: `确定要删除账号 ${record.username} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const index = accountList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        accountList.value.splice(index, 1)
        message.success(`账号 ${record.username} 已删除`)
      }
    },
  })
}
</script>

<style scoped></style>
