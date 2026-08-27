<template>
  <div class="client-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="应用编码">
              <a-input v-model:value="codeFilter" placeholder="请输入应用编码" allow-clear maxlength="32" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="应用名称">
              <a-input v-model:value="nameFilter" placeholder="请输入应用名称" allow-clear maxlength="50" />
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

    <a-card title="应用列表">
      <template #extra>
        <a-button type="primary" @click="handleAdd">新增应用</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataSource"
        :loading="loading"
        :pagination="pagination"
        row-key="__key"
        :default-expand-all-rows="true"
      >
        <template #bodyCell="{ column, record }">
          <!-- 系统平台：仅在子行展示平台标签，父级不显示 -->
          <template v-if="column.key === 'platform'">
            <template v-if="record._isChild">
              <a-tag :color="platformColor(record.platform)">{{ platformLabel(record.platform) }}</a-tag>
            </template>
          </template>
          <!-- 应用名称：父级展示，子行不显示 -->
          <template v-else-if="column.key === 'clientName'">
            <template v-if="!record._isChild">{{ record.clientName }}</template>
          </template>
          <!-- 状态 -->
          <template v-else-if="column.key === 'status'">
            <template v-if="!record._isChild">
              <a-tag :color="record.status === 1 ? 'green' : 'red'">
                {{ record.status === 1 ? '启用' : '禁用' }}
              </a-tag>
            </template>
          </template>
          <!-- 排序：仅父级展示 -->
          <template v-else-if="column.key === 'sort'">
            <template v-if="!record._isChild">{{ record.sort }}</template>
          </template>
          <!-- 备注：仅父级展示 -->
          <template v-else-if="column.key === 'remark'">
            <template v-if="!record._isChild">{{ record.remark }}</template>
          </template>
          <!-- 创建时间：仅父级展示 -->
          <template v-else-if="column.key === 'createTime'">
            <template v-if="!record._isChild">{{ record.createTime }}</template>
          </template>
          <!-- 操作 -->
          <template v-else-if="column.key === 'action'">
            <template v-if="record._isChild">
              <a @click="handleVersion(record)">版本管理</a>
            </template>
            <template v-else>
              <a-space>
                <a @click="handleAddVersion(record)">新增版本</a>
                <a @click="handleEdit(record)">编辑</a>
              </a-space>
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

    <!-- 父级新增版本：多平台模式，可同时配置安卓 + iOS -->
    <version-modal
      v-model="addVersionVisible"
      :default-client-id="addVersionClientId"
      :multi-platform="true"
      @save="handleAddVersionSave"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { message } from 'ant-design-vue'
import { storeToRefs } from 'pinia'
import { useAppClientStore, platformColor, platformLabel } from '@/stores/appClient'
import { useAppVersionStore } from '@/stores/appVersion'
import ClientModal from './components/ClientModal.vue'
import VersionManageModal from './components/VersionManageModal.vue'
import VersionModal from '@/views/app-center/system/version/components/VersionModal.vue'

const clientStore = useAppClientStore()
const versionStore = useAppVersionStore()
const { clients } = storeToRefs(clientStore)

const codeFilter = ref('')
const nameFilter = ref('')
const statusFilter = ref(undefined)
const loading = ref(false)

// 树形数据：父行=应用，子行=该应用包含的平台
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
    .sort((a, b) => a.sort - b.sort)
    .map((c) => ({
      ...c,
      __key: `c-${c.id}`,
      children: (c.children || []).map((ch) => ({
        _isChild: true,
        __key: `c-${c.id}-p-${ch.platform}`,
        clientId: c.id,
        platform: ch.platform,
      })),
    }))
})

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

watch(dataSource, (list) => {
  pagination.value.total = list.length
})

const columns = [
  { title: '应用编码', dataIndex: 'clientCode', key: 'clientCode', width: 140 },
  { title: '应用名称', dataIndex: 'clientName', key: 'clientName', width: 180 },
  { title: '系统平台', key: 'platform', width: 160 },
  { title: '排序', key: 'sort', width: 70 },
  { title: '状态', key: 'status', width: 80 },
  { title: '备注', key: 'remark', width: 200, ellipsis: true },
  { title: '创建时间', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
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

const handleVersion = (record) => {
  versionClient.value = clientStore.clients.find((c) => c.id === record.clientId) || null
  versionPlatform.value = record.platform
  versionModalVisible.value = true
}

// 父级新增版本：多平台模式
const addVersionVisible = ref(false)
const addVersionClientId = ref(undefined)

const handleAddVersion = (record) => {
  addVersionClientId.value = record.id
  addVersionVisible.value = true
}

// 多平台新增：为选中的每个平台各创建一条版本记录
const handleAddVersionSave = (payload) => {
  const base = {
    clientId: payload.clientId,
    versionName: payload.versionName,
    updateTitle: payload.updateTitle,
    updateContent: payload.updateContent,
    updatePolicy: payload.updatePolicy,
    status: 'draft',
  }
  payload.platforms?.forEach((p) => {
    versionStore.saveVersion({ ...base, platform: p.platform, downloadUrl: p.downloadUrl }, false)
  })
  message.success(`已为 ${payload.platforms?.length || 0} 个平台创建草稿版本`)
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

const loadData = () => {
  loading.value = true
  pagination.value.current = 1
  setTimeout(() => {
    loading.value = false
  }, 200)
}

const resetFilter = () => {
  codeFilter.value = ''
  nameFilter.value = ''
  statusFilter.value = undefined
  pagination.value.current = 1
}
</script>

<style scoped></style>
