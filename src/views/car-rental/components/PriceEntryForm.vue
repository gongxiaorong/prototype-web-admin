<template>
  <a-form layout="vertical">
    <a-alert
      v-if="errorList.length"
      type="error"
      show-icon
      class="mb-3"
      message="请修正以下问题"
      :description="errorList.join('；')"
    />

    <a-row :gutter="16">
      <a-col :span="12">
        <a-form-item label="定价名称">
          <a-input
            v-model:value="entry.name"
            :maxlength="64"
            show-count
            placeholder="请输入定价名称"
          />
        </a-form-item>
      </a-col>
      <a-col :span="12">
        <a-form-item label="启用状态">
          <a-switch
            v-model:checked="entry.enabled"
            checked-children="启用"
            un-checked-children="禁用"
          />
        </a-form-item>
      </a-col>
    </a-row>

    <a-row :gutter="16">
      <a-col :span="showDuration ? 12 : 24">
        <a-form-item label="租赁方案" required>
          <a-radio-group :value="entry.basePeriod" button-style="solid" @change="onPeriodChange">
            <a-radio-button v-for="opt in periodOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </a-radio-button>
          </a-radio-group>
        </a-form-item>
      </a-col>
      <a-col v-if="showDuration" :span="12">
        <a-form-item label="每期天数" required>
          <a-input-number
            v-model:value="entry.duration"
            style="width: 100%"
            :min="1"
            :max="365"
            :precision="0"
            placeholder="请输入每期天数"
          />
        </a-form-item>
      </a-col>
    </a-row>

    <a-row :gutter="16">
      <a-col :span="12">
        <a-form-item label="租金模式" required>
          <a-radio-group v-model:value="entry.composition" button-style="solid">
            <a-radio-button v-for="mode in ENTRY_COMPOSITIONS" :key="mode" :value="mode">
              {{ ENTRY_COMPOSITION_LABELS[mode] }}
            </a-radio-button>
          </a-radio-group>
        </a-form-item>
      </a-col>
      <a-col :span="12">
        <a-form-item
          :label="entry.composition === 'fixed' ? '租金' : '租金（= Σ 明细）'"
          :required="entry.composition === 'fixed'"
        >
          <a-input-number
            v-if="entry.composition === 'fixed'"
            v-model:value="entry.price"
            style="width: 100%"
            :min="0"
            :precision="2"
            :addon-before="currency"
            :controls="false"
            placeholder="请输入租金"
          />
          <a-input-number
            v-else
            :value="itemSum"
            style="width: 100%"
            :precision="2"
            :addon-before="currency"
            :controls="false"
            disabled
          />
        </a-form-item>
      </a-col>
    </a-row>

    <a-form-item v-if="entry.composition === 'itemized'" label="租金明细" required>
      <a-table
        :columns="itemColumns"
        :data-source="entry.items"
        :pagination="false"
        size="small"
        row-key="id"
        :custom-row="(_record, index) => itemRowProps(index)"
      >
        <template #headerCell="{ column }">
          <template v-if="column.key === 'action'">
            <span v-if="entry.items.length < MAX_ITEMS" class="list-add" @click="addItem">+</span>
          </template>
          <template v-else>{{ column.title }}</template>
        </template>
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'drag'">
            <span
              class="drag-handle"
              draggable="true"
              @dragstart="onDragStart(index, $event)"
              @dragend="onDragEnd"
            >
              ⠿
            </span>
          </template>
          <template v-else-if="column.key === 'index'">{{ index + 1 }}</template>
          <template v-else-if="column.key === 'show'">
            <a-switch
              size="small"
              :checked="record.visible !== false"
              @change="(checked) => (record.visible = checked)"
            />
          </template>
          <template v-else-if="column.key === 'name'">
            <a-input v-model:value="record.name" :maxlength="64" placeholder="请输入明细名称" />
          </template>
          <template v-else-if="column.key === 'amount'">
            <a-input-number
              v-model:value="record.amount"
              style="width: 100%"
              :min="0"
              :precision="2"
              :addon-before="currency"
              :controls="false"
              placeholder="请输入金额"
            />
          </template>
          <template v-else-if="column.key === 'action'">
            <a-button type="text" size="small" danger @click="removeItem(index)">删除</a-button>
          </template>
        </template>
      </a-table>
    </a-form-item>

    <a-row :gutter="16">
      <a-col :span="12">
        <a-form-item label="押金">
          <a-input-number
            v-model:value="entry.deposit"
            style="width: 100%"
            :min="0"
            :precision="2"
            :addon-before="currency"
            :controls="false"
            placeholder="请输入押金"
          />
        </a-form-item>
      </a-col>
    </a-row>

    <a-row v-if="isRto" :gutter="16">
      <a-col :span="12">
        <a-form-item label="总期数" required>
          <a-input-number
            v-model:value="entry.totalPeriods"
            style="width: 100%"
            :min="1"
            :max="10000"
            :precision="0"
            placeholder="请输入总期数"
          />
        </a-form-item>
      </a-col>
      <a-col :span="12">
        <a-form-item label="尾款">
          <a-input-number
            v-model:value="entry.finalPayment"
            style="width: 100%"
            :min="0"
            :precision="2"
            :addon-before="currency"
            :controls="false"
            placeholder="请输入尾款"
          />
        </a-form-item>
      </a-col>
    </a-row>

    <a-form-item v-if="isRto" label="付款日" required>
      <div class="payday-block">
        <div class="payday-head">
          <span>期初当天</span>
          <span>第 {{ maxPayOffset }} 天</span>
        </div>
        <a-slider
          v-model:value="entry.payDayOffset"
          class="payday-slider"
          :min="0"
          :max="maxPayOffset"
          :marks="payDayMarks"
          :tip-formatter="(value) => payDayText(value, periodDays)"
        />
        <div class="payday-note">
          提示：如若希望消费者“先付款再使用”，请滑动至“期初”，若您希望“先使用、后付款”，请滑动选择付款的时刻。
        </div>
      </div>
    </a-form-item>
  </a-form>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { getCurrencySymbol } from '@/utils/utils'
