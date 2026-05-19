<template>
  <div class="page-container p-5">
    <a-card title="通知数据" :bordered="false" class="mb-4">
      <a-row :gutter="16">
        <a-col :xs="24" :sm="8">
          <a-card hoverable>
            <a-statistic title="总通知数" :value="stats.total" />
          </a-card>
        </a-col>
        <a-col :xs="24" :sm="8">
          <a-card hoverable>
            <a-statistic title="今日发送" :value="stats.todaySent" />
          </a-card>
        </a-col>
        <a-col :xs="24" :sm="8">
          <a-card hoverable>
            <a-statistic title="未读通知" :value="stats.unread" />
          </a-card>
        </a-col>
      </a-row>
    </a-card>

    <a-card title="通知列表" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="标题">
              <a-input v-model:value="searchForm.title" placeholder="请输入标题" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="类型">
              <a-select v-model:value="searchForm.type" placeholder="请选择类型" allow-clear>
                <a-select-option value="NOTICE">通知</a-select-option>
                <a-select-option value="ACTIVITY">活动</a-select-option>
                <a-select-option value="MAINTENANCE">维护</a-select-option>
                <a-select-option value="IMPORTANT">重要</a-select-option>
              </a-select>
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
              <a-button type="primary" @click="handleSearch">查询</a-button>
              <a-button @click="handleReset">重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card :bordered="false">
      <div class="flex justify-end mb-4">
        <a-button type="primary" @click="handleCreate">新建通知</a-button>
      </div>
      <a-table :columns="columns" :data-source="noticeList" :loading="loading" :pagination="pagination" :scroll="{ x: 1200 }" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'title'">
            <a-button size="small" @click="handleViewDetail(record)">{{ record.title }}</a-button>
          </template>
          <template v-else-if="column.key === 'type'">
            <a-tag :color="getTypeColor(record.type)">{{ getTypeText(record.type) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-switch :checked="record.status === 'ENABLE'" @change="(checked) => handleToggleStatus(record, checked)" />
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleDelete(record)" class="text-danger">删除</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal :title="currentNotice ? '编辑通知' : '新建通知'" v-model:visible="formVisible" :confirm-loading="confirmLoading" @ok="handleSubmit" width="600px">
      <a-form layout="vertical">
        <a-form-item label="通知标题" required>
          <a-input v-model:value="formData.title" placeholder="请输入通知标题" />
        </a-form-item>
        <a-form-item label="通知类型" required>
          <a-select v-model:value="formData.type" placeholder="请选择类型">
            <a-select-option value="NOTICE">通知</a-select-option>
            <a-select-option value="ACTIVITY">活动</a-select-option>
            <a-select-option value="MAINTENANCE">维护</a-select-option>
            <a-select-option value="IMPORTANT">重要</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="通知内容" required>
          <a-textarea v-model:value="formData.content" placeholder="请输入通知内容" :rows="4" />
        </a-form-item>
        <a-form-item label="推送范围">
          <a-select v-model:value="formData.scope" placeholder="请选择推送范围">
            <a-select-option value="ALL">全部用户</a-select-option>
            <a-select-option value="VIP">VIP用户</a-select-option>
            <a-select-option value="NEW">新用户</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="formData.remark" placeholder="请输入备注" :rows="2" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal :title="`通知详情 - ${currentNotice?.title || ''}`" v-model:visible="detailModalVisible" :footer="null" width="600px">
      <a-descriptions :column="1" bordered v-if="currentNotice">
        <a-descriptions-item label="通知标题">{{ currentNotice.title }}</a-descriptions-item>
        <a-descriptions-item label="通知类型">
          <a-tag :color="getTypeColor(currentNotice.type)">{{ getTypeText(currentNotice.type) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="推送范围">{{ getScopeText(currentNotice.scope) }}</a-descriptions-item>
        <a-descriptions-item label="通知内容" :span="2">{{ currentNotice.content }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="currentNotice.status === 'ENABLE' ? 'green' : 'default'">{{ currentNotice.status === 'ENABLE' ? '启用' : '禁用' }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ currentNotice.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const loading = ref(false)
const formVisible = ref(false)
const detailModalVisible = ref(false)
const confirmLoading = ref(false)
const currentNotice = ref(null)

const searchForm = reactive({ title: '', type: undefined, status: undefined })
const formData = reactive({ title: '', type: undefined, content: '', scope: 'ALL', remark: '' })

const stats = ref({ total: 156, todaySent: 12, unread: 34 })

const columns = [
  { title: '通知标题', dataIndex: 'title', key: 'title', width: 200, fixed: 'left' },
  { title: '类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '推送范围', dataIndex: 'scope', key: 'scope', width: 100 },
  { title: '内容摘要', dataIndex: 'content', key: 'content', width: 200, ellipsis: true },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const noticeList = ref([
  { id: 1, title: '系统升级通知', type: 'MAINTENANCE', scope: 'ALL', content: '系统将于今晚22:00进行升级维护，预计持续2小时...', status: 'ENABLE', createTime: '2026-05-06 10:00:00' },
  { id: 2, title: '新功能上线', type: 'NOTICE', scope: 'ALL', content: '新版换电功能已上线，欢迎体验...', status: 'ENABLE', createTime: '2026-05-05 14:00:00' },
  { id: 3, title: '端午活动', type: 'ACTIVITY', scope: 'ALL', content: '端午期间充值满100送20...', status: 'ENABLE', createTime: '2026-05-01 09:00:00' },
])

const pagination = ref({ current: 1, pageSize: 10, total: 3, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'], showTotal: (total) => `共${total}条` })

const getTypeColor = (type) => ({ NOTICE: 'blue', ACTIVITY: 'green', MAINTENANCE: 'orange', IMPORTANT: 'red' }[type] || 'default')
const getTypeText = (type) => ({ NOTICE: '通知', ACTIVITY: '活动', MAINTENANCE: '维护', IMPORTANT: '重要' }[type] || type)
const getScopeText = (scope) => ({ ALL: '全部用户', VIP: 'VIP用户', NEW: '新用户' }[scope] || scope)

const handleSearch = () => message.info('查询功能')
const handleReset = () => { searchForm.title = ''; searchForm.type = undefined; searchForm.status = undefined }
const handleCreate = () => { currentNotice.value = null; Object.assign(formData, { title: '', type: undefined, content: '', scope: 'ALL', remark: '' }); formVisible.value = true }
const handleEdit = (record) => { currentNotice.value = record; Object.assign(formData, { ...record }); formVisible.value = true }
const handleViewDetail = (record) => { currentNotice.value = record; detailModalVisible.value = true }
const handleToggleStatus = (record, checked) => { message.success(`通知 "${record.title}" 已${checked ? '启用' : '禁用'}`) }
const handleDelete = (record) => { message.success(`通知 "${record.title}" 已删除`) }
const handleSubmit = () => { if (!formData.title || !formData.type || !formData.content) { message.warning('请填写完整信息'); return }; confirmLoading.value = true; setTimeout(() => { confirmLoading.value = false; formVisible.value = false; message.success(currentNotice.value ? '修改成功' : '创建成功') }, 1000) }
</script>

<style scoped>
.text-danger { color: #ff4d4f; }
.mb-4 { margin-bottom: 16px; }
</style>
