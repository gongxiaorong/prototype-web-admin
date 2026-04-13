<template>
  <div class="role-list p-5">
    <a-card title="角色管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="角色名称">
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
        :data-source="roleList"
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
              <a @click="handlePermission(record)">菜单配置</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 角色配置弹窗 -->
    <role-modal v-model:visible="modalVisible" :role="currentRole" />
    <!-- 菜单权限配置弹窗 -->
    <menu-permission-modal
      v-model:visible="permissionModalVisible"
      :role="currentPermissionRole"
      @save="handleSavePermission"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { message, Modal } from 'ant-design-vue'
import RoleModal from './components/RoleModal.vue'
import MenuPermissionModal from './components/MenuPermissionModal.vue'

// 角色列表数据
const roleList = ref([
  {
    id: 1,
    name: '管理员',
    status: 'ENABLE',
    remark: '系统管理员',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 2,
    name: '运营人员',
    status: 'DISABLE',
    remark: '运营人员角色',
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
  total: 2,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

// 弹窗状态
const modalVisible = ref(false)
const currentRole = ref(null)
const permissionModalVisible = ref(false)
const currentPermissionRole = ref(null)

// 表格列配置
const columns = [
  {
    title: '角色名称',
    dataIndex: 'name',
    key: 'name',
    width: 150,
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 80,
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
    width: 200,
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

// 新增角色
const handleAdd = () => {
  currentRole.value = null
  modalVisible.value = true
}

// 编辑角色
const handleEdit = (record) => {
  currentRole.value = record
  modalVisible.value = true
}

// 切换状态
const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}角色`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}角色 ${record.name} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      record.status = newStatus
      message.success(`角色 ${record.name} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
    },
  })
}

// 删除角色
const handleDelete = (record) => {
  Modal.confirm({
    title: '删除角色',
    content: `确定要删除角色 ${record.name} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const index = roleList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        roleList.value.splice(index, 1)
        message.success(`角色 ${record.name} 已删除`)
      }
    },
  })
}

// 打开菜单权限配置弹窗
const handlePermission = (record) => {
  currentPermissionRole.value = record
  permissionModalVisible.value = true
}

// 保存菜单权限
const handleSavePermission = () => {
  message.success('菜单权限保存成功')
  permissionModalVisible.value = false
}
</script>

<style scoped></style>
