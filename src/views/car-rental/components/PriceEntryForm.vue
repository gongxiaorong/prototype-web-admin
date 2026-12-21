<template>
  <a-form layout="vertical">
    <a-alert
      v-if="restErrors.length"
      type="error"
      show-icon
      class="mb-3"
      message="请修正以下问题"
      :description="restErrors.join('；')"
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
        <a-form-item :label="isRto ? '租赁方案' : '租赁方案'" required>
          <a-radio-group :value="entry.basePeriod" button-style="solid" @change="onPeriodChange">
            <a-radio-button v-for="opt in periodOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </a-radio-button>
          </a-radio-group>
        </a-form-item>
      </a-col>
      <a-col v-if="showDuration" :span="12">
        <a-form-item
          label="每期天数"
          required
          :validate-status="statusOf('duration')"
          :help="fieldError('duration')"
        >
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

    <a-row v-if="isRto" :gutter="16">
      <a-col :span="12">
        <a-form-item label="总价">
          <a-input-number
            :value="entry.totalPrice"
            style="width: 100%"
            :precision="2"
            :addon-before="currency"
            :controls="false"
            disabled
          />
        </a-form-item>
      </a-col>
      <a-col :span="12">
        <a-form-item
          label="期数"
          required
          :validate-status="statusOf('totalPeriods')"
          :help="fieldError('totalPeriods')"
        >
          <a-input-number
            v-model:value="entry.totalPeriods"
            style="width: 100%"
            :min="1"
            :max="10000"
            :precision="0"
            placeholder="请输入期数"
          />
        </a-form-item>
      </a-col>
    </a-row>

    <a-row v-if="isRto" :gutter="16">
      <a-col :span="12">
        <a-form-item label="首付模式" required>
          <a-radio-group v-model:value="entry.downPaymentComposition" button-style="solid">
            <a-radio-button v-for="mode in ENTRY_COMPOSITIONS" :key="mode" :value="mode">
              {{ ENTRY_COMPOSITION_LABELS[mode] }}
            </a-radio-button>
          </a-radio-group>
        </a-form-item>
      </a-col>
      <a-col :span="12">
        <a-form-item
          :label="entry.downPaymentComposition === 'itemized' ? '首付（= Σ 明细）' : '首付'"
          :validate-status="statusOf('downPayment')"
          :help="fieldError('downPayment')"
        >
          <a-input-number
            v-if="entry.downPaymentComposition === 'fixed'"
            v-model:value="entry.downPayment"
            style="width: 100%"
            :min="0"
            :precision="2"
            :addon-before="currency"
            :controls="false"
            placeholder="请输入首付"
          />
          <a-input-number
            v-else
            :value="downSum"
            style="width: 100%"
            :precision="2"
            :addon-before="currency"
            :controls="false"
            disabled
          />
        </a-form-item>
      </a-col>
    </a-row>

    <a-form-item
      v-if="isRto && entry.downPaymentComposition === 'itemized'"
      label="首付明细"
      :validate-status="downItemsError ? 'error' : undefined"
      :help="downItemsError"
    >
      <a-table
        :columns="itemColumns"
        :data-source="entry.downPaymentItems"
        :pagination="false"
        size="small"
        row-key="id"
        :custom-row="(_record, index) => itemRowProps(entry.downPaymentItems, index)"
      >
        <template #headerCell="{ column }">
          <template v-if="column.key === 'action'">
            <span
              v-if="entry.downPaymentItems.length < MAX_ITEMS"
              class="list-add"
              @click="addItemTo(entry.downPaymentItems)"
            >
              +
            </span>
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
            <a-input
              v-model:value="record.name"
              :maxlength="64"
              :status="itemError('down-item', index, 'name') ? 'error' : undefined"
              placeholder="请输入明细名称"
            />
          </template>
          <template v-else-if="column.key === 'amount'">
            <a-input-number
              v-model:value="record.amount"
              style="width: 100%"
              :min="0"
              :precision="2"
              :addon-before="currency"
              :controls="false"
              :status="itemError('down-item', index, 'amount') ? 'error' : undefined"
              placeholder="请输入金额"
            />
          </template>
          <template v-else-if="column.key === 'action'">
            <a-button
              type="text"
              size="small"
              danger
              @click="removeItemFrom(entry.downPaymentItems, index)"
            >
              删除
            </a-button>
          </template>
        </template>
      </a-table>
    </a-form-item>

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
          :label="entry.composition === 'itemized' ? '租金（= Σ 明细）' : '租金'"
          :required="entry.composition === 'fixed'"
          :validate-status="statusOf('price')"
          :help="fieldError('price')"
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

    <a-form-item
      v-if="entry.composition === 'itemized'"
      label="租金明细"
      required
      :validate-status="rentItemsError ? 'error' : undefined"
      :help="rentItemsError"
    >
      <a-table
        :columns="itemColumns"
        :data-source="entry.items"
        :pagination="false"
        size="small"
        row-key="id"
        :custom-row="(_record, index) => itemRowProps(entry.items, index)"
      >
        <template #headerCell="{ column }">
          <template v-if="column.key === 'action'">
            <span
              v-if="entry.items.length < MAX_ITEMS"
              class="list-add"
              @click="addItemTo(entry.items)"
            >
              +
            </span>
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
            <a-input
              v-model:value="record.name"
              :maxlength="64"
              :status="itemError('item', index, 'name') ? 'error' : undefined"
              placeholder="请输入明细名称"
            />
          </template>
          <template v-else-if="column.key === 'amount'">
            <a-input-number
              v-model:value="record.amount"
              style="width: 100%"
              :min="0"
              :precision="2"
              :addon-before="currency"
              :controls="false"
              :status="itemError('item', index, 'amount') ? 'error' : undefined"
              placeholder="请输入金额"
            />
          </template>
          <template v-else-if="column.key === 'action'">
            <a-button type="text" size="small" danger @click="removeItemFrom(entry.items, index)">
              删除
            </a-button>
          </template>
        </template>
      </a-table>
    </a-form-item>

    <a-row :gutter="16">
      <a-col :span="12">
        <a-form-item
          label="押金"
          :validate-status="statusOf('deposit')"
          :help="fieldError('deposit')"
        >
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
      <a-col v-if="isRto" :span="12">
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

    <a-form-item
      v-if="isRto"
      label="付款日"
      required
      :validate-status="statusOf('payDayOffset')"
      :help="fieldError('payDayOffset')"
    >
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
// 行内校验：按 field 将校验错误映射到对应表单项
const MAPPED_FIELDS = new Set([
  'duration',
  'deposit',
  'price',
  'items',
  'totalPeriods',
  'payDayOffset',
  'totalPrice',
  'downPayment',
  'downPaymentItems',
])

