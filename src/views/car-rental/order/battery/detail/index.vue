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
        <a-space>
          <a-button
            v-if="
              orderDetail.orderStatus === 'READY' ||
              orderDetail.orderStatus === 'IN_USE' ||
              orderDetail.orderStatus === 'TO_RETURN' ||
              orderDetail.orderStatus === 'OVERDUE' ||
              orderDetail.orderStatus === 'BREACH'
            "
            @click="handleAssignBattery"
            >{{ orderDetail.orderStatus === 'READY' ? '绑定电池' : '更换电池' }}</a-button
          >
          <a-button
            v-if="orderDetail.orderStatus === 'CREATED' && orderDetail.payChannel === 'OFFLINE'"
            type="primary"
            @click="handleConfirmPay"
            >确认支付</a-button
          >
          <a-button
            v-if="orderDetail.orderStatus === 'COMPLETED'"
            danger
            @click="handleOpenRefundModal"
            >退款</a-button
          >
          <a-button
            v-if="
              orderDetail.orderStatus === 'COMPLETED' || orderDetail.orderStatus === 'CANCELLED'
            "
            @click="handleRefundRecord"
            >退款记录</a-button
          >
          <a-button
            v-if="orderDetail.orderStatus === 'CREATED' || orderDetail.orderStatus === 'READY'"
            danger
            @click="handleOpenCancelModal"
            >取消订单</a-button
          >
          <a-button
            v-if="
              orderDetail.orderStatus === 'IN_USE' ||
              orderDetail.orderStatus === 'TO_RETURN' ||
              orderDetail.orderStatus === 'OVERDUE' ||
              orderDetail.orderStatus === 'BREACH'
            "
            danger
            @click="handleOpenEndModal"
            >结束订单</a-button
          >
        </a-space>
      </template>
      <a-descriptions title="基础信息" :column="4">
        <a-descriptions-item label="所属门店">{{
          orderDetail.storeName || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="订单编号">{{ orderDetail.orderNo || '-' }}</a-descriptions-item>
        <a-descriptions-item label="租赁方案">{{
          getRentTypeText(orderDetail.rentType, orderDetail.rentCount) || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="租赁时间">
          {{ orderDetail.rentStart || '-' }} ~ {{ orderDetail.rentEnd || '-' }}
        </a-descriptions-item>
        <a-descriptions-item label="创建时间">{{
          orderDetail.createTime || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="支付渠道">{{
          getPayChannelText(orderDetail.payChannel) || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="支付状态">
          <a-tag :color="getPayStatusColor(orderDetail.payStatus, orderDetail.orderStatus)">
            {{ getPayStatusText(orderDetail.payStatus, orderDetail.orderStatus) }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item v-if="orderDetail.orderStatus !== 'CREATED'" label="支付时间">{{
          orderDetail.payTime || '-'
        }}</a-descriptions-item>
        <a-descriptions-item v-if="orderDetail.orderStatus === 'CANCELLED'" label="取消时间">{{
          orderDetail.cancelTime || '-'
        }}</a-descriptions-item>
        <a-descriptions-item v-if="orderDetail.orderStatus === 'COMPLETED'" label="完成时间">{{
          orderDetail.completeTime || '-'
        }}</a-descriptions-item>
      </a-descriptions>
      <a-descriptions title="用户信息" :column="4">
        <a-descriptions-item label="账号">{{ orderDetail.account || '-' }}</a-descriptions-item>
        <a-descriptions-item label="手机号">{{ orderDetail.phone || '-' }}</a-descriptions-item>
        <a-descriptions-item label="邮箱">{{ orderDetail.email || '-' }}</a-descriptions-item>
      </a-descriptions>
      <a-descriptions title="费用明细" :column="4">
        <a-descriptions-item label="租金"
          >{{ getCurrencySymbol() }} {{ orderDetail.rentFee }}</a-descriptions-item
        >
        <a-descriptions-item label="押金"
          >{{ getCurrencySymbol() }} {{ orderDetail.deposit }}</a-descriptions-item
        >
        <a-descriptions-item label="合计"
          >{{ getCurrencySymbol() }}
          {{ orderDetail.rentFee + orderDetail.deposit }}</a-descriptions-item
        >
      </a-descriptions>
      <a-descriptions
        v-if="orderDetail.orderStatus === 'COMPLETED' || orderDetail.orderStatus === 'CANCELLED'"
        title="退款明细"
        :column="4"
      >
        <a-descriptions-item label="租金"
          >{{ getCurrencySymbol() }} {{ orderDetail.rentRefund || '-' }}</a-descriptions-item
        >
        <a-descriptions-item label="押金"
          >{{ getCurrencySymbol() }} {{ orderDetail.depositRefund || '-' }}</a-descriptions-item
        >
      </a-descriptions>
    </a-card>

    <!-- 电池信息 -->
    <a-card title="电池信息" class="mb-4">
      <a-descriptions :column="4">
        <a-descriptions-item label="电池型号">{{
          orderDetail.batteryModel || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="电池编号">{{
          orderDetail.batteryNo || '-'
        }}</a-descriptions-item>
        <a-descriptions-item
          v-if="orderDetail.orderStatus !== 'CREATED' && orderDetail.orderStatus !== 'READY'"
          label="取用时间"
          >{{ orderDetail.pickupTime || '-' }}</a-descriptions-item
        >
      </a-descriptions>
    </a-card>

    <!-- 电池轨迹 -->
    <a-card title="电池轨迹" class="mb-4">
      <a-form layout="inline" class="track-time-form" style="margin-bottom: 12px">
        <a-form-item label="选择时间">
          <a-range-picker
            v-model:value="trackTimeRange"
            class="track-time-picker"
            show-time
            :allow-clear="false"
            format="YYYY-MM-DD HH:mm:ss"
          >
            <template #suffixIcon>
              <calendar-outlined />
            </template>
          </a-range-picker>
        </a-form-item>
        <a-form-item>
          <a-radio-group v-model:value="trackQuickRange" button-style="solid">
            <a-radio-button value="all">全部轨迹</a-radio-button>
            <a-radio-button value="7">近7天</a-radio-button>
            <a-radio-button value="15">近15天</a-radio-button>
            <a-radio-button value="30">近30天</a-radio-button>
          </a-radio-group>
        </a-form-item>
      </a-form>

      <div class="track-slider-wrap">
        <a-button type="primary" shape="circle" size="small" class="play-btn">
          <template #icon>
            <caret-right-outlined />
          </template>
        </a-button>
        <a-slider v-model:value="sliderValue" :step="null" />
      </div>

      <div class="track-body">
        <div class="track-map map-placeholder">
          <environment-outlined class="map-icon" />
          <span>地图区域</span>
        </div>
        <div class="track-device-panel">
          <div v-for="group in trackDeviceGroups" :key="group.type" class="device-group">
            <div class="device-group-title">{{ group.title }}</div>
            <div
              v-for="item in group.list"
              :key="item.id"
              class="device-item"
              :class="{ active: item.id === activeDeviceId }"
              @click="activeDeviceId = item.id"
            >
              <div class="device-info">
                <span class="device-model">{{ item.model }}</span>
                <span class="device-sn">{{ item.sn }}</span>
              </div>
              <a-tag :color="item.status === 'bound' ? 'green' : 'orange'">
                {{ item.status === 'bound' ? '绑定中' : '已更换' }}
              </a-tag>
            </div>
          </div>
        </div>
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
      <a-table :columns="refundColumns" :data-source="refundList" size="small" />
    </a-modal>

    <!-- 绑定电池弹窗 -->
    <a-modal
      :title="orderDetail.orderStatus === 'READY' ? '绑定电池' : '更换电池'"
      :open="assignBatteryVisible"
      width="600px"
      @cancel="assignBatteryVisible = false"
      @ok="handleAssignBatteryConfirm"
    >
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="电池型号">
          <span>{{ orderDetail.batteryModel || '-' }}</span>
        </a-form-item>
        <a-form-item v-if="orderDetail.orderStatus !== 'READY'" label="原电池编号">
          <span>{{ orderDetail.batteryNo || '-' }}</span>
        </a-form-item>
        <a-form-item label="电池编号">
          <a-select
            v-model:value="assignBatteryForm.batteryNo"
            show-search
            placeholder="请选择电池编号"
            style="width: 100%"
            :options="batteryNoOptions"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 结束订单弹窗 -->
    <a-modal
      v-model:open="endVisible"
      title="结束订单"
      width="640px"
      @cancel="endVisible = false"
      @ok="handleEndOrderConfirm"
    >
      <a-form
        ref="endFormRef"
        :model="endForm"
        :label-col="{ span: 5 }"
        :wrapper-col="{ span: 18 }"
      >
        <a-form-item
          label="租金"
          :extra="`可退 ${orderDetail.rentFee.toFixed(2)}${getCurrencySymbol()}`"
        >
          <a-input-number
            v-model:value="endForm.refundRent"
            :min="0"
            :max="orderDetail.rentFee"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            placeholder="请输入退款金额"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item
          label="押金"
          :extra="`可退 ${orderDetail.deposit.toFixed(2)}${getCurrencySymbol()}`"
        >
          <a-input-number
            v-model:value="endForm.refundDeposit"
            :min="0"
            :max="orderDetail.deposit"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            placeholder="请输入退款金额"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="退款原因">
          <a-textarea
            v-model:value="endForm.reason"
            :maxlength="64"
            :rows="4"
            show-count
            placeholder="请输入退款原因"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 退款弹窗 -->
    <a-modal
      v-model:open="refundApplyVisible"
      title="订单退款"
      width="640px"
      @cancel="refundApplyVisible = false"
      @ok="handleRefundConfirm"
    >
      <a-form
        ref="refundFormRef"
        :model="refundForm"
        :label-col="{ span: 5 }"
        :wrapper-col="{ span: 18 }"
      >
        <a-form-item
          label="租金"
          :extra="`可退 ${orderDetail.rentFee.toFixed(2)}${getCurrencySymbol()}`"
        >
          <a-input-number
            v-model:value="refundForm.refundRent"
            :min="0"
            :max="orderDetail.rentFee"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            placeholder="请输入退款金额"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item
          label="押金"
          :extra="`可退 ${orderDetail.deposit.toFixed(2)}${getCurrencySymbol()}`"
        >
          <a-input-number
            v-model:value="refundForm.refundDeposit"
            :min="0"
            :max="orderDetail.deposit"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            placeholder="请输入退款金额"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="退款原因">
          <a-textarea
            v-model:value="refundForm.reason"
            :maxlength="64"
            :rows="4"
            show-count
            placeholder="请输入退款原因"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 取消订单弹窗 -->
    <a-modal
      v-model:open="cancelVisible"
      title="取消订单"
      width="480px"
      @cancel="cancelVisible = false"
      @ok="handleCancelOrder"
    >
      <a-form :label-col="{ span: 5 }" :wrapper-col="{ span: 18 }">
        <a-form-item v-if="orderDetail.payChannel === 'OFFLINE'" label="线下支付金额">
          <span class="amount-text"
            >{{ getCurrencySymbol() }}
            {{ (orderDetail.rentFee + orderDetail.deposit).toLocaleString() }}</span
          >
        </a-form-item>
        <a-form-item label="支付状态">
          <a-tag :color="getPayStatusColor(orderDetail.payStatus, orderDetail.orderStatus)">
            {{ getPayStatusText(orderDetail.payStatus, orderDetail.orderStatus) }}
          </a-tag>
        </a-form-item>
        <a-form-item label="取消原因">
          <a-textarea
            v-model:value="cancelForm.reason"
            :maxlength="64"
            :rows="4"
            show-count
            placeholder="请输入取消原因"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRoute } from 'vue-router'
import dayjs from 'dayjs'
import { message, Modal } from 'ant-design-vue'
import { CalendarOutlined, CaretRightOutlined, EnvironmentOutlined } from '@ant-design/icons-vue'
import { getCurrencySymbol } from '@/utils/utils'

const route = useRoute()

const refundVisible = ref(false)
const refundList = ref([])
const refundColumns = [
  { title: '退款时间', dataIndex: 'refundTime', key: 'refundTime' },
  { title: '租金（Rp）', dataIndex: 'rentAmount', key: 'rentAmount' },
  { title: '押金（Rp）', dataIndex: 'depositAmount', key: 'depositAmount' },
  { title: '操作人', dataIndex: 'operator', key: 'operator' },
  { title: '退款来源', dataIndex: 'refundSource', key: 'refundSource' },
  { title: '退款原因', dataIndex: 'refundReason', key: 'refundReason' },
  { title: '退款状态', dataIndex: 'refundStatus', key: 'refundStatus' },
]

const orderStatusMap = {
  CREATED: '已创建',
  READY: '待取用',
  IN_USE: '进行中',
  TO_RETURN: '待归还',
  OVERDUE: '已超期',
  BREACH: '已违约',
  COMPLETED: '已完成',
  CANCELLED: '已取消',
}
const orderStatusColorMap = {
  CREATED: 'default',
  READY: 'blue',
  IN_USE: 'cyan',
  TO_RETURN: 'purple',
  OVERDUE: 'red',
  BREACH: 'volcano',
  COMPLETED: 'green',
  CANCELLED: 'default',
}
const getOrderStatusText = (s) => orderStatusMap[s] || s
const getOrderStatusColor = (s) => orderStatusColorMap[s] || 'default'
const getPayStatusText = (status, orderStatus) =>
  orderStatus === 'CREATED'
    ? '待支付'
    : status === 'PAID' && orderStatus !== 'CANCELLED'
      ? '已支付'
      : '未支付'
const getPayStatusColor = (status, orderStatus) =>
  orderStatus === 'CREATED'
    ? 'orange'
    : status === 'PAID' && orderStatus !== 'CANCELLED'
      ? 'green'
      : 'orange'
const rentTypeMap = {
  hourly: '时租',
  daily: '日租',
  weekly: '周租',
  monthly: '月租',
}
const rentTypeUnitMap = {
  hourly: '小时',
  daily: '天',
  weekly: '周',
  monthly: '月',
}
const payChannelMap = {
  WECHAT: '微信支付',
  ALIPAY: '支付宝',
  '2C2P': '2C2P',
  OFFLINE: '线下支付',
}
const getRentTypeText = (type, count) => {
  const unit = rentTypeUnitMap[type] || ''
  return `${rentTypeMap[type] || type} × ${count || 1}${unit}`
}
const getPayChannelText = (c) => payChannelMap[c] || c || '-'

const handleRefundRecord = () => {
  refundVisible.value = true
}

// 电池轨迹：时间范围与回放
const trackTimeRange = ref([dayjs('2026-08-20 00:00:00'), dayjs('2026-08-21 23:59:59')])
const trackQuickRange = ref('all')
const sliderValue = ref(0)
const activeDeviceId = ref('b1')
const trackDeviceGroups = [
  {
    type: 'battery',
    title: '电池',
    list: [
      { id: 'b1', model: '天能 48V20Ah', sn: 'BAT20260820033', status: 'bound' },
      { id: 'b2', model: '超威 48V24Ah', sn: 'BAT20260718015', status: 'replaced' },
    ],
  },
]

const endVisible = ref(false)
const endFormRef = ref()
const endForm = reactive({
  refundRent: 0,
  refundDeposit: 0,
  reason: '',
})
const refundApplyVisible = ref(false)
const refundFormRef = ref()
const refundForm = reactive({
  refundRent: 0,
  refundDeposit: 0,
  reason: '',
})
const handleOpenRefundModal = () => {
  refundForm.refundRent = 0
  refundForm.refundDeposit = 0
  refundForm.reason = ''
  refundApplyVisible.value = true
}
const handleRefundConfirm = () => {
  refundFormRef.value
    .validate()
    .then(() => {
      const total = refundForm.refundRent + refundForm.refundDeposit
      Modal.confirm({
        title: '订单退款',
        content: `确认执行退款？合计退款 ${getCurrencySymbol()} ${total.toFixed(2)}`,
        okText: '确定',
        cancelText: '取消',
        onOk() {
          message.success('退款申请已提交')
          refundApplyVisible.value = false
        },
      })
    })
    .catch(() => {})
}
const handleOpenEndModal = () => {
  if (orderDetail.payChannel === 'OFFLINE') {
    Modal.confirm({
      title: '结束订单',
      content: '确认结束订单？该订单为线下支付，如需要退款请线下处理退款',
      okText: '确定',
      cancelText: '取消',
      onOk() {
        orderDetail.orderStatus = 'TO_RETURN'
        message.success('订单已结束')
      },
    })
    return
  }
  endForm.refundRent = 0
  endForm.refundDeposit = 0
  endForm.reason = ''
  endVisible.value = true
}
const handleEndOrderConfirm = () => {
  endFormRef.value
    .validate()
    .then(() => {
      if (endForm.refundRent > orderDetail.rentFee || endForm.refundDeposit > orderDetail.deposit) {
        message.warning('退款金额不能超过可退金额')
        return
      }
      const total = endForm.refundRent + endForm.refundDeposit
      const isOnline = orderDetail.payChannel !== 'OFFLINE'
      Modal.confirm({
        title: '结束订单',
        content: isOnline
          ? `确认结束订单？合计退款 ${getCurrencySymbol()} ${total.toFixed(2)}`
          : '确认结束订单？该订单为线下支付，如需要退款请线下处理退款',
        okText: '确定',
        cancelText: '取消',
        onOk() {
          orderDetail.orderStatus = 'TO_RETURN'
          const refundParts = []
          if (endForm.refundRent > 0) refundParts.push(`租金${endForm.refundRent.toFixed(2)}`)
          if (endForm.refundDeposit > 0) refundParts.push(`押金${endForm.refundDeposit.toFixed(2)}`)
          message.success(
            `订单已结束，已归还电池${refundParts.length ? `，退款${refundParts.join('、')}` : ''}`,
          )
          endVisible.value = false
        },
      })
    })
    .catch(() => {})
}

const batteryNoOptions = [
  'BAT-80001',
  'BAT-80002',
  'BAT-80003',
  'BAT-80004',
  'BAT-80005',
  'BAT-80006',
  'BAT-80007',
  'BAT-80008',
  'BAT-80009',
].map((v) => ({ value: v, label: v }))

const assignBatteryVisible = ref(false)
const assignBatteryForm = reactive({
  batteryNo: '',
})
const handleAssignBattery = () => {
  assignBatteryForm.batteryNo = orderDetail.batteryNo || ''
  assignBatteryVisible.value = true
}
const handleAssignBatteryConfirm = () => {
  orderDetail.batteryNo = assignBatteryForm.batteryNo
  message.success('已绑定电池')
  assignBatteryVisible.value = false
}

const cancelVisible = ref(false)
const cancelForm = reactive({
  reason: '',
})

const handleOpenCancelModal = () => {
  cancelForm.reason = ''
  cancelVisible.value = true
}

const handleCancelOrder = () => {
  Modal.confirm({
    title: '取消订单',
    content: '确定取消该订单？取消后不可恢复',
    okText: '确定',
    cancelText: '取消',
    onOk() {
      orderDetail.orderStatus = 'CANCELLED'
      if (orderDetail.payStatus === 'PAID') {
        orderDetail.payStatus = 'UNPAID'
      }
      message.success('订单已取消')
      cancelVisible.value = false
    },
  })
}

const handleConfirmPay = () => {
  Modal.confirm({
    title: '确认支付',
    content: '确认用户已完成线下支付？',
    onOk: () => {
      orderDetail.payStatus = 'PAID'
      orderDetail.orderStatus = 'READY'
      const d = new Date()
      const p = (n) => String(n).padStart(2, '0')
      orderDetail.payTime = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(
        d.getDate(),
      )} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
      message.success('已确认收款，订单待取用')
    },
  })
}

// 与列表同构的模拟数据，保证详情与列表展示一致
const mockOrders = [
  {
    orderNo: 'BAT202608240013',
    account: 'siti_rahayu',
    phone: '081344455566',
    email: 'siti@example.com',
    batteryModel: 'YD-BAT-002',
    batteryNo: 'BAT-80010',
    orderStatus: 'IN_USE',
    rentFee: 20000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 5,
    rentStart: '2026-08-20 09:00:00',
    rentEnd: '2026-08-25 09:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-20 08:35:00',
  },
  {
    orderNo: 'BAT202608160006',
    account: 'rina_saputri',
    phone: '081244455566',
    email: 'rina@example.com',
    batteryModel: 'YD-BAT-001',
    batteryNo: '',
    orderStatus: 'CREATED',
    rentFee: 20000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 3,
    rentStart: '2026-08-16 10:00:00',
    rentEnd: '2026-08-19 10:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-16 09:50:00',
  },
  {
    orderNo: 'BAT202608100001',
    account: 'budi_santoso',
    phone: '081277744422',
    email: 'budi@example.com',
    batteryModel: 'YD-BAT-001',
    batteryNo: '',
    orderStatus: 'READY',
    rentFee: 20000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 5,
    rentStart: '2026-08-10 19:00:00',
    rentEnd: '2026-08-13 19:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-10 19:05:21',
    payTime: '2026-08-10 19:05:35',
  },
  {
    orderNo: 'BAT202608130003',
    account: 'user_annie',
    phone: '081234567890',
    email: 'annie@example.com',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80003',
    orderStatus: 'IN_USE',
    rentFee: 40000,
    deposit: 100000,
    rentType: 'monthly',
    rentCount: 2,
    rentStart: '2026-08-13 09:00:00',
    rentEnd: '2026-10-13 09:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-13 09:12:33',
    payTime: '2026-08-13 09:12:58',
    pickupTime: '2026-08-13 09:30:00',
  },
  {
    orderNo: 'BAT202608150007',
    account: 'agus_setiawan',
    phone: '081266677788',
    email: 'agus@example.com',
    batteryModel: 'YD-BAT-002',
    batteryNo: 'BAT-80007',
    orderStatus: 'TO_RETURN',
    rentFee: 40000,
    deposit: 100000,
    rentType: 'weekly',
    rentCount: 1,
    rentStart: '2026-08-15 13:00:00',
    rentEnd: '2026-08-22 13:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-15 13:10:00',
    payTime: '2026-08-15 13:10:25',
    pickupTime: '2026-08-15 14:00:00',
  },
  {
    orderNo: 'BAT202608140008',
    account: 'dewi_anggraini',
    phone: '081277788899',
    email: 'dewi@example.com',
    batteryModel: 'YD-BAT-003',
    batteryNo: 'BAT-80008',
    orderStatus: 'OVERDUE',
    rentFee: 40000,
    deposit: 100000,
    rentType: 'monthly',
    rentCount: 2,
    rentStart: '2026-08-14 15:00:00',
    rentEnd: '2026-10-14 15:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-14 15:05:00',
    payTime: '2026-08-14 15:05:20',
    pickupTime: '2026-08-14 16:00:00',
  },
  {
    orderNo: 'BAT202608130009',
    account: 'budi_hartono',
    phone: '081288899900',
    email: 'budi2@example.com',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80009',
    orderStatus: 'BREACH',
    rentFee: 20000,
    deposit: 100000,
    rentType: 'weekly',
    rentCount: 2,
    rentStart: '2026-08-13 10:00:00',
    rentEnd: '2026-08-27 10:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-13 10:15:00',
    payTime: '2026-08-13 10:15:18',
    pickupTime: '2026-08-13 11:00:00',
  },
  {
    orderNo: 'BAT202608110004',
    account: 'siti_nurhaliza',
    phone: '081255599877',
    email: 'siti@example.com',
    batteryModel: 'YD-BAT-003',
    batteryNo: 'BAT-80004',
    orderStatus: 'COMPLETED',
    rentFee: 120000,
    deposit: 150000,
    completeTime: '2026-08-18 18:30:00',
    rentType: 'weekly',
    rentCount: 1,
    rentStart: '2026-08-11 08:00:00',
    rentEnd: '2026-08-18 08:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-11 08:30:00',
    payTime: '2026-08-11 08:30:22',
    pickupTime: '2026-08-11 09:00:00',
  },
  {
    orderNo: 'BAT202608090005',
    account: 'maya_putri',
    cancelTime: '2026-08-09 15:30:00',
    phone: '081233366699',
    email: 'maya@example.com',
    batteryModel: 'YD-BAT-002',
    batteryNo: 'BAT-80005',
    orderStatus: 'CANCELLED',
    rentFee: 40000,
    deposit: 100000,
    rentRefund: 40000,
    depositRefund: 100000,
    rentType: 'daily',
    rentCount: 2,
    rentStart: '2026-08-09 11:00:00',
    rentEnd: '2026-08-11 11:00:00',
    payChannel: '2C2P',
    payStatus: 'UNPAID',
    createTime: '2026-08-09 11:20:44',
    payTime: '2026-08-09 11:20:59',
    pickupTime: '2026-08-09 12:00:00',
  },
  {
    orderNo: 'BAT202608240015',
    account: 'rika_amalia',
    phone: '081377788899',
    email: 'rika@example.com',
    batteryModel: 'YD-BAT-001',
    batteryNo: '',
    orderStatus: 'CREATED',
    rentFee: 30000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 2,
    rentStart: '2026-08-24 14:00:00',
    rentEnd: '2026-08-26 14:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'UNPAID',
    createTime: '2026-08-24 13:20:00',
    payTime: '-',
  },
  {
    orderNo: 'BAT202608240016',
    account: 'bagus_pamungkas',
    phone: '081388899900',
    email: 'bagus@example.com',
    batteryModel: 'YD-BAT-002',
    batteryNo: 'BAT-80011',
    orderStatus: 'READY',
    rentFee: 40000,
    deposit: 100000,
    rentType: 'weekly',
    rentCount: 1,
    rentStart: '2026-08-24 15:00:00',
    rentEnd: '2026-08-31 15:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-24 14:10:00',
    payTime: '2026-08-24 14:15:00',
  },
  {
    orderNo: 'BAT202608240017',
    account: 'fitri_handayani',
    phone: '081399900011',
    email: 'fitri@example.com',
    batteryModel: 'YD-BAT-003',
    batteryNo: 'BAT-80012',
    orderStatus: 'TO_RETURN',
    rentFee: 60000,
    deposit: 150000,
    rentType: 'monthly',
    rentCount: 1,
    rentStart: '2026-08-20 09:00:00',
    rentEnd: '2026-09-20 09:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-20 08:30:00',
    payTime: '2026-08-20 08:35:00',
    pickupTime: '2026-08-20 09:00:00',
  },
  {
    orderNo: 'BAT202608240018',
    account: 'hendra_gunawan',
    phone: '081300011122',
    email: 'hendra@example.com',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80013',
    orderStatus: 'OVERDUE',
    rentFee: 30000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 4,
    rentStart: '2026-08-12 10:00:00',
    rentEnd: '2026-08-16 10:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-12 09:40:00',
    payTime: '2026-08-12 09:45:00',
    pickupTime: '2026-08-12 10:00:00',
  },
  {
    orderNo: 'BAT202608240019',
    account: 'indah_permatasari',
    phone: '081311122233',
    email: 'indah@example.com',
    batteryModel: 'YD-BAT-002',
    batteryNo: 'BAT-80014',
    orderStatus: 'BREACH',
    rentFee: 50000,
    deposit: 100000,
    rentType: 'weekly',
    rentCount: 2,
    rentStart: '2026-08-11 09:00:00',
    rentEnd: '2026-08-25 09:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-11 08:45:00',
    payTime: '2026-08-11 08:50:00',
    pickupTime: '2026-08-11 09:00:00',
  },
  {
    orderNo: 'BAT202608240020',
    account: 'joko_susilo',
    phone: '081322233344',
    email: 'joko2@example.com',
    batteryModel: 'YD-BAT-003',
    batteryNo: 'BAT-80015',
    orderStatus: 'COMPLETED',
    rentFee: 80000,
    deposit: 150000,
    completeTime: '2026-08-20 18:30:00',
    rentType: 'monthly',
    rentCount: 1,
    rentStart: '2026-08-06 09:00:00',
    rentEnd: '2026-09-06 09:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-06 08:50:00',
    payTime: '2026-08-06 08:55:00',
    pickupTime: '2026-08-06 09:00:00',
  },
  {
    orderNo: 'BAT202608240021',
    account: 'kartika_sari',
    phone: '081333344455',
    email: 'kartika@example.com',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80016',
    orderStatus: 'CANCELLED',
    rentFee: 25000,
    deposit: 50000,
    rentType: 'hourly',
    rentCount: 4,
    rentStart: '2026-08-21 13:00:00',
    rentEnd: '2026-08-21 17:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'UNPAID',
    createTime: '2026-08-21 12:30:00',
    payTime: '-',
  },
]

// TODO: 接入订单详情接口，当前取列表同构模拟数据
const orderDetail = reactive({
  storeName: '-',
  rentTypeText: '-',
  payStatus: 'PAID',
  payTime: '-',
  batteryStatus: '-',
  ...(mockOrders.find((o) => o.orderNo === route.query.orderNo) || mockOrders[0]),
})
</script>

<style scoped>
.ml-2 {
  margin-left: 8px;
}
.amount-text {
  color: #fa8c16;
  font-weight: 500;
}

.map-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 320px;
  background: #f0f0f0;
  border-radius: 4px;
  color: #999;
  font-size: 14px;
}
.map-icon {
  font-size: 48px;
  margin-bottom: 8px;
}
.track-body {
  display: flex;
  gap: 16px;
  align-items: stretch;
}
.track-map {
  flex: 1;
  min-height: 360px;
}
.track-device-panel {
  width: 320px;
  flex-shrink: 0;
  border-left: 1px solid #f0f0f0;
  padding-left: 16px;
}
.device-group {
  margin-bottom: 16px;
}
.device-group-title {
  font-weight: 600;
  margin-bottom: 8px;
  color: rgba(0, 0, 0, 0.85);
}
.device-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border: 1px solid #f0f0f0;
  border-radius: 6px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s;
}
.device-item:hover {
  border-color: #91caff;
}
.device-item.active {
  border-color: #1677ff;
  background: #e6f4ff;
}
.device-info {
  display: flex;
  flex-direction: column;
}
.device-model {
  font-weight: 500;
  color: rgba(0, 0, 0, 0.85);
}
.device-sn {
  color: #999;
  font-size: 12px;
  margin-top: 2px;
}
.track-slider-wrap {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}
.track-slider-wrap .play-btn {
  flex-shrink: 0;
  margin-right: 12px;
}
.track-slider-wrap .ant-slider {
  flex: 1;
}
.track-time-picker.ant-picker {
  border-color: #d9d9d9;
  border-radius: 6px;
  width: 420px;
}
.track-time-picker.ant-picker:hover,
.track-time-picker.ant-picker-focused,
.track-time-picker.ant-picker.ant-picker-focused {
  border-color: #d9d9d9;
  box-shadow: none;
}
.track-time-picker.ant-picker .ant-picker-clear {
  display: none;
}
.track-time-picker.ant-picker .ant-picker-suffix .anticon {
  color: rgba(0, 0, 0, 0.45);
}
</style>
