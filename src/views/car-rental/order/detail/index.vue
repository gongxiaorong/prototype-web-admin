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
          <a-switch
            :checked="autoRenewOn"
            :disabled="!autoRenewEnabled"
            @change="onAutoRenewChange"
          />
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

    <!-- 改价记录弹窗：由公共组件按行展示改价/拆分历史记录 -->

    <!-- 用户资料 / 车辆轨迹 / 电池轨迹：统一合并 tab（车辆订单仅车辆轨迹） -->
    <detail-tabs
      :order-detail="orderDetail"
      :show-vehicle="true"
      :show-battery="false"
      @assign-vehicle="handleAssignVehicle"
    />

    <!-- 绑定车辆弹窗：公共组件（车型字段 vehicleModel） -->
    <assign-vehicle-modal ref="assignVehicleRef" :order-detail="orderDetail" />

    <!-- 取消订单弹窗：公共组件（仅原因填写） -->
    <cancel-order-modal ref="cancelOrderRef" :order-detail="orderDetail" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import DetailTabs from '../detail-tabs/index.vue'
import FeeDetail from '../fee-detail/index.vue'
import CancelOrderModal from '../cancel-order/modal.vue'
import OrderTopActions from '../order-top-actions/index.vue'
import AssignVehicleModal from '../assign-vehicle/modal.vue'
import { renewConfig } from '../../config/operation/renewConfigStore.js'
import {
  attachMockInstallmentBills,
  getLeaseRange,
  isRentToOwnOrder,
} from '../../utils/orderLifecycle.js'

const route = useRoute()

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
const getOrderStatusText = (status) => orderStatusMap[status] || status
const getOrderStatusColor = (status) => orderStatusColorMap[status] || 'default'

// 租赁时间 = 主订单起 ~ 最后一个未取消续租单止（与列表同口径，见 ADR 0006）
const leaseTimeRange = computed(() =>
  orderDetail.value ? getLeaseRange(orderDetail.value) : '-',
)

