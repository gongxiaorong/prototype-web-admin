<template>
  <a-modal
    :open="modelValue"
    :title="`APP版本管理 · ${client?.clientName || ''}`"
    width="1500px"
    :footer="null"
    @update:open="(v) => emit('update:modelValue', v)"
    @cancel="() => emit('update:modelValue', false)"
  >
    <a-card class="mb-4" :bordered="false">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="版本号" :style="{ marginBottom: 0 }">
              <a-input v-model:value="versionKeyword" placeholder="模糊搜索版本号" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item :style="{ marginBottom: 0 }">
              <a-space>
                <a-button type="primary" @click="loadData">搜索</a-button>
                <a-button @click="resetFilter">重置</a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card :bordered="false">
      <template #extra>
        <a-button type="primary" @click="handleAdd"> <plus-outlined /> 新增 </a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataSource"
        :loading="loading"
        :pagination="pagination"
        row-key="id"
        size="small"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'platform'">
            <a-tag :color="record.platform === 1 ? 'green' : 'blue'">
              {{ record.platform === 1 ? '安卓' : 'iOS' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'isForce'">
            <a-tag :color="record.isForce === 1 ? 'red' : 'default'">
              {{ record.isForce === 1 ? '强制更新' : '非强制' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'green' : 'default'">
              {{ record.status === 1 ? '线上生效' : '停用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'downloadUrl'">
            <a :href="record.downloadUrl" target="_blank" class="text-blue-500">{{
              record.downloadUrl
            }}</a>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleToggle(record)">
                {{ record.status === 1 ? '停用' : '启用' }}
              </a>
              <a @click="handleCopy(record)">复制链接</a>
              <a-popconfirm title="确定删除该版本记录吗？" @confirm="handleDelete(record)">
                <a :style="{ color: '#f5222d' }">删除</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <version-modal
      v-model="editVisible"
      :is-edit="isEdit"
      :record="currentRecord"
      :default-client-id="client?.id"
      :default-platform="platformFilter"
      @save="handleSave"
    />
  </a-modal>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { storeToRefs } from 'pinia'
import { useAppVersionStore } from '@/stores/appVersion'
import { platformColor, platformLabel } from '@/stores/appClient'
import VersionModal from '@/views/app-center/system/version/components/VersionModal.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  client: { type: Object, default: null },
  defaultPlatform: { type: Number, default: undefined },
})
const emit = defineEmits(['update:modelValue'])

const versionStore = useAppVersionStore()
const { versions } = storeToRefs(versionStore)

const platformFilter = ref(undefined)
const versionKeyword = ref('')
const loading = ref(false)

const clientId = computed(() => props.client?.id)

const dataSource = computed(() => {
  const kw = versionKeyword.value.trim().toLowerCase()
  return versions.value
    .filter((v) => {
      const matchClient = clientId.value === undefined || v.clientId === clientId.value
      const matchPlatform =
        platformFilter.value === undefined || v.platform === platformFilter.value
      const matchKw = !kw || v.versionName.toLowerCase().includes(kw)
      return matchClient && matchPlatform && matchKw
    })
    .map((v) => ({ ...v }))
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

const columns = [
  { title: '系统平台', key: 'platform', width: 90 },
  { title: '版本号', dataIndex: 'versionName', key: 'versionName', width: 100 },
  {
    title: '最低兼容版本',
    dataIndex: 'minCompatibleVersion',
    key: 'minCompatibleVersion',
    width: 120,
  },
  { title: '更新标题', dataIndex: 'updateTitle', key: 'updateTitle', width: 140 },
  { title: '强制更新	', key: 'isForce', width: 100 },
  { title: '安装包大小', dataIndex: 'fileSize', key: 'fileSize', width: 100 },
  { title: '下载地址', key: 'downloadUrl', width: 200, ellipsis: true },
  { title: '线上状态', key: 'status', width: 100 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

const editVisible = ref(false)
const isEdit = ref(false)
const currentRecord = ref(null)

const handleAdd = () => {
  isEdit.value = false
  currentRecord.value = null
  editVisible.value = true
}

const handleEdit = (record) => {
  isEdit.value = true
  currentRecord.value = { ...record }
  editVisible.value = true
}

const handleSave = (record) => {
  if (isEdit.value) {
    versionStore.saveVersion(record, true)
    message.success('版本已更新，已自动将同端同平台旧生效版本置为停用')
  } else {
    versionStore.saveVersion(record, false)
    message.success('版本已新增，已自动将同端同平台旧生效版本置为停用')
  }
}

const handleToggle = (record) => {
  const next = record.status === 1 ? '停用' : '启用'
  Modal.confirm({
    title: `${next}版本`,
    content:
      record.status === 1
        ? `确定停用版本「${record.versionName}」吗？`
        : `确定启用版本「${record.versionName}」吗？启用后同端同平台其他生效版本将自动停用。`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      versionStore.toggleStatus(record.id)
      message.success(`已${next}`)
    },
  })
}

const handleCopy = async (record) => {
  try {
    await navigator.clipboard.writeText(record.downloadUrl)
    message.success('下载链接已复制到剪贴板')
  } catch {
    message.info(record.downloadUrl)
  }
}

const handleDelete = (record) => {
  versionStore.removeVersion(record.id)
  message.success('删除成功')
}

const loadData = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 200)
}

const resetFilter = () => {
  versionKeyword.value = ''
}

// 打开弹窗时重置筛选，若指定了默认平台则预选
watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      platformFilter.value = props.defaultPlatform
      versionKeyword.value = ''
    }
  },
)
</script>

<style scoped></style>
