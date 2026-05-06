<template>
  <div class="dashboard-container p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="12" :md="6" v-for="(stat, index) in stats" :key="index">
        <a-card hoverable class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" :style="{ backgroundColor: stat.bgColor }">
              <component :is="stat.icon" />
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </div>
            <div class="stat-trend" :class="stat.trend > 0 ? 'up' : 'down'">
              <span>{{ stat.trend > 0 ? '+' : '' }}{{ stat.trend }}%</span>
              <span class="trend-text">较上周</span>
            </div>
          </div>
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :lg="16">
        <a-card title="订单趋势" :bordered="false">
          <template #extra>
            <a-space>
              <a-range-picker v-model:value="orderDateRange" @change="handleOrderDateChange" />
              <a-select v-model:value="orderTimeType" style="width: 100px" @change="handleOrderDateChange">
                <a-select-option value="day">按日</a-select-option>
                <a-select-option value="week">按周</a-select-option>
                <a-select-option value="month">按月</a-select-option>
              </a-select>
            </a-space>
          </template>
          <div class="chart-container">
            <a-table
              :columns="orderTrendColumns"
              :data-source="orderTrendData"
              :pagination="false"
              size="small"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'orderCount'">
                  <span class="text-primary">{{ record.orderCount }}</span>
                </template>
                <template v-if="column.key === 'amount'">
                  <span class="text-success">¥{{ record.amount.toLocaleString() }}</span>
                </template>
              </template>
            </a-table>
          </div>
        </a-card>
      </a-col>
      <a-col :xs="24" :lg="8">
        <a-card title="品牌分布" :bordered="false" class="mb-4">
          <template #extra>
            <a-button type="link" size="small" @click="handleViewBrandDetail">查看详情</a-button>
          </template>
          <a-table
            :columns="brandDistColumns"
            :data-source="brandDistribution"
            :pagination="false"
            size="small"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'brandName'">
                <a-badge :status="record.color" :text="record.brandName" />
              </template>
              <template v-if="column.key === 'percentage'">
                <a-progress :percent="record.percentage" :stroke-color="record.color" size="small" :showInfo="false" />
              </template>
            </template>
          </a-table>
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :lg="12">
        <a-card title="设备状态概览" :bordered="false">
          <template #extra>
            <a-space>
              <a-select v-model:value="deviceType" style="width: 100px" @change="handleDeviceTypeChange">
                <a-select-option value="cabinet">换电柜</a-select-option>
                <a-select-option value="battery">电池</a-select-option>
              </a-select>
              <a-button type="link" size="small" @click="handleViewDeviceDetail">查看详情</a-button>
            </a-space>
          </template>
          <a-row :gutter="16">
            <a-col :span="8" v-for="(item, index) in deviceStatusStats" :key="index">
              <div class="device-stat-item">
                <div class="device-stat-value" :style="{ color: item.color }">{{ item.value }}</div>
                <div class="device-stat-label">{{ item.label }}</div>
                <a-progress
                  :percent="item.percent"
                  :stroke-color="item.color"
                  :show-info="false"
                  size="small"
                />
              </div>
            </a-col>
          </a-row>
        </a-card>
      </a-col>
      <a-col :xs="24" :lg="12">
        <a-card title="城市运营排行" :bordered="false">
          <template #extra>
            <a-button type="link" size="small" @click="handleViewCityRanking">查看详情</a-button>
          </template>
          <a-table
            :columns="cityRankingColumns"
            :data-source="cityRanking"
            :pagination="false"
            size="small"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'rank'">
                <a-badge :status="getRankBadge(record.rank)" />
              </template>
              <template v-if="column.key === 'orderCount'">
                <span class="text-primary">{{ record.orderCount }}</span>
              </template>
              <template v-if="column.key === 'revenue'">
                <span class="text-success">¥{{ record.revenue.toLocaleString() }}</span>
              </template>
            </template>
          </a-table>
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="16">
      <a-col :xs="24" :lg="12">
        <a-card title="最新加盟商入驻" :bordered="false">
          <template #extra>
            <a-button type="link" size="small" @click="handleViewFranchiseList">查看全部</a-button>
          </template>
          <a-table
            :columns="franchiseColumns"
            :data-source="recentFranchise"
            :pagination="false"
            size="small"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'status'">
                <a-tag :color="record.status === 'ENABLE' ? 'green' : 'orange'">
                  {{ record.status === 'ENABLE' ? '已启用' : '待启用' }}
                </a-tag>
              </template>
            </template>
          </a-table>
        </a-card>
      </a-col>
      <a-col :xs="24" :lg="12">
        <a-card title="系统公告" :bordered="false">
          <template #extra>
            <a-button type="link" size="small" @click="handleViewAnnouncement">查看全部</a-button>
          </template>
          <a-list :data-source="announcements" size="small">
            <template #renderItem="{ item }">
              <a-list-item>
                <a-list-item-meta>
                  <template #title>
                    <a-space>
                      <a-tag v-if="item.type === 'IMPORTANT'" color="red">重要</a-tag>
                      <a-tag v-if="item.type === 'NORMAL'" color="blue">通知</a-tag>
                      <span>{{ item.title }}</span>
                    </a-space>
                  </template>
                  <template #description>
                    <span class="announcement-desc">{{ item.content }}</span>
                    <span class="announcement-time">{{ item.time }}</span>
                  </template>
                </a-list-item-meta>
              </a-list-item>
            </template>
          </a-list>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup>
