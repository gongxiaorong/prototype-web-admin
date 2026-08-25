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
            @click="handleAssignVehicle"
            >{{ orderDetail.orderStatus === 'READY' ? '绑定车辆' : '更换车辆' }}</a-button
          >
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

    <!-- 车辆信息 -->
    <a-card title="车辆信息" class="mb-4">
      <a-descriptions :column="4">
        <a-descriptions-item label="车型">{{ orderDetail.carModel || '-' }}</a-descriptions-item>
        <a-descriptions-item label="车架号">{{ orderDetail.vin || '-' }}</a-descriptions-item>
        <a-descriptions-item label="中控编号">{{ orderDetail.ctrlNo || '-' }}</a-descriptions-item>
        <a-descriptions-item
          v-if="orderDetail.orderStatus !== 'CREATED' && orderDetail.orderStatus !== 'READY'"
          label="取用时间"
          >{{ orderDetail.pickupTime || '-' }}</a-descriptions-item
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

    <!-- 轨迹 -->
    <a-card
      class="mb-4"
      :tab-list="tabListNoTitle"
      :active-tab-key="noTitleKey"
      @tab-change="(key) => (noTitleKey = key)"
    >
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
          <div v-for="group in currentTrackGroups" :key="group.type" class="device-group">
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

    <!-- 绑定车辆弹窗 -->
    <a-modal
      :title="orderDetail.orderStatus === 'READY' ? '绑定车辆' : '更换车辆'"
      :open="assignVehicleVisible"
      width="600px"
      @cancel="assignVehicleVisible = false"
      @ok="handleAssignVehicleConfirm"
    >
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="车型">
          <span>{{ orderDetail.carModel || '-' }}</span>
        </a-form-item>
        <a-form-item v-if="orderDetail.orderStatus !== 'READY'" label="原车架号">
          <span>{{ orderDetail.vin || '-' }}</span>
        </a-form-item>
        <a-form-item label="车架号">
          <a-select
            v-model:value="assignVehicleForm.vin"
            show-search
            placeholder="请选择车架号"
            style="width: 100%"
            :options="vinOptions"
          />
        </a-form-item>
      </a-form>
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
import { ref, reactive, computed } from 'vue'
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
const getRentTypeText = (type, count) => {
  const unit = rentTypeUnitMap[type] || ''
  return `${rentTypeMap[type] || type} × ${count || 1}${unit}`
}
const getPayChannelText = (c) => payChannelMap[c] || c || '-'

const handleRefundRecord = () => {
  refundVisible.value = true
}

