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
          <!-- 危险操作：取消订单 / 结束订单 均为高危(红) -->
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
        <a-descriptions-item label="自动续租">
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
      <a-descriptions title="用户信息" :column="4">
        <a-descriptions-item label="账号">{{ orderDetail.account || '-' }}</a-descriptions-item>
        <a-descriptions-item label="手机号">{{ orderDetail.phone || '-' }}</a-descriptions-item>
        <a-descriptions-item label="邮箱">{{ orderDetail.email || '-' }}</a-descriptions-item>
      </a-descriptions>
    </a-card>

    <!-- 订单资金：主单 + 续租单统一列表，操作列含 改价/查看 -->
    <a-card title="费用明细" class="mb-4">
      <a-table
        style="margin-bottom: 20px"
        :columns="orderListColumns"
        :data-source="orderList"
        :pagination="{
          pageSize: 10,
          showSizeChanger: false,
          showTotal: (total) => `共 ${total} 条`,
        }"
        :row-key="(r) => r.rowKey"
        :scroll="{ x: 1650 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'payStatus'">
            <a-tag v-if="record.payStatusText !== '-'" :color="record.payStatusColor">{{
              record.payStatusText
            }}</a-tag>
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space v-if="!record.cancelled">
              <a
                v-if="
                  record.canOperate &&
                  record.payChannel === 'OFFLINE' &&
                  !record.paymentSplit
                "
                @click="handleConfirmPay(record)"
                >确认支付</a
              >
              <a
                v-if="record.orderKindText === '续租单' && record.canOperate"
                style="color: #ff4d4f"
                @click="handleCancelRenew(record)"
                >取消续租</a
              >
              <a v-if="record.canOperate" @click="handleRowPaySplit(record)">改价</a>
              <a @click="openFundDetail(record)">改价记录</a>
              <a
                v-if="['已支付', '部分退款'].includes(record.payStatusText)"
                @click="handleOpenRefundModal(record)"
                >退款</a
              >
              <a
                v-if="['部分退款', '退款中', '全部退款'].includes(record.payStatusText)"
                @click="handleRefundRecord(record)"
                >退款记录</a
              >
            </a-space>
          </template>
        </template>
        <template #summary>
          <a-table-summary-row>
            <a-table-summary-cell :index="0" :col-span="3">
              <strong>支付合计</strong>
            </a-table-summary-cell>
            <a-table-summary-cell :index="3">
              <div>
                <div style="font-weight: 600">
                  {{ getCurrencySymbol() }} {{ fmt2(feeSummary.rentFee) }}
                </div>
                <div
                  v-for="item in feeSummary.rentItems"
                  :key="item.method"
                  style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
                >
                  {{ payMethodText(item.method) }} {{ getCurrencySymbol() }}{{ fmt2(item.amount) }}
                </div>
              </div>
            </a-table-summary-cell>
            <a-table-summary-cell :index="4">
              <div>
                <div style="font-weight: 600">
                  {{ getCurrencySymbol() }} {{ fmt2(feeSummary.deposit) }}
                </div>
                <div
                  v-for="item in feeSummary.depositItems"
                  :key="item.method"
                  style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
                >
                  {{ payMethodText(item.method) }} {{ getCurrencySymbol() }}{{ fmt2(item.amount) }}
                </div>
              </div>
            </a-table-summary-cell>
            <a-table-summary-cell :index="5">
              <div>
                <div style="font-weight: 600">
                  {{ getCurrencySymbol() }} {{ fmt2(feeSummary.total) }}
                </div>
                <div
                  v-for="item in feeSummary.totalItems || []"
                  :key="item.method"
                  style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
                >
                  {{ payMethodText(item.method) }} {{ getCurrencySymbol() }}{{ fmt2(item.amount) }}
                </div>
              </div>
            </a-table-summary-cell>
            <a-table-summary-cell :index="6" />
            <a-table-summary-cell :index="7" />
            <a-table-summary-cell :index="8" />
          </a-table-summary-row>
          <a-table-summary-row>
            <a-table-summary-cell :index="0" :col-span="3">
              <strong>退款合计</strong>
            </a-table-summary-cell>
            <a-table-summary-cell :index="3">
              <div>
                <div style="font-weight: 600">
                  {{ getCurrencySymbol() }} {{ fmt2(refundedRent) }}
                </div>
                <div
                  v-for="(v, m) in refundRentByChannel"
                  :key="m"
                  style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
                >
                  {{ payMethodText(m) }} {{ getCurrencySymbol() }}{{ fmt2(v) }}
                </div>
              </div>
            </a-table-summary-cell>
            <a-table-summary-cell :index="4">
              <div>
                <div style="font-weight: 600">
                  {{ getCurrencySymbol() }} {{ fmt2(refundedDeposit) }}
                </div>
                <div
                  v-for="(v, m) in refundDepositByChannel"
                  :key="m"
                  style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
                >
                  {{ payMethodText(m) }} {{ getCurrencySymbol() }}{{ fmt2(v) }}
                </div>
              </div>
            </a-table-summary-cell>
            <a-table-summary-cell :index="5">
              <div>
                <div style="font-weight: 600">
                  {{ getCurrencySymbol() }} {{ fmt2(refundedRent + refundedDeposit) }}
                </div>
                <div
                  v-for="(v, m) in refundTotalByChannel"
                  :key="m"
                  style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
                >
                  {{ payMethodText(m) }} {{ getCurrencySymbol() }}{{ fmt2(v) }}
                </div>
              </div>
            </a-table-summary-cell>
            <a-table-summary-cell :index="6" />
            <a-table-summary-cell :index="7" />
            <a-table-summary-cell :index="8" />
          </a-table-summary-row>
        </template>
      </a-table>
    </a-card>

    <!-- 改价记录弹窗：由公共组件按行展示改价/拆分历史记录 -->

    <!-- 用户资料 / 车辆轨迹 / 电池轨迹：统一合并 tab（车辆订单仅车辆轨迹） -->
    <detail-tabs
      :order-detail="orderDetail"
      :show-vehicle="true"
      :show-battery="false"
      @assign-vehicle="handleAssignVehicle"
    />

    <!-- 退款记录弹窗 -->
    <a-modal
      v-model:open="refundVisible"
      title="退款记录"
      width="1200px"
      :footer="null"
      @cancel="refundVisible = false"
    >
      <a-table
        :columns="refundColumns"
        :data-source="refundList"
        row-key="refundNo"
        :pagination="false"
      >
        <!-- 合计行：仅统计当前查看行（refundList）的退款，含渠道明细小字 -->
        <template #summary>
          <a-table-summary-row>
            <a-table-summary-cell :index="0">
              <strong>退款合计</strong>
            </a-table-summary-cell>
            <a-table-summary-cell :index="1">
              <div>
                <div style="font-weight: 600">
                  {{ getCurrencySymbol() }} {{ fmt2(refundRowRent) }}
                </div>
                <div
                  v-for="(v, m) in refundRowRentByChannel"
                  :key="m"
                  style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
                >
                  {{ payMethodText(m) }} {{ getCurrencySymbol() }}{{ fmt2(v) }}
                </div>
              </div>
            </a-table-summary-cell>
            <a-table-summary-cell :index="2">
              <div>
                <div style="font-weight: 600">
                  {{ getCurrencySymbol() }} {{ fmt2(refundRowDeposit) }}
                </div>
                <div
                  v-for="(v, m) in refundRowDepositByChannel"
                  :key="m"
                  style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
                >
                  {{ payMethodText(m) }} {{ getCurrencySymbol() }}{{ fmt2(v) }}
                </div>
              </div>
            </a-table-summary-cell>
            <a-table-summary-cell :index="3" :col-span="5">
              <div>
                <div style="font-weight: 600">
                  合计退款 {{ getCurrencySymbol() }}
                  {{ fmt2(refundRowRent + refundRowDeposit) }}
                </div>
                <div
                  v-for="(v, m) in refundRowTotalByChannel"
                  :key="m"
                  style="color: rgba(0, 0, 0, 0.45); font-size: 12px; line-height: 1.6"
                >
                  {{ payMethodText(m) }} {{ getCurrencySymbol() }}{{ fmt2(v) }}
                </div>
              </div>
            </a-table-summary-cell>
          </a-table-summary-row>
        </template>
      </a-table>
    </a-modal>

    <!-- 绑定车辆弹窗 -->
    <a-modal
      :title="orderDetail.orderStatus === 'READY' ? '绑定车辆' : '换绑车辆'"
      :open="assignVehicleVisible"
      width="600px"
      @cancel="assignVehicleVisible = false"
      @ok="handleAssignVehicleConfirm"
    >
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="车型">
          <span>{{ orderDetail.vehicleModel || '-' }}</span>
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

    <!-- 取消订单弹窗 -->
    <a-modal
      v-model:open="cancelVisible"
      title="取消订单"
      width="480px"
      @cancel="cancelVisible = false"
      @ok="handleCancelOrder"
    >
      <a-form :label-col="{ span: 5 }" :wrapper-col="{ span: 18 }">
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

    <!-- 改价弹窗（各渠道合计即调整后金额，同时支持改价，仅未支付单可操作） -->
    <pay-split-modal ref="paySplitRef" @success="handlePaySplitSuccess" />
    <operation-records-modal ref="operationRecordsRef" />
    <!-- 退款弹窗（渠道双分区，按原渠道退回） -->
    <refund-channel-modal ref="refundChannelRef" @submit="handleRefundSubmit" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, h } from 'vue'
