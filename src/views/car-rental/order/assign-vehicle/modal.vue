<template>
  <a-modal
    :title="title"
    :open="visible"
    width="600px"
    @cancel="visible = false"
    @ok="handleConfirm"
  >
    <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
      <a-form-item label="车型">
        <span>{{ modelText }}</span>
      </a-form-item>
      <a-form-item v-if="props.orderDetail?.orderStatus !== 'READY'" label="原车架号">
        <span>{{ props.orderDetail?.vin || '-' }}</span>
      </a-form-item>
      <a-form-item label="车架号">
        <a-select
          v-model:value="vin"
          show-search
          placeholder="请选择车架号"
          style="width: 100%"
          :options="vinOptions"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { computed, ref } from 'vue'
import { message } from 'ant-design-vue'

// 共享「绑定/换绑车辆」弹窗：车辆订单（vehicleModel）与套餐订单（carModel）统一使用
// modelKey 用于读取订单上的车型展示字段
const props = defineProps({
  orderDetail: { type: Object, required: true },
  modelKey: { type: String, default: 'vehicleModel' },
})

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

const visible = ref(false)
const vin = ref('')

// 车型文案与轨迹面板一致：限制了 → 名称「、」拼接；车辆订单直接展示自身车型；套餐订单未限制 → 「不限制」
const modelText = computed(() => {
  const limit = props.orderDetail?.[`${props.modelKey}List`]
  const list = Array.isArray(limit) ? limit : limit ? [limit] : []
  if (list.length) return list.join('、')
  if (props.modelKey === 'vehicleModel' && props.orderDetail?.vehicleModel) {
    return props.orderDetail.vehicleModel
  }
  return '不限制'
})

const title = computed(() =>
  props.orderDetail?.orderStatus === 'READY' ? '绑定车辆' : '换绑车辆',
)

const open = () => {
  // 详情 mock 的占位值 '-' 视为未绑定，避免被 select 当作选中项展示
  const raw = props.orderDetail?.vin
  vin.value = raw && raw !== '-' ? raw : ''
  visible.value = true
}
defineExpose({ open })

const handleConfirm = () => {
  const d = props.orderDetail
  if (d) d.vin = vin.value
  visible.value = false
  message.success('已绑定车辆')
}
</script>