// 证件照片占位图（离线可用，可点击预览）
const photoSrc = (seed) =>
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="160"><rect width="100%" height="100%" fill="#eef0f3"/><text x="50%" y="50%" font-size="13" fill="#8c8c8c" text-anchor="middle" dominant-baseline="middle">${seed}</text></svg>`,
  )

// 与列表同构的模拟数据，保证详情与列表展示一致
const mockOrders = [
  {
    orderNo: 'YD202608240012',
    account: 'dewi_lestari',
    phone: '081311122233',
    email: 'dewi@example.com',
    realNameInfo: {
      name: 'Dewi Lestari',
      idNo: '317101199003075012',
      driverNo: '131101199003070518',
      idPhotos: [{ id: 'p1', time: '2026-08-22 08:30:00', url: photoSrc('身份证照片') }],
      driverPhotos: [{ id: 'p2', time: '2026-08-22 08:30:00', url: photoSrc('驾驶证照片') }],
    },
    supplementaryDocs: [],
    vehicleModel: 'V5',
    vin: 'LVFAC2AG5J3000888',
    orderStatus: 'IN_USE',
    rentFee: 150000,
    deposit: 300000,
    rentType: 'daily',
    rentCount: 3,
    rentStart: '2026-08-22 09:00:00',
    rentEnd: '2026-08-25 09:00:00',
    createTime: '2026-08-22 08:40:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    payTime: '2026-08-24 08:40:00',
    renewNo: 'XN202608230001',
    renewType: 'MANUAL',
    renewStatus: 'APPROVED',
    subOrderNo: 'YD202608260013',
    // 主订单资金明细：改价 / 支付（本单未改价），支付含 3 个渠道
    priceChanges: [],
    paymentSplit: {
      rentSplit: [
        { method: '2C2P', amount: 80000 },
        { method: 'OFFLINE', amount: 40000 },
        { method: 'WALLET', amount: 30000 },
      ],
      depositSplit: [
        { method: '2C2P', amount: 120000 },
        { method: 'OFFLINE', amount: 100000 },
        { method: 'WALLET', amount: 80000 },
      ],
    },
    // 真实支付流水（按渠道聚合 = 应付 450000）
    payItems: [
      {
        payItemNo: 'PAY202608240001',
        paySource: '2C2P',
        amount: 200000,
        channelTradeNo: '2C2P202608240012',
        payTime: '2026-08-24 08:40:00',
        operator: '-',
      },
      {
        payItemNo: 'PAY202608240002',
        paySource: 'OFFLINE',
        amount: 150000,
        channelTradeNo: 'CASH202608240013',
        payTime: '2026-08-24 08:40:00',
        operator: 'op_admin',
      },
      {
        payItemNo: 'PAY202608240003',
        paySource: 'WALLET',
        amount: 100000,
        channelTradeNo: 'WALLET202608240012',
        payTime: '2026-08-24 08:40:00',
        operator: '-',
      },
    ],
    // 改价审计：每次提交沉淀一条（当前拆分=最新一条，覆盖式）
    paySplitAudits: [
      {
        splitNo: 'CF202608240001',
        operator: 'op_admin',
        createTime: '2026-08-24 08:39:30',
        reason: '部分转线下支付',
        before: {
          rentFee: 150000,
          deposit: 300000,
          rentSplit: [{ method: '2C2P', amount: 150000 }],
          depositSplit: [{ method: '2C2P', amount: 300000 }],
        },
        after: {
          rentFee: 150000,
          deposit: 300000,
          rentSplit: [
            { method: '2C2P', amount: 80000 },
            { method: 'OFFLINE', amount: 40000 },
            { method: 'WALLET', amount: 30000 },
          ],
          depositSplit: [
            { method: '2C2P', amount: 120000 },
            { method: 'OFFLINE', amount: 100000 },
            { method: 'WALLET', amount: 80000 },
          ],
        },
      },
    ],
    // 退款记录：独立于改价记录（改价/拆分），退款含 3 个渠道
    refundRecords: [
      {
        refundNo: 'TK202608250001',
        refundTime: '2026-08-25 14:20:00',
        operator: 'op_admin',
        reason: '部分退款',
        rentAmount: 50000,
        depositAmount: 100000,
        refundStatus: 'SUCCESS',
        items: [
          { part: 'rent', method: '2C2P', amount: 20000 },
          { part: 'rent', method: 'OFFLINE', amount: 15000 },
          { part: 'rent', method: 'WALLET', amount: 15000 },
          { part: 'deposit', method: '2C2P', amount: 40000 },
          { part: 'deposit', method: 'OFFLINE', amount: 30000 },
          { part: 'deposit', method: 'WALLET', amount: 30000 },
        ],
      },
    ],
    // 续租单（以子单为主线，不含改价/支付明细）
    renewSubOrders: [
      {
        subOrderNo: 'YD202608260013',
        renewType: 'MANUAL',
        rentType: 'daily',
        rentCount: 3,
        newRentStart: '2026-08-25 09:00:00',
        newRentEnd: '2026-08-28 09:00:00',
        renewRentFee: 150000,
        payChannel: '2C2P',
        subPayStatus: '待支付',
      },
      {
        subOrderNo: 'YD202608280014',
        renewType: 'AUTO',
        rentType: 'daily',
        rentCount: 2,
        newRentStart: '2026-08-28 09:00:00',
        newRentEnd: '2026-08-30 09:00:00',
        renewRentFee: 100000,
        payChannel: '2C2P',
        subPayStatus: '已支付',
        payTime: '2026-08-28 09:05:00',
      },
    ],
  },
  {
    orderNo: 'YD202609010099',
    account: 'sinta_permatasari',
    phone: '081298765432',
    email: 'sinta@example.com',
    supplementaryDocs: [],
    vehicleModel: 'V2',
    vin: 'LVFAC2AG5J3000999',
    orderStatus: 'IN_USE',
    rentFee: 200000,
    deposit: 300000,
    rentType: 'daily',
    rentCount: 4,
    rentStart: '2026-08-30 10:00:00',
    rentEnd: '2026-09-03 10:00:00',
    createTime: '2026-08-30 09:30:00',
    payChannel: '2C2P',
    payStatus: 'PAID',
    payTime: '2026-08-30 09:35:00',
    renewNo: 'XN202609010001',
    renewType: 'AUTO',
    renewStatus: 'APPROVED',
    subOrderNo: 'YD202609050021',
    priceChanges: [],
    paymentSplit: {
      rentSplit: [{ method: '2C2P', amount: 200000 }],
      depositSplit: [{ method: '2C2P', amount: 300000 }],
    },
    payItems: [
      {
        payItemNo: 'PAY202608300099',
        paySource: '2C2P',
        amount: 500000,
        channelTradeNo: '2C2P202608300099',
        payTime: '2026-08-30 09:35:00',
        operator: '-',
      },
    ],
    paySplitAudits: [],
    refundRecords: [],
    renewSubOrders: [
      {
        subOrderNo: 'YD202609050021',
        renewType: 'AUTO',
        rentType: 'daily',
        rentCount: 2,
        newRentStart: '2026-09-03 10:00:00',
        newRentEnd: '2026-09-05 10:00:00',
        renewRentFee: 100000,
        payChannel: '2C2P',
        subPayStatus: '已支付',
        payTime: '2026-09-01 12:00:00',
      },
    ],
  },
  {
    orderNo: 'YD202608160006',
    account: 'rina_saputri',
    phone: '081244455566',
    email: 'rina@example.com',
    vehicleModel: 'V3',
    vin: '',
    orderStatus: 'CREATED',
    rentFee: 80000,
    deposit: 150000,
    rentType: 'hourly',
    rentCount: 2,
    rentStart: '2026-08-16 10:00:00',
    rentEnd: '2026-08-16 12:00:00',
    createTime: '2026-08-16 09:50:00',
    payChannel: '2C2P',
  },
  {
    orderNo: 'YD202608100004',
    account: 'budi_santoso',
    phone: '081277744422',
    email: 'budi@example.com',
    vehicleModel: 'V1',
    vin: '',
    orderStatus: 'READY',
    rentFee: 50000,
    deposit: 100000,
    rentType: 'hourly',
    rentCount: 5,
    rentStart: '2026-08-10 19:00:00',
    rentEnd: '2026-08-10 24:00:00',
    createTime: '2026-08-10 19:05:21',
    payChannel: '2C2P',
    payTime: '2026-08-10 19:05:35',
  },
  {
    orderNo: 'YD202608130001',
    account: 'user_annie',
    phone: '081234567890',
    email: 'annie@example.com',
    vehicleModel: 'V3',
    vin: 'LVFAC2AG5J3000123',
    orderStatus: 'IN_USE',
    rentFee: 1200000,
    deposit: 500000,
    rentType: 'monthly',
    rentCount: 2,
    rentStart: '2026-08-13 09:00:00',
    rentEnd: '2026-10-13 09:00:00',
    createTime: '2026-08-13 09:12:33',
    payChannel: '2C2P',
    payTime: '2026-08-13 09:12:58',
    pickupTime: '2026-08-13 09:30:00',
    renewSubOrders: [
      {
        subOrderNo: 'YD202610130023',
        renewType: 'AUTO',
        rentType: 'monthly',
        rentCount: 1,
        newRentStart: '2026-10-13 09:00:00',
        newRentEnd: '2026-11-13 09:00:00',
        renewRentFee: 1200000,
        payChannel: '2C2P',
        subPayStatus: '已支付',
        payTime: '2026-10-10 09:20:00',
      },
    ],
    refundRecords: [
      {
        refundNo: 'TK202608300001',
        refundTime: '2026-08-30 14:20:00',
        operator: 'op_admin',
        reason: '押金部分退回',
        rentAmount: 0,
        depositAmount: 200000,
        refundSource: '',
        refundStatus: 'SUCCESS',
        items: [{ part: 'deposit', method: '2C2P', amount: 200000 }],
      },
    ],
  },
  {
    orderNo: 'YD202608150007',
    account: 'agus_setiawan',
    phone: '081266677788',
    email: 'agus@example.com',
    vehicleModel: 'V5',
    vin: 'LVFAC2AG5J3000303',
    orderStatus: 'TO_RETURN',
    rentFee: 220000,
    deposit: 200000,
    rentType: 'daily',
    rentCount: 1,
    rentStart: '2026-08-15 13:00:00',
    rentEnd: '2026-08-16 13:00:00',
    createTime: '2026-08-15 13:10:00',
    payChannel: '2C2P',
    payTime: '2026-08-15 13:10:25',
    pickupTime: '2026-08-15 14:00:00',
  },
  {
    orderNo: 'YD202608140008',
    account: 'dewi_anggraini',
    phone: '081277788899',
    email: 'dewi@example.com',
    vehicleModel: 'V1',
    vin: 'LVFAC2AG5J3000404',
    orderStatus: 'OVERDUE',
    rentFee: 99000,
    deposit: 100000,
    rentType: 'hourly',
    rentCount: 4,
    rentStart: '2026-08-14 15:00:00',
    rentEnd: '2026-08-14 19:00:00',
    createTime: '2026-08-14 15:05:00',
    payChannel: '2C2P',
    payTime: '2026-08-14 15:05:20',
    pickupTime: '2026-08-14 16:00:00',
  },
  {
    orderNo: 'YD202608130009',
    account: 'budi_hartono',
    phone: '081288899900',
    email: 'budi2@example.com',
    vehicleModel: 'V2',
    vin: 'LVFAC2AG5J3000505',
    orderStatus: 'BREACH',
    rentFee: 500000,
    deposit: 300000,
    rentType: 'weekly',
    rentCount: 2,
    rentStart: '2026-08-13 10:00:00',
    rentEnd: '2026-08-27 10:00:00',
    createTime: '2026-08-13 10:15:00',
    payChannel: '2C2P',
    payTime: '2026-08-13 10:15:18',
    pickupTime: '2026-08-13 11:00:00',
  },
  {
    orderNo: 'YD202608110003',
    account: 'siti_nurhaliza',
    phone: '081255599877',
    email: 'siti@example.com',
    vehicleModel: 'V1',
    vin: 'LVFAC2AG5J3000789',
    orderStatus: 'COMPLETED',
    rentFee: 450000,
    deposit: 300000,
    completeTime: '2026-08-18 18:30:00',
    rentType: 'weekly',
    rentCount: 1,
    rentStart: '2026-08-11 08:00:00',
    rentEnd: '2026-08-18 08:00:00',
    createTime: '2026-08-11 08:30:00',
    payChannel: '2C2P',
    payTime: '2026-08-11 08:30:22',
    pickupTime: '2026-08-11 09:00:00',
    renewSubOrders: [
      {
        subOrderNo: 'YD202608250024',
        renewType: 'MANUAL',
        rentType: 'weekly',
        rentCount: 1,
        newRentStart: '2026-08-18 08:00:00',
        newRentEnd: '2026-08-25 08:00:00',
        renewRentFee: 450000,
        payChannel: '2C2P',
        subPayStatus: '已支付',
        payTime: '2026-08-18 08:05:00',
      },
      {
        subOrderNo: 'YD202608250025',
        renewType: 'MANUAL',
        rentType: 'weekly',
        rentCount: 1,
        newRentStart: '2026-08-25 08:00:00',
        newRentEnd: '2026-09-01 08:00:00',
        renewRentFee: 450000,
        payChannel: '2C2P',
        subPayStatus: '待支付',
        cancelRenew: true,
      },
    ],
  },
  {
    orderNo: 'YD202608090005',
    account: 'maya_putri',
    cancelTime: '2026-08-09 15:30:00',
    phone: '081233366699',
    email: 'maya@example.com',
    vehicleModel: 'V2',
    vin: 'LVFAC2AG5J3000101',
    orderStatus: 'CANCELLED',
    rentFee: 300000,
    deposit: 200000,
    rentRefund: 300000,
    depositRefund: 200000,
    rentType: 'daily',
    rentCount: 2,
    rentStart: '2026-08-09 11:00:00',
    rentEnd: '2026-08-11 11:00:00',
    createTime: '2026-08-09 11:20:44',
    payChannel: '2C2P',
    payTime: '2026-08-09 11:20:59',
    pickupTime: '2026-08-09 12:00:00',
  },
  {
    orderNo: 'YD202608180010',
    account: 'dedi_prasetyo',
    phone: '081299988877',
    email: 'dedi@example.com',
    vehicleModel: 'V2',
    vin: '',
    orderStatus: 'CREATED',
    rentFee: 90000,
    deposit: 150000,
    rentType: 'daily',
    rentCount: 1,
    rentStart: '2026-08-18 14:00:00',
    rentEnd: '2026-08-19 14:00:00',
    createTime: '2026-08-18 13:30:00',
    payChannel: 'OFFLINE',
    payStatus: 'UNPAID',
    payTime: '-',
  },
  {
    orderNo: 'YD202608240015',
    account: 'rika_amalia',
    phone: '081377788899',
    email: 'rika@example.com',
    vehicleModel: 'V4',
    vin: 'LVFAC2AG5J3000666',
    orderStatus: 'READY',
    rentFee: 120000,
    deposit: 200000,
    rentType: 'daily',
    rentCount: 2,
    rentStart: '2026-08-24 14:00:00',
    rentEnd: '2026-08-26 14:00:00',
    createTime: '2026-08-24 13:20:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    payTime: '2026-08-24 13:22:00',
  },
  {
    orderNo: 'YD202608240016',
    account: 'bagus_pamungkas',
    phone: '081388899900',
    email: 'bagus@example.com',
    vehicleModel: 'V3',
    vin: 'LVFAC2AG5J3000777',
    orderStatus: 'TO_RETURN',
    rentFee: 180000,
    deposit: 250000,
    rentType: 'daily',
    rentCount: 2,
    rentStart: '2026-08-22 10:00:00',
    rentEnd: '2026-08-24 10:00:00',
    createTime: '2026-08-22 09:45:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    payTime: '2026-08-22 09:50:00',
  },
  {
    orderNo: 'YD202608240017',
    account: 'fitri_handayani',
    phone: '081399900011',
    email: 'fitri@example.com',
    vehicleModel: 'V5',
    vin: 'LVFAC2AG5J3000999',
    orderStatus: 'OVERDUE',
    rentFee: 260000,
    deposit: 300000,
    rentType: 'weekly',
    rentCount: 1,
    rentStart: '2026-08-10 09:00:00',
    rentEnd: '2026-08-17 09:00:00',
    createTime: '2026-08-10 08:30:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    payTime: '2026-08-10 08:35:00',
  },
  {
    orderNo: 'YD202608240018',
    account: 'hendra_gunawan',
    phone: '081300011122',
    email: 'hendra@example.com',
    vehicleModel: 'V2',
    vin: 'LVFAC2AG5J3000111',
    orderStatus: 'BREACH',
    rentFee: 320000,
    deposit: 200000,
    rentType: 'monthly',
    rentCount: 1,
    rentStart: '2026-08-05 10:00:00',
    rentEnd: '2026-09-05 10:00:00',
    createTime: '2026-08-05 09:50:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    payTime: '2026-08-05 09:55:00',
  },
  {
    orderNo: 'YD202608240019',
    account: 'indah_permatasari',
    phone: '081311122233',
    email: 'indah@example.com',
    vehicleModel: 'V1',
    vin: 'LVFAC2AG5J3000222',
    orderStatus: 'COMPLETED',
    rentFee: 150000,
    deposit: 150000,
    rentType: 'daily',
    rentCount: 3,
    rentStart: '2026-08-18 09:00:00',
    rentEnd: '2026-08-21 09:00:00',
    createTime: '2026-08-18 08:40:00',
    payChannel: 'OFFLINE',
    payStatus: 'PAID',
    payTime: '2026-08-18 08:45:00',
    pickupTime: '2026-08-18 09:00:00',
  },
  {
    orderNo: 'YD202608240020',
    account: 'joko_susilo',
    phone: '081322233344',
    email: 'joko2@example.com',
    vehicleModel: 'V3',
    vin: 'LVFAC2AG5J3000333',
    orderStatus: 'CANCELLED',
    rentFee: 200000,
    deposit: 200000,
    rentType: 'daily',
    rentCount: 2,
    rentStart: '2026-08-20 11:00:00',
    rentEnd: '2026-08-22 11:00:00',
    createTime: '2026-08-20 10:20:00',
    payChannel: 'OFFLINE',
    payStatus: 'UNPAID',
    payTime: '-',
  },
  {
    orderNo: 'YD202608250022',
    account: 'nina_andriani',
    phone: '081355566677',
    email: 'nina@example.com',
    vehicleModel: 'V3',
    vin: 'LVFAC2AG5J3000777',
    orderStatus: 'COMPLETED',
    rentFee: 200000,
    deposit: 150000,
    rentType: 'daily',
    rentCount: 2,
    rentStart: '2026-08-23 09:00:00',
    rentEnd: '2026-08-25 09:00:00',
    createTime: '2026-08-23 08:30:00',
    payTime: '2026-08-23 08:35:00',
    completeTime: '2026-08-25 18:00:00',
    payChannel: '2C2P',
    payStatus: 'PARTIAL_REFUND',
    paymentSplit: {
      rentSplit: [
        { method: '2C2P', amount: 100000 },
        { method: 'WALLET', amount: 100000 },
      ],
      depositSplit: [
        { method: '2C2P', amount: 80000 },
        { method: 'OFFLINE', amount: 70000 },
      ],
    },
    // 真实支付流水：2C2P 180000 + 钱包 100000 + 线下 70000 = 350000
    payItems: [
      {
        payItemNo: 'PAY202608230011',
        paySource: '2C2P',
        amount: 180000,
        channelTradeNo: '2C2P202608230022',
        payTime: '2026-08-23 08:35:00',
        operator: '-',
      },
      {
        payItemNo: 'PAY202608230012',
        paySource: 'WALLET',
        amount: 100000,
        channelTradeNo: '-',
        payTime: '2026-08-23 08:35:01',
        operator: '-',
      },
      {
        payItemNo: 'PAY202608230013',
        paySource: 'OFFLINE',
        amount: 70000,
        channelTradeNo: 'CASH202608230022',
        payTime: '2026-08-23 08:35:02',
        operator: 'op_admin',
      },
    ],
    paySplitAudits: [
      {
        splitNo: 'CF202608230002',
        operator: 'op_admin',
        createTime: '2026-08-23 08:34:00',
        reason: '租金拆 2C2P/钱包',
        before: {
          rentFee: 200000,
          deposit: 150000,
          rentSplit: [{ method: '2C2P', amount: 200000 }],
          depositSplit: [{ method: '2C2P', amount: 150000 }],
        },
        after: {
          rentFee: 200000,
          deposit: 150000,
          rentSplit: [
            { method: '2C2P', amount: 100000 },
            { method: 'WALLET', amount: 100000 },
          ],
          depositSplit: [
            { method: '2C2P', amount: 80000 },
            { method: 'OFFLINE', amount: 70000 },
          ],
        },
      },
    ],
    // 退款记录：预置一次部分退款（押金线下 70000 全退 + 押金 2C2P 退 10000），演示剩余可退递减
    refundRecords: [
      {
        refundNo: 'TK202608260001',
        refundTime: '2026-08-26 10:00:00',
        operator: 'op_admin',
        reason: '押金线下部分退回',
        rentAmount: 0,
        depositAmount: 80000,
        refundSource: '',
        refundStatus: 'SUCCESS',
        items: [
          { part: 'deposit', method: '2C2P', amount: 10000 },
          { part: 'deposit', method: 'OFFLINE', amount: 70000 },
        ],
      },
    ],
  },
  {
    orderNo: 'YD202608250023',
    account: 'demo_full_refund',
    phone: '081399900001',
    email: 'fulldemo@example.com',
    vehicleModel: 'V3',
    vin: 'LVFAC2AG5J3000889',
    orderStatus: 'COMPLETED',
    rentFee: 200000,
    deposit: 150000,
    rentType: 'daily',
    rentCount: 2,
    rentStart: '2026-08-23 09:00:00',
    rentEnd: '2026-08-25 09:00:00',
    createTime: '2026-08-23 08:30:00',
    payTime: '2026-08-23 08:35:00',
    completeTime: '2026-08-25 18:00:00',
    payChannel: '2C2P',
    payStatus: 'FULL_REFUND',
    paymentSplit: {
      rentSplit: [
        { method: '2C2P', amount: 100000 },
        { method: 'WALLET', amount: 100000 },
      ],
      depositSplit: [
        { method: '2C2P', amount: 80000 },
        { method: 'OFFLINE', amount: 70000 },
      ],
    },
    refundRecords: [
      {
        refundNo: 'TK202608250099',
        refundTime: '2026-08-25 19:00:00',
        operator: 'op_admin',
        reason: '订单全额退款',
        rentAmount: 200000,
        depositAmount: 150000,
        refundSource: '',
        refundStatus: 'SUCCESS',
        items: [
          { part: 'rent', method: '2C2P', amount: 100000 },
          { part: 'rent', method: 'WALLET', amount: 100000 },
          { part: 'deposit', method: '2C2P', amount: 80000 },
          { part: 'deposit', method: 'OFFLINE', amount: 70000 },
        ],
      },
    ],
    renewSubOrders: [],
    priceChanges: [],
    paySplitAudits: [],
  },
]

// 为主订单统一补充用车人示例，保证详情「用户资料」有模拟数据展示
const PERIOD_KEY_MAP = { hourly: 'hour', daily: 'day', weekly: 'week', monthly: 'month' }
const PERIOD_LABEL_MAP = { hourly: '时租', daily: '日租', weekly: '周租', monthly: '月租' }
// 定价快照：历史订单按统一价处理，这里补齐明细便于费用明细展示租金构成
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
  if (o.orderNo === 'YD202608240012') attachMockInstallmentBills(o, 12)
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
const orderDetail = ref({
  storeName: '-',
  centralNo: '-',
  vin: '-',
  payChannel: '-',
  payTime: '-',
  payStatus: 'PAID',
  ...(mockOrders.find((o) => o.orderNo === route.query.orderNo) || mockOrders[0]),
})

// 自动续租开关（订单维度 opt-in，默认关闭；是否可操作由订单配置联动，按时租/其它订单区分）
const orderType = orderDetail.value.orderType || 'VEHICLE'
const isHourlyOrder = orderDetail.value.rentType === 'hourly'
const autoRenewOn = ref(!!orderDetail.value.autoRenew)
const autoRenewEnabled = computed(
  () =>
    renewConfig.enabled &&
    (isHourlyOrder ? renewConfig.allowAutoHourly : renewConfig.allowAutoOther) &&
    renewConfig.autoRenewOrderTypes.includes(orderType),
)
const onAutoRenewChange = (checked) => {
  autoRenewOn.value = checked
  orderDetail.value.autoRenew = checked
}

// 资金操作（退款/结束订单/改价/取消续租/确认支付/退款记录）已收敛到公共 fee-detail（order-fund-panel）
// 本页仅保留：结束订单入口转发 + 改价成功后同步列表 mock 数据
const feePanelRef = ref()
const handleOpenEndModal = () => {
  feePanelRef.value?.openEndModal()
}
const onPaySplitSaved = ({ orderNo, newRent, newDeposit, changeRecords }) => {
  const d = orderDetail.value
  const mock = mockOrders.find((o) => o.orderNo === d.orderNo)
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
    orderNo === d.orderNo ? mock : (mock.renewSubOrders || []).find((r) => r.subOrderNo === orderNo)
  if (!mt) return
  mt.rentFee = newRent
  mt.deposit = newDeposit
  if (!Array.isArray(mt.priceChanges)) mt.priceChanges = []
  mt.priceChanges.unshift(...changeRecords)
}
const assignVehicleRef = ref()
const handleAssignVehicle = () => {
  assignVehicleRef.value?.open()
}

const cancelOrderRef = ref()
const handleOpenCancelModal = () => {
  cancelOrderRef.value?.open()
}

// 买断仅由 C 端用户自助发起，后台不提供买断入口
const isRentToOwn = computed(() => isRentToOwnOrder(orderDetail.value))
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