import { useRoute } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import { getCurrencySymbol } from '@/utils/utils'
import DetailTabs from '../detail-tabs/index.vue'
import PaySplitModal from '../pay-split/modal.vue'
import OperationRecordsModal from '../operation-records/modal.vue'
import RefundChannelModal from '../refund-channel/modal.vue'
import { renewConfig } from '../../config/operation/renewConfigStore.js'

const route = useRoute()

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
const payChannelMap = {
  WECHAT: '微信支付',
  ALIPAY: '支付宝',
  '2C2P': '2C2P',
  OFFLINE: '线下支付',
  WALLET: '钱包',
}
const getPayChannelText = (channel) => payChannelMap[channel] || channel || '-'

// 租金/押金列渲染：金额 + 该费用各自的支付渠道分摊明细（取代原「支付渠道」列）
const round2 = (n) => Number((Number(n) || 0).toFixed(2))
const fmt2 = (n) => (Number(n) || 0).toFixed(2)
const nowStr = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}
const payMethodText = (m) => payChannelMap[m] || m
// 渠道显示优先级：2C2P、线下支付、钱包
const channelOrder = { '2C2P': 0, OFFLINE: 1, WALLET: 2 }
const channelRank = (m) => (m in channelOrder ? channelOrder[m] : 99)
const renderFeeCell = (amount, items) => {
  const children = [
    h(
      'div',
      { style: 'font-weight:600' },
      amount != null ? `${getCurrencySymbol()} ${round2(amount).toFixed(2)}` : '-',
    ),
  ]
  const map = new Map()
  const arr = Array.isArray(items) ? items : []
  arr.forEach((item) => {
    if (!item || !item.method) return
    const a = Number(item.amount) || 0
    const cur = map.get(item.method) || { method: item.method, amount: 0 }
    cur.amount = +(cur.amount + a).toFixed(2)
    map.set(item.method, cur)
  })
  const sorted = Array.from(map.values()).sort(
    (a, b) => channelRank(a.method) - channelRank(b.method),
  )
  sorted.forEach((a) => {
    const text =
      a.amount != null
        ? `${payMethodText(a.method)} ${getCurrencySymbol()}${round2(a.amount).toFixed(2)}`
        : payMethodText(a.method)
    children.push(h('div', { style: 'color:rgba(0,0,0,.45);font-size:12px;line-height:1.6' }, text))
  })
  return h('div', { style: 'line-height:1.7' }, children)
}
// 未做改价时，回退到下单时选择的默认渠道（整单单一渠道，金额取该列费额）
const defaultChannel = (record, amount) =>
  record.payChannel ? [{ method: record.payChannel, amount }] : []