import { ref, h } from 'vue'
import {
  ShopOutlined,
  TeamOutlined,
  EnvironmentOutlined,
  ThunderboltOutlined,
  DollarOutlined,
  BatteryOutlined,
} from '@ant-design/icons-vue'

const orderDateRange = ref([])
const orderTimeType = ref('day')
const deviceType = ref('cabinet')

const stats = ref([
  {
    label: '品牌数量',
    value: 15,
    trend: 5.2,
    icon: ShopOutlined,
    bgColor: 'rgba(24, 144, 255, 0.1)',
  },
  {
    label: '加盟商数量',
    value: 89,
    trend: 12.5,
    icon: TeamOutlined,
    bgColor: 'rgba(82, 196, 26, 0.1)',
  },
  {
    label: '换电站数量',
    value: 1024,
    trend: 15.7,
    icon: EnvironmentOutlined,
    bgColor: 'rgba(250, 173, 20, 0.1)',
  },
  {
    label: '今日订单',
    value: '12,345',
    trend: -3.2,
    icon: ThunderboltOutlined,
    bgColor: 'rgba(255, 77, 79, 0.1)',
  },
  {
    label: '用户总数',
    value: '56,892',
    trend: 23.1,
    icon: TeamOutlined,
    bgColor: 'rgba(47, 84, 235, 0.1)',
  },
  {
    label: '本月营收',
    value: '¥892,345',
    trend: 18.6,
    icon: DollarOutlined,
    bgColor: 'rgba(255, 192, 105, 0.1)',
  },
  {
    label: '活跃电池',
    value: '8,526',
    trend: 6.8,
    icon: BatteryOutlined,
    bgColor: 'rgba(82, 196, 26, 0.1)',
  },
  {
    label: '在线换电柜',
    value: '956',
    trend: 8.3,
    icon: EnvironmentOutlined,
    bgColor: 'rgba(24, 144, 255, 0.1)',
  },
])

const orderTrendColumns = [
  { title: '时间', dataIndex: 'date', key: 'date', width: 120 },
  { title: '订单数', dataIndex: 'orderCount', key: 'orderCount', width: 100 },
  { title: '订单金额', dataIndex: 'amount', key: 'amount', width: 120 },
  { title: '换电次数', dataIndex: 'swapCount', key: 'swapCount', width: 100 },
  { title: '新增用户', dataIndex: 'newUser', key: 'newUser', width: 100 },
]

const orderTrendData = ref([
  { date: '2026-04-24', orderCount: 11520, amount: 125680, swapCount: 28560, newUser: 856 },
  { date: '2026-04-25', orderCount: 11890, amount: 129520, swapCount: 29240, newUser: 924 },
  { date: '2026-04-26', orderCount: 12150, amount: 132180, swapCount: 29870, newUser: 1024 },
  { date: '2026-04-27', orderCount: 10580, amount: 115260, swapCount: 26040, newUser: 768 },
  { date: '2026-04-28', orderCount: 12345, amount: 134560, swapCount: 30380, newUser: 1156 },
  { date: '2026-04-29', orderCount: 12980, amount: 141520, swapCount: 31920, newUser: 1280 },
  { date: '2026-04-30', orderCount: 13420, amount: 146280, swapCount: 33010, newUser: 1395 },
])

const brandDistColumns = [
  { title: '品牌', dataIndex: 'brandName', key: 'brandName', width: 120 },
  { title: '占比', dataIndex: 'percentage', key: 'percentage', width: 100 },
  { title: '订单数', dataIndex: 'orderCount', key: 'orderCount', width: 80 },
]

const brandDistribution = ref([
  { brandName: '速换宝', orderCount: 45600, percentage: 35, color: '#1890ff' },
  { brandName: '易换电', orderCount: 32800, percentage: 25, color: '#52c41a' },
  { brandName: '快换通', orderCount: 26240, percentage: 20, color: '#faad14' },
  { brandName: '其他', orderCount: 25560, percentage: 20, color: '#8c8c8c' },
])

