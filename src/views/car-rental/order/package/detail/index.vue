<template>
  <div class="page-detail p-5">
    <!-- 订单详情头部 -->
    <a-card class="mb-4">
      <template #title>
        <span>订单详情</span>
        <a-tag :color="getOrderStatusColor(orderDetail.orderStatus)" class="ml-2">
          {{ getOrderStatusText(orderDetail.orderStatus) }}
        </a-tag>
      </template>
      <template #extra>
        <a-button type="primary" @click="handleReturn">归还车辆</a-button>
      </template>
      <a-descriptions :column="4">
        <a-descriptions-item label="所属门店">{{
          orderDetail.storeName || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="订单编号">{{ orderDetail.orderNo || '-' }}</a-descriptions-item>
        <a-descriptions-item label="租赁方案">{{
          orderDetail.rentTypeText || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="租期">
          {{ orderDetail.rentStart || '-' }} ~ {{ orderDetail.rentEnd || '-' }}
        </a-descriptions-item>
        <a-descriptions-item label="创建时间">{{
          orderDetail.createTime || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="支付渠道">{{
          orderDetail.payChannel || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="支付状态">
          <a-tag :color="getPayStatusColor(orderDetail.payStatus)">
            {{ getPayStatusText(orderDetail.payStatus) }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="支付时间">{{ orderDetail.payTime || '-' }}</a-descriptions-item>
      </a-descriptions>
    </a-card>

    <!-- 用户信息 -->
    <a-card title="用户信息" class="mb-4">
      <a-descriptions :column="4">
        <a-descriptions-item label="账号">{{ orderDetail.account || '-' }}</a-descriptions-item>
        <a-descriptions-item label="手机号">{{ orderDetail.phone || '-' }}</a-descriptions-item>
        <a-descriptions-item label="邮箱">{{ orderDetail.email || '-' }}</a-descriptions-item>
        <a-descriptions-item label="关联车型">{{
          orderDetail.carModel || '-'
        }}</a-descriptions-item>
      </a-descriptions>
    </a-card>

    <!-- 费用信息 -->
    <a-card title="费用信息" class="mb-4">
      <template #extra>
        <a-button @click="handleRefundRecord">退款记录</a-button>
      </template>
      <a-descriptions :column="4">
        <a-descriptions-item label="租金">{{ orderDetail.rentFeeText || '-' }}</a-descriptions-item>
        <a-descriptions-item label="押金">{{ orderDetail.depositText || '-' }}</a-descriptions-item>
        <a-descriptions-item label="合计">{{ orderDetail.totalFeeText || '-' }}</a-descriptions-item>
      </a-descriptions>
    </a-card>

    <!-- 套餐信息 -->
    <a-card title="套餐信息" class="mb-4">
      <a-descriptions :column="4">
        <a-descriptions-item label="套餐名称">{{
          orderDetail.packageName || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="关联车型">{{
          orderDetail.carModel || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="关联电池">{{
          orderDetail.batteryModel || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="套餐主图">
          <img
            v-if="orderDetail.packageImage"
            :src="orderDetail.packageImage"
            class="package-img"
          />
          <span v-else>-</span>
        </a-descriptions-item>
      </a-descriptions>
    </a-card>

    <!-- 车辆信息 -->
    <a-card title="车辆信息" class="mb-4">
      <a-descriptions :column="4">
        <a-descriptions-item label="车型">{{ orderDetail.carModel || '-' }}</a-descriptions-item>
        <a-descriptions-item label="车架号">{{ orderDetail.vin || '-' }}</a-descriptions-item>
        <a-descriptions-item label="中控编号">{{ orderDetail.ctrlNo || '-' }}</a-descriptions-item>
        <a-descriptions-item label="车牌号">{{ orderDetail.plateNo || '-' }}</a-descriptions-item>
      </a-descriptions>
    </a-card>

    <!-- 地图模块 -->
    <a-card title="车辆位置">
      <template #extra>
        <a-radio-group v-model:value="mapMode" size="small" button-style="solid">
          <a-radio-button value="map">地图</a-radio-button>
          <a-radio-button value="satellite">卫星图像</a-radio-button>
        </a-radio-group>
      </template>
      <div class="map-placeholder" :class="{ satellite: mapMode === 'satellite' }">
        <div class="map-tag">
          Google 地图 · 雅加达区域（{{ mapMode === 'map' ? '地图' : '卫星图像' }}）
        </div>
        <span class="vehicle-dot" title="当前车辆位置"></span>
      </div>
    </a-card>

    <!-- 退款记录弹窗 -->
    <a-modal
      v-model:open="refundVisible"
      title="退款记录"
      width="720px"
      :footer="null"
      @cancel="refundVisible = false"
    >
      <a-empty v-if="!refundList.length" description="暂无退款记录" />
      <a-table v-else :columns="refundColumns" :data-source="refundList" size="small" />
    </a-modal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { message } from 'ant-design-vue'

const refundVisible = ref(false)
const refundList = ref([])
const mapMode = ref('map')
const refundColumns = [
  { title: '退款单号', dataIndex: 'refundNo', key: 'refundNo' },
  { title: '退款金额', dataIndex: 'amount', key: 'amount' },
  { title: '退款状态', dataIndex: 'status', key: 'status' },
  { title: '退款时间', dataIndex: 'time', key: 'time' },
]

const orderStatusMap = {
  PENDING: '待支付',
  PAID: '已支付',
  IN_USE: '使用中',
  COMPLETED: '已完成',
  CANCELLED: '已取消',
}
const orderStatusColorMap = {
  PENDING: 'orange',
  PAID: 'blue',
  IN_USE: 'green',
  COMPLETED: 'default',
  CANCELLED: 'red',
}
const payStatusMap = {
  UNPAID: '未支付',
  PAID: '已支付',
  REFUND: '已退款',
}
const payStatusColorMap = {
  UNPAID: 'orange',
  PAID: 'green',
  REFUND: 'red',
}
const getOrderStatusText = (s) => orderStatusMap[s] || s
const getOrderStatusColor = (s) => orderStatusColorMap[s] || 'default'
const getPayStatusText = (s) => payStatusMap[s] || s
const getPayStatusColor = (s) => payStatusColorMap[s] || 'default'

const handleReturn = () => {
  message.success('已提交归还车辆操作')
}
const handleRefundRecord = () => {
  refundVisible.value = true
}

// TODO: 接入订单详情接口，当前为模拟数据
const orderDetail = {
  orderNo: 'PKG202608130003',
  orderStatus: 'IN_USE',
  storeName: '雅迪 Jakarta Pusat 门店',
  rentTypeText: '周租 × 2周',
  rentStart: '2026-08-13 09:00:00',
  rentEnd: '2026-08-27 09:00:00',
  createTime: '2026-08-13 09:12:33',
  payChannel: '微信',
  payStatus: 'PAID',
  payTime: '2026-08-13 09:13:10',
  account: 'user_annie',
  phone: '081234567890',
  email: 'annie@example.com',
  carModel: 'YD-E-Bike Lite',
  rentFeeText: 'IDR 150,000',
  depositText: 'IDR 100,000',
  totalFeeText: 'IDR 250,000',
  packageName: '周末畅骑套餐',
  batteryModel: 'YD-BAT-003',
  packageImage: '',
  vin: 'LVFAC2AG5J3000123',
  ctrlNo: 'CTRL-0123',
  plateNo: 'B 1234 YAD',
}
</script>

<style scoped>
.ml-2 {
  margin-left: 8px;
}
.package-img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}
.map-placeholder {
  position: relative;
  height: 360px;
  border-radius: 4px;
  background:
    #e8eaed
      repeating-linear-gradient(0deg, transparent, transparent 39px, #d6d9dd 39px, #d6d9dd 40px),
    repeating-linear-gradient(90deg, transparent, transparent 39px, #d6d9dd 39px, #d6d9dd 40px);
  overflow: hidden;
}
.map-placeholder.satellite {
  background: #1f2733;
  background-image: radial-gradient(circle at 30% 30%, #2c3a4f 0, #1f2733 60%);
}
.map-tag {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 2px 10px;
  font-size: 12px;
  color: #fff;
  background: rgba(0, 0, 0, 0.55);
  border-radius: 4px;
}
.vehicle-dot {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 14px;
  height: 14px;
  margin: -7px 0 0 -7px;
  background: #52c41a;
  border: 2px solid #fff;
  border-radius: 50%;
  box-shadow: 0 0 0 4px rgba(82, 196, 26, 0.3);
}
</style>
