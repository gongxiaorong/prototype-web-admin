<template>
  <div class="page-container p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="12" :md="6" v-for="(stat, index) in stats" :key="index">
        <a-card hoverable class="stat-card">
          <a-statistic :title="stat.title" :value="stat.value" :prefix="stat.prefix" :suffix="stat.suffix" :value-style="{ color: stat.color }" />
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="16" class="mb-4">
      <a-col :span="24">
        <a-card title="数据概览" :bordered="false">
          <template #extra>
            <a-space>
              <a-range-picker v-model:value="dateRange" />
              <a-select v-model:value="compareType" style="width: 100px">
                <a-select-option value="day">按日</a-select-option>
                <a-select-option value="week">按周</a-select-option>
                <a-select-option value="month">按月</a-select-option>
              </a-select>
              <a-button type="primary">刷新</a-button>
            </a-space>
          </template>
          <a-row :gutter="16">
            <a-col :span="12">
              <h4>订单趋势</h4>
              <a-table :columns="orderColumns" :data-source="orderTrendData" :pagination="false" size="small">
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'count'">
                    <span class="text-primary">{{ record.count.toLocaleString() }}</span>
                  </template>
                  <template v-else-if="column.key === 'amount'">
                    <span class="text-success">¥{{ record.amount.toLocaleString() }}</span>
                  </template>
                </template>
              </a-table>
            </a-col>
            <a-col :span="12">
              <h4>用户趋势</h4>
              <a-table :columns="userColumns" :data-source="userTrendData" :pagination="false" size="small">
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'newUsers'">
                    <span class="text-primary">{{ record.newUsers.toLocaleString() }}</span>
                  </template>
                  <template v-else-if="column.key === 'activeUsers'">
                    <span class="text-success">{{ record.activeUsers.toLocaleString() }}</span>
                  </template>
                </template>
              </a-table>
            </a-col>
          </a-row>
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :lg="12">
        <a-card title="品牌订单占比" :bordered="false">
          <a-table :columns="brandColumns" :data-source="brandData" :pagination="false" size="small">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'brandName'">
                <a-badge :status="record.color" :text="record.brandName" />
              </template>
              <template v-else-if="column.key === 'percentage'">
                <a-progress :percent="record.percentage" :stroke-color="record.color" size="small" :show-info="false" />
              </template>
            </template>
          </a-table>
        </a-card>
      </a-col>
      <a-col :xs="24" :lg="12">
        <a-card title="设备状态分布" :bordered="false">
          <a-row :gutter="16">
            <a-col :span="8" v-for="(item, index) in deviceStats" :key="index">
              <div class="device-stat-item">
                <div class="device-stat-value" :style="{ color: item.color }">{{ item.value }}</div>
                <div class="device-stat-label">{{ item.label }}</div>
                <a-progress :percent="item.percent" :stroke-color="item.color" :show-info="false" size="small" />
              </div>
            </a-col>
          </a-row>
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="16">
      <a-col :span="24">
        <a-card title="城市运营排行 TOP 10" :bordered="false">
          <template #extra>
            <a-space>
              <a-select v-model:value="rankingType" style="width: 120px">
                <a-select-option value="orders">按订单量</a-select-option>
                <a-select-option value="revenue">按营收</a-select-option>
              </a-select>
              <a-button type="link" @click="handleExportRanking">导出</a-button>
            </a-space>
          </template>
          <a-table :columns="rankingColumns" :data-source="cityRanking" :pagination="false" size="small">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'rank'">
                <a-badge :status="getRankBadge(record.rank)" />
                <span>{{ record.rank }}</span>
              </template>
              <template v-else-if="column.key === 'orders'">
                <span class="text-primary">{{ record.orders.toLocaleString() }}</span>
              </template>
              <template v-else-if="column.key === 'revenue'">
                <span class="text-success">¥{{ record.revenue.toLocaleString() }}</span>
              </template>
            </template>
          </a-table>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { message } from 'ant-design-vue'

const dateRange = ref([])
const compareType = ref('day')
const rankingType = ref('orders')

const stats = ref([
  { title: '今日订单', value: 12345, color: '#1890ff', prefix: '' },
  { title: '今日营收', value: 134560, color: '#52c41a', prefix: '¥' },
  { title: '活跃用户', value: 56892, color: '#722ed1' },
  { title: '在线设备', value: 8956, color: '#faad14' },
])

const orderColumns = [
  { title: '日期', dataIndex: 'date', key: 'date', width: 120 },
  { title: '订单数', dataIndex: 'count', key: 'count', width: 100 },
  { title: '订单金额', dataIndex: 'amount', key: 'amount', width: 120 },
  { title: '换电次数', dataIndex: 'swapCount', key: 'swapCount', width: 100 },
]

