<template>
  <div class="client-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="应用编码">
              <a-input v-model:value="codeFilter" placeholder="应用编码模糊搜索" allow-clear maxlength="32" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="名称">
              <a-input v-model:value="nameFilter" placeholder="应用名称模糊搜索" allow-clear maxlength="50" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select v-model:value="statusFilter" allow-clear placeholder="全部">
                <a-select-option :value="1">启用</a-select-option>
                <a-select-option :value="0">禁用</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item>
              <a-space>
                <a-button type="primary" @click="loadData">搜索</a-button>
                <a-button @click="resetFilter">重置</a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card title="APP应用管理">
      <template #extra>
        <a-button type="primary" @click="handleAdd">新增应用</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataSource"
        :loading="loading"
        :pagination="pagination"
        :row-key="rowKey"
        :default-expand-all-rows="true"
        children-column-name="children"
      >
        <template #bodyCell="{ column, record }">
          <!-- 系统平台：子行展示 -->
          <template v-if="column.key === 'platform'">
            <template v-if="record._isChild">
              <a-tag :color="platformColor(record.platform)">
                {{ platformLabel(record.platform) }}
              </a-tag>
            </template>
          </template>
          <!-- 状态：父行展示 -->
          <template v-else-if="column.key === 'status'">
            <template v-if="!record._isChild">
              <a-tag :color="record.status === 1 ? 'green' : 'red'">
                {{ record.status === 1 ? '启用' : '禁用' }}
              </a-tag>
            </template>
          </template>
          <!-- 操作 -->
          <template v-else-if="column.key === 'action'">
            <template v-if="!record._isChild">
              <a-space>
                <a @click="handleEdit(record)">编辑</a>
                <a @click="handleToggle(record)">
                  {{ record.status === 1 ? '禁用' : '启用' }}
                </a>
                <a-popconfirm
                  title="确定删除该应用吗？"
                  :disabled="hasVersions(record)"
                  @confirm="handleDelete(record)"
                >
                  <a :style="{ color: hasVersions(record) ? '#bfbfbf' : '#f5222d' }">删除</a>
                </a-popconfirm>
              </a-space>
            </template>
            <template v-else>
              <a @click="handleChildVersion(record)">版本管理</a>
            </template>
          </template>
        </template>
      </a-table>
    </a-card>

    <client-modal
      v-model="modalVisible"
      :is-edit="isEdit"
      :record="currentRecord"
      @save="handleSave"
    />

    <version-manage-modal
      v-model="versionModalVisible"
      :client="versionClient"
      :default-platform="versionPlatform"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { storeToRefs } from 'pinia'
import { useAppClientStore, platformColor, platformLabel } from '@/stores/appClient'
import { useAppVersionStore } from '@/stores/appVersion'
import ClientModal from './components/ClientModal.vue'
import VersionManageModal from './components/VersionManageModal.vue'

const clientStore = useAppClientStore()
const versionStore = useAppVersionStore()
const { clients } = storeToRefs(clientStore)

const codeFilter = ref('')
const nameFilter = ref('')
const statusFilter = ref(undefined)
const loading = ref(false)

// 树形数据：将 store 中的 clients 展开为表格数据
const dataSource = computed(() => {
  const code = codeFilter.value.trim().toLowerCase()
  const name = nameFilter.value.trim().toLowerCase()
  return clients.value
    .filter((c) => {
      if (statusFilter.value !== undefined && c.status !== statusFilter.value) return false
      if (code && !c.clientCode.toLowerCase().includes(code)) return false
      if (name && !c.clientName.toLowerCase().includes(name)) return false
      return true
    })
    .map((c) => ({
      ...c,
      _isChild: false,
      children: (c.children || []).map((child, idx) => ({
        ...child,
        _isChild: true,
        _parentId: c.id,
        _childIndex: idx,
        // 子行不展示的应用置空或保留父级关键信息供显示
        clientName: '',
        remark: '',
        sort: '',
        status: '',
        createTime: '',
      })),
    }))
    .sort((a, b) => a.sort - b.sort)
})

// 树表 rowKey 处理：子行使用复合 key
const rowKey = (record) => {
  if (record._isChild) return `child_${record._parentId}_${record.platform}`
  return record.id
}

const hasVersions = (record) => versionStore.countByClientId(record.id) > 0

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: dataSource.value.length,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

// 筛选变化时同步分页总数
watch(dataSource, (list) => {
  pagination.value.total = list.length
})

const columns = [
  { title: '应用编码', dataIndex: 'clientCode', key: 'clientCode', width: 140 },
  { title: '应用名称', dataIndex: 'clientName', key: 'clientName', width: 180 },
  { title: '系统平台', key: 'platform', width: 120 },
  { title: '备注', dataIndex: 'remark', key: 'remark', width: 200, ellipsis: true },
  { title: '排序', dataIndex: 'sort', key: 'sort', width: 70 },
  { title: '状态', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
]

const modalVisible = ref(false)
const isEdit = ref(false)
const currentRecord = ref(null)

const handleAdd = () => {
  isEdit.value = false
  currentRecord.value = null
  modalVisible.value = true
}

const versionModalVisible = ref(false)
const versionClient = ref(null)
const versionPlatform = ref(undefined)

const handleChildVersion = (child) => {
  // 子行数据，查找父应用完整信息
  const parent = clients.value.find((c) => c.id === child._parentId)
  if (parent) {
    versionClient.value = parent
    versionPlatform.value = child.platform
    versionModalVisible.value = true
  }
}

const handleEdit = (record) => {
  isEdit.value = true
  currentRecord.value = { ...record }
  modalVisible.value = true
}

const handleSave = (record) => {
  if (isEdit.value) {
    clientStore.updateClient(record)
    message.success('应用已更新')
  } else {
    clientStore.addClient(record)
    message.success('应用已新增')
  }
}

const handleToggle = (record) => {
  const next = record.status === 1 ? '禁用' : '启用'
  Modal.confirm({
    title: `${next}应用`,
    content: `确定要${next}应用「${record.clientName}」吗？${record.status === 1 ? '禁用后版本管理页将不再展示该应用。' : ''}`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      clientStore.toggleStatus(record.id)
      message.success(`已${next}`)
    },
  })
}

const handleDelete = (record) => {
  // 模拟外键约束：存在关联版本记录的应用禁止删除
  if (hasVersions(record)) {
    message.error(`应用「${record.clientName}」已关联版本记录，无法删除`)
    return
  }
  clientStore.removeClient(record.id)
  message.success('删除成功')
}

const loadData = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 200)
}

const resetFilter = () => {
  codeFilter.value = ''
  nameFilter.value = ''
  statusFilter.value = undefined
}
</script>

<style scoped></style>
