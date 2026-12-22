<template>
  <a-modal
    :title="title"
    :open="visible"
    width="600px"
    @cancel="visible = false"
    @ok="handleConfirm"
  >
    <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
      <a-form-item label="电池型号">
        <span>{{ modelText }}</span>
      </a-form-item>
      <a-form-item v-if="props.orderDetail?.orderStatus !== 'READY'" label="原电池编号">
        <span>{{ props.orderDetail?.batteryNo || '-' }}</span>
      </a-form-item>
      <a-form-item label="电池编号">
        <a-select
          v-model:value="batteryNo"
          show-search
          placeholder="请选择电池编号"
          style="width: 100%"
          :options="batteryNoOptions"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { computed, ref } from 'vue'
import { message } from 'ant-design-vue'

// 共享「绑定/换绑电池」弹窗：商品含电池的订单统一使用
const props = defineProps({
  orderDetail: { type: Object, required: true },
})

// 可选电池（原型 mock）：电池编号 + 型号，用于按订单适用型号快照过滤
const batteryPool = [
  { no: 'BAT-80001', model: 'YD-BAT-001' },
  { no: 'BAT-80002', model: 'YD-BAT-001' },
  { no: 'BAT-80003', model: 'YD-BAT-001' },
  { no: 'BAT-80004', model: 'YD-BAT-002' },
  { no: 'BAT-80005', model: 'YD-BAT-002' },
  { no: 'BAT-80006', model: 'YD-BAT-002' },
  { no: 'BAT-80007', model: 'YD-BAT-003' },
  { no: 'BAT-80008', model: 'YD-BAT-003' },
  { no: 'BAT-80009', model: 'YD-BAT-003' },
]

// 订单适用电池型号：快照为空数组 = 不限；无快照字段（旧订单）回退订单自身型号
const allowedModels = computed(() => {
  const d = props.orderDetail
  const limit = d?.batteryModelList
  const list = Array.isArray(limit) ? limit : limit ? [limit] : []
  if (list.length) return list
  if (limit !== undefined) return []
  return d?.batteryModel ? [d.batteryModel] : []
})

const batteryNoOptions = computed(() => {
  const allowed = allowedModels.value
  const pool = allowed.length
    ? batteryPool.filter((item) => allowed.includes(item.model))
    : batteryPool
  return pool.map((item) => ({
    value: item.no,
    label: `${item.no}（${item.model}）`,
  }))
})

const visible = ref(false)
const batteryNo = ref('')

// 型号文案与轨迹面板一致：限制了 → 名称「、」拼接；无限制字段时直接展示自身型号；否则「全部」
const modelText = computed(() => {
  const d = props.orderDetail
  const limit = d?.batteryModelList
  const list = Array.isArray(limit) ? limit : limit ? [limit] : []
  if (list.length) return list.length > 2 ? `共 ${list.length} 款` : list.join('、')
  if (limit === undefined && d?.batteryModel) return d.batteryModel
  return '全部'
})

const title = computed(() =>
  props.orderDetail?.orderStatus === 'READY' ? '绑定电池' : '换绑电池',
)

const open = () => {
  // 待绑定不预选；换绑时仅在原电池编号属于可选范围时回填
  const raw = props.orderDetail?.batteryNo
  const isReady = props.orderDetail?.orderStatus === 'READY'
  const exists = batteryNoOptions.value.some((item) => item.value === raw)
  batteryNo.value = !isReady && raw && raw !== '-' && exists ? raw : ''
  visible.value = true
}
defineExpose({ open })

const handleConfirm = () => {
  if (!batteryNo.value) {
    message.warning('请选择电池编号')
    return
  }
  const d = props.orderDetail
  const isBind = d?.orderStatus === 'READY'
  if (d) d.batteryNo = batteryNo.value
  visible.value = false
  message.success(isBind ? '已绑定电池' : '已换绑电池')
}
</script>
