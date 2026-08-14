<template>
  <div class="page-detail p-5">
    <!-- 订单详情头部 -->
    <a-card class="mb-4">
      <template #title>
        <span>订单详情</span>
        <a-tag :color="getOrderStatusColor(orderDetail.status)" class="ml-2">
          {{ getOrderStatusText(orderDetail.status) }}
        </a-tag>
      </template>
      <template #extra>
        <a-button type="primary" @click="handleReturnVehicle">归还车辆</a-button>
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
      </a-descriptions>
    </a-card>

    <!-- 费用信息 -->
    <a-card title="费用信息" class="mb-4">
      <template #extra>
        <a-button @click="handleRefundRecord">退款记录</a-button>
      </template>
      <a-descriptions :column="4">
        <a-descriptions-item label="租金">{{ orderDetail.rentFee }}</a-descriptions-item>
        <a-descriptions-item label="押金">{{ orderDetail.deposit }}</a-descriptions-item>
        <a-descriptions-item label="合计">{{ orderDetail.total }}</a-descriptions-item>
      </a-descriptions>
    </a-card>

    <!-- 车辆信息 -->
    <a-card title="车辆信息" class="mb-4">
      <a-descriptions :column="4">
        <a-descriptions-item label="车型">{{
          orderDetail.vehicleModel || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="车架号">{{ orderDetail.vin || '-' }}</a-descriptions-item>
        <a-descriptions-item label="中控编号">{{
          orderDetail.centralNo || '-'
        }}</a-descriptions-item>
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

const orderStatusMap = {
  PROCESSING: '进行中',
  COMPLETED: '已完成',
  CANCELLED: '已取消',
}
const orderStatusColorMap = {
  PROCESSING: 'green',
  COMPLETED: 'default',
  CANCELLED: 'red',
}
const payStatusMap = {
  PAID: '已支付',
  UNPAID: '未支付',
  REFUNDED: '已退款',
}
const payStatusColorMap = {
  PAID: 'green',
  UNPAID: 'red',
  REFUNDED: 'blue',
}
const getOrderStatusText = (status) => orderStatusMap[status] || status
const getOrderStatusColor = (status) => orderStatusColorMap[status] || 'default'
const getPayStatusText = (status) => payStatusMap[status] || status
const getPayStatusColor = (status) => payStatusColorMap[status] || 'default'

const mapMode = ref('map')

// 原型示例数据（进行中、月租 x2月、线下已支付）
const orderDetail = ref({
  orderNo: '1126081206525646050055',
  status: 'PROCESSING',
  rentTypeText: '月租 × 2月',
  rentStart: '2026-08-12 06:54:05',
  rentEnd: '2026-09-11 06:54:05',
  storeName: '成都测试N',
  createTime: '2026-08-12 06:52:56',
  payChannel: '线下支付',
  payStatus: 'PAID',
  payTime: '2026-08-12 06:53:17',
  account: 'YD12606151229219287',
  phone: '+86 15390846647',
  email: '123456@163.com',
  rentFee: 'Rp 1',
  deposit: 'Rp 1',
  total: 'Rp 2',
  vehicleModel: '车型测试1',
  vin: 'CS0000101',
  centralNo: '-',
  plateNo: '-',
})

const refundVisible = ref(false)
const refundList = ref([])
const refundColumns = [
  { title: '退款单号', dataIndex: 'refundNo', key: 'refundNo' },
  { title: '退款金额', dataIndex: 'amount', key: 'amount' },
  { title: '退款状态', dataIndex: 'status', key: 'status' },
  { title: '退款时间', dataIndex: 'time', key: 'time' },
]

const handleReturnVehicle = () => {
  message.success('已提交归还车辆操作')
}
const handleRefundRecord = () => {
  refundVisible.value = true
}
</script>

<style scoped>
.ml-2 {
  margin-left: 8px;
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
