<template>
  <div class="page-list p-5">
    <div class="account-layout">
      <!-- 左侧：角色树（带账号数） -->
      <a-card class="account-tree-card" size="small" title="账号管理">
        <template #extra>
          <a-button type="primary" size="small" @click="handleAdd">添加账号</a-button>
        </template>
        <a-tree
          block-node
          default-expand-all
          :tree-data="roleTreeData"
          :selected-keys="[selectedRoleKey]"
          @select="handleSelectRole"
        >
          <template #title="{ dataRef }">
            <span :class="{ 'tree-root-title': dataRef.key === 'all' }">{{ dataRef.title }}</span>
          </template>
        </a-tree>
      </a-card>

      <div class="account-main">
        <!-- 搜索区域 -->
        <a-card class="mb-4">
          <a-form>
            <a-row :gutter="16">
              <a-col :span="10">
                <a-form-item label="关键字">
                  <a-input
                    v-model:value="queryParams.keyword"
                    placeholder="请输入账号/手机号/邮箱"
                    :maxlength="64"
                    allow-clear
                    @press-enter="handleSearch"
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

        <!-- 表格区域 -->
        <a-card title="账号列表">
          <a-table
            :columns="columns"
            :data-source="dataList"
            :loading="loading"
            :pagination="pagination"
            :scroll="{ x: 1110 }"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'phone'">
                {{ record.phonePrefix }} {{ record.phone }}
              </template>
              <template v-else-if="column.key === 'roleId'">
                {{ getRoleName(record.roleId) }}
              </template>
              <template v-else-if="column.key === 'action'">
                <a-space>
                  <a @click="handleEdit(record)">编辑</a>
                  <a-popconfirm title="确定删除该账号吗？" @confirm="handleDelete(record)">
                    <a class="danger-link">删除</a>
                  </a-popconfirm>
                </a-space>
              </template>
            </template>
          </a-table>
        </a-card>
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑账号' : '新增账号'"
      width="600px"
      :confirm-loading="submitLoading"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-divider orientation="left">账号信息</a-divider>
        <a-form-item label="账号" name="account">
          <a-input v-model:value="formData.account" placeholder="请输入账号" :maxlength="32" />
        </a-form-item>
        <a-form-item label="手机号" name="phone">
          <a-input-group compact style="display: flex">
            <a-select v-model:value="formData.phonePrefix" style="width: 100px">
              <a-select-option v-for="code in countryCodeOptions" :key="code" :value="code">
                {{ code }}
              </a-select-option>
            </a-select>
            <a-input
              v-model:value="formData.phone"
              placeholder="请输入手机号"
              style="flex: 1"
            />
          </a-input-group>
        </a-form-item>
        <a-form-item label="邮箱" name="email">
          <a-input v-model:value="formData.email" placeholder="请输入邮箱" :maxlength="64" />
        </a-form-item>
        <a-form-item label="姓名" name="name">
          <a-input v-model:value="formData.name" placeholder="请输入姓名" :maxlength="32" />
        </a-form-item>
        <a-form-item label="备注" name="remark">
          <a-textarea
            v-model:value="formData.remark"
            placeholder="请输入备注"
            :rows="3"
            :maxlength="255"
          />
        </a-form-item>

        <a-divider orientation="left">权限信息</a-divider>
        <div class="permission-panel">
          <a-form-item label="角色绑定" name="roleId">
            <a-select
              v-model:value="formData.roleId"
              placeholder="请选择角色绑定"
              :options="roleOptions"
            />
          </a-form-item>
          <a-form-item label="数据层级">
            <span class="field-text">{{ dataLevelText }}</span>
          </a-form-item>
          <a-form-item label="数据范围" name="dataScope">
            <a-select
              v-model:value="formData.dataScope"
              placeholder="请选择数据范围"
              :options="dataScopeOptions"
              allow-clear
            />
          </a-form-item>
        </div>

        <!-- 底部操作按钮，跟随表单内容 -->
        <div class="form-actions">
          <a-button
            v-if="isEdit"
            type="primary"
            :loading="submitLoading"
            @click="handleModalOk"
          >
            保存
          </a-button>
          <a-button v-else type="primary" :loading="submitLoading" @click="handleModalOk">
            <template #icon>
              <PlusCircleOutlined />
            </template>
            添加
          </a-button>
        </div>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { PlusCircleOutlined } from '@ant-design/icons-vue'
import {
  systemAccountList,
  roleList,
  countryCodeOptions,
  dataScopeOptions,
} from '../../../mock.js'

const allAccounts = ref(systemAccountList)
const allRoles = ref(roleList)

// 左侧角色树：根节点展示账号总数，子节点展示各角色账号数
const roleTreeData = computed(() => [
  {
    key: 'all',
    title: `所有职位(${allAccounts.value.length})`,
    children: allRoles.value.map((role) => ({
      key: role.id,
      title: `${role.name}(${allAccounts.value.filter((item) => item.roleId === role.id).length})`,
    })),
  },
])

const selectedRoleKey = ref('all')

const handleSelectRole = (keys) => {
  if (keys.length) {
    selectedRoleKey.value = keys[0]
    pagination.value.current = 1
    fetchData()
  }
}

