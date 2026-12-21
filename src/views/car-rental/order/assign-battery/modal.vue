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

const batteryNoOptions = [
  'BAT-80001',
  'BAT-80002',
  'BAT-80003',
  'BAT-80004',
  'BAT-80005',
  'BAT-80006',
  'BAT-80007',
  'BAT-80008',
  'BAT-80009',
].map((v) => ({ value: v, label: v }))

const visible = ref(false)
const batteryNo = ref('')

// 型号文案与轨迹面板一致：限制了 → 名称「、」拼接；无限制字段时直接展示自身型号；否则「全部」
const modelText = computed(() => {
  const d = props.orderDetail
  const limit = d?.batteryModelList
  const list = Array.isArray(limit) ? limit : limit ? [limit] : []
  if (list.length) return list.length > 2 ? `共 ${list.length} 款` : list.join('、')
  if (d?.batteryModelList === undefined && d?.batteryModel) return d.batteryModel
  return '全部'
})

const title = computed(() =>
  props.orderDetail?.orderStatus === 'READY' ? '绑定电池' : '换绑电池',
)

const open = () => {
  batteryNo.value = props.orderDetail?.batteryNo || ''
  visible.value = true
}
defineExpose({ open })

const handleConfirm = () => {
  const d = props.orderDetail
  if (d) d.batteryNo = batteryNo.value
  visible.value = false
  message.success('已绑定电池')
}
</script>