const renderRentCell = ({ record }) =>
  renderFeeCell(
    record.rentFee,
    record.paymentSplit?.rentSplit?.length
      ? record.paymentSplit.rentSplit
      : defaultChannel(record, record.rentFee),
  )
const renderDepositCell = ({ record }) =>
  renderFeeCell(
    record.deposit,
    record.paymentSplit?.depositSplit?.length
      ? record.paymentSplit.depositSplit
      : defaultChannel(record, record.deposit),
  )
// 合计列：与其他列一致，总额（租金+押金）+ 租金/押金渠道分摊直接拼接各自成行
const renderTotalCell = ({ record }) => {
  const total = (Number(record.rentFee) || 0) + (Number(record.deposit) || 0)
  const split = record.paymentSplit
  const items =
    split && (split.rentSplit?.length || split.depositSplit?.length)
      ? [...(split.rentSplit || []), ...(split.depositSplit || [])]
      : defaultChannel(record, total)
  return renderFeeCell(total, items)
}

// 订单资金/续租合并区块：改价 列定义（分期已废弃，见 ADR D18）
const renewModeMap = { USER_APPLY: '手动续租', AGENT: '手动续租', AUTO: '自动续租' }
// ===== 订单资金视图（D17）：主单 + 续租单统一订单列表 =====
// 费用明细总计：租金 = 主单 + 所有续租单累加；押金复用主单，仅计主单
const feeSummary = computed(() => {
  const d = orderDetail.value
  if (!d)
    return {
      rentFee: 0,
      deposit: 0,
      total: 0,
      origRentFee: 0,
      origDeposit: 0,
      origTotal: 0,
      rentDiff: 0,
      depositDiff: 0,
      totalDiff: 0,
      changed: false,
      rentItems: [],
      depositItems: [],
      totalItems: [],
    }
  // 续租子单租金合计：仅统计未取消的子单（已取消子单保留展示但不计费）
  const renews = (d.renewSubOrders || []).filter((r) => !r.cancelRenew)
  const renewRent = renews.reduce((s, r) => s + (r.renewRentFee || 0), 0)
  const rentFee = d.rentFee + renewRent
  const deposit = d.deposit
  // 原价：首条改价记录的改前主单金额 + 续租租金（押金仅主单）；无改价则等于现价
  const pc0 = Array.isArray(d.priceChanges) && d.priceChanges.length ? d.priceChanges[0] : null
  const origMainRent = pc0 ? Number(pc0.oldAmount) || 0 : d.rentFee
  const origMainDeposit = pc0 ? Number(pc0.oldDeposit) || 0 : d.deposit
  const origRentFee = origMainRent + renewRent
  const origDeposit = origMainDeposit
  const origTotal = origRentFee + origDeposit
  const rentDiff = +(rentFee - origRentFee).toFixed(2)
  const depositDiff = +(deposit - origDeposit).toFixed(2)
  const totalDiff = +(rentFee + deposit - origTotal).toFixed(2)

  const splitMap = new Map()
  const rentSplitMap = new Map()
  const depositSplitMap = new Map()
  const addSplit = (split, targetMap) => {
    if (!split || !Array.isArray(split)) return
    split.forEach((item) => {
      if (!item || !item.method) return
      const a = Number(item.amount) || 0
      if (!a) return
      const cur = targetMap.get(item.method) || { method: item.method, amount: 0 }
      cur.amount = +(cur.amount + a).toFixed(2)
      targetMap.set(item.method, cur)
    })
  }
  addSplit(d.paymentSplit?.rentSplit, splitMap)
  addSplit(d.paymentSplit?.depositSplit, splitMap)
  renews.forEach((r) => {
    addSplit(r.paymentSplit?.rentSplit, splitMap)
    // 续租单押金为0，depositSplit 仅取主单
  })
  addSplit(d.paymentSplit?.rentSplit, rentSplitMap)
  addSplit(d.paymentSplit?.depositSplit, depositSplitMap)
  renews.forEach((r) => {
    addSplit(r.paymentSplit?.rentSplit, rentSplitMap)
    // depositSplit 只取主单，续租单押金为0
  })
  if (!splitMap.size) {
    if (d.payChannel && rentFee + deposit > 0) {
      splitMap.set(d.payChannel, { method: d.payChannel, amount: +(rentFee + deposit).toFixed(2) })
    }
  }
  if (!rentSplitMap.size) {
    if (d.payChannel && rentFee > 0) {
      rentSplitMap.set(d.payChannel, { method: d.payChannel, amount: rentFee })
    }
  }
  if (!depositSplitMap.size) {
    if (d.payChannel && deposit > 0) {
      depositSplitMap.set(d.payChannel, { method: d.payChannel, amount: deposit })
    }
  }
  const rentItems = Array.from(rentSplitMap.values()).sort(
    (a, b) => channelRank(a.method) - channelRank(b.method),
  )
  const depositItems = Array.from(depositSplitMap.values()).sort(
    (a, b) => channelRank(a.method) - channelRank(b.method),
  )
  const totalItems = Array.from(splitMap.values()).sort(
    (a, b) => channelRank(a.method) - channelRank(b.method),
  )

  return {
    rentFee,
    deposit,
    total: rentFee + deposit,
    origRentFee,
    origDeposit,
    origTotal,
    rentDiff,
    depositDiff,
    totalDiff,
    changed: rentDiff !== 0 || depositDiff !== 0,
    rentItems,
    depositItems,
    totalItems,
  }
})