const fieldError = (field) => {
  const hit = props.errors.find((item) => item.field === field)
  return hit ? hit.message : ''
}

const statusOf = (field) => (fieldError(field) ? 'error' : undefined)

const itemError = (prefix, index, key) => fieldError(`${prefix}-${index}-${key}`)

// 明细表：汇总「至少一条 / 合计不等于目标 / 行内错误」为一条行内提示
const listError = (field, prefix, list) => {
  const parts = []
  const base = fieldError(field)
  if (base) parts.push(base)
  list.forEach((item, index) => {
    if (itemError(prefix, index, 'name')) parts.push(`第 ${index + 1} 行名称不能为空`)
    if (itemError(prefix, index, 'amount')) parts.push(`第 ${index + 1} 行金额必填且不小于 0`)
  })
  return parts.join('；')
}

const downItemsError = computed(() =>
  listError('downPaymentItems', 'down-item', props.entry.downPaymentItems || []),
)
const rentItemsError = computed(() => listError('items', 'item', props.entry.items || []))

// 无法定位到具体表单项的错误（如条数上限）仍走顶部汇总
const restErrors = computed(() =>
  props.errors.filter((item) => !MAPPED_FIELDS.has(item.field)).map((item) => item.message),
)

// 首付目标金额：按项累加时取首付明细合计（首付不可手输）
const downSum = computed(() =>
  (props.entry.downPaymentItems || []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
)
const downTotal = computed(() =>
  props.entry.downPaymentComposition === 'itemized'
    ? downSum.value
    : Number(props.entry.downPayment) || 0,
)

// 按项累加：租金不可手输，直接展示明细合计
const itemSum = computed(() =>
  (props.entry.items || []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
)

// 以租代购：总价只读，始终由「首付 + 每期租金 × 期数」推导
// 固定金额取手填租金，按项累加取租金明细合计
watch(
  () => [
    props.entry.composition,
    downTotal.value,
    props.entry.price,
    itemSum.value,
    props.entry.totalPeriods,
    props.entry.finalPayment,
  ],
  () => {
    if (!isRto.value) return
    const periods = Number(props.entry.totalPeriods)
    if (!Number.isFinite(periods) || periods < 1) return
    let rent
    if (props.entry.composition === 'itemized') {
      const items = props.entry.items || []
      // 明细金额未填全时不回写，避免编辑过程中总价被清成 0
      if (!items.length || !items.every((item) => item.amount != null && item.amount !== '')) return
      rent = itemSum.value
    } else {
      if (props.entry.price == null || props.entry.price === '') return
      rent = Number(props.entry.price)
    }
    if (!Number.isFinite(rent) || rent < 0) return
    // 总价包含尾款：首付 + 每期租金 × 期数 + 尾款
    const final = Number(props.entry.finalPayment) || 0
    const next = Number((downTotal.value + rent * periods + final).toFixed(2))
    if (props.entry.totalPrice !== next) props.entry.totalPrice = next
  },
  { immediate: true },
)

// 以租代购：切换租金 / 首付模式时清空对应金额，避免沿用另一模式的值
watch(
  () => props.entry.composition,
  () => {
    if (isRto.value) props.entry.price = null
  },
)
watch(
  () => props.entry.downPaymentComposition,
  () => {
    if (isRto.value) props.entry.downPayment = null
  },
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

const itemRowProps = (list, index) => ({
  class: { 'editor-row': true },
  onDragover: (event) => event.preventDefault(),
  onDrop: (event) => {
    event.preventDefault()
    if (dragIndex.value === -1 || dragIndex.value === index) return
    const [row] = list.splice(dragIndex.value, 1)
    list.splice(index, 0, row)
    dragIndex.value = -1
  },
})

const addItemTo = (list) => {
  if (list.length >= MAX_ITEMS) return
  list.push({ id: createItemId(), name: '', amount: null, visible: true })
}

const removeItemFrom = (list, index) => list.splice(index, 1)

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
