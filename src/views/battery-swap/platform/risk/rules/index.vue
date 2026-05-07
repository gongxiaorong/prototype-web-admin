<template>
  <div class="page-container p-5">
    <a-card :bordered="false" class="mb-4">
      <a-form layout="inline" :model="searchForm">
        <a-row :gutter="16" style="width: 100%">
          <a-col :span="6">
            <a-form-item label="规则名称">
              <a-input v-model:value="searchForm.name" placeholder="请输入规则名称" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="规则类型">
              <a-select v-model:value="searchForm.type" placeholder="请选择类型" allow-clear>
                <a-select-option value="DEVICE">设备风控</a-select-option>
                <a-select-option value="ORDER">订单风控</a-select-option>
                <a-select-option value="ACCOUNT">账号风控</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="规则状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="ENABLE">启用</a-select-option>
                <a-select-option value="DISABLE">禁用</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item>
              <a-space>
                <a-button type="primary" @click="handleSearch">搜索</a-button>
                <a-button @click="handleReset">重置</a-button>
                <a-button type="primary" @click="handleCreate">新增规则</a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card :bordered="false">
      <a-table
        :columns="columns"
        :data-source="ruleList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1200 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="getTypeColor(record.type)">{{ getTypeText(record.type) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-switch :checked="record.status === 'ENABLE'" @change="(checked) => handleToggleStatus(record, checked)" />
          </template>
          <template v-else-if="column.key === 'level'">
            <a-tag :color="getLevelColor(record.level)">{{ record.level }}</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a-divider type="vertical" />
              <a @click="handleViewLog(record)">日志</a>
              <a-divider type="vertical" />
              <a @click="handleDelete(record)" class="text-danger">删除</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      :title="currentRule ? '编辑风控规则' : '新增风控规则'"
      v-model:visible="formVisible"
      :confirm-loading="confirmLoading"
      @ok="handleSubmit"
      width="600px"
    >
      <a-form layout="vertical">
        <a-form-item label="规则名称" required>
          <a-input v-model:value="formData.name" placeholder="请输入规则名称" />
        </a-form-item>
        <a-form-item label="规则类型" required>
          <a-select v-model:value="formData.type" placeholder="请选择类型">
            <a-select-option value="DEVICE">设备风控</a-select-option>
            <a-select-option value="ORDER">订单风控</a-select-option>
            <a-select-option value="ACCOUNT">账号风控</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="风险等级" required>
          <a-select v-model:value="formData.level" placeholder="请选择等级">
            <a-select-option value="高">高</a-select-option>
            <a-select-option value="中">中</a-select-option>
            <a-select-option value="低">低</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="触发条件" required>
          <a-textarea v-model:value="formData.condition" :rows="3" placeholder="请输入触发条件" />
        </a-form-item>
        <a-form-item label="处理动作">
          <a-select v-model:value="formData.action" placeholder="请选择处理动作">
            <a-select-option value="ALERT">告警通知</a-select-option>
            <a-select-option value="BLOCK">拦截阻止</a-select-option>
            <a-select-option value="FREEZE">冻结账号</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="规则描述">
          <a-textarea v-model:value="formData.description" :rows="2" placeholder="请输入规则描述" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message, Modal } from 'ant-design-vue'

const loading = ref(false)
const formVisible = ref(false)
const confirmLoading = ref(false)
const currentRule = ref(null)

const searchForm = reactive({
  name: '',
  type: undefined,
  status: undefined,
})

const formData = reactive({
  name: '',
  type: undefined,
  level: '',
  condition: '',
  action: '',
  description: '',
})

const columns = [
  { title: '规则名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '规则类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '风险等级', dataIndex: 'level', key: 'level', width: 80 },
  { title: '触发条件', dataIndex: 'condition', key: 'condition', width: 200, ellipsis: true },
  { title: '处理动作', dataIndex: 'action', key: 'action', width: 100 },
  { title: '触发次数', dataIndex: 'triggerCount', key: 'triggerCount', width: 80 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

const ruleList = ref([
  { id: 1, name: '设备离线告警', type: 'DEVICE', level: '中', condition: '设备连续离线超过30分钟', action: '告警通知', triggerCount: 156, status: 'ENABLE', createTime: '2026-04-01 10:00:00' },
  { id: 2, name: '订单金额异常', type: 'ORDER', level: '高', condition: '单笔订单金额超过正常值3倍', action: '拦截阻止', triggerCount: 23, status: 'ENABLE', createTime: '2026-04-01 10:00:00' },
  { id: 3, name: '频繁退单检测', type: 'ORDER', level: '高', condition: '同一用户24小时内退单超过3次', action: '冻结账号', triggerCount: 8, status: 'ENABLE', createTime: '2026-04-01 10:00:00' },
  { id: 4, name: '账号异常登录', type: 'ACCOUNT', level: '高', condition: '同一账号异地登录间隔小于10分钟', action: '冻结账号', triggerCount: 45, status: 'ENABLE', createTime: '2026-04-01 10:00:00' },
  { id: 5, name: '设备故障频发', type: 'DEVICE', level: '低', condition: '设备7天内故障超过5次', action: '告警通知', triggerCount: 12, status: 'DISABLE', createTime: '2026-04-01 10:00:00' },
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

const getTypeColor = (type) => ({ DEVICE: 'blue', ORDER: 'orange', ACCOUNT: 'purple' }[type] || 'default')
const getTypeText = (type) => ({ DEVICE: '设备风控', ORDER: '订单风控', ACCOUNT: '账号风控' }[type] || type)
const getLevelColor = (level) => ({ 高: 'red', 中: 'orange', 低: 'green' }[level] || 'default')

const handleSearch = () => message.info('搜索功能')
const handleReset = () => {
  searchForm.name = ''
  searchForm.type = undefined
  searchForm.status = undefined
}
const handleCreate = () => {
  currentRule.value = null
  Object.assign(formData, { name: '', type: undefined, level: '', condition: '', action: '', description: '' })
  formVisible.value = true
}
const handleEdit = (record) => {
  currentRule.value = record
  Object.assign(formData, { ...record })
  formVisible.value = true
}
const handleToggleStatus = (record, checked) => {
  message.success(`规则 "${record.name}" 已${checked ? '启用' : '禁用'}`)
}
const handleViewLog = (record) => message.info(`查看 ${record.name} 日志`)
const handleDelete = (record) => {
  Modal.confirm({
    title: '删除规则',
    content: `确定要删除规则 "${record.name}" 吗？`,
    onOk() {
      message.success('删除成功')
    },
  })
}
const handleSubmit = () => {
  if (!formData.name || !formData.type || !formData.level || !formData.condition) {
    message.warning('请填写完整信息')
    return
  }
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    formVisible.value = false
    message.success(currentRule.value ? '编辑成功' : '新增成功')
  }, 1000)
}
</script>

<style scoped>
.text-danger {
  color: #ff4d4f;
}
.mb-4 {
  margin-bottom: 16px;
}
</style>
