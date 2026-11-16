<template>
  <!-- 订单详情头部：车辆 / 电池 / 套餐三个详情页共用，按业务模式分叉 -->
  <a-card class="mb-4">
    <template #title>
      <span>订单详情</span>
      <a-tag :color="statusColor" class="ml-2">{{ statusText }}</a-tag>
    </template>
    <template #extra>
      <order-top-actions
        :order-status="orderDetail.orderStatus"
        :business-mode="orderDetail.businessMode"
        @cancel="emit('cancel')"
        @end="emit('end')"
      />
    </template>

    <a-descriptions title="基础信息" :column="4">
      <a-descriptions-item label="所属门店">{{
        orderDetail.storeName || '-'
      }}</a-descriptions-item>
      <a-descriptions-item label="订单编号">{{ orderDetail.orderNo || '-' }}</a-descriptions-item>
      <a-descriptions-item label="租期">{{ leaseTimeRange }}</a-descriptions-item>
      <a-descriptions-item v-if="!isRto" label="自动续租">
        <a-switch
          v-model:checked="autoRenewOn"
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
      <a-descriptions-item
        v-if="['COMPLETED', 'BUYOUT'].includes(orderDetail.orderStatus)"
        :label="isRto ? '买断时间' : '完成时间'"
        >{{ orderDetail.completeTime || '-' }}</a-descriptions-item
      >
    </a-descriptions>

    <a-descriptions title="用户信息" :column="4">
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

  <!-- 以租代购：买断信息 -->
  <a-card v-if="isRto && orderDetail.orderStatus === 'BUYOUT'" title="买断信息" class="mb-4">
    <a-descriptions :column="4">
      <a-descriptions-item label="买断时间">{{
        orderDetail.completeTime || '-'
      }}</a-descriptions-item>
      <a-descriptions-item label="买断金额">{{
        orderDetail.buyoutAmount ? formatAmount(orderDetail.buyoutAmount) : '-'
      }}</a-descriptions-item>
      <a-descriptions-item label="已还期数">{{ progress.paid }} 期</a-descriptions-item>
      <a-descriptions-item label="作废期数">{{ cancelledPeriods }} 期</a-descriptions-item>
    </a-descriptions>
  </a-card>

</template>

<script setup>
import { computed, ref } from 'vue'
import OrderTopActions from '../order-top-actions/index.vue'
import { renewConfig } from '../../config/operation/renewConfigStore.js'
import {
  formatAmount,
  getOrderStatusColor,
  getOrderStatusText,
} from '@/utils/utils'
import { getLeaseRange, getRtoProgress, isRentToOwnOrder } from '../../utils/orderLifecycle.js'

const props = defineProps({
  orderDetail: { type: Object, required: true },
})
const emit = defineEmits(['cancel', 'end'])

const isRto = computed(() => isRentToOwnOrder(props.orderDetail))
const statusText = computed(() => getOrderStatusText(props.orderDetail.orderStatus, props.orderDetail.businessMode))
const statusColor = computed(() =>
  getOrderStatusColor(props.orderDetail.orderStatus, props.orderDetail.businessMode),
)

// 租赁时间 / 租期：主订单起 ~ 最后一个未取消续租单或有效账期止（ADR 0006）
const leaseTimeRange = computed(() => getLeaseRange(props.orderDetail))

// 以租代购账期口径
const progress = computed(() => {
  const { paid, total } = getRtoProgress(props.orderDetail)
  return { paid, total, due: total ? total - paid : 0 }
})
const cancelledPeriods = computed(
  () => (props.orderDetail.installmentBills || []).filter((b) => b.cancelled).length,
)

// 自动续租开关（订单维度 opt-in，默认关闭；是否可操作由订单配置联动）
const autoRenewOn = ref(!!props.orderDetail.autoRenew)
const autoRenewEnabled = computed(() => {
  const orderType = props.orderDetail.orderType || 'VEHICLE'
  const isHourlyOrder = props.orderDetail.rentType === 'hourly'
  return (
    renewConfig.enabled &&
    (isHourlyOrder ? renewConfig.allowAutoHourly : renewConfig.allowAutoOther) &&
    renewConfig.autoRenewOrderTypes.includes(orderType)
  )
})
const onAutoRenewChange = (checked) => {
  autoRenewOn.value = checked
  props.orderDetail.autoRenew = checked
}
</script>

<style scoped>
.ml-2 {
  margin-left: 8px;
}
</style>