// 轨迹：当前 Tab、时间范围与回放
const tabListNoTitle = [
  { key: 'vehicle', tab: '车辆轨迹' },
  { key: 'battery', tab: '电池轨迹' },
]
const noTitleKey = ref('vehicle')
const trackTimeRange = ref([dayjs('2026-08-20 00:00:00'), dayjs('2026-08-21 23:59:59')])
const trackQuickRange = ref('all')
const sliderValue = ref(0)
const activeDeviceId = ref('v1')
const trackDeviceGroups = [
  {
    type: 'vehicle',
    title: '车辆',
    list: [
      { id: 'v1', model: '雅迪 T5', sn: 'VIN20260820001', status: 'bound' },
      { id: 'v2', model: '雅迪 V20', sn: 'VIN20260715007', status: 'replaced' },
    ],
  },
  {
    type: 'battery',
    title: '电池',
    list: [
      { id: 'b1', model: '天能 48V20Ah', sn: 'BAT20260820033', status: 'bound' },
      { id: 'b2', model: '超威 48V24Ah', sn: 'BAT20260718015', status: 'replaced' },
    ],
  },
]
const currentTrackGroups = computed(() =>
  noTitleKey.value === 'battery' ? [trackDeviceGroups[1]] : [trackDeviceGroups[0]]
)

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
  if (orderDetail.value.payChannel === 'OFFLINE') {
    Modal.confirm({
      title: '结束订单',
      content: '确认结束订单？该订单为线下支付，如需要退款请线下处理退款',
      okText: '确定',
      cancelText: '取消',
      onOk() {
        orderDetail.value.orderStatus = 'TO_RETURN'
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
      if (
        endForm.refundRent > orderDetail.value.rentFee ||
        endForm.refundDeposit > orderDetail.value.deposit
      ) {
        message.warning('退款金额不能超过可退金额')
        return
      }
      const total = endForm.refundRent + endForm.refundDeposit
      const isOnline = orderDetail.value.payChannel !== 'OFFLINE'
      Modal.confirm({
        title: '结束订单',
        content: isOnline
          ? `确认结束订单？合计退款 ${getCurrencySymbol()} ${total.toFixed(2)}`
          : '确认结束订单？该订单为线下支付，如需要退款请线下处理退款',
        okText: '确定',
        cancelText: '取消',
        onOk() {
          orderDetail.value.orderStatus = 'TO_RETURN'
          const refundParts = []
          if (endForm.refundRent > 0) refundParts.push(`租金${endForm.refundRent.toFixed(2)}`)
          if (endForm.refundDeposit > 0) refundParts.push(`押金${endForm.refundDeposit.toFixed(2)}`)
          message.success(
            `订单已结束${refundParts.length ? `，退款${refundParts.join('、')}` : ''}`,
          )
          endVisible.value = false
        },
      })
    })
    .catch(() => {})
}
const vinOptions = [
  'LVFAC2AG5J3000990',
  'LVFAC2AG5J3000123',
  'LVFAC2AG5J3000789',
  'LVFAC2AG5J3000101',
  'LVFAC2AG5J3000202',
  'LVFAC2AG5J3000303',
  'LVFAC2AG5J3000404',
  'LVFAC2AG5J3000505',
].map((v) => ({ value: v, label: v }))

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

const assignVehicleVisible = ref(false)
const assignVehicleForm = reactive({
  vin: '',
})
const handleAssignVehicle = () => {
  assignVehicleForm.vin = orderDetail.value.vin || ''
  assignVehicleVisible.value = true
}
const handleAssignVehicleConfirm = () => {
  orderDetail.value.vin = assignVehicleForm.vin
  message.success('已绑定车辆')
  assignVehicleVisible.value = false
}

const assignBatteryVisible = ref(false)
const assignBatteryForm = reactive({
  batteryNo: '',
})
const handleAssignBattery = () => {
  assignBatteryForm.batteryNo = orderDetail.value.batteryNo || ''
  assignBatteryVisible.value = true
}
const handleAssignBatteryConfirm = () => {
  orderDetail.value.batteryNo = assignBatteryForm.batteryNo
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
      orderDetail.value.orderStatus = 'CANCELLED'
      if (orderDetail.value.payStatus === 'PAID') {
        orderDetail.value.payStatus = 'UNPAID'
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
      orderDetail.value.payStatus = 'PAID'
      orderDetail.value.orderStatus = 'READY'
      const d = new Date()
      const p = (n) => String(n).padStart(2, '0')
      orderDetail.value.payTime = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(
        d.getDate(),
      )} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
      message.success('已确认收款，订单待取用')
    },
  })
}

