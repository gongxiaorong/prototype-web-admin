<template>
  <div class="dashboard-container p-5">
    <a-card title="品牌数据概览" class="mb-4">
      <a-row :gutter="16">
        <a-col :xs="24" :sm="12" :md="6" v-for="(stat, index) in stats" :key="index">
          <a-card hoverable class="stat-card">
            <div class="stat-content">
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
              <div class="stat-trend" :class="stat.trend > 0 ? 'up' : 'down'">
                {{ stat.trend > 0 ? '+' : '' }}{{ stat.trend }}%
              </div>
            </div>
          </a-card>
        </a-col>
      </a-row>
    </a-card>

    <a-row :gutter="16">
      <a-col :xs="24" :lg="16">
        <a-card title="订单趋势" class="mb-4">
          <div class="chart-placeholder">
            <a-empty description="图表占位" />
          </div>
          <a-card>
            <a-empty description="图表占位" />
          </a-card>
        </a-card>
      </a-col>
      <a-col :xs="24" :lg="8">
        <a-card title="加盟商分布" class="mb-4">
          <div class="chart-placeholder">
            <a-empty description="图表占位" />
          </div>
        </a-card>
      </a-col>
    </a-row>

    <a-card title="最近动态">
      <a-table
        :columns="activityColumns"
        :data-source="activityData"
        :pagination="false"
        size="small"
      />
    </a-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const stats = ref([
  { label: '加盟商数量', value: 15, trend: 5.2 },
  { label: '门店数量', value: 89, trend: 12.5 },
  { label: '换电站数量', value: 256, trend: 8.3 },
  { label: '用户总数', value: 15689, trend: 23.1 },
  { label: '今日订单', value: 3456, trend: -3.2 },
  { label: '本月营收', value: '¥568,923', trend: 18.6 },
  { label: '活跃电池', value: 3456, trend: 6.8 },
  { label: '活跃城市', value: 8, trend: 0 },
])

const activityColumns = [
  { title: '时间', dataIndex: 'time', key: 'time' },
  { title: '内容', dataIndex: 'content', key: 'content' },
  { title: '类型', dataIndex: 'type', key: 'type' },
]

const activityData = ref([
  { time: '2026-04-30 16:30', content: '新加盟商「城市快车」加入', type: '系统' },
  { time: '2026-04-30 15:20', content: '新门店「朝阳门店」审核通过', type: '审核' },
  { time: '2026-04-30 14:15', content: '新换电站「科技园站」上线', type: '运营' },
  { time: '2026-04-30 13:00', content: '用户订单量突破5万', type: '里程碑' },
])
</script>

<style scoped>
.stat-card {
  margin-bottom: 16px;
}

.stat-content {
  text-align: center;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #1890ff;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.stat-trend {
  font-size: 12px;
}

.stat-trend.up {
  color: #52c41a;
}

.stat-trend.down {
  color: #ff4d4f;
}

.chart-placeholder {
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
