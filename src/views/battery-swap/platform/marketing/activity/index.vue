<template>
  <div class="page-container p-5">
    <a-card :bordered="false" class="mb-4">
      <a-form layout="inline" :model="searchForm">
        <a-row :gutter="16" style="width: 100%">
          <a-col :span="6">
            <a-form-item label="活动名称">
              <a-input v-model:value="searchForm.name" placeholder="请输入活动名称" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="活动类型">
              <a-select v-model:value="searchForm.type" placeholder="请选择类型" allow-clear>
                <a-select-option value="DISCOUNT">折扣活动</a-select-option>
                <a-select-option value="COUPON">优惠券活动</a-select-option>
                <a-select-option value="MEMBER">会员活动</a-select-option>
                <a-select-option value="PROMOTION">促销活动</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="活动状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="DRAFT">草稿</a-select-option>
                <a-select-option value="ACTIVE">进行中</a-select-option>
                <a-select-option value="PAUSED">已暂停</a-select-option>
                <a-select-option value="ENDED">已结束</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item>
              <a-space>
                <a-button type="primary" @click="handleSearch">搜索</a-button>
                <a-button @click="handleReset">重置</a-button>
                <a-button type="primary" @click="handleCreate">新增活动</a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card :bordered="false">
      <a-table
        :columns="columns"
        :data-source="activityList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1500 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'name'">
            <a @click="handleViewDetail(record)">{{ record.name }}</a>
          </template>
          <template v-else-if="column.key === 'type'">
            <a-tag :color="getTypeColor(record.type)">{{ getTypeText(record.type) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-badge :status="getStatusBadge(record.status)" :text="getStatusText(record.status)" />
          </template>
          <template v-else-if="column.key === 'discount'">
            <span v-if="record.type === 'DISCOUNT'">{{ record.discount }}折</span>
            <span v-else-if="record.type === 'COUPON'">满{{ record.threshold }}减{{ record.discount }}</span>
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a-divider type="vertical" />
              <a-dropdown>
                <a>更多</a>
                <template #overlay>
                  <a-menu>
                    <a-menu-item key="sync" @click="handleSync(record)">同步到品牌</a-menu-item>
                    <a-menu-item key="pause" @click="handlePause(record)" v-if="record.status === 'ACTIVE'">暂停</a-menu-item>
                    <a-menu-item key="resume" @click="handleResume(record)" v-if="record.status === 'PAUSED'">恢复</a-menu-item>
                    <a-menu-item key="end" @click="handleEnd(record)" v-if="['ACTIVE', 'PAUSED'].includes(record.status)">结束</a-menu-item>
                  </a-menu>
                </template>
              </a-dropdown>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      :title="currentActivity ? '编辑活动' : '新增活动'"
      v-model:visible="formVisible"
      :confirm-loading="confirmLoading"
      @ok="handleSubmit"
      width="600px"
    >
      <a-form layout="vertical">
        <a-form-item label="活动名称" required>
          <a-input v-model:value="formData.name" placeholder="请输入活动名称" />
        </a-form-item>
        <a-form-item label="活动类型" required>
          <a-select v-model:value="formData.type" placeholder="请选择类型">
            <a-select-option value="DISCOUNT">折扣活动</a-select-option>
            <a-select-option value="COUPON">优惠券活动</a-select-option>
            <a-select-option value="MEMBER">会员活动</a-select-option>
            <a-select-option value="PROMOTION">促销活动</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="活动规则">
          <a-textarea v-model:value="formData.rule" :rows="3" placeholder="请输入活动规则" />
        </a-form-item>
        <a-form-item label="开始时间" required>
          <a-date-picker v-model:value="formData.startTime" style="width: 100%" show-time />
        </a-form-item>
        <a-form-item label="结束时间" required>
          <a-date-picker v-model:value="formData.endTime" style="width: 100%" show-time />
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="formData.remark" :rows="2" placeholder="请输入备注" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const loading = ref(false)
const formVisible = ref(false)
const confirmLoading = ref(false)
const currentActivity = ref(null)

const searchForm = reactive({
  name: '',
  type: undefined,
  status: undefined,
})

const formData = reactive({
  name: '',
  type: undefined,
  rule: '',
  startTime: null,
  endTime: null,
  remark: '',
})

const columns = [
  { title: '活动名称', dataIndex: 'name', key: 'name', width: 200, fixed: 'left' },
  { title: '活动类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '活动状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '优惠内容', dataIndex: 'discount', key: 'discount', width: 120 },
  { title: '参与品牌', dataIndex: 'brandCount', key: 'brandCount', width: 80 },
  { title: '参与用户', dataIndex: 'userCount', key: 'userCount', width: 80 },
  { title: '使用次数', dataIndex: 'useCount', key: 'useCount', width: 80 },
  { title: '活动日期', dataIndex: 'dateRange', key: 'dateRange', width: 200 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

const activityList = ref([
  { id: 1, name: '新用户首单5折', type: 'DISCOUNT', status: 'ACTIVE', discount: 5, brandCount: 15, userCount: 5680, useCount: 4523, dateRange: '2026-05-01 ~ 2026-05-31', createTime: '2026-04-28 10:00:00' },
  { id: 2, name: '会员日满50减10', type: 'COUPON', status: 'ACTIVE', discount: 10, threshold: 50, brandCount: 12, userCount: 8920, useCount: 5680, dateRange: '2026-05-01 ~ 2026-05-31', createTime: '2026-04-28 10:00:00' },
  { id: 3, name: '会员升级送积分', type: 'MEMBER', status: 'ACTIVE', discount: 0, brandCount: 10, userCount: 3560, useCount: 2890, dateRange: '2026-05-01 ~ 2026-05-31', createTime: '2026-04-28 10:00:00' },
  { id: 4, name: '周末换电8折', type: 'DISCOUNT', status: 'PAUSED', discount: 8, brandCount: 15, userCount: 12300, useCount: 8920, dateRange: '2026-05-01 ~ 2026-06-30', createTime: '2026-04-28 10:00:00' },
  { id: 5, name: '节日特惠活动', type: 'PROMOTION', status: 'ENDED', discount: 0, brandCount: 15, userCount: 25600, useCount: 18920, dateRange: '2026-04-01 ~ 2026-04-30', createTime: '2026-03-25 10:00:00' },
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

const getTypeColor = (type) => ({ DISCOUNT: 'red', COUPON: 'blue', MEMBER: 'green', PROMOTION: 'orange' }[type] || 'default')
const getTypeText = (type) => ({ DISCOUNT: '折扣活动', COUPON: '优惠券', MEMBER: '会员活动', PROMOTION: '促销活动' }[type] || type)
const getStatusBadge = (status) => ({ DRAFT: 'default', ACTIVE: 'processing', PAUSED: 'warning', ENDED: 'default' }[status] || 'default')
const getStatusText = (status) => ({ DRAFT: '草稿', ACTIVE: '进行中', PAUSED: '已暂停', ENDED: '已结束' }[status] || status)

const handleSearch = () => message.info('搜索功能')
const handleReset = () => {
  searchForm.name = ''
  searchForm.type = undefined
  searchForm.status = undefined
}
const handleCreate = () => {
  currentActivity.value = null
  Object.assign(formData, { name: '', type: undefined, rule: '', startTime: null, endTime: null, remark: '' })
  formVisible.value = true
}
const handleEdit = (record) => {
  currentActivity.value = record
  Object.assign(formData, { ...record })
  formVisible.value = true
}
const handleViewDetail = (record) => message.info(`查看活动: ${record.name}`)
const handleSync = (record) => message.success(`已同步活动 "${record.name}" 到品牌端`)
const handlePause = (record) => message.success(`已暂停活动 "${record.name}"`)
const handleResume = (record) => message.success(`已恢复活动 "${record.name}"`)
const handleEnd = (record) => message.success(`已结束活动 "${record.name}"`)
const handleSubmit = () => {
  if (!formData.name || !formData.type || !formData.startTime || !formData.endTime) {
    message.warning('请填写完整信息')
    return
  }
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    formVisible.value = false
    message.success(currentActivity.value ? '编辑成功' : '新增成功')
  }, 1000)
}
</script>

<style scoped>
.mb-4 {
  margin-bottom: 16px;
}
</style>
