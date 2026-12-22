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

// 共享「绑定/换绑车辆」弹窗：商品含车辆的订单统一使用
const props = defineProps({
  orderDetail: { type: Object, required: true },
})

// 可选车辆（原型 mock）：车架号 + 所属车型，用于按订单适用车型快照过滤
const vehiclePool = [
  { vin: 'LVFAC2AG5J3000990', model: 'YD-E-Bike Lite' },
  { vin: 'LVFAC2AG5J3000123', model: 'YD-E-Bike Lite' },
  { vin: 'LVFAC2AG5J3000789', model: 'YD-E-Bike Pro' },
  { vin: 'LVFAC2AG5J3000101', model: 'YD-E-Bike Pro' },
  { vin: 'LVFAC2AG5J3000202', model: 'YD-E-Bike Max' },
  { vin: 'LVFAC2AG5J3000303', model: 'YD-E-Bike Max' },
  { vin: 'LVFAC2AG5J3000404', model: 'YD-E-Bike Lite' },
  { vin: 'LVFAC2AG5J3000505', model: 'YD-E-Bike Pro' },
]

// 订单适用车型：与详情轨迹面板口径一致，优先 carModelList，兼容 vehicleModelList
const modelLimit = computed(() => {
  const d = props.orderDetail
  if (d?.carModelList !== undefined) return d.carModelList
  if (d?.vehicleModelList !== undefined) return d.vehicleModelList
  return undefined
})
const ownModel = computed(() => props.orderDetail?.carModel || props.orderDetail?.vehicleModel)

// 快照为空数组 = 不限；无快照字段（旧订单）回退订单自身车型
const allowedModels = computed(() => {
  const limit = modelLimit.value
  const list = Array.isArray(limit) ? limit : limit ? [limit] : []
  if (list.length) return list
  if (limit !== undefined) return []
  return ownModel.value ? [ownModel.value] : []
})

const vinOptions = computed(() => {
  const allowed = allowedModels.value
  const pool = allowed.length
    ? vehiclePool.filter((item) => allowed.includes(item.model))
    : vehiclePool
  return pool.map((item) => ({
    value: item.vin,
    label: `${item.vin}（${item.model}）`,
  }))
})

const visible = ref(false)
const vin = ref('')

// 车型文案与轨迹面板一致：限制了 → 1-2 项「、」拼接 / >2 项「共 N 款」；无限制字段时展示订单自身车型；否则「全部」
const modelText = computed(() => {
  const limit = modelLimit.value
  const list = Array.isArray(limit) ? limit : limit ? [limit] : []
  if (list.length) return list.length > 2 ? `共 ${list.length} 款` : list.join('、')
  if (limit !== undefined) return '全部'
  return ownModel.value || '全部'
})

const title = computed(() =>
  props.orderDetail?.orderStatus === 'READY' ? '绑定车辆' : '换绑车辆',
)

const open = () => {
  // 待绑定不预选；换绑时仅在原车架号属于可选范围时回填
  const raw = props.orderDetail?.vin
  const isReady = props.orderDetail?.orderStatus === 'READY'
  const exists = vinOptions.value.some((item) => item.value === raw)
  vin.value = !isReady && raw && raw !== '-' && exists ? raw : ''
  visible.value = true
}
defineExpose({ open })

const handleConfirm = () => {
  if (!vin.value) {
    message.warning('请选择车架号')
    return
  }
  const d = props.orderDetail
  const isBind = d?.orderStatus === 'READY'
  if (d) d.vin = vin.value
  visible.value = false
  message.success(isBind ? '已绑定车辆' : '已换绑车辆')
}
</script>