const roleOptions = computed(() =>
  allRoles.value.map((item) => ({ label: item.name, value: item.id })),
)

const getRoleName = (roleId) => allRoles.value.find((item) => item.id === roleId)?.name || '-'

const queryParams = reactive({
  keyword: '',
})

const loading = ref(false)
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
  { title: '账号', dataIndex: 'account', key: 'account', width: 160 },
  { title: '手机号', dataIndex: 'phone', key: 'phone', width: 150 },
  { title: '邮箱', dataIndex: 'email', key: 'email', width: 220 },
  { title: '姓名', dataIndex: 'name', key: 'name', width: 120 },
  { title: '角色', dataIndex: 'roleId', key: 'roleId', width: 160 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const fetchData = async () => {
  loading.value = true
  try {
    // 模拟请求：按角色和关键字过滤
    const keyword = queryParams.keyword.trim()
    const filtered = allAccounts.value.filter((item) => {
      const keywordMatch =
        !keyword ||
        item.account.includes(keyword) ||
        item.phone.includes(keyword) ||
        item.email.includes(keyword) ||
        item.name.includes(keyword)
      const roleMatch = selectedRoleKey.value === 'all' || item.roleId === selectedRoleKey.value
      return keywordMatch && roleMatch
    })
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
  queryParams.keyword = ''
  pagination.value.current = 1
  fetchData()
}

const modalVisible = ref(false)
const submitLoading = ref(false)
const isEdit = ref(false)
const editingId = ref(null)
const formRef = ref()

const formData = reactive({
  account: '',
  phonePrefix: '+86',
  phone: '',
  email: '',
  name: '',
  remark: '',
  roleId: undefined,
  dataScope: undefined,
})

// 数据层级：由绑定的角色决定，未绑定角色时展示 --
const dataLevelText = computed(() => {
  const role = allRoles.value.find((item) => item.id === formData.roleId)
  if (!role) return '--'
  return dataScopeOptions.find((item) => item.value === role.dataScope)?.label || '--'
})

const rules = {
  account: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { max: 32, message: '账号不能超过 32 个字符', trigger: 'blur' },
  ],
  phone: [{ max: 11, message: '手机号不能超过 11 个字符', trigger: 'blur' }],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' },
    { max: 64, message: '邮箱不能超过 64 个字符', trigger: 'blur' },
  ],
  name: [{ max: 32, message: '姓名不能超过 32 个字符', trigger: 'blur' }],
  remark: [{ max: 255, message: '备注不能超过 255 个字符', trigger: 'blur' }],
  roleId: [{ required: true, message: '请选择角色绑定', trigger: 'change' }],
}

const emptyForm = () => ({
  account: '',
  phonePrefix: '+86',
  phone: '',
  email: '',
  name: '',
  remark: '',
  roleId: undefined,
  dataScope: undefined,
})

const handleAdd = () => {
  formRef.value?.resetFields()
  isEdit.value = false
  editingId.value = null
  Object.assign(formData, emptyForm())
  modalVisible.value = true
}

const handleEdit = (record) => {
  formRef.value?.resetFields()
  isEdit.value = true
  editingId.value = record.id
  Object.assign(formData, {
    account: record.account,
    phonePrefix: record.phonePrefix || '+86',
    phone: record.phone,
    email: record.email,
    name: record.name,
    remark: record.remark,
    roleId: record.roleId,
    dataScope: record.dataScope,
  })
  modalVisible.value = true
}

const handleDelete = (record) => {
  const index = allAccounts.value.findIndex((item) => item.id === record.id)
  if (index !== -1) {
    allAccounts.value.splice(index, 1)
    message.success('删除成功')
    fetchData()
  }
}

const formatNow = () => {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
    now.getHours(),
  )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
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
    const payload = {
      account: formData.account,
      phonePrefix: formData.phonePrefix,
      phone: formData.phone,
      email: formData.email,
      name: formData.name,
      remark: formData.remark,
      roleId: formData.roleId,
      dataScope: formData.dataScope,
    }
    if (isEdit.value) {
      const index = allAccounts.value.findIndex((item) => item.id === editingId.value)
      if (index !== -1) {
        Object.assign(allAccounts.value[index], payload)
      }
      message.success('编辑成功')
    } else {
      allAccounts.value.unshift({
        id: Date.now(),
        ...payload,
        createTime: formatNow(),
      })
      message.success('添加成功')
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

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.account-layout {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.account-tree-card {
  width: 240px;
  flex-shrink: 0;
}

.account-main {
  flex: 1;
  min-width: 0;
}

.danger-link {
  color: #ff4d4f;
}

.tree-root-title {
  font-weight: 600;
}

.field-text {
  color: rgba(0, 0, 0, 0.88);
}

/* 权限信息分组面板 */
.permission-panel {
  background: #fafafa;
  border-radius: 4px;
  padding: 24px 16px 0;
}

/* 表单底部操作按钮居中 */
.form-actions {
  margin-top: 24px;
  text-align: center;
}

.form-actions :deep(.ant-btn) {
  min-width: 140px;
}
</style>