// 与列表同构的模拟数据，保证详情与列表展示一致
const mockOrders = [
  {
    orderNo: 'PKG202608240014',
    account: 'agus_pratama',
    phone: '081322233344',
    email: 'agus@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-001',
    capacity: '48V 24Ah',
    orderStatus: 'IN_USE',
    rentFee: 100000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 7,
    rentStart: '2026-08-18 09:00:00',
    rentEnd: '2026-08-25 09:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    payTime: '2026-08-18 08:50:00',
    createTime: '2026-08-18 08:40:00',
  },
  {
    orderNo: 'PKG202608240011',
    account: 'joko_widodo',
    phone: '081299988877',
    email: 'joko@example.com',
    packageName: '长租尊享套餐',
    carModel: 'YD-E-Bike Pro',
    batteryModel: 'YD-BAT-002',
    capacity: '60V 32Ah',
    orderStatus: 'CREATED',
    rentFee: 800000,
    deposit: 300000,
    rentType: 'monthly',
    rentCount: 1,
    rentStart: '2026-08-25 09:00:00',
    rentEnd: '2026-09-25 09:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'UNPAID',
    createTime: '2026-08-24 11:30:12',
  },
  {
    orderNo: 'PKG202608160006',
    account: 'rina_saputri',
    phone: '081244455566',
    email: 'rina@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-001',
    capacity: '48V 24Ah',
    orderStatus: 'CREATED',
    rentFee: 100000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 3,
    rentStart: '2026-08-16 10:00:00',
    rentEnd: '2026-08-19 10:00:00',
    payChannel: '2C2P',
    payStatus: 'UNPAID',
    createTime: '2026-08-16 09:50:00',
  },
  {
    orderNo: 'PKG202608100001',
    account: 'budi_santoso',
    phone: '081277744422',
    email: 'budi@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80001',
    capacity: '48V 24Ah',
    orderStatus: 'READY',
    rentFee: 100000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 7,
    rentStart: '2026-08-10 19:00:00',
    rentEnd: '2026-08-17 19:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-10 19:05:21',
    payTime: '2026-08-10 19:05:35',
  },
  {
    orderNo: 'PKG202608130003',
    account: 'user_annie',
    phone: '081234567890',
    email: 'annie@example.com',
    packageName: '长租尊享套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80003',
    capacity: '72V 40Ah',
    orderStatus: 'IN_USE',
    rentFee: 150000,
    deposit: 100000,
    rentType: 'weekly',
    rentCount: 2,
    rentStart: '2026-08-13 09:00:00',
    rentEnd: '2026-08-27 09:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-13 09:12:33',
    payTime: '2026-08-13 09:12:58',
    pickupTime: '2026-08-13 09:30:00',
  },
  {
    orderNo: 'PKG202608150007',
    account: 'agus_setiawan',
    phone: '081266677788',
    email: 'agus@example.com',
    packageName: '长租尊享套餐',
    carModel: 'YD-E-Bike Pro',
    batteryModel: 'YD-BAT-002',
    batteryNo: 'BAT-80007',
    capacity: '60V 32Ah',
    orderStatus: 'TO_RETURN',
    rentFee: 150000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 1,
    rentStart: '2026-08-15 13:00:00',
    rentEnd: '2026-08-22 13:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-15 13:10:00',
    payTime: '2026-08-15 13:10:25',
    pickupTime: '2026-08-15 14:00:00',
  },
  {
    orderNo: 'PKG202608140008',
    account: 'dewi_anggraini',
    phone: '081277788899',
    email: 'dewi@example.com',
    packageName: '长租尊享套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-003',
    batteryNo: 'BAT-80008',
    capacity: '60V 32Ah',
    orderStatus: 'OVERDUE',
    rentFee: 800000,
    deposit: 150000,
    rentType: 'weekly',
    rentCount: 2,
    rentStart: '2026-08-14 15:00:00',
    rentEnd: '2026-10-14 15:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-14 15:05:00',
    payTime: '2026-08-14 15:05:20',
    pickupTime: '2026-08-14 16:00:00',
  },
  {
    orderNo: 'PKG202608130009',
    account: 'budi_hartono',
    phone: '081288899900',
    email: 'budi2@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Pro',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80009',
    capacity: '72V 40Ah',
    orderStatus: 'BREACH',
    rentFee: 150000,
    deposit: 100000,
    rentType: 'monthly',
    rentCount: 2,
    rentStart: '2026-08-13 10:00:00',
    rentEnd: '2026-08-27 10:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-13 10:15:00',
    payTime: '2026-08-13 10:15:18',
    pickupTime: '2026-08-13 11:00:00',
  },
  {
    orderNo: 'PKG202608110004',
    account: 'siti_nurhaliza',
    phone: '081255599877',
    email: 'siti@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80004',
    capacity: '48V 24Ah',
    orderStatus: 'COMPLETED',
    rentFee: 100000,
    deposit: 100000,
    completeTime: '2026-08-18 18:30:00',
    rentType: 'daily',
    rentCount: 7,
    rentStart: '2026-08-11 08:00:00',
    rentEnd: '2026-08-18 08:00:00',
    payChannel: '2C2P',
    createTime: '2026-08-11 08:30:00',
    payTime: '2026-08-11 08:30:22',
    pickupTime: '2026-08-11 09:00:00',
  },
  {
    orderNo: 'PKG202608090005',
    account: 'maya_putri',
    cancelTime: '2026-08-09 15:30:00',
    phone: '081233366699',
    email: 'maya@example.com',
    packageName: '长租尊享套餐',
    carModel: 'YD-E-Bike Pro',
    batteryModel: 'YD-BAT-002',
    batteryNo: 'BAT-80005',
    capacity: '72V 40Ah',
    orderStatus: 'CANCELLED',
    rentFee: 800000,
    deposit: 150000,
    rentRefund: 110000,
    depositRefund: 100000,
    rentType: 'daily',
    rentCount: 1,
    rentStart: '2026-08-09 11:00:00',
    rentEnd: '2026-09-09 11:00:00',
    payChannel: '2C2P',
    payStatus: 'UNPAID',
    createTime: '2026-08-09 11:20:44',
    payTime: '2026-08-09 11:20:59',
    pickupTime: '2026-08-09 12:00:00',
  },
  {
    orderNo: 'PKG202608240015',
    account: 'rika_amalia',
    phone: '081377788899',
    email: 'rika@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80011',
    capacity: '48V 24Ah',
    orderStatus: 'READY',
    rentFee: 100000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 2,
    rentStart: '2026-08-24 14:00:00',
    rentEnd: '2026-08-26 14:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-24 13:15:00',
    payTime: '2026-08-24 13:20:00',
  },
  {
    orderNo: 'PKG202608240016',
    account: 'bagus_pamungkas',
    phone: '081388899900',
    email: 'bagus@example.com',
    packageName: '周末畅骑套餐',
    carModel: 'YD-E-Bike Pro',
    batteryModel: 'YD-BAT-003',
    batteryNo: 'BAT-80012',
    capacity: '60V 32Ah',
    orderStatus: 'TO_RETURN',
    rentFee: 150000,
    deposit: 100000,
    rentType: 'weekly',
    rentCount: 1,
    rentStart: '2026-08-20 10:00:00',
    rentEnd: '2026-08-27 10:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-20 09:40:00',
    payTime: '2026-08-20 09:45:00',
    pickupTime: '2026-08-20 10:00:00',
  },
  {
    orderNo: 'PKG202608240017',
    account: 'fitri_handayani',
    phone: '081399900011',
    email: 'fitri@example.com',
    packageName: '长租尊享套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-002',
    batteryNo: 'BAT-80013',
    capacity: '60V 32Ah',
    orderStatus: 'OVERDUE',
    rentFee: 800000,
    deposit: 300000,
    rentType: 'monthly',
    rentCount: 1,
    rentStart: '2026-08-10 09:00:00',
    rentEnd: '2026-09-10 09:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-10 08:25:00',
    payTime: '2026-08-10 08:30:00',
    pickupTime: '2026-08-10 09:00:00',
  },
  {
    orderNo: 'PKG202608240018',
    account: 'hendra_gunawan',
    phone: '081300011122',
    email: 'hendra@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Pro',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80014',
    capacity: '48V 24Ah',
    orderStatus: 'BREACH',
    rentFee: 100000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 7,
    rentStart: '2026-08-08 10:00:00',
    rentEnd: '2026-08-15 10:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-08 09:45:00',
    payTime: '2026-08-08 09:50:00',
    pickupTime: '2026-08-08 10:00:00',
  },
  {
    orderNo: 'PKG202608240019',
    account: 'indah_permatasari',
    phone: '081311122233',
    email: 'indah@example.com',
    packageName: '标准骑行套餐',
    carModel: 'YD-E-Bike Lite',
    batteryModel: 'YD-BAT-001',
    batteryNo: 'BAT-80015',
    capacity: '48V 24Ah',
    orderStatus: 'COMPLETED',
    rentFee: 100000,
    deposit: 100000,
    completeTime: '2026-08-21 18:30:00',
    rentType: 'daily',
    rentCount: 3,
    rentStart: '2026-08-18 09:00:00',
    rentEnd: '2026-08-21 09:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-18 08:35:00',
    payTime: '2026-08-18 08:40:00',
    pickupTime: '2026-08-18 09:00:00',
  },
  {
    orderNo: 'PKG202608240020',
    account: 'joko_susilo',
    phone: '081322233344',
    email: 'joko2@example.com',
    packageName: '周末畅骑套餐',
    carModel: 'YD-E-Bike Pro',
    batteryModel: 'YD-BAT-002',
    batteryNo: 'BAT-80016',
    capacity: '60V 32Ah',
    orderStatus: 'CANCELLED',
    rentFee: 150000,
    deposit: 100000,
    rentType: 'weekly',
    rentCount: 2,
    rentStart: '2026-08-22 11:00:00',
    rentEnd: '2026-09-05 11:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'UNPAID',
    createTime: '2026-08-22 10:20:00',
    payTime: '-',
  },
]

// TODO: 接入订单详情接口，当前取列表同构模拟数据
const orderDetail = ref({
  storeName: '-',
  capacity: '-',
  rentTypeText: '-',
  payStatus: 'PAID',
  payTime: '-',
  centralNo: '-',
  vin: '-',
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
