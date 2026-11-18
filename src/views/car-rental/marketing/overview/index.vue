<template>
  <div class="page-list p-5">
    <a-card title="活动总览" class="mb-4">
      <a-row :gutter="16">
        <a-col :span="24">
          <a-row :gutter="16">
            <a-col v-for="card in statCards" :key="card.title" :span="4">
              <a-card size="small" :bordered="false" class="stat-card">
                <a-statistic
                  :title="card.title"
                  :value="card.value"
                  :precision="card.precision || 0"
                  :prefix="card.prefix"
                  :suffix="card.suffix"
                  :value-style="{ color: card.color || '#1677ff', fontSize: '24px' }"
                />
              </a-card>
            </a-col>
          </a-row>
        </a-col>
      </a-row>
    </a-card>

    <a-card title="进行中的活动" class="mb-4">
      <a-table
        :columns="columns"
        :data-source="activeCampaigns"
        :pagination="false"
        size="small"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'name'">
            <a @click="goToCampaign(record)">{{ record.name }}</a>
          </template>
          <template v-else-if="column.key === 'type'">
            <a-tag :color="getTypeColor(record.type)">{{ getCampaignTypeText(record.type) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'scope'">
            {{ formatScope(record.scope) }}
          </template>
          <template v-else-if="column.key === 'discountAmount'">
            {{ formatAmount(record.discountAmount) }}
          </template>
        </template>
      </a-table>
      <a-empty v-if="!activeCampaigns.length" description="暂无进行中的活动" />
    </a-card>

    <a-card title="玩法入口">
      <a-row :gutter="16">
        <a-col v-for="entry in entries" :key="entry.name" :span="6">
          <a-card hoverable size="small" class="entry-card" @click="goToList(entry.name)">
            <div class="entry-title">{{ entry.title }}</div>
            <div class="entry-meta">{{ entry.desc }}</div>
            <div class="entry-count">共 {{ entry.count }} 个活动</div>
          </a-card>
        </a-col>
      </a-row>
    </a-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { formatAmount, getCurrencySymbol, getCampaignTypeText } from '@/utils/utils'
import {
  allCampaigns,
  formatScope,
  firstOrderCampaigns,
  inviteCampaigns,
  couponCampaigns,
  flashCampaigns,
} from '../mock'

const router = useRouter()

const campaigns = computed(() => allCampaigns())
const activeCampaigns = computed(() =>
  campaigns.value.filter((x) => x.status === 'ACTIVE'),
)

const typeColorMap = {
  FIRST_ORDER: 'blue',
  INVITE: 'purple',
  COUPON: 'cyan',
  FLASH: 'red',
}
const getTypeColor = (type) => typeColorMap[type] || 'default'

const statCards = computed(() => {
  const list = campaigns.value
  const sum = (key) => list.reduce((acc, x) => acc + (Number(x[key]) || 0), 0)
  return [
    { title: '进行中活动', value: list.filter((x) => x.status === 'ACTIVE').length, color: '#52c41a', suffix: ' 个' },
    { title: '累计参与人数', value: sum('userCount'), color: '#1677ff', suffix: ' 人' },
    { title: '拉动订单数', value: sum('orderCount'), color: '#722ed1', suffix: ' 单' },
    { title: '核销优惠金额', value: sum('discountAmount'), color: '#fa8c16', prefix: getCurrencySymbol(), precision: 2 },
    { title: '活动返赠余额', value: 156720, color: '#eb2f96', prefix: getCurrencySymbol(), precision: 2 },
  ]
})

const entries = computed(() => [
  { name: 'FIRST_ORDER', title: '新客首单优惠', desc: '立减 / 折扣，面向未下单新客', count: firstOrderCampaigns.value.length },
  { name: 'INVITE', title: '邀请有礼', desc: '老带新，注册或首单发奖', count: inviteCampaigns.value.length },
  { name: 'COUPON', title: '优惠券', desc: '满减 / 折扣券，可配置叠加', count: couponCampaigns.value.length },
  { name: 'FLASH', title: '限时折扣', desc: '指定时段内折扣与名额', count: flashCampaigns.value.length },
])

const routeNameMap = {
  FIRST_ORDER: 'car-rental-marketing-first-order',
  INVITE: 'car-rental-marketing-invite',
  COUPON: 'car-rental-marketing-coupon',
  FLASH: 'car-rental-marketing-flash-sale',
}

const goToList = (type) => router.push({ name: routeNameMap[type] })
const goToCampaign = (record) => router.push({ name: routeNameMap[record.type] })

const columns = [
  { title: '活动名称', dataIndex: 'name', key: 'name', width: 200 },
  { title: '玩法', dataIndex: 'type', key: 'type', width: 130 },
  { title: '使用范围', dataIndex: 'scope', key: 'scope' },
  { title: '活动日期', dataIndex: 'dateRange', key: 'dateRange', width: 220 },
  { title: '拉动订单', dataIndex: 'orderCount', key: 'orderCount', width: 100 },
  { title: '优惠金额', dataIndex: 'discountAmount', key: 'discountAmount', width: 140 },
]
</script>

<style scoped>
.stat-card {
  background: #fafafa;
  border-radius: 8px;
}
.entry-card {
  cursor: pointer;
  border-radius: 8px;
}
.entry-title {
  font-size: 15px;
  font-weight: 600;
  color: #1677ff;
}
.entry-meta {
  margin-top: 8px;
  font-size: 12px;
  color: #666;
}
.entry-count {
  margin-top: 12px;
  font-size: 12px;
  color: #999;
}
</style>
