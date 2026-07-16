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
        <a-card title="加盟商分布" :bordered="false" class="mb-4">
          <template #extra>
            <a-button type="link" size="small" @click="handleViewFranchiseDetail">查看详情</a-button>
          </template>
          <a-table
            :columns="franchiseDistColumns"
            :data-source="franchiseDistribution"
            :pagination="false"
            size="small"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'franchiseName'">
                <a-badge :status="record.color" :text="record.franchiseName" />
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
        <a-card title="最新换电站入驻" :bordered="false">
          <template #extra>
            <a-button type="link" size="small" @click="handleViewStationList">查看全部</a-button>
          </template>
          <a-table
            :columns="stationColumns"
            :data-source="recentStation"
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
} from '@ant-design/icons-vue'

const orderDateRange = ref([])
const orderTimeType = ref('day')
const deviceType = ref('cabinet')

const stats = ref([
  {
    label: '加盟商数量',
    value: 89,
    trend: 12.5,
    icon: TeamOutlined,
    bgColor: 'rgba(24, 144, 255, 0.1)',
  },
  {
    label: '换电站数量',
    value: 256,
    trend: 8.3,
    icon: EnvironmentOutlined,
    bgColor: 'rgba(82, 196, 26, 0.1)',
  },
  {
    label: '用户总数',
    value: '15,689',
    trend: 23.1,
    icon: TeamOutlined,
    bgColor: 'rgba(250, 173, 20, 0.1)',
  },
  {
    label: '今日订单',
    value: '3,456',
    trend: -3.2,
    icon: ThunderboltOutlined,
    bgColor: 'rgba(255, 77, 79, 0.1)',
  },
  {
    label: '本月营收',
    value: '¥568,923',
    trend: 18.6,
    icon: DollarOutlined,
    bgColor: 'rgba(47, 84, 235, 0.1)',
  },
  {
    label: '活跃电池',
    value: '3,456',
    trend: 6.8,
    icon: ThunderboltOutlined,
    bgColor: 'rgba(255, 192, 105, 0.1)',
  },
  {
    label: '在线换电柜',
    value: '238',
    trend: 5.2,
    icon: EnvironmentOutlined,
    bgColor: 'rgba(82, 196, 26, 0.1)',
  },
  {
    label: '活跃城市',
    value: 8,
    trend: 0,
    icon: ShopOutlined,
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
  { date: '2026-04-24', orderCount: 2856, amount: 32156, swapCount: 7120, newUser: 85 },
  { date: '2026-04-25', orderCount: 3012, amount: 33960, swapCount: 7530, newUser: 98 },
  { date: '2026-04-26', orderCount: 3156, amount: 35580, swapCount: 7890, newUser: 112 },
  { date: '2026-04-27', orderCount: 2689, amount: 30280, swapCount: 6720, newUser: 72 },
  { date: '2026-04-28', orderCount: 3256, amount: 36680, swapCount: 8140, newUser: 124 },
  { date: '2026-04-29', orderCount: 3389, amount: 38160, swapCount: 8470, newUser: 136 },
  { date: '2026-04-30', orderCount: 3456, amount: 38960, swapCount: 8640, newUser: 145 },
])

const franchiseDistColumns = [
  { title: '加盟商', dataIndex: 'franchiseName', key: 'franchiseName', width: 120 },
  { title: '占比', dataIndex: 'percentage', key: 'percentage', width: 100 },
  { title: '订单数', dataIndex: 'orderCount', key: 'orderCount', width: 80 },
]

const franchiseDistribution = ref([
  { franchiseName: '北京加盟商', orderCount: 12340, percentage: 35, color: '#1890ff' },
  { franchiseName: '上海加盟商', orderCount: 9156, percentage: 26, color: '#52c41a' },
  { franchiseName: '广州加盟商', orderCount: 6780, percentage: 19, color: '#faad14' },
  { franchiseName: '其他', orderCount: 6280, percentage: 18, color: '#8c8c8c' },
])

const deviceStatusStats = ref([
  { label: '在线', value: 238, percent: 93, color: '#52c41a' },
  { label: '离线', value: 12, percent: 4.7, color: '#faad14' },
  { label: '故障', value: 6, percent: 2.3, color: '#ff4d4f' },
])

const handleDeviceTypeChange = () => {
  if (deviceType.value === 'cabinet') {
    deviceStatusStats.value = [
      { label: '在线', value: 238, percent: 93, color: '#52c41a' },
      { label: '离线', value: 12, percent: 4.7, color: '#faad14' },
      { label: '故障', value: 6, percent: 2.3, color: '#ff4d4f' },
    ]
  } else {
    deviceStatusStats.value = [
      { label: '在线', value: 3456, percent: 88, color: '#52c41a' },
      { label: '离线', value: 389, percent: 10, color: '#faad14' },
      { label: '故障', value: 78, percent: 2, color: '#ff4d4f' },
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
  { rank: 1, station: '国贸站', orderCount: 1256, revenue: 12560 },
  { rank: 2, station: '中关村站', orderCount: 1189, revenue: 11890 },
  { rank: 3, station: '望京站', orderCount: 986, revenue: 9860 },
  { rank: 4, station: '三里屯站', orderCount: 856, revenue: 8560 },
  { rank: 5, station: '五道口站', orderCount: 723, revenue: 7230 },
])

const getRankBadge = (rank) => {
  if (rank <= 3) return 'error'
  return 'default'
}

const stationColumns = [
  { title: '换电站名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '加盟商', dataIndex: 'franchise', key: 'franchise', width: 100 },
  { title: '城市', dataIndex: 'city', key: 'city', width: 100 },
  { title: '入驻时间', dataIndex: 'createTime', key: 'createTime', width: 150 },
  { title: '状态', key: 'status', width: 80 },
]

const recentStation = ref([
  { name: '国贸站8号柜', franchise: '北京加盟商', city: '北京市', createTime: '2026-04-30 16:30', status: 'ENABLE' },
  { name: '中关村西站', franchise: '北京加盟商', city: '北京市', createTime: '2026-04-29 14:20', status: 'ENABLE' },
  { name: '天河路站', franchise: '广州加盟商', city: '广州市', createTime: '2026-04-28 10:15', status: 'ENABLE' },
  { name: '徐家汇站', franchise: '上海加盟商', city: '上海市', createTime: '2026-04-27 09:00', status: 'DISABLE' },
])

const announcements = ref([
  { type: 'IMPORTANT', title: '系统升级通知', content: '平台将于5月1日凌晨2:00-6:00进行系统升级...', time: '2026-04-30 10:00' },
  { type: 'NORMAL', title: '新功能上线', content: '换电柜批量导入功能已上线，欢迎使用...', time: '2026-04-28 14:30' },
  { type: 'NORMAL', title: '运营规范提醒', content: '请各加盟商注意规范用户服务流程...', time: '2026-04-25 09:00' },
])

const handleOrderDateChange = () => {}
const handleViewFranchiseDetail = () => {}
const handleViewDeviceDetail = () => {}
const handleViewStationRanking = () => {}
const handleViewStationList = () => {}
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
