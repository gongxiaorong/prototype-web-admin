<template>
  <div class="page-container p-5">
    <a-card :bordered="false" class="mb-4">
      <a-form layout="inline" :model="searchForm">
        <a-row :gutter="16" style="width: 100%">
          <a-col :span="6">
            <a-form-item label="公告标题">
              <a-input v-model:value="searchForm.title" placeholder="请输入公告标题" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="公告类型">
              <a-select v-model:value="searchForm.type" placeholder="请选择类型" allow-clear>
                <a-select-option value="NOTICE">系统通知</a-select-option>
                <a-select-option value="ACTIVITY">活动公告</a-select-option>
                <a-select-option value="MAINTENANCE">维护通知</a-select-option>
                <a-select-option value="IMPORTANT">重要公告</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="ENABLE">已发布</a-select-option>
                <a-select-option value="DISABLE">未发布</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item>
              <a-space>
                <a-button type="primary" @click="handleSearch">搜索</a-button>
                <a-button @click="handleReset">重置</a-button>
                <a-button type="primary" @click="handleCreate">发布公告</a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card :bordered="false">
      <a-table
        :columns="columns"
        :data-source="noticeList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1200 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'title'">
            <a @click="handleViewDetail(record)">{{ record.title }}</a>
          </template>
          <template v-else-if="column.key === 'type'">
            <a-tag :color="getTypeColor(record.type)">{{ getTypeText(record.type) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-badge :status="record.status === 'ENABLE' ? 'success' : 'default'" :text="record.status === 'ENABLE' ? '已发布' : '未发布'" />
          </template>
          <template v-else-if="column.key === 'target'">
            <a-tag>{{ record.target }}</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a-divider type="vertical" />
              <a @click="handleToggleStatus(record)" class="text-primary">
                {{ record.status === 'ENABLE' ? '撤回' : '发布' }}
              </a>
              <a-divider type="vertical" />
              <a @click="handleDelete(record)" class="text-danger">删除</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      :title="currentNotice ? '编辑公告' : '发布公告'"
      v-model:visible="formVisible"
      :confirm-loading="confirmLoading"
      @ok="handleSubmit"
      width="700px"
    >
      <a-form layout="vertical">
        <a-form-item label="公告标题" required>
          <a-input v-model:value="formData.title" placeholder="请输入公告标题" />
        </a-form-item>
        <a-form-item label="公告类型" required>
          <a-select v-model:value="formData.type" placeholder="请选择类型">
            <a-select-option value="NOTICE">系统通知</a-select-option>
            <a-select-option value="ACTIVITY">活动公告</a-select-option>
            <a-select-option value="MAINTENANCE">维护通知</a-select-option>
            <a-select-option value="IMPORTANT">重要公告</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="发布范围" required>
          <a-checkbox-group v-model:value="formData.targets">
            <a-checkbox value="ALL">全平台</a-checkbox>
            <a-checkbox value="BRAND">品牌端</a-checkbox>
            <a-checkbox value="FRANCHISE">加盟商端</a-checkbox>
            <a-checkbox value="USER">用户端</a-checkbox>
          </a-checkbox-group>
        </a-form-item>
        <a-form-item label="公告内容" required>
          <a-textarea v-model:value="formData.content" :rows="6" placeholder="请输入公告内容" />
        </a-form-item>
        <a-form-item label="发布时间">
          <a-date-picker v-model:value="formData.publishTime" style="width: 100%" show-time placeholder="留空则立即发布" />
        </a-form-item>
        <a-form-item label="置顶">
          <a-switch v-model:checked="formData.top" />
          <span class="ml-2">置顶公告将在列表最前方显示</span>
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal title="公告详情" v-model:visible="detailVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentNotice">
        <a-descriptions-item label="公告标题" :span="2">{{ currentNotice.title }}</a-descriptions-item>
        <a-descriptions-item label="公告类型">
          <a-tag :color="getTypeColor(currentNotice.type)">{{ getTypeText(currentNotice.type) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="发布状态">
          <a-badge :status="currentNotice.status === 'ENABLE' ? 'success' : 'default'" :text="currentNotice.status === 'ENABLE' ? '已发布' : '未发布'" />
        </a-descriptions-item>
        <a-descriptions-item label="发布范围">{{ currentNotice.target }}</a-descriptions-item>
        <a-descriptions-item label="是否置顶">{{ currentNotice.top ? '是' : '否' }}</a-descriptions-item>
        <a-descriptions-item label="发布时间" :span="2">{{ currentNotice.publishTime }}</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ currentNotice.createTime }}</a-descriptions-item>
        <a-descriptions-item label="创建人">{{ currentNotice.creator }}</a-descriptions-item>
        <a-descriptions-item label="公告内容" :span="2">
          <div class="notice-content">{{ currentNotice.content }}</div>
        </a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const loading = ref(false)
const formVisible = ref(false)
const detailVisible = ref(false)
const confirmLoading = ref(false)
const currentNotice = ref(null)

const searchForm = reactive({
  title: '',
  type: undefined,
  status: undefined,
})

const formData = reactive({
  title: '',
  type: undefined,
  targets: ['ALL'],
  content: '',
  publishTime: null,
  top: false,
})

const columns = [
  { title: '公告标题', dataIndex: 'title', key: 'title', width: 200, fixed: 'left' },
  { title: '公告类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '发布范围', dataIndex: 'target', key: 'target', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 90 },
  { title: '是否置顶', dataIndex: 'top', key: 'top', width: 80 },
  { title: '发布时间', dataIndex: 'publishTime', key: 'publishTime', width: 160 },
  { title: '创建人', dataIndex: 'creator', key: 'creator', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

const noticeList = ref([
  { id: 1, title: '系统升级通知', type: 'MAINTENANCE', target: '全平台', status: 'ENABLE', top: true, content: '平台将于5月10日凌晨2:00-6:00进行系统升级，届时部分功能将暂停使用。', publishTime: '2026-05-07 10:00:00', creator: '管理员', createTime: '2026-05-07 09:30:00' },
  { id: 2, title: '新功能上线公告', type: 'NOTICE', target: '全平台', status: 'ENABLE', top: false, content: '换电柜批量导入功能已上线，欢迎使用。', publishTime: '2026-05-06 14:00:00', creator: '管理员', createTime: '2026-05-06 13:30:00' },
  { id: 3, title: '会员日活动通知', type: 'ACTIVITY', target: '用户端', status: 'ENABLE', top: true, content: '本周会员日，充100送20，充200送50。', publishTime: '2026-05-05 10:00:00', creator: '运营专员', createTime: '2026-05-05 09:30:00' },
  { id: 4, title: '运营规范提醒', type: 'IMPORTANT', target: '品牌端', status: 'ENABLE', top: false, content: '请各品牌注意规范加盟商入驻审核流程。', publishTime: '2026-04-28 09:00:00', creator: '管理员', createTime: '2026-04-28 08:30:00' },
  { id: 5, title: '端午节活动预告', type: 'ACTIVITY', target: '全平台', status: 'DISABLE', top: false, content: '端午节期间将推出特别优惠活动，敬请期待。', publishTime: null, creator: '运营专员', createTime: '2026-05-07 15:00:00' },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 5,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const getTypeColor = (type) => ({ NOTICE: 'blue', ACTIVITY: 'green', MAINTENANCE: 'orange', IMPORTANT: 'red' }[type] || 'default')
const getTypeText = (type) => ({ NOTICE: '系统通知', ACTIVITY: '活动公告', MAINTENANCE: '维护通知', IMPORTANT: '重要公告' }[type] || type)

const handleSearch = () => message.info('搜索功能')
const handleReset = () => {
  searchForm.title = ''
  searchForm.type = undefined
  searchForm.status = undefined
}
const handleCreate = () => {
  currentNotice.value = null
  Object.assign(formData, { title: '', type: undefined, targets: ['ALL'], content: '', publishTime: null, top: false })
  formVisible.value = true
}
const handleEdit = (record) => {
  currentNotice.value = record
  Object.assign(formData, { ...record })
  formVisible.value = true
}
const handleViewDetail = (record) => { currentNotice.value = record; detailVisible.value = true }
const handleToggleStatus = (record) => {
  message.success(`公告 "${record.title}" 已${record.status === 'ENABLE' ? '撤回' : '发布'}`)
}
const handleDelete = (record) => {
  message.success(`删除公告 "${record.title}"`)
}
const handleSubmit = () => {
  if (!formData.title || !formData.type || !formData.content) {
    message.warning('请填写完整信息')
    return
  }
  if (formData.targets.length === 0) {
    message.warning('请选择发布范围')
    return
  }
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    formVisible.value = false
    message.success(currentNotice.value ? '编辑成功' : '发布成功')
  }, 1000)
}
</script>

<style scoped>
.text-primary {
  color: #1890ff;
}
.text-danger {
  color: #ff4d4f;
}
.ml-2 {
  margin-left: 8px;
  color: #999;
}
.notice-content {
  white-space: pre-wrap;
  line-height: 1.8;
}
.mb-4 {
  margin-bottom: 16px;
}
</style>
