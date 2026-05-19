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
        <a-card title="换电站分布" :bordered="false" class="mb-4">
          <template #extra>
            <a-button type="link" size="small" @click="handleViewStationDetail">查看详情</a-button>
          </template>
          <a-table
            :columns="stationDistColumns"
            :data-source="stationDistribution"
            :pagination="false"
            size="small"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'stationName'">
                <a-badge :status="record.color" :text="record.stationName" />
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
        <a-card title="换电站运营排行" :bordered="false">
          <template #extra>
            <a-button type="link" size="small" @click="handleViewStationRanking">查看详情</a-button>
          </template>
          <a-table
            :columns="stationRankingColumns"
            :data-source="stationRanking"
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
        <a-card title="最新动态" :bordered="false">
          <template #extra>
            <a-button type="link" size="small" @click="handleViewAllActivity">查看全部</a-button>
          </template>
          <a-table
            :columns="activityColumns"
            :data-source="recentActivity"
            :pagination="false"
            size="small"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'type'">
                <a-tag :color="record.type === '里程碑' ? 'cyan' : record.type === '运营' ? 'blue' : 'green'">
                  {{ record.type }}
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
} from '@ant-design/icons-vue'

const orderDateRange = ref([])
const orderTimeType = ref('day')
const deviceType = ref('cabinet')

const stats = ref([
  {
    label: '换电站数量',
    value: 24,
    trend: 12.5,
    icon: EnvironmentOutlined,
    bgColor: 'rgba(24, 144, 255, 0.1)',
  },
  {
    label: '用户总数',
    value: '1,256',
    trend: 23.1,
    icon: TeamOutlined,
    bgColor: 'rgba(82, 196, 26, 0.1)',
  },
  {
    label: '今日订单',
    value: '345',
    trend: -3.2,
    icon: ThunderboltOutlined,
    bgColor: 'rgba(250, 173, 20, 0.1)',
  },
  {
    label: '本月营收',
    value: '¥89,234',
    trend: 18.6,
    icon: DollarOutlined,
    bgColor: 'rgba(255, 77, 79, 0.1)',
  },
  {
    label: '活跃电池',
    value: '156',
    trend: 6.8,
    icon: ThunderboltOutlined,
    bgColor: 'rgba(47, 84, 235, 0.1)',
  },
  {
    label: '可用电池',
    value: '89',
    trend: -2.3,
    icon: ShopOutlined,
    bgColor: 'rgba(255, 192, 105, 0.1)',
  },
  {
    label: '充电中电池',
    value: '67',
    trend: 4.5,
    icon: ThunderboltOutlined,
    bgColor: 'rgba(82, 196, 26, 0.1)',
  },
  {
    label: '在线换电柜',
    value: '22',
    trend: 5.2,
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
  { date: '2026-04-24', orderCount: 285, amount: 3215, swapCount: 712, newUser: 8 },
  { date: '2026-04-25', orderCount: 301, amount: 3396, swapCount: 753, newUser: 10 },
  { date: '2026-04-26', orderCount: 315, amount: 3558, swapCount: 789, newUser: 12 },
  { date: '2026-04-27', orderCount: 268, amount: 3028, swapCount: 672, newUser: 7 },
  { date: '2026-04-28', orderCount: 325, amount: 3668, swapCount: 814, newUser: 13 },
  { date: '2026-04-29', orderCount: 338, amount: 3816, swapCount: 847, newUser: 14 },
  { date: '2026-04-30', orderCount: 345, amount: 3896, swapCount: 864, newUser: 15 },
])

const stationDistColumns = [
  { title: '换电站', dataIndex: 'stationName', key: 'stationName', width: 120 },
  { title: '占比', dataIndex: 'percentage', key: 'percentage', width: 100 },
  { title: '订单数', dataIndex: 'orderCount', key: 'orderCount', width: 80 },
]

const stationDistribution = ref([
  { stationName: '国贸站', orderCount: 1256, percentage: 35, color: '#1890ff' },
  { stationName: '中关村站', orderCount: 986, percentage: 27, color: '#52c41a' },
  { stationName: '望京站', orderCount: 723, percentage: 20, color: '#faad14' },
  { stationName: '其他', orderCount: 645, percentage: 18, color: '#8c8c8c' },
])

const deviceStatusStats = ref([
  { label: '在线', value: 22, percent: 91.7, color: '#52c41a' },
  { label: '离线', value: 1, percent: 4.2, color: '#faad14' },
  { label: '故障', value: 1, percent: 4.2, color: '#ff4d4f' },
])

const handleDeviceTypeChange = () => {
  if (deviceType.value === 'cabinet') {
    deviceStatusStats.value = [
      { label: '在线', value: 22, percent: 91.7, color: '#52c41a' },
      { label: '离线', value: 1, percent: 4.2, color: '#faad14' },
      { label: '故障', value: 1, percent: 4.2, color: '#ff4d4f' },
    ]
  } else {
    deviceStatusStats.value = [
      { label: '在线', value: 156, percent: 88, color: '#52c41a' },
      { label: '离线', value: 18, percent: 10, color: '#faad14' },
      { label: '故障', value: 4, percent: 2, color: '#ff4d4f' },
    ]
  }
}

const stationRankingColumns = [
  { title: '排名', dataIndex: 'rank', key: 'rank', width: 60 },
  { title: '换电站', dataIndex: 'station', key: 'station', width: 120 },
  { title: '订单数', dataIndex: 'orderCount', key: 'orderCount', width: 100 },
  { title: '营收', dataIndex: 'revenue', key: 'revenue', width: 120 },
]

const stationRanking = ref([
  { rank: 1, station: '国贸站', orderCount: 125, revenue: 1256 },
  { rank: 2, station: '中关村站', orderCount: 118, revenue: 1189 },
  { rank: 3, station: '望京站', orderCount: 98, revenue: 986 },
  { rank: 4, station: '三里屯站', orderCount: 85, revenue: 856 },
  { rank: 5, station: '五道口站', orderCount: 72, revenue: 723 },
])

const getRankBadge = (rank) => {
  if (rank <= 3) return 'error'
  return 'default'
}

const activityColumns = [
  { title: '时间', dataIndex: 'time', key: 'time', width: 150 },
  { title: '内容', dataIndex: 'content', key: 'content' },
  { title: '类型', dataIndex: 'type', key: 'type', width: 80 },
]

const recentActivity = ref([
  { time: '2026-04-30 16:30', content: '新用户注册成功', type: '系统' },
  { time: '2026-04-30 15:20', content: '国贸站电池补满', type: '运营' },
  { time: '2026-04-30 14:15', content: '新套餐「月卡Pro」上线', type: '运营' },
  { time: '2026-04-30 13:00', content: '用户订单量突破1000', type: '里程碑' },
])

const announcements = ref([
  { type: 'IMPORTANT', title: '系统升级通知', content: '平台将于5月1日凌晨2:00-6:00进行系统升级...', time: '2026-04-30 10:00' },
  { type: 'NORMAL', title: '新功能上线', content: '换电柜批量导入功能已上线，欢迎使用...', time: '2026-04-28 14:30' },
  { type: 'NORMAL', title: '运营规范提醒', content: '请各站注意规范用户服务流程...', time: '2026-04-25 09:00' },
])

const handleOrderDateChange = () => {}
const handleViewStationDetail = () => {}
const handleViewDeviceDetail = () => {}
const handleViewStationRanking = () => {}
const handleViewAllActivity = () => {}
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