import {
  ENTRY_COMPOSITIONS,
  ENTRY_COMPOSITION_LABELS,
  RTO_PERIOD_KEYS,
  PERIOD_KEYS,
  PERIOD_LABELS,
  createItemId,
  payDayText,
} from '../utils/pricing'

const props = defineProps({
  entry: { type: Object, required: true },
  businessMode: { type: String, default: 'lease' },
  errors: { type: Array, default: () => [] },
})

const MAX_ITEMS = 20
const currency = computed(() => getCurrencySymbol())

const isRto = computed(() => props.businessMode === 'rentToOwn')
const showDuration = computed(
  () => props.entry.basePeriod === 'week' || props.entry.basePeriod === 'month',
)
const periodOptions = computed(() =>
  (isRto.value ? RTO_PERIOD_KEYS : PERIOD_KEYS).map((key) => ({
    label: PERIOD_LABELS[key],
    value: key,
  })),
)
const errorList = computed(() => props.errors.map((item) => item.message))

const itemSum = computed(() =>
  (props.entry.items || []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
)

// 切换基础周期：时租/日租固定 1，周租默认 7、月租默认 30
// 周期变化会改变每期天数与付款日取值范围，付款日回显清空（重置为期初当天），避免沿用旧方案的天数
const onPeriodChange = (event) => {
  const value = event.target.value
  if (value === props.entry.basePeriod) return
  props.entry.basePeriod = value
  props.entry.duration = value === 'week' ? 7 : value === 'month' ? 30 : 1
  if (isRto.value) props.entry.payDayOffset = 0
}

const itemColumns = [
  { key: 'drag', width: 36 },
  { key: 'index', title: '序号', width: 56, align: 'center' },
  { key: 'name', title: '明细名称' },
  { key: 'amount', title: '金额', width: 200 },
  { key: 'show', title: '列表展示', width: 88, align: 'center' },
  { key: 'action', title: '', width: 72, align: 'center' },
]

const dragIndex = ref(-1)

const onDragStart = (index, event) => {
  dragIndex.value = index
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', String(index))
}

const onDragEnd = () => {
  dragIndex.value = -1
}

const itemRowProps = (index) => ({
  class: { 'editor-row': true },
  onDragover: (event) => event.preventDefault(),
  onDrop: (event) => {
    event.preventDefault()
    const items = props.entry.items
    if (dragIndex.value === -1 || dragIndex.value === index) return
    const [row] = items.splice(dragIndex.value, 1)
    items.splice(index, 0, row)
    dragIndex.value = -1
  },
})

const addItem = () => {
  if (props.entry.items.length >= MAX_ITEMS) return
  props.entry.items.push({ id: createItemId(), name: '', amount: null, visible: true })
}

const removeItem = (index) => props.entry.items.splice(index, 1)

// 付款日范围：0 ~ 下一期期末（时租按 1 天计）
const periodDays = computed(() => Number(props.entry.duration) || 1)
const maxPayOffset = computed(() => periodDays.value * 2)
const payDayMarks = computed(() => {
  const days = periodDays.value
  const marks = { 0: '期初', [days]: '期末', [maxPayOffset.value]: '下一期期末' }
  if (days >= 4) {
    marks[Math.round(days / 2)] = `${Math.round(days / 2)}`
    marks[Math.round(days * 1.5)] = `${Math.round(days * 1.5)}`
  }
  return marks
})

// 每期天数变化时，付款日不能超出下一期期末
watch(maxPayOffset, (max) => {
  if (Number(props.entry.payDayOffset) > max) props.entry.payDayOffset = max
})
</script>

<style scoped>
.drag-handle {
  cursor: grab;
  color: rgba(0, 0, 0, 0.35);
}
.list-add {
  cursor: pointer;
  color: #1677ff;
  font-size: 15px;
}
/* 付款日滑块：浅底面板 + 左浅蓝 / 右深蓝轨道 + 上下说明文案 */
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
.payday-note {
  padding: 8px 0 4px;
  color: rgba(0, 0, 0, 0.65);
  font-size: 12px;
  line-height: 20px;
}
:deep(.editor-row) td {
  padding: 4px 8px;
}
</style>
