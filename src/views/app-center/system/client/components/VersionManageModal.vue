<template>
  <a-modal
    :open="modelValue"
    :title="`版本管理 · ${client?.clientName || ''}${platformName ? ' · ' + platformName : ''}`"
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
              <a-input v-model:value="versionKeyword" placeholder="请输入版本号" allow-clear />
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
          <template v-if="column.key === 'isForce'">
            <a-tag :color="updatePolicyColor(record.updatePolicy)">
              {{ updatePolicyLabel(record.updatePolicy) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="statusColor(record.status)">{{ statusLabel(record.status) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'publishTime'">
            {{ record.publishTime || '-' }}
          </template>
          <template v-else-if="column.key === 'downloadUrl'">
            <div v-if="record.downloadUrl" class="flex items-center gap-1">
              <a
                :href="record.downloadUrl"
                target="_blank"
                class="text-blue-500 truncate"
                style="max-width: 180px"
                >{{ record.downloadUrl }}</a
              >
              <a
                class="text-gray-500 hover:text-blue-500"
                title="复制链接"
                @click="handleCopy(record)"
              >
                <copy-outlined />
              </a>
            </div>
            <span v-else class="text-gray-500">-</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <!-- 仅草稿状态可编辑 -->
              <a v-if="record.status === 'draft'" @click="handleEdit(record)">编辑</a>
              <!-- 草稿可发布；发布时自动下线同端同平台其他已发布版本，无需手动下线 -->
              <a
                v-if="record.status === 'draft'"
                @click="handlePublish(record)"
                :style="{ color: '#52c41a' }"
                >发布</a
              >
              <!-- 仅草稿状态可删除 -->
              <a-popconfirm
                v-if="record.status === 'draft'"
                title="确定删除该版本记录吗？"
                @confirm="handleDelete(record)"
              >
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
      :default-platform="defaultPlatform"
      @save="handleSave"
    />
  </a-modal>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { PlusOutlined, CopyOutlined } from '@ant-design/icons-vue'
import { storeToRefs } from 'pinia'
import {
  useAppVersionStore,
  updatePolicyLabel,
  updatePolicyColor,
  statusLabel,
  statusColor,
  PLATFORM_LABEL,
} from '@/stores/appVersion'
import VersionModal from '@/views/app-center/system/version/components/VersionModal.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  client: { type: Object, default: null },
  defaultPlatform: { type: Number, default: undefined },
})
const emit = defineEmits(['update:modelValue'])

const versionStore = useAppVersionStore()
const { versions } = storeToRefs(versionStore)

const versionKeyword = ref('')
const loading = ref(false)

const clientId = computed(() => props.client?.id)
const platformName = computed(() =>
  props.defaultPlatform !== undefined ? PLATFORM_LABEL[props.defaultPlatform] || '' : '',
)

const dataSource = computed(() => {
  const kw = versionKeyword.value.trim().toLowerCase()
  return versions.value
    .filter((v) => {
      const matchClient = clientId.value === undefined || v.clientId === clientId.value
      const matchPlatform =
        props.defaultPlatform === undefined || v.platform === props.defaultPlatform
      const matchKw = !kw || v.versionName.toLowerCase().includes(kw)
      return matchClient && matchPlatform && matchKw
    })
    .sort((a, b) => toTime(b.createTime) - toTime(a.createTime))
    .map((v) => ({ ...v }))
})

const toTime = (t) => {
  if (!t) return 0
  const n = new Date(String(t).replace(/-/g, '/')).getTime()
  return Number.isNaN(n) ? 0 : n
}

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
  { title: '版本号', dataIndex: 'versionName', key: 'versionName', width: 100 },
  { title: '更新标题', dataIndex: 'updateTitle', key: 'updateTitle', width: 150 },
  { title: '更新策略', key: 'isForce', width: 110 },
  { title: '下载地址', key: 'downloadUrl', width: 220, ellipsis: true },
  { title: '当前状态', key: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 170 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 170 },
  { title: '发布时间', key: 'publishTime', width: 170 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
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
  if (record.status !== 'draft') {
    message.error('仅草稿状态的版本可以编辑')
    return
  }
  isEdit.value = true
  currentRecord.value = { ...record }
  editVisible.value = true
}

const handleSave = (record) => {
  if (isEdit.value) {
    versionStore.saveVersion(record, true)
    message.success(
      record.status === 'active'
        ? '版本已更新，已自动将同端同平台旧已发布版本置为已下线'
        : '版本已更新',
    )
  } else {
    versionStore.saveVersion(record, false)
    message.success(
      record.status === 'active'
        ? '版本已新增，已自动将同端同平台旧已发布版本置为已下线'
        : '版本已新增，默认草稿，可稍后发布',
    )
  }
}

const handlePublish = (record) => {
  Modal.confirm({
    title: '发布版本',
    content: `确定发布版本「${record.versionName}」吗？发布后同端同平台其他已发布版本将自动下线。`,
    onOk() {
      const ok = versionStore.publishVersion(record.id)
      if (ok) {
        message.success('版本已发布')
      } else {
        message.error('仅草稿状态的版本可以发布，已下线版本不可重新发布')
      }
    },
  })
}

const handleCopy = async (record) => {
  const url = record.downloadUrl || ''
  try {
    await navigator.clipboard.writeText(url)
    message.success('下载链接已复制到剪贴板')
  } catch {
    message.info(url)
  }
}

const handleDelete = (record) => {
  if (record.status !== 'draft') {
    message.error('仅草稿状态的版本可以删除')
    return
  }
  versionStore.removeVersion(record.id)
  message.success('删除成功')
}

// 筛选结果变化时同步分页总数
watch(dataSource, (list) => {
  pagination.value.total = list.length
})

const loadData = () => {
  loading.value = true
  pagination.value.current = 1
  setTimeout(() => {
    loading.value = false
  }, 200)
}

const resetFilter = () => {
  versionKeyword.value = ''
  pagination.value.current = 1
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      versionKeyword.value = ''
      pagination.value.current = 1
    }
  },
)
</script>

<style scoped></style>
