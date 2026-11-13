<template>
  <a-space>
    <!-- 危险操作：取消订单 / 结束订单 均为高危(红)，可见性按订单状态驱动 -->
    <a-button
      v-if="cancelable"
      danger
      @click="emit('cancel')"
      >取消订单</a-button
    >
    <a-button
      v-if="endable"
      danger
      @click="emit('end')"
      >{{ endText }}</a-button
    >
  </a-space>
</template>

<script setup>
import { computed } from 'vue'

// 订单详情顶部危险操作外壳：车辆 / 电池 / 套餐订单统一使用
// 买断仅由 C 端用户自助发起，后台不提供买断入口
const props = defineProps({
  orderStatus: { type: String, required: true },
  businessMode: { type: String, default: 'lease' },
})
const emit = defineEmits(['cancel', 'end'])

// 租赁订单为「结束订单」；以租代购无结束语义，同一动作命名为「终止分期」，复用结束弹窗
const endText = computed(() => (props.businessMode === 'rentToOwn' ? '终止分期' : '结束订单'))

const cancelable = computed(
  () => props.orderStatus === 'CREATED' || props.orderStatus === 'READY',
)
const endable = computed(
  () =>
    ['IN_USE', 'TO_RETURN', 'OVERDUE', 'BREACH'].includes(props.orderStatus),
)
</script>