const orderTrendData = ref([
  { date: '2026-05-01', count: 10230, amount: 112530, swapCount: 25180 },
  { date: '2026-05-02', count: 10890, amount: 119790, swapCount: 26790 },
  { date: '2026-05-03', count: 11250, amount: 123750, swapCount: 27650 },
  { date: '2026-05-04', count: 10580, amount: 116380, swapCount: 26040 },
  { date: '2026-05-05', count: 11520, amount: 125680, swapCount: 28560 },
  { date: '2026-05-06', count: 11890, amount: 130790, swapCount: 29240 },
  { date: '2026-05-07', count: 12345, amount: 134560, swapCount: 30380 },
])

const userColumns = [
  { title: '日期', dataIndex: 'date', key: 'date', width: 120 },
  { title: '新增用户', dataIndex: 'newUsers', key: 'newUsers', width: 100 },
  { title: '活跃用户', dataIndex: 'activeUsers', key: 'activeUsers', width: 100 },
  { title: '新增会员', dataIndex: 'newMembers', key: 'newMembers', width: 100 },
]

const userTrendData = ref([
  { date: '2026-05-01', newUsers: 856, activeUsers: 45230, newMembers: 128 },
  { date: '2026-05-02', newUsers: 924, activeUsers: 46890, newMembers: 145 },
  { date: '2026-05-03', newUsers: 1024, activeUsers: 48560, newMembers: 156 },
  { date: '2026-05-04', newUsers: 768, activeUsers: 46230, newMembers: 98 },
  { date: '2026-05-05', newUsers: 1156, activeUsers: 50120, newMembers: 178 },
  { date: '2026-05-06', newUsers: 1280, activeUsers: 53280, newMembers: 198 },
  { date: '2026-05-07', newUsers: 1395, activeUsers: 56892, newMembers: 215 },
])

const brandColumns = [
  { title: '品牌', dataIndex: 'brandName', key: 'brandName', width: 150 },
  { title: '占比', dataIndex: 'percentage', key: 'percentage', width: 200 },
  { title: '订单数', dataIndex: 'orders', key: 'orders', width: 100 },
  { title: '营收', dataIndex: 'revenue', key: 'revenue', width: 120 },
]

const brandData = ref([
  { brandName: '速换宝', orders: 45600, revenue: 456000, percentage: 35, color: '#1890ff' },
  { brandName: '易换电', orders: 32800, revenue: 328000, percentage: 25, color: '#52c41a' },
  { brandName: '快换通', orders: 26240, revenue: 262400, percentage: 20, color: '#faad14' },
  { brandName: '其他', orders: 25560, revenue: 255600, percentage: 20, color: '#8c8c8c' },
])

const deviceStats = ref([
  { label: '在线', value: 8956, percent: 85, color: '#52c41a' },
  { label: '离线', value: 892, percent: 9, color: '#faad14' },
  { label: '故障', value: 680, percent: 6, color: '#ff4d4f' },
])

const rankingColumns = [
  { title: '排名', dataIndex: 'rank', key: 'rank', width: 80 },
  { title: '城市', dataIndex: 'city', key: 'city', width: 120 },
  { title: '订单数', dataIndex: 'orders', key: 'orders', width: 120 },
  { title: '营收', dataIndex: 'revenue', key: 'revenue', width: 150 },
  { title: '换电次数', dataIndex: 'swaps', key: 'swaps', width: 100 },
  { title: '新增用户', dataIndex: 'newUsers', key: 'newUsers', width: 100 },
]

const cityRanking = ref([
  { rank: 1, city: '北京市', orders: 45600, revenue: 456000, swaps: 91200, newUsers: 1520 },
  { rank: 2, city: '上海市', orders: 42800, revenue: 428000, swaps: 85600, newUsers: 1380 },
  { rank: 3, city: '广州市', orders: 38500, revenue: 385000, swaps: 77000, newUsers: 1250 },
  { rank: 4, city: '深圳市', orders: 35600, revenue: 356000, swaps: 71200, newUsers: 1120 },
  { rank: 5, city: '杭州市', orders: 28900, revenue: 289000, swaps: 57800, newUsers: 980 },
  { rank: 6, city: '成都市', orders: 24500, revenue: 245000, swaps: 49000, newUsers: 850 },
  { rank: 7, city: '武汉市', orders: 21800, revenue: 218000, swaps: 43600, newUsers: 760 },
  { rank: 8, city: '南京市', orders: 19200, revenue: 192000, swaps: 38400, newUsers: 680 },
  { rank: 9, city: '西安市', orders: 16800, revenue: 168000, swaps: 33600, newUsers: 590 },
  { rank: 10, city: '重庆市', orders: 15200, revenue: 152000, swaps: 30400, newUsers: 520 },
])

const getRankBadge = (rank) => rank <= 3 ? 'error' : 'default'
const handleExportRanking = () => message.success('导出成功')
</script>

<style scoped>
.stat-card {
  height: 100px;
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
.mb-4 {
  margin-bottom: 16px;
}
</style>
