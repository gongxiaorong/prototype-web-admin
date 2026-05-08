<template>
  <div class="page-container p-5">
    <a-card :bordered="false" class="mb-4">
      <a-form layout="inline" :model="searchForm">
        <a-row :gutter="16" style="width: 100%">
          <a-col :span="6">
            <a-form-item label="操作人">
              <a-input v-model:value="searchForm.operator" placeholder="请输入操作人" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="操作类型">
              <a-select v-model:value="searchForm.actionType" placeholder="请选择类型" allow-clear>
                <a-select-option value="CREATE">新增</a-select-option>
                <a-select-option value="UPDATE">修改</a-select-option>
                <a-select-option value="DELETE">删除</a-select-option>
                <a-select-option value="LOGIN">登录</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="操作时间">
              <a-range-picker v-model:value="searchForm.dateRange" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="4">
            <a-form-item>
              <a-space>
                <a-button type="primary" @click="handleSearch">搜索</a-button>
                <a-button @click="handleReset">重置</a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-row :gutter="16" class="mb-4">
      <a-col :span="8">
        <a-card hoverable>
          <a-statistic title="今日操作日志" :value="stats.todayLogs" />
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card hoverable>
          <a-statistic title="本月操作日志" :value="stats.monthLogs" />
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card hoverable>
          <a-statistic title="日志保留天数" :value="stats.retentionDays" suffix="天" />
        </a-card>
      </a-col>
    </a-row>

    <a-card :bordered="false">
      <template #title>
        <a-space>
          <span>操作日志列表</span>
          <a-divider type="vertical" />
          <a-button type="link" size="small" @click="handleExport">导出</a-button>
        </a-space>
      </template>

      <a-table
        :columns="columns"
        :data-source="logList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1500 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'actionType'">
            <a-tag :color="getActionColor(record.actionType)">{{ getActionText(record.actionType) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'detail'">
            <a-tooltip>
              <template #title>{{ record.detail }}</template>
              <span class="ellipsis-text">{{ record.detail }}</span>
            </a-tooltip>
          </template>
          <template v-else-if="column.key === 'action'">
            <a @click="handleViewDetail(record)">详情</a>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="日志详情" v-model:visible="detailVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentLog">
        <a-descriptions-item label="日志编号" :span="2">{{ currentLog.logNo }}</a-descriptions-item>
        <a-descriptions-item label="操作人">{{ currentLog.operator }}</a-descriptions-item>
        <a-descriptions-item label="操作账号">{{ currentLog.account }}</a-descriptions-item>
        <a-descriptions-item label="操作类型">
          <a-tag :color="getActionColor(currentLog.actionType)">{{ getActionText(currentLog.actionType) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="操作模块">{{ currentLog.module }}</a-descriptions-item>
        <a-descriptions-item label="操作IP">{{ currentLog.ip }}</a-descriptions-item>
        <a-descriptions-item label="操作设备">{{ currentLog.device }}</a-descriptions-item>
        <a-descriptions-item label="操作时间">{{ currentLog.createTime }}</a-descriptions-item>
        <a-descriptions-item label="操作详情" :span="2">{{ currentLog.detail }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const loading = ref(false)
const detailVisible = ref(false)
const currentLog = ref(null)

const searchForm = reactive({
  operator: '',
  actionType: undefined,
  dateRange: null,
})

const stats = ref({
  todayLogs: 1256,
  monthLogs: 56892,
  retentionDays: 180,
})

const columns = [
  { title: '日志编号', dataIndex: 'logNo', key: 'logNo', width: 160, fixed: 'left' },
  { title: '操作人', dataIndex: 'operator', key: 'operator', width: 100 },
  { title: '操作账号', dataIndex: 'account', key: 'account', width: 150 },
  { title: '操作类型', dataIndex: 'actionType', key: 'actionType', width: 80 },
  { title: '操作模块', dataIndex: 'module', key: 'module', width: 120 },
  { title: '操作详情', dataIndex: 'detail', key: 'detail', width: 300 },
  { title: '操作IP', dataIndex: 'ip', key: 'ip', width: 120 },
  { title: '操作时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' },
]

const logList = ref([
  { id: 1, logNo: 'LOG202605070001', operator: '管理员', account: 'admin@platform.com', actionType: 'CREATE', module: '品牌管理', detail: '新增品牌"速换宝"，注册资本1000万元', ip: '192.168.1.100', device: 'Chrome/120.0', createTime: '2026-05-07 10:30:00' },
  { id: 2, logNo: 'LOG202605070002', operator: '运营专员', account: 'operator@platform.com', actionType: 'UPDATE', module: '设备管理', detail: '修改设备CAB123456状态从离线到在线', ip: '192.168.1.101', device: 'Chrome/120.0', createTime: '2026-05-07 10:25:00' },
  { id: 3, logNo: 'LOG202605070003', operator: '财务专员', account: 'finance@platform.com', actionType: 'UPDATE', module: '财务管理', detail: '审核提现申请TX20260507001，金额50000元，通过', ip: '192.168.1.102', device: 'Firefox/121.0', createTime: '2026-05-07 10:20:00' },
  { id: 4, logNo: 'LOG202605070004', operator: '管理员', account: 'admin@platform.com', actionType: 'DELETE', module: '风控规则', detail: '删除风控规则"设备故障频发"', ip: '192.168.1.100', device: 'Chrome/120.0', createTime: '2026-05-07 10:15:00' },
  { id: 5, logNo: 'LOG202605070005', operator: '风控专员', account: 'risk@platform.com', actionType: 'LOGIN', module: '系统登录', detail: '登录成功', ip: '192.168.1.103', device: 'Safari/17.0', createTime: '2026-05-07 10:10:00' },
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

const getActionColor = (type) => ({ CREATE: 'green', UPDATE: 'blue', DELETE: 'red', LOGIN: 'purple' }[type] || 'default')
const getActionText = (type) => ({ CREATE: '新增', UPDATE: '修改', DELETE: '删除', LOGIN: '登录' }[type] || type)

const handleSearch = () => message.info('搜索功能')
const handleReset = () => {
  searchForm.operator = ''
  searchForm.actionType = undefined
  searchForm.dateRange = null
}
const handleExport = () => message.success('导出成功')
const handleViewDetail = (record) => { currentLog.value = record; detailVisible.value = true }
</script>

<style scoped>
.ellipsis-text {
  display: inline-block;
  max-width: 280px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mb-4 {
  margin-bottom: 16px;
}
</style>