// 统一订单列表：主单一行 + 每个续租单一行（平级）
const orderList = computed(() => {
  const d = orderDetail.value
  if (!d) return []
  const main = {
    rowKey: d.orderNo,
    orderKindText: '主订单',
    renewMode: '',
    orderNo: d.orderNo,
    rentFee: d.rentFee,
    deposit: d.deposit,
    rentType: d.rentType,
    rentCount: d.rentCount,
    rentStart: d.rentStart,
    rentEnd: d.rentEnd,
    payChannel: d.payChannel,
    payChannelText: getPayChannelText(d.payChannel),
    payStatusText: getPayStatusText(d.payStatus, d.orderStatus),
    payStatusColor: getPayStatusColor(d.payStatus, d.orderStatus),
    payTime: d.payTime || '-',
    canOperate: getPayStatusText(d.payStatus, d.orderStatus) === '待支付',
    paymentSplit: d.paymentSplit,
    refundRecords: d.refundRecords || (d.refundRecords = []),
    priceChanges: d.priceChanges || [],
    paySplitAudits: d.paySplitAudits || [],
  }
  const renews = (d.renewSubOrders || []).map((r) => {
    const cancelled = !!r.cancelRenew
    return {
      rowKey: r.subOrderNo,
      orderKindText: '续租单',
      renewMode: r.renewType,
      orderNo: r.subOrderNo,
      rentFee: r.renewRentFee,
      deposit: 0,
      rentType: r.rentType,
      rentCount: r.rentCount,
      rentStart: r.newRentStart,
      rentEnd: r.newRentEnd,
      payChannel: r.payChannel,
      payChannelText: getPayChannelText(r.payChannel),
      payStatusText: cancelled ? '已取消' : r.subPayStatus || '-',
      payStatusColor: cancelled ? 'default' : (r.subPayStatus || '') === '已支付' ? 'green' : 'orange',
      payTime: r.payTime || r.subPayTime || '-',
      canOperate: !cancelled && (r.subPayStatus || '') === '待支付',
      cancelled,
      paymentSplit: r.paymentSplit,
      refundRecords: r.refundRecords || (r.refundRecords = []),
      priceChanges: r.priceChanges || [],
      paySplitAudits: r.paySplitAudits || [],
    }
  })
  return [main, ...renews].reverse()
})

