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
        <order-top-actions
          :order-status="orderDetail.orderStatus"
          @cancel="handleOpenCancelModal"
          @end="handleOpenEndModal"
        />
      </template>
      <a-descriptions title="基础信息" :column="4">
        <a-descriptions-item label="所属门店">{{
          orderDetail.storeName || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="订单编号">{{ orderDetail.orderNo || '-' }}</a-descriptions-item>
        <a-descriptions-item label="业务类型">
          <a-tag :color="isRentToOwn ? 'gold' : 'green'">
            {{ isRentToOwn ? '以租代购' : '租赁' }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="租期">{{ leaseTimeRange }}</a-descriptions-item>
        <a-descriptions-item v-if="isRentToOwn && orderDetail.totalPeriods" label="已租">
          {{ orderDetail.rentCount }} / {{ orderDetail.totalPeriods }} 期
        </a-descriptions-item>
        <a-descriptions-item v-if="!isRentToOwn" label="自动续租">
          <a-switch v-model:checked="autoRenewOn" :disabled="!autoRenewEnabled" />
        </a-descriptions-item>
        <a-descriptions-item label="创建时间">{{
          orderDetail.createTime || '-'
        }}</a-descriptions-item>
        <a-descriptions-item v-if="orderDetail.orderStatus === 'CANCELLED'" label="取消时间">{{
          orderDetail.cancelTime || '-'
        }}</a-descriptions-item>
        <a-descriptions-item v-if="orderDetail.orderStatus === 'COMPLETED'" label="完成时间">{{
          orderDetail.completeTime || '-'
        }}</a-descriptions-item>
      </a-descriptions>

      <a-descriptions title="用户账号" :column="4">
        <a-descriptions-item label="账号"
          ><a>{{ orderDetail.account || '-' }}</a></a-descriptions-item
        >
        <a-descriptions-item label="手机号"
          ><a :href="orderDetail.phone ? 'tel:' + orderDetail.phone : null">{{
            orderDetail.phone || '-'
          }}</a></a-descriptions-item
        >
        <a-descriptions-item label="邮箱"
          ><a :href="orderDetail.email ? 'mailto:' + orderDetail.email : null">{{
            orderDetail.email || '-'
          }}</a></a-descriptions-item
        >
      </a-descriptions>

      <a-descriptions title="用车人" :column="3">
        <a-descriptions-item label="姓名">{{
          orderDetail.realNameInfo?.name || '—'
        }}</a-descriptions-item>
        <a-descriptions-item label="身份证">{{
          orderDetail.realNameInfo?.idNo || '—'
        }}</a-descriptions-item>
        <a-descriptions-item label="驾驶证">{{
          orderDetail.realNameInfo?.driverNo || '—'
        }}</a-descriptions-item>
        <a-descriptions-item label="身份证照片">
          <template v-if="(orderDetail.realNameInfo?.idPhotos || []).length">
            <a-image
              v-for="p in orderDetail.realNameInfo.idPhotos"
              :key="p.id"
              :width="80"
              :src="p.url"
              style="margin-right: 8px"
            />
          </template>
          <span v-else>—</span>
        </a-descriptions-item>
        <a-descriptions-item label="驾驶证照片">
          <template v-if="(orderDetail.realNameInfo?.driverPhotos || []).length">
            <a-image
              v-for="p in orderDetail.realNameInfo.driverPhotos"
              :key="p.id"
              :width="80"
              :src="p.url"
              style="margin-right: 8px"
            />
          </template>
          <span v-else>—</span>
        </a-descriptions-item>
      </a-descriptions>
    </a-card>

    <!-- 费用明细/资金操作：公共 fee-detail（order-fund-panel），表格与操作弹窗组件内自含 -->
    <fee-detail ref="feePanelRef" :order-detail="orderDetail" @pay-split-saved="onPaySplitSaved" />

    <!-- 用户资料 / 车辆轨迹 / 电池轨迹：统一合并 tab（电池订单仅电池轨迹） -->
    <detail-tabs
      :order-detail="orderDetail"
      :show-vehicle="false"
      :show-battery="true"
      @assign-battery="handleAssignBattery"
    />

    <!-- 绑定电池弹窗：公共组件 -->
    <assign-battery-modal ref="assignBatteryRef" :order-detail="orderDetail" />

    <!-- 取消订单弹窗：公共组件（线下金额 + 支付状态标签） -->
    <cancel-order-modal
      ref="cancelOrderRef"
      :order-detail="orderDetail"
      :show-offline-amount="true"
      :show-pay-status="true"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRoute } from 'vue-router'
import DetailTabs from '../../detail-tabs/index.vue'
import FeeDetail from '../../fee-detail/index.vue'
import CancelOrderModal from '../../cancel-order/modal.vue'
import OrderTopActions from '../../order-top-actions/index.vue'
import AssignBatteryModal from '../../assign-battery/modal.vue'
import {
  attachMockInstallmentBills,
  getLeaseRange,
  isRentToOwnOrder,
} from '../../../utils/orderLifecycle.js'

const route = useRoute()

// 自动续租开关（订单维度，opt-in，默认关闭；类型开关来自订单配置，原型默认启用）
const autoRenewOn = ref(false)
const autoRenewEnabled = ref(true)
// 退款记录弹窗已抽为公共组件（order/refund-record/modal.vue），列表 / 合计在组件内完成
const orderStatusMap = {
  CREATED: '已创建',
  READY: '待绑定',
  IN_USE: '租赁中',
  TO_RETURN: '即将到期',
  OVERDUE: '已到期',
  BREACH: '违约锁单',
  COMPLETED: '已完成',
  BUYOUT: '已买断',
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
  BUYOUT: 'gold',
  CANCELLED: 'default',
}
const getOrderStatusText = (s) => orderStatusMap[s] || s
const getOrderStatusColor = (s) => orderStatusColorMap[s] || 'default'

// 资金操作（退款/结束订单/改价/取消续租/确认支付/退款记录）已收敛到公共 fee-detail（order-fund-panel）
// 本页仅保留：结束订单入口转发 + 改价成功后同步列表 mock 数据
const feePanelRef = ref()
const handleOpenEndModal = () => {
  feePanelRef.value?.openEndModal()
}
const onPaySplitSaved = ({ orderNo, newRent, newDeposit, changeRecords }) => {
  const mock = mockOrders.find((o) => o.orderNo === orderDetail.orderNo)
  if (!mock) return
  // 账期改价：只更新该期租金
  const bill = (mock.installmentBills || []).find((b) => b.billNo === orderNo)
  if (bill) {
    bill.rentAmount = newRent
    if (!Array.isArray(bill.priceChanges)) bill.priceChanges = []
    bill.priceChanges.unshift(...changeRecords)
    return
  }
  const mt =
    orderNo === orderDetail.orderNo
      ? mock
      : (mock.renewSubOrders || []).find((r) => r.subOrderNo === orderNo)
  if (!mt) return
  mt.rentFee = newRent
  mt.deposit = newDeposit
  if (!Array.isArray(mt.priceChanges)) mt.priceChanges = []
  mt.priceChanges.unshift(...changeRecords)
}

const assignBatteryRef = ref()
const handleAssignBattery = () => {
  assignBatteryRef.value?.open()
}

const cancelOrderRef = ref()
const handleOpenCancelModal = () => {
  cancelOrderRef.value?.open()
}

// 证件照片占位图（离线可用，可点击预览）
const photoSrc = (seed) =>
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="160"><rect width="100%" height="100%" fill="#eef0f3"/><text x="50%" y="50%" font-size="13" fill="#8c8c8c" text-anchor="middle" dominant-baseline="middle">${seed}</text></svg>`,
  )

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
    rentFee: 18000,
    deposit: 100000,
    rentType: 'daily',
    rentCount: 5,
    rentStart: '2026-08-20 09:00:00',
    rentEnd: '2026-08-25 09:00:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    createTime: '2026-08-20 08:35:00',
    renewNo: 'XN202608220002',
    renewType: 'MANUAL',
    renewStatus: 'APPROVED',
    subOrderNo: 'BAT202608260014',
    // 主订单资金明细：改价 / 支付
    priceChanges: [
      {
        changeNo: 'GJ202608220001',
        changeType: 'RENT',
        oldAmount: 20000,
        newAmount: 18000,
        diffAmount: -2000,
        oldDeposit: 100000,
        newDeposit: 100000,
        diffDeposit: 0,
        reason: '电池租赁优惠',
        operator: 'op_admin',
        status: 'EFFECTIVE',
        createTime: '2026-08-22 10:00:00',
      },
    ],
    paySplitAudits: [
      {
        splitNo: 'CF202608220001',
        operator: 'op_admin',
        createTime: '2026-08-22 10:00:00',
        reason: '电池租赁优惠',
        before: {
          rentFee: 20000,
          deposit: 100000,
          rentSplit: [{ method: 'OFFLINE', amount: 20000 }],
          depositSplit: [{ method: 'OFFLINE', amount: 100000 }],
        },
        after: {
          rentFee: 18000,
          deposit: 100000,
          rentSplit: [{ method: 'WALLET', amount: 18000 }],
          depositSplit: [{ method: 'OFFLINE', amount: 100000 }],
        },
      },
    ],
    payItems: [
      {
        payItemNo: 'PAY202608200001',
        paySource: 'WALLET',
        amount: 60000,
        channelTradeNo: '-',
        payTime: '2026-08-20 08:35:00',
        operator: '-',
      },
      {
        payItemNo: 'PAY202608200002',
        paySource: 'OFFLINE',
        amount: 60000,
        channelTradeNo: 'CASH20260820',
        payTime: '2026-08-20 08:36:00',
        operator: 'op_admin',
      },
    ],
    // 续租单（以子单为主线，展开含改价/支付）
    renewSubOrders: [
      {
        subOrderNo: 'BAT202608260014',
        renewType: 'MANUAL',
        rentType: 'daily',
        rentCount: 5,
        newRentStart: '2026-08-25 09:00:00',
        newRentEnd: '2026-08-30 09:00:00',
        renewRentFee: 20000,
        subPayStatus: '待支付',
        priceChanges: [],
        payItems: [
          {
            payItemNo: 'PAY202608260001',
            paySource: 'WALLET',
            amount: 20000,
            channelTradeNo: '-',
            payTime: '2026-08-26 09:10:00',
            operator: '-',
          },
        ],
      },
      {
        subOrderNo: 'BAT202608300015',
        renewType: 'AUTO',
        rentType: 'daily',
        rentCount: 5,
        newRentStart: '2026-08-30 09:00:00',
        newRentEnd: '2026-09-04 09:00:00',
        renewRentFee: 20000,
        payChannel: 'WALLET',
        subPayStatus: '已支付',
        payTime: '2026-08-30 09:05:00',
        priceChanges: [],
        payItems: [
          {
            payItemNo: 'PAY202608300015',
            paySource: 'WALLET',
            amount: 20000,
            channelTradeNo: '-',
            payTime: '2026-08-30 09:05:00',
            operator: '-',
          },
        ],
      },
    ],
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
    renewSubOrders: [
      {
        subOrderNo: 'BAT202610130016',
        renewType: 'AUTO',
        rentType: 'monthly',
        rentCount: 1,
        newRentStart: '2026-10-13 09:00:00',
        newRentEnd: '2026-11-13 09:00:00',
        renewRentFee: 400000,
        payChannel: '2C2P',
        subPayStatus: '已支付',
        payTime: '2026-10-10 09:20:00',
      },
    ],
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
    renewSubOrders: [
      {
        subOrderNo: 'BAT202608250024',
        renewType: 'MANUAL',
        rentType: 'weekly',
        rentCount: 1,
        newRentStart: '2026-08-18 08:00:00',
        newRentEnd: '2026-08-25 08:00:00',
        renewRentFee: 120000,
        payChannel: '2C2P',
        subPayStatus: '已支付',
        payTime: '2026-08-18 08:05:00',
      },
      {
        subOrderNo: 'BAT202608250025',
        renewType: 'MANUAL',
        rentType: 'weekly',
        rentCount: 1,
        newRentStart: '2026-08-25 08:00:00',
        newRentEnd: '2026-09-01 08:00:00',
        renewRentFee: 120000,
        payChannel: '2C2P',
        subPayStatus: '待支付',
        cancelRenew: true,
      },
    ],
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

// 为主订单统一补充用车人示例，保证详情展示用车人资料
const PERIOD_KEY_MAP = { hourly: 'hour', daily: 'day', weekly: 'week', monthly: 'month' }
const PERIOD_LABEL_MAP = { hourly: '时租', daily: '日租', weekly: '周租', monthly: '月租' }
// 定价快照：补齐明细，便于费用明细展示租金构成（线下支付与 2C2P 订单同样生效）
const buildPricingSnapshot = (no, rentType, rent, deposit) => {
  const safeRent = Number(rent) || 0
  const base = Math.round(safeRent * 0.8)
  return {
    periodKey: PERIOD_KEY_MAP[rentType] || 'day',
    periodLabel: PERIOD_LABEL_MAP[rentType] || '日租',
    mode: 'detail',
    rent: safeRent,
    deposit: Number(deposit) || 0,
    items: [
      { id: `${no}-base`, name: '基础租金', amount: base },
      { id: `${no}-service`, name: '增值服务费', amount: safeRent - base },
    ],
  }
}
mockOrders.forEach((o, i) => {
  // 总期数（原型：统一 920 期，实际应来自定价配置快照）
  if (!o.totalPeriods) o.totalPeriods = 920
  // 原型演示：指定订单为以租代购，一次性生成 2..12 期账期（与列表保持一致）
  if (o.orderNo === 'BAT202608240013') attachMockInstallmentBills(o, 12)
  if (!o.pricingSnapshot) {
    o.pricingSnapshot = buildPricingSnapshot(o.orderNo, o.rentType, o.rentFee, o.deposit)
  }
  ;(o.renewSubOrders || []).forEach((r) => {
    if (!r.pricingSnapshot && r.renewRentFee) {
      r.pricingSnapshot = buildPricingSnapshot(r.subOrderNo, r.rentType, r.renewRentFee, 0)
    }
  })
  if (!o.realNameInfo) {
    o.realNameInfo = {
      name: o.account,
      idNo: '3171011990030' + String(100 + i).slice(-3) + '012',
      driverNo: '1311011990030' + String(100 + i).slice(-3) + '518',
      idPhotos: [{ id: 'id' + i, time: '2026-08-20 10:00:00', url: photoSrc('身份证照片') }],
      driverPhotos: [{ id: 'dl' + i, time: '2026-08-20 10:00:00', url: photoSrc('驾驶证照片') }],
    }
  }
})

// TODO: 接入订单详情接口，当前取列表同构模拟数据
const orderDetail = reactive({
  storeName: '-',
  rentTypeText: '-',
  payStatus: 'PAID',
  payTime: '-',
  batteryStatus: '-',
  ...(mockOrders.find((o) => o.orderNo === route.query.orderNo) || mockOrders[0]),
})

// 租赁时间 = 主订单起 ~ 最后一个未取消续租单止（与列表同口径，见 ADR 0006）
const leaseTimeRange = computed(() => getLeaseRange(orderDetail))

// 买断仅由 C 端用户自助发起，后台不提供买断入口
const isRentToOwn = computed(() => isRentToOwnOrder(orderDetail))
</script>

<style scoped>
.ml-2 {
  margin-left: 8px;
}
.renew-expanded {
  padding: 8px 4px;
}
.renew-sub-title {
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
  margin: 12px 0 8px;
}
.renew-sub-title:first-child {
  margin-top: 0;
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
.device-time {
  color: #999;
  font-size: 12px;
  margin-top: 2px;
}
.empty-tip {
  color: #999;
  font-size: 13px;
  padding: 16px 0;
  text-align: center;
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