const deviceStatusStats = ref([
  { label: '在线', value: 956, percent: 85, color: '#52c41a' },
  { label: '离线', value: 45, percent: 4, color: '#faad14' },
  { label: '故障', value: 23, percent: 2, color: '#ff4d4f' },
])

const handleDeviceTypeChange = () => {
  if (deviceType.value === 'cabinet') {
    deviceStatusStats.value = [
      { label: '在线', value: 956, percent: 85, color: '#52c41a' },
      { label: '离线', value: 45, percent: 4, color: '#faad14' },
      { label: '故障', value: 23, percent: 2, color: '#ff4d4f' },
    ]
  } else {
    deviceStatusStats.value = [
      { label: '在线', value: 8526, percent: 78, color: '#52c41a' },
      { label: '离线', value: 1256, percent: 12, color: '#faad14' },
      { label: '故障', value: 156, percent: 2, color: '#ff4d4f' },
    ]
  }
}

const cityRankingColumns = [
  { title: '排名', dataIndex: 'rank', key: 'rank', width: 60 },
  { title: '城市', dataIndex: 'city', key: 'city', width: 100 },
  { title: '订单数', dataIndex: 'orderCount', key: 'orderCount', width: 100 },
  { title: '营收', dataIndex: 'revenue', key: 'revenue', width: 120 },
]

const cityRanking = ref([
  { rank: 1, city: '北京市', orderCount: 45600, revenue: 456000 },
  { rank: 2, city: '上海市', orderCount: 42800, revenue: 428000 },
  { rank: 3, city: '广州市', orderCount: 38500, revenue: 385000 },
  { rank: 4, city: '深圳市', orderCount: 35600, revenue: 356000 },
  { rank: 5, city: '杭州市', orderCount: 28900, revenue: 289000 },
])

const getRankBadge = (rank) => {
  if (rank <= 3) return 'error'
  return 'default'
}

const franchiseColumns = [
  { title: '加盟商名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '所属品牌', dataIndex: 'brand', key: 'brand', width: 100 },
  { title: '城市', dataIndex: 'city', key: 'city', width: 100 },
  { title: '入驻时间', dataIndex: 'createTime', key: 'createTime', width: 150 },
  { title: '状态', key: 'status', width: 80 },
]

const recentFranchise = ref([
  { name: '新能源驿站', brand: '速换宝', city: '北京市', createTime: '2026-04-30 16:30', status: 'ENABLE' },
  { name: '城市换电中心', brand: '易换电', city: '上海市', createTime: '2026-04-29 14:20', status: 'ENABLE' },
  { name: '绿色出行站', brand: '快换通', city: '广州市', createTime: '2026-04-28 10:15', status: 'ENABLE' },
  { name: '快充服务点', brand: '速换宝', city: '深圳市', createTime: '2026-04-27 09:00', status: 'DISABLE' },
])

const announcements = ref([
  { type: 'IMPORTANT', title: '系统升级通知', content: '平台将于5月1日凌晨2:00-6:00进行系统升级...', time: '2026-04-30 10:00' },
  { type: 'NORMAL', title: '新功能上线', content: '换电柜批量导入功能已上线，欢迎使用...', time: '2026-04-28 14:30' },
  { type: 'NORMAL', title: '运营规范提醒', content: '请各品牌注意规范加盟商入驻审核流程...', time: '2026-04-25 09:00' },
])

const handleOrderDateChange = () => {}
const handleViewBrandDetail = () => {}
const handleViewDeviceDetail = () => {}
const handleViewCityRanking = () => {}
const handleViewFranchiseList = () => {}
const handleViewAnnouncement = () => {}
</script>

<style scoped>
.stat-card {
  height: 120px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #1890ff;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  line-height: 1.2;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-top: 4px;
}

.stat-trend {
  text-align: right;
}

.stat-trend .trend-text {
  display: block;
  font-size: 12px;
  color: #999;
}

.stat-trend.up {
  color: #52c41a;
}

.stat-trend.down {
  color: #ff4d4f;
}

.chart-container {
  min-height: 200px;
}

.device-stat-item {
  text-align: center;
  padding: 16px 8px;
}

.device-stat-value {
  font-size: 28px;
  font-weight: 600;
  line-height: 1.2;
}

.device-stat-label {
  font-size: 14px;
  color: #666;
  margin: 8px 0;
}

.text-primary {
  color: #1890ff;
  font-weight: 500;
}

.text-success {
  color: #52c41a;
  font-weight: 500;
}

.announcement-desc {
  display: block;
  color: #666;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 200px;
}

.announcement-time {
  display: block;
  color: #999;
  font-size: 12px;
  margin-top: 4px;
}

:deep(.ant-card-head) {
  min-height: 48px;
  border-bottom: 1px solid #f0f0f0;
}

:deep(.ant-card-head-title) {
  font-weight: 600;
}

.mb-4 {
  margin-bottom: 16px;
}
</style>
