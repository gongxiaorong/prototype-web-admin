<template>
  <div class="page-container">
    <a-card :bordered="false">
      <a-tabs v-model:activeKey="activeTab" :items="tabs" />
    </a-card>

    <a-card title="品牌数据总览" v-if="activeTab === 'overview'" :bordered="false">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-statistic title="加盟商数量" :value="brandStats.franchiseCount" suffix="个" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="门店数量" :value="brandStats.storeCount" suffix="家" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="换电站数量" :value="brandStats.stationCount" suffix="个" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="电池总数" :value="brandStats.batteryCount" suffix="块" />
        </a-col>
      </a-row>
      <a-row :gutter="16" class="mt-4">
        <a-col :span="6">
          <a-statistic title="用户数量" :value="brandStats.userCount" suffix="人" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="本月换电次数" :value="brandStats.monthlySwaps" suffix="次" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="本月订单金额" :value="brandStats.monthlyRevenue" prefix="¥" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="电池联动异常率" :value="brandStats.batteryErrorRate" suffix="%" />
        </a-col>
      </a-row>
    </a-card>

    <a-card title="加盟商数据排行" v-if="activeTab === 'franchise'" :bordered="false">
      <a-table
        :columns="franchiseColumns"
        :data-source="franchiseList"
        :pagination="false"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'revenue'">
            ¥{{ record.revenue }}
          </template>
          <template v-if="column.key === 'batteryErrorRate'">
            <a-tag :color="record.batteryErrorRate > 5 ? 'red' : 'green'">{{ record.batteryErrorRate }}%</a-tag>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-card title="电池联动状态监控" v-if="activeTab === 'battery'" :bordered="false">
      <a-row :gutter="16">
        <a-col :span="8">
          <a-card title="电池状态分布" :bordered="false">
            <a-progress :percent="batteryStatus.normal" status="success" />
            <div class="mt-2">正常: {{ batteryStatus.normal }}%</div>
            <a-progress :percent="batteryStatus.warning" status="warning" />
            <div class="mt-2">预警: {{ batteryStatus.warning }}%</div>
            <a-progress :percent="batteryStatus.error" status="error" />
            <div class="mt-2">异常: {{ batteryStatus.error }}%</div>
          </a-card>
        </a-col>
        <a-col :span="16">
          <a-card title="异常预警列表" :bordered="false">
            <a-table
              :columns="batteryAlertColumns"
              :data-source="batteryAlerts"
              :pagination="false"
              row-key="id"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'level'">
                  <a-tag :color="record.level === 'high' ? 'red' : record.level === 'medium' ? 'orange' : 'blue'">
                    {{ record.level === 'high' ? '高' : record.level === 'medium' ? '中' : '低' }}
                  </a-tag>
                </template>
                <template v-if="column.key === 'action'">
                  <a-button size="small" @click="handleResolve(record)">处理</a-button>
                </template>
              </template>
            </a-table>
          </a-card>
        </a-col>
      </a-row>
    </a-card>

    <a-card title="操作日志" v-if="activeTab === 'logs'" :bordered="false">
      <a-row :gutter="16" class="mb-4">
        <a-col :span="8">
          <a-form-item label="操作类型">
            <a-select v-model:value="searchForm.type" placeholder="请选择">
              <a-select-option value="create">新增</a-select-option>
              <a-select-option value="edit">编辑</a-select-option>
              <a-select-option value="delete">删除</a-select-option>
              <a-select-option value="login">登录</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="8">
          <a-form-item label="操作时间">
            <a-range-picker v-model:value="searchForm.dateRange" />
          </a-form-item>
        </a-col>
        <a-col :span="8">
          <a-form-item>
            <a-button type="primary" @click="handleSearch">搜索</a-button>
          </a-form-item>
        </a-col>
      </a-row>
      <a-table
        :columns="logColumns"
        :data-source="operationLogs"
        :pagination="pagination"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="getTypeColor(record.type)">{{ getTypeText(record.type) }}</a-tag>
          </template>
          <template v-if="column.key === 'time'">
            {{ record.time }}
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const activeTab = ref('overview')

const tabs = [
  { key: 'overview', label: '数据总览' },
  { key: 'franchise', label: '加盟商排行' },
  { key: 'battery', label: '电池联动监控' },
  { key: 'logs', label: '操作日志' },
]