const orderListColumns = [
  {
    title: '订单类型',
    key: 'orderType',
    width: 140,
    customRender: ({ record }) =>
      record.orderKindText === '主订单' ? '主订单' : renewModeMap[record.renewMode] || record.orderKindText || '-',
  },
  {
    title: '租赁方案',
    key: 'rentPlan',
    width: 150,
    customRender: ({ record }) => getRentTypeText(record.rentType, record.rentCount) || '-',
  },
  {
    title: '租赁时间',
    key: 'rentPeriod',
    width: 240,
    customRender: ({ record }) => `${record.rentStart || '-'} ~ ${record.rentEnd || '-'}`,
  },
  {
    title: '租金 (IDR)',
    key: 'rentFee',
    width: 180,
    customRender: renderRentCell,
  },
  {
    title: '押金 (IDR)',
    key: 'deposit',
    width: 180,
    customRender: renderDepositCell,
  },
  {
    title: '合计 (IDR)',
    key: 'total',
    width: 180,
    customRender: renderTotalCell,
  },
  { title: '支付状态', key: 'payStatus', width: 110 },
  { title: '支付时间', dataIndex: 'payTime', key: 'payTime', width: 170 },
  { title: '操作', key: 'action', width: 300, fixed: 'right' },
]

// 改价记录弹窗：展示该行（主单/续租单）的改价与拆分历史记录
const operationRecordsRef = ref()
const openFundDetail = (row) => {
  operationRecordsRef.value?.open(row)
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
const getOrderStatusText = (status) => orderStatusMap[status] || status
const getOrderStatusColor = (status) => orderStatusColorMap[status] || 'default'
const PAY_STATUS_TEXT = {
  PAYING: '支付中',
  PAID: '已支付',
  REFUNDING: '退款中',
  PARTIAL_REFUND: '部分退款',
  FULL_REFUND: '全部退款',
}
const getPayStatusText = (status, orderStatus) => {
  if (orderStatus === 'CREATED') return '待支付'
  if (status === 'PAID') return orderStatus === 'CANCELLED' ? '未支付' : '已支付'
  return PAY_STATUS_TEXT[status] || '未支付'
}
const PAY_STATUS_COLOR = {
  PAYING: 'blue',
  PAID: 'green',
  REFUNDING: 'orange',
  PARTIAL_REFUND: 'gold',
  FULL_REFUND: 'red',
}
const getPayStatusColor = (status, orderStatus) => {
  if (orderStatus === 'CREATED') return 'orange'
  if (status === 'PAID') return orderStatus === 'CANCELLED' ? 'orange' : 'green'
  return PAY_STATUS_COLOR[status] || 'default'
}
const getRentTypeText = (type, count) => {
  const unit = rentTypeUnitMap[type] || ''
  return `${rentTypeMap[type] || type} × ${count || 1}${unit}`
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
    renewType: 'AGENT',
    renewStatus: 'APPROVED',
    subOrderNo: 'YD202608260013',
    // 主单资金明细：改价 / 支付（本单未改价）
    priceChanges: [],
    paymentSplit: {
      rentSplit: [{ method: '2C2P', amount: 150000 }],
      depositSplit: [
        { method: '2C2P', amount: 150000 },
        { method: 'OFFLINE', amount: 150000 },
      ],
    },
    // 真实支付流水（按渠道聚合 = 应付 450000）
    payItems: [
      {
        payItemNo: 'PAY202608240001',
        paySource: '2C2P',
        amount: 300000,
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
          rentSplit: [{ method: '2C2P', amount: 150000 }],
          depositSplit: [
            { method: '2C2P', amount: 150000 },
            { method: 'OFFLINE', amount: 150000 },
          ],
        },
      },
    ],
    // 退款记录：独立于改价记录（改价/拆分）
    refundRecords: [],
    // 续租单（以子单为主线，不含改价/支付明细）
    renewSubOrders: [
      {
        subOrderNo: 'YD202608260013',
        renewType: 'AGENT',
        rentType: 'daily',
        rentCount: 3,
        newRentStart: '2026-08-25 09:00:00',
        newRentEnd: '2026-08-28 09:00:00',
        renewRentFee: 150000,
        payChannel: '2C2P',
        subPayStatus: '待支付',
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

// 为主订单统一补充实名信息示例，保证详情「用户资料」有模拟数据展示
mockOrders.forEach((o, i) => {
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

// 自动续租开关（订单维度 opt-in，默认关闭；是否可操作由订单配置联动）
const orderType = orderDetail.value.orderType || 'VEHICLE'
const autoRenewOn = ref(!!orderDetail.value.autoRenew)
const autoRenewEnabled = computed(
  () =>
    renewConfig.enabled &&
    renewConfig.allowAuto &&
    renewConfig.autoRenewOrderTypes.includes(orderType),
)
const onAutoRenewChange = (checked) => {
  autoRenewOn.value = checked
  orderDetail.value.autoRenew = checked
}

// 退款记录：主行=一次退款（保留租金/押金），展开=该次渠道明细（原路退回）
const refundVisible = ref(false)
// 当前查看退款记录的目标行（主单/续租单）
const refundRecordTargetRef = ref(null)
// 退款记录：按退款时间倒序（最新在前），仅展示当前行的退款
const refundList = computed(() =>
  [...(refundRecordTargetRef.value?.refundRecords || [])].sort((a, b) =>
    (b.refundTime || '').localeCompare(a.refundTime || ''),
  ),
)
// 退款记录弹窗合计：仅统计当前查看行（refundList）的退款，而非整单
const refundRowRent = computed(() =>
  refundList.value.reduce((s, r) => s + (Number(r.rentAmount) || 0), 0),
)
const refundRowDeposit = computed(() =>
  refundList.value.reduce((s, r) => s + (Number(r.depositAmount) || 0), 0),
)
const refundRowRentByChannel = computed(() => {
  const map = {}
  refundList.value.forEach((r) =>
    (r.items || []).forEach((i) => {
      if (i.part === 'rent') map[i.method] = (map[i.method] || 0) + Number(i.amount)
    }),
  )
  return map
})
const refundRowDepositByChannel = computed(() => {
  const map = {}
  refundList.value.forEach((r) =>
    (r.items || []).forEach((i) => {
      if (i.part === 'deposit') map[i.method] = (map[i.method] || 0) + Number(i.amount)
    }),
  )
  return map
})
// 弹窗合计总额按渠道汇总（租金 + 押金合并，仅当前查看行 refundList）
const refundRowTotalByChannel = computed(() => {
  const map = {}
  refundList.value.forEach((r) =>
    (r.items || []).forEach((i) => {
      map[i.method] = (map[i.method] || 0) + Number(i.amount)
    }),
  )
  return map
})
// 累计已退（退款明细区块）：汇总所有行（主单 + 续租单）的退款记录
const allRefundRecords = () =>
  orderList.value.reduce((acc, r) => acc.concat(r.refundRecords || []), [])
const refundedRent = computed(() => {
  const sum = allRefundRecords().reduce((s, r) => s + (Number(r.rentAmount) || 0), 0)
  return sum || orderDetail.value.rentRefund || 0
})
const refundedDeposit = computed(() => {
  const sum = allRefundRecords().reduce((s, r) => s + (Number(r.depositAmount) || 0), 0)
  return sum || orderDetail.value.depositRefund || 0
})
// 合计行按渠道汇总（与每行渠道明细口径一致），跨所有行
const refundRentByChannel = computed(() => {
  const map = {}
  allRefundRecords().forEach((r) =>
    (r.items || []).forEach((i) => {
      if (i.part === 'rent') map[i.method] = (map[i.method] || 0) + Number(i.amount)
    }),
  )
  return map
})
const refundDepositByChannel = computed(() => {
  const map = {}
  allRefundRecords().forEach((r) =>
    (r.items || []).forEach((i) => {
      if (i.part === 'deposit') map[i.method] = (map[i.method] || 0) + Number(i.amount)
    }),
  )
  return map
})
// 退款合计总额按渠道汇总（租金 + 押金合并）
const refundTotalByChannel = computed(() => {
  const map = {}
  allRefundRecords().forEach((r) =>
    (r.items || []).forEach((i) => {
      map[i.method] = (map[i.method] || 0) + Number(i.amount)
    }),
  )
  return map
})
const renderRefundPart =
  (part) =>
  ({ text, record }) => {
    const items = (record.items || []).filter((i) => i.part === part)
    const lines = [
      h(
        'div',
        { style: 'font-weight: 600' },
        `${getCurrencySymbol()} ${(Number(text) || 0).toFixed(2)}`,
      ),
    ]
    items.forEach((i) =>
      lines.push(
        h(
          'div',
          { style: 'color: rgba(0,0,0,0.45); font-size: 12px; line-height: 1.6' },
          `${payMethodText(i.method)} ${getCurrencySymbol()}${Number(i.amount).toFixed(2)}`,
        ),
      ),
    )
    return h('div', lines)
  }
const refundColumns = [
  { title: '申请时间', dataIndex: 'refundTime', key: 'refundTime' },
  {
    title: '租金（IDR）',
    dataIndex: 'rentAmount',
    key: 'rentAmount',
    customRender: renderRefundPart('rent'),
  },
  {
    title: '押金（IDR）',
    dataIndex: 'depositAmount',
    key: 'depositAmount',
    customRender: renderRefundPart('deposit'),
  },
  { title: '操作人', dataIndex: 'operator', key: 'operator' },
  { title: '退款来源', dataIndex: 'refundSource', key: 'refundSource' },
  { title: '退款原因', dataIndex: 'reason', key: 'reason' },
  {
    title: '退款状态',
    dataIndex: 'refundStatus',
    key: 'refundStatus',
    customRender: ({ text }) => {
      const m = {
        PROCESSING: '退款中',
        REFUNDING: '退款中',
        SUCCESS: '退款成功',
        FAILED: '退款失败',
      }
      return m[text] || '-'
    },
  },
  // 完成时间：办结（成功 / 失败）后记录；处理中显示「-」，历史即时办结记录回退显示申请时间
  {
    title: '完成时间',
    dataIndex: 'finishTime',
    key: 'finishTime',
    customRender: ({ text, record }) => {
      if (record.refundStatus === 'SUCCESS' || record.refundStatus === 'FAILED') {
        return text || record.refundTime || '-'
      }
      return text || '-'
    },
  },
]

const handleRefundRecord = (row) => {
  refundRecordTargetRef.value = row
  refundVisible.value = true
}



// 退款/结束订单共用渠道双分区退款弹窗（按原渠道退回）
const refundChannelRef = ref()
// 当前退款目标行（主单/续租单），提交时按行沉淀退款记录
const refundTargetRef = ref(null)
const handleOpenRefundModal = (row) => {
  refundTargetRef.value = row
  refundChannelRef.value?.open(row, {
    title: row.orderKindText === '主订单' ? '订单退款' : '续租单退款',
    mode: 'refund',
  })
}
const handleOpenEndModal = () => {
  refundChannelRef.value?.open(orderDetail.value, {
    title: '结束订单',
    mode: 'end',
  })
}

// 设置目标行（主单/续租单）的支付状态：主单用枚举，续租单用中文文案
const setRowPayStatus = (row, status) => {
  if (row.orderNo === orderDetail.value.orderNo) {
    orderDetail.value.payStatus = status
  } else {
    const sub = (orderDetail.value.renewSubOrders || []).find((s) => s.subOrderNo === row.orderNo)
    if (sub) sub.subPayStatus = PAY_STATUS_TEXT[status] || status
  }
}
// 提交退款：沉淀退款记录（按渠道明细）
const handleRefundSubmit = ({ mode, refundNo, rentAmount, depositAmount, items, reason }) => {
  const target = refundTargetRef.value || orderDetail.value
  if (!target.refundRecords) target.refundRecords = []
  const record = {
    refundNo,
    refundTime: nowStr(),
    operator: 'op_admin',
    reason,
    rentAmount,
    depositAmount,
    refundSource: '',
    refundStatus: 'REFUNDING',
    items,
  }
  target.refundRecords.push(record)
  const parts = []
  if (rentAmount > 0) parts.push(`租金 ${getCurrencySymbol()} ${Number(rentAmount).toFixed(2)}`)
  if (depositAmount > 0)
    parts.push(`押金 ${getCurrencySymbol()} ${Number(depositAmount).toFixed(2)}`)
  const hasRefund = rentAmount > 0 || depositAmount > 0
  // 立即把该单支付状态置为「退款中」
  if (hasRefund) setRowPayStatus(target, 'REFUNDING')
  if (mode === 'end') {
    target.orderStatus = 'COMPLETED'
    target.completeTime = nowStr()
    message.success(`订单已结束${depositAmount > 0 ? `，已退押金 ${getCurrencySymbol()} ${Number(depositAmount).toFixed(2)}` : ''}`)
  } else {
    message.success(`退款申请已提交${parts.length ? `（${parts.join('、')}）` : ''}`)
  }
  // 模拟异步：几秒后退款完成，按是否已全额退完切换为部分退款 / 全部退款
  if (hasRefund) {
    setTimeout(() => {
      record.refundStatus = 'SUCCESS'
      record.finishTime = nowStr()
      const refunded = target.refundRecords
        .filter((r) => r.refundStatus === 'SUCCESS')
        .reduce((s, r) => s + (Number(r.rentAmount) || 0) + (Number(r.depositAmount) || 0), 0)
      const payable = (Number(target.rentFee) || 0) + (Number(target.deposit) || 0)
      setRowPayStatus(target, refunded >= payable - 1e-9 ? 'FULL_REFUND' : 'PARTIAL_REFUND')
      message.success('退款成功')
    }, 2500)
  }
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

const cancelVisible = ref(false)
const cancelForm = reactive({
  reason: '',
})

const handleOpenCancelModal = () => {
  cancelForm.reason = ''
  cancelVisible.value = true
}

// 取消续租：仅待支付续租单可取消，二次确认后标记「已取消」（灰显不可操作、不再计入费用）
const handleCancelRenew = (record) => {
  Modal.confirm({
    title: '取消续租',
    content: '确定取消本次续租？取消后不可恢复',
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const sub = (orderDetail.value.renewSubOrders || []).find(
        (s) => s.subOrderNo === record.orderNo,
      )
      if (sub) sub.cancelRenew = true
      message.success('续租已取消')
    },
  })
}

// 改价与改价弹窗（合并原改价能力，订单资金列表操作列，仅待支付主单可操作）
const paySplitRef = ref()
const handleRowPaySplit = (row) => {
  paySplitRef.value?.open({
    orderNo: row.orderNo,
    rentFee: row.rentFee,
    deposit: row.deposit,
    payChannel: row.payChannel,
    paymentSplit: row.paymentSplit,
  })
}

// 按 orderNo 定位资金目标：主单或其续租子单
const findMoneyTarget = (orderNo) => {
  const d = orderDetail.value
  if (!orderNo || orderNo === d.orderNo) return d
  return (d.renewSubOrders || []).find((r) => r.subOrderNo === orderNo) || d
}

const handlePaySplitSuccess = ({ orderNo, newRent, newDeposit, rentSplit, depositSplit, audit }) => {
  const d = orderDetail.value
  const target = findMoneyTarget(orderNo)
  target.rentFee = newRent
  target.deposit = newDeposit
  target.paymentSplit = { rentSplit, depositSplit }
  if (!Array.isArray(target.paySplitAudits)) target.paySplitAudits = []
  // 记录按订单拆分的形态沉淀（每条含租金/押金各渠道分配），不再生成改价 diff 记录
  target.paySplitAudits.push(audit)
  // 同步 mock 对应目标
  const mock = mockOrders.find((o) => o.orderNo === d.orderNo)
  if (mock) {
    const mt =
      target === d ? mock : (mock.renewSubOrders || []).find((r) => r.subOrderNo === orderNo)
    if (mt) {
      mt.rentFee = newRent
      mt.deposit = newDeposit
      mt.paymentSplit = target.paymentSplit
      mt.paySplitAudits = target.paySplitAudits
    }
  }
  message.success('改价已保存')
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

// 确认支付：主订单（待取用）与续租单（线下渠道）均可确认收款
const handleConfirmPay = (record) => {
  const nowStr2 = () => {
    const d = new Date()
    const p = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
  }
  const isMain = !record || record.orderKindText === '主订单'
  Modal.confirm({
    title: '确认支付',
    content: '确认用户已完成线下支付？',
    onOk: () => {
      if (isMain) {
        orderDetail.value.payStatus = 'PAID'
        orderDetail.value.orderStatus = 'READY'
        orderDetail.value.payTime = nowStr2()
        message.success('已确认收款，订单待取用')
      } else {
        const sub = (orderDetail.value.renewSubOrders || []).find(
          (s) => s.subOrderNo === record.orderNo,
        )
        if (sub) {
          sub.subPayStatus = '已支付'
          sub.payTime = nowStr2()
          message.success('已确认收款，续租单已支付')
        }
      }
    },
  })
}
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
