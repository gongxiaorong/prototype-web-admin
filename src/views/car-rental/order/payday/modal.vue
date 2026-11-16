<template>
  <a-modal
    title="修改付款日"
    :open="visible"
    width="640px"
    @cancel="visible = false"
    @ok="handleConfirm"
  >
    <div class="payday-block">
      <div class="payday-head">
        <span>期初当天</span>
        <span>第 {{ maxOffset }} 天</span>
      </div>
      <a-slider
        v-model:value="offset"
        class="payday-slider"
        :min="0"
        :max="maxOffset"
        :marks="marks"
        :tip-formatter="tipFormatter"
      />
    </div>
  </a-modal>
</template>

<script setup>
import { computed, ref } from 'vue'
import { message } from 'ant-design-vue'
import { applyPayDayOffset, getRtoPayDayDays } from '../../utils/orderLifecycle.js'

// 以租代购订单的付款日修改：下单时沿用定价方案快照，平台端可按订单单独调整
const props = defineProps({
  orderDetail: { type: Object, required: true },
})

const visible = ref(false)
const offset = ref(0)

const periodDays = computed(() => getRtoPayDayDays(props.orderDetail))
const maxOffset = computed(() => periodDays.value * 2)

// 刻度与定价方案一致：期初 / 半期 / 期末 / 1.5 期 / 下一期期末
const marks = computed(() => {
  const days = periodDays.value
  const result = { 0: '期初', [days]: '期末', [maxOffset.value]: '下一期期末' }
  if (days >= 4) {
    result[Math.round(days / 2)] = `${Math.round(days / 2)}`
    result[Math.round(days * 1.5)] = `${Math.round(days * 1.5)}`
  }
  return result
})

// 气泡以期末为基准：到期前 / 到期当天 / 到期后
const tipFormatter = (value) => {
  const val = Number(value)
  if (val === 0) return '期初当天'
  if (val === periodDays.value) return '到期当天'
  if (val < periodDays.value) return `到期前${periodDays.value - val}天`
  return `到期后${val - periodDays.value}天`
}

const open = () => {
  offset.value = Number(props.orderDetail?.payDayOffset) || 0
  visible.value = true
}
defineExpose({ open })

const handleConfirm = () => {
  const d = props.orderDetail
  if (d) {
    d.payDayOffset = offset.value
    // 仅未支付账期的应缴日跟随调整
    applyPayDayOffset(d)
  }
  visible.value = false
  message.success('付款日已更新')
}
</script>

<style scoped>
.payday-block {
  padding: 12px 32px 6px;
  background: #f7f8fa;
  border-radius: 6px;
}

.payday-head {
  position: relative;
  height: 20px;
  color: rgba(0, 0, 0, 0.45);
  font-size: 12px;
  line-height: 20px;
}

/* 两端文案以滑轨端点为锚点居中，与下方刻度对齐 */
.payday-head span:first-child {
  position: absolute;
  left: 0;
  transform: translateX(-50%);
  white-space: nowrap;
}

.payday-head span:last-child {
  position: absolute;
  right: 0;
  transform: translateX(50%);
  white-space: nowrap;
}

.payday-slider {
  margin: 18px 0 26px;
}

.payday-slider :deep(.ant-slider-rail) {
  background-color: #3b6fe0;
  height: 6px;
  border-radius: 3px;
}

.payday-slider :deep(.ant-slider-track) {
  background-color: #bfd3fe;
  height: 6px;
  border-radius: 3px;
}

.payday-slider :deep(.ant-slider-handle::after) {
  box-shadow: 0 0 0 2px #3b6fe0;
}

.payday-slider :deep(.ant-slider-mark-text) {
  color: rgba(0, 0, 0, 0.45);
  font-size: 12px;
  white-space: nowrap;
}
</style>