const brandStats = reactive({
  franchiseCount: 15,
  storeCount: 89,
  stationCount: 256,
  batteryCount: 2340,
  userCount: 12560,
  monthlySwaps: 35680,
  monthlyRevenue: 1285600,
  batteryErrorRate: 2.3,
})

const franchiseList = ref([
  { id: 1, name: '城市驿站', storeCount: 8, stationCount: 24, revenue: 285000, batteryErrorRate: 1.2 },
  { id: 2, name: '快换服务', storeCount: 12, stationCount: 36, revenue: 420000, batteryErrorRate: 2.5 },
  { id: 3, name: '新电驿站', storeCount: 5, stationCount: 15, revenue: 156000, batteryErrorRate: 3.8 },
  { id: 4, name: '速换达', storeCount: 6, stationCount: 18, revenue: 198000, batteryErrorRate: 0.8 },
  { id: 5, name: '动力驿站', storeCount: 4, stationCount: 12, revenue: 126600, batteryErrorRate: 4.2 },
])

const franchiseColumns = [
  { title: '加盟商名称', dataIndex: 'name', key: 'name' },
  { title: '门店数', dataIndex: 'storeCount', key: 'storeCount' },
  { title: '换电站数', dataIndex: 'stationCount', key: 'stationCount' },
  { title: '本月营收', dataIndex: 'revenue', key: 'revenue' },
  { title: '电池异常率', dataIndex: 'batteryErrorRate', key: 'batteryErrorRate' },
]

const batteryStatus = reactive({
  normal: 85,
  warning: 10,
  error: 5,
})

const batteryAlerts = ref([
  { id: 1, batteryNo: 'BT2026001', station: '科技园站', level: 'high', message: '电池电压异常，低于安全阈值', time: '2026-04-30 10:30:00' },
  { id: 2, batteryNo: 'BT2026002', station: '国贸站', level: 'medium', message: '电池温度偏高，请注意散热', time: '2026-04-30 10:25:00' },
  { id: 3, batteryNo: 'BT2026003', station: '中关村站', level: 'low', message: '电池循环次数接近上限', time: '2026-04-30 10:20:00' },
  { id: 4, batteryNo: 'BT2026004', station: '朝阳门店', level: 'high', message: '换电柜与电池联动失败', time: '2026-04-30 10:15:00' },
])

const batteryAlertColumns = [
  { title: '电池编号', dataIndex: 'batteryNo', key: 'batteryNo' },
  { title: '所属站点', dataIndex: 'station', key: 'station' },
  { title: '预警级别', dataIndex: 'level', key: 'level' },
  { title: '预警信息', dataIndex: 'message', key: 'message' },
  { title: '时间', dataIndex: 'time', key: 'time' },
  { title: '操作', key: 'action' },
]

const searchForm = reactive({
  type: undefined,
  dateRange: [],
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 50,
})

const operationLogs = ref([
  { id: 1, operator: 'admin', type: 'login', target: '系统', detail: '登录系统', time: '2026-04-30 10:30:00' },
  { id: 2, operator: '运营专员', type: 'edit', target: '加盟商', detail: '编辑加盟商"城市驿站"信息', time: '2026-04-30 10:25:00' },
  { id: 3, operator: '运营专员', type: 'create', target: '套餐', detail: '新增套餐"月卡Pro"', time: '2026-04-30 10:20:00' },
  { id: 4, operator: '财务专员', type: 'edit', target: '结算', detail: '确认结算单JS20260430001', time: '2026-04-30 10:15:00' },
  { id: 5, operator: 'admin', type: 'delete', target: '账号', detail: '删除子账号"test001"', time: '2026-04-30 10:10:00' },
])

const logColumns = [
  { title: '操作人', dataIndex: 'operator', key: 'operator' },
  { title: '操作类型', dataIndex: 'type', key: 'type' },
  { title: '操作对象', dataIndex: 'target', key: 'target' },
  { title: '操作详情', dataIndex: 'detail', key: 'detail' },
  { title: '操作时间', dataIndex: 'time', key: 'time' },
]

const getTypeColor = (type) => {
  const colors = {
    create: 'green',
    edit: 'blue',
    delete: 'red',
    login: 'gray',
  }
  return colors[type] || 'default'
}

const getTypeText = (type) => {
  const texts = {
    create: '新增',
    edit: '编辑',
    delete: '删除',
    login: '登录',
  }
  return texts[type] || type
}

const handleSearch = () => {
  message.info('搜索功能')
}

const handleResolve = (record) => {
  message.success(`已处理电池预警 ${record.batteryNo}`)
}
</script>