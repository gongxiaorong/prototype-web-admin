<template>
  <div class="page-detail p-5">
    <!-- 订单详情头部（公共组件，按业务模式分叉） -->
    <order-detail-header
      :order-detail="orderDetail"
      @cancel="handleOpenCancelModal"
      @end="handleOpenEndModal"
    />

    <!-- 费用明细/资金操作：公共 fee-detail（order-fund-panel），表格与操作弹窗组件内自含 -->
    <fee-detail ref="feePanelRef" :order-detail="orderDetail" @pay-split-saved="onPaySplitSaved" />

    <!-- 改价记录弹窗：由公共组件按行展示改价/拆分历史记录 -->

    <!-- 用户资料 / 车辆轨迹 / 电池轨迹：统一合并 tab；按商品构成（是否含车辆 / 电池）自动显隐 -->
    <detail-tabs
      :order-detail="orderDetail"
      :show-vehicle="hasVehicle"
      :show-battery="hasBattery"
      @assign-vehicle="handleAssignVehicle"
      @assign-battery="handleAssignBattery"
    />

    <!-- 绑定车辆弹窗：公共组件（商品含车辆时使用） -->
    <assign-vehicle-modal
      ref="assignVehicleRef"
      :order-detail="orderDetail"
      :model-key="hasCarModel ? 'carModel' : 'vehicleModel'"
    />

    <!-- 绑定电池弹窗：公共组件（商品含电池时使用） -->
    <assign-battery-modal ref="assignBatteryRef" :order-detail="orderDetail" />

    <!-- 取消订单弹窗：公共组件（支付状态 + 线下金额） -->
    <cancel-order-modal
      ref="cancelOrderRef"
      :order-detail="orderDetail"
      :show-offline-amount="true"
      :show-pay-status="true"
    />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import DetailTabs from '../detail-tabs/index.vue'
import FeeDetail from '../fee-detail/index.vue'
import CancelOrderModal from '../cancel-order/modal.vue'
import OrderDetailHeader from '../detail-header/index.vue'
import AssignVehicleModal from '../assign-vehicle/modal.vue'
import AssignBatteryModal from '../assign-battery/modal.vue'
import { orderListMock } from '../components/orderListMock.js'

const route = useRoute()

// 证件照片占位图（离线可用，可点击预览）
const photoSrc = (seed) =>
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="160"><rect width="100%" height="100%" fill="#eef0f3"/><text x="50%" y="50%" font-size="13" fill="#8c8c8c" text-anchor="middle" dominant-baseline="middle">${seed}</text></svg>`,
  )

// 与列表共用同一份 mock 数据，保证详情与列表口径一致
const mockOrders = orderListMock

// 为主订单统一补充用车人示例，保证详情「用户资料」有模拟数据展示
const PERIOD_KEY_MAP = { hourly: 'hour', daily: 'day', weekly: 'week', monthly: 'month' }
const PERIOD_LABEL_MAP = { hourly: '时租', daily: '日租', weekly: '周租', monthly: '月租' }
// 定价快照：历史订单按统一价处理，这里补齐明细便于费用明细展示租金构成
// unified = true 时模拟「固定租金」，无费用明细；否则模拟「按项累加」并生成明细
const buildPricingSnapshot = (no, rentType, rent, deposit, unified = false) => {
  const safeRent = Number(rent) || 0
  const base = Math.round(safeRent * 0.8)
  return {
    periodKey: PERIOD_KEY_MAP[rentType] || 'day',
    periodLabel: PERIOD_LABEL_MAP[rentType] || '日租',
    mode: unified ? 'unified' : 'detail',
    rent: safeRent,
    deposit: Number(deposit) || 0,
    items: unified
      ? []
      : [
          { id: `${no}-base`, name: '基础租金', amount: base },
          { id: `${no}-service`, name: '增值服务费', amount: safeRent - base },
        ],
  }
}
mockOrders.forEach((o, i) => {
  // 每隔一单模拟固定租金订单，用于验证「无明细时按整笔租金改价」
  const unified = i % 2 === 0
  if (!o.pricingSnapshot) {
    o.pricingSnapshot = buildPricingSnapshot(o.orderNo, o.rentType, o.rentFee, o.deposit, unified)
  }
  ;(o.renewSubOrders || []).forEach((r) => {
    if (!r.pricingSnapshot && r.renewRentFee) {
      r.pricingSnapshot = buildPricingSnapshot(r.subOrderNo, r.rentType, r.renewRentFee, 0, unified)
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

// 资金操作（退款/结束订单/改价/取消续租/确认支付/退款记录）已收敛到公共 fee-detail（order-fund-panel）
// 本页仅保留：结束订单入口转发 + 改价成功后同步列表 mock 数据
const feePanelRef = ref()
const handleOpenEndModal = () => {
  feePanelRef.value?.openEndModal()
}
const onPaySplitSaved = ({ orderNo, newRent, newDeposit, newItems, changeRecords }) => {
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
  // 逐项改价后同步费用构成
  if (Array.isArray(newItems) && mt.pricingSnapshot) {
    mt.pricingSnapshot.items = newItems
  }
  if (!Array.isArray(mt.priceChanges)) mt.priceChanges = []
  mt.priceChanges.unshift(...changeRecords)
}
const assignVehicleRef = ref()
const handleAssignVehicle = () => {
  assignVehicleRef.value?.open()
}

const assignBatteryRef = ref()
const handleAssignBattery = () => {
  assignBatteryRef.value?.open()
}

// 订单不再分类：详情按商品构成决定展示哪些资产区块
// 商品含车辆 → 展示车辆轨迹与绑定入口；含电池 → 展示电池轨迹与绑定入口（两者可并存）
const hasCarModel = computed(() => !!orderDetail.value?.carModel)
const hasVehicle = computed(
  () => hasCarModel.value || !!orderDetail.value?.vehicleModel || !!orderDetail.value?.vin,
)
const hasBattery = computed(
  () => !!orderDetail.value?.batteryModel || !!orderDetail.value?.battNo,
)

const cancelOrderRef = ref()
const handleOpenCancelModal = () => {
  cancelOrderRef.value?.open()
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
