<template>
  <div v-if="period" class="pane-body">
    <a-row :gutter="16">
      <a-col :span="showTotalPeriods ? 8 : 24">
        <a-form-item label="计费方式">
          <a-radio-group
            :value="period.mode"
            size="small"
            @change="(e) => (period.mode = e.target.value)"
          >
            <a-radio-button v-for="mode in PRICING_MODES" :key="mode" :value="mode">
              {{ PRICING_MODE_LABELS[mode] }}
            </a-radio-button>
          </a-radio-group>
        </a-form-item>
      </a-col>
      <a-col v-if="showTotalPeriods" :span="8">
        <a-form-item
          label="总期数"
          :name="[...namePrefix, 'totalPeriods']"
          :rules="totalPeriodsRules"
        >
          <a-input-number
            v-model:value="period.totalPeriods"
            style="width: 100%"
            :min="1"
            :precision="0"
            placeholder="请输入总期数"
          />
        </a-form-item>
      </a-col>
      <a-col v-if="showTotalPeriods" :span="8">
        <a-form-item label="尾款" extra="填 0 表示不生成尾款应收项">
          <a-input-number
            v-model:value="period.finalPayment"
            style="width: 100%"
            :min="0"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            placeholder="请输入"
          />
        </a-form-item>
      </a-col>
    </a-row>

    <a-row :gutter="16">
      <a-col :span="fieldSpan">
        <a-form-item label="押金" :name="[...namePrefix, 'deposit']" :rules="depositRules">
          <a-input-number
            v-model:value="period.deposit"
            style="width: 100%"
            :min="0"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            placeholder="请输入押金"
          />
        </a-form-item>
      </a-col>
      <a-col :span="fieldSpan">
        <a-form-item v-if="isUnified" label="租金" :name="[...namePrefix, 'price']" :rules="priceRules">
          <a-input-number
            v-model:value="period.price"
            style="width: 100%"
            :min="0"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            placeholder="请输入租金"
          />
        </a-form-item>
        <a-form-item v-else label="租金（= Σ明细）">
          <a-input-number
            :value="rentOf"
            style="width: 100%"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            disabled
            placeholder="-"
          />
        </a-form-item>
      </a-col>
      <a-col v-if="hasDays" :span="fieldSpan">
        <a-form-item label="基准天数" :name="[...namePrefix, 'days']" :rules="daysRules">
          <a-input-number
            v-model:value="period.days"
            style="width: 100%"
            :min="0"
            :max="365"
            :precision="0"
            placeholder="请输入"
          />
        </a-form-item>
      </a-col>
    </a-row>

    <a-table
      v-if="!isUnified"
      class="item-table"
      :columns="itemColumns"
      :data-source="period.items"
      :pagination="false"
      size="small"
      row-key="id"
      :custom-row="(_record, index) => itemRowProps(index)"
    >
      <template #headerCell="{ column }">
        <template v-if="column.key === 'action'">
          <span
            v-if="period.items.length < MAX_ITEMS"
            class="list-add"
            title="新增明细"
            @click="addItem"
          >
            <PlusOutlined />
          </span>
        </template>
        <template v-else>{{ column.title }}</template>
      </template>
      <template #bodyCell="{ column, record, index }">
        <template v-if="column.key === 'drag'">
          <span
            class="drag-handle"
            title="按住拖拽排序"
            @mousedown="dragEnabled = true"
            @mouseup="dragEnabled = false"
          >
            <HolderOutlined />
          </span>
        </template>
        <template v-else-if="column.key === 'index'">
          {{ index + 1 }}
        </template>
        <template v-else-if="column.key === 'show'">
          <a-switch
            size="small"
            :checked="isItemVisible(record)"
            @change="(checked) => (record.visible = checked)"
          />
        </template>
        <template v-else-if="column.key === 'name'">
          <a-form-item
            class="cell-control"
            :name="[...namePrefix, 'items', index, 'name']"
            :rules="nameRules"
          >
            <a-input v-model:value="record.name" :maxlength="64" placeholder="明细名称" />
          </a-form-item>
        </template>
        <template v-else-if="column.key === 'amount'">
          <a-form-item
            class="cell-control"
            :name="[...namePrefix, 'items', index, 'amount']"
            :rules="amountRules"
          >
            <a-input-number
              v-model:value="record.amount"
              style="width: 100%"
              :min="0"
              :precision="2"
              :addon-before="getCurrencySymbol()"
              :controls="false"
              placeholder="金额"
            />
          </a-form-item>
        </template>
        <template v-else-if="column.key === 'action'">
          <a-button type="text" size="small" danger @click="removeItem(index)">
            <DeleteOutlined />
          </a-button>
        </template>
      </template>
    </a-table>

    <a-form-item v-if="showTotalPeriods" label="付款日" required class="payday-form-item">
      <div class="payday-block">
        <div class="payday-head">
          <span>期初当天</span>
          <span>第 {{ maxPayOffset }} 天</span>
        </div>
        <a-slider
          v-model:value="period.payDayOffset"
          class="payday-slider"
          :min="0"
          :max="maxPayOffset"
          :marks="payDayMarks"
          :tip-formatter="payDayTooltip"
        />
        <div class="payday-note">
          提示：如若希望消费者“先付款再使用”，请滑动至“期初”，若您希望“先使用、后付款”，请滑动选择付款的时刻。
        </div>
      </div>
    </a-form-item>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { message } from 'ant-design-vue'
import { DeleteOutlined, HolderOutlined, PlusOutlined } from '@ant-design/icons-vue'
import { getCurrencySymbol } from '@/utils/utils'
import {
  PRICING_MODES,
  PRICING_MODE_LABELS,
  createItemId,
  isItemVisible,
} from '../utils/pricing'

// 单个租赁周期的定价表单（租赁 / 以租代购复用）
const props = defineProps({
  // 当前业务模式下的方案配置：pricing 或 pricing.rto.periods
  pricingMap: { type: Object, required: true },
  periodKey: { type: String, required: true },
  // 表单字段前缀，用于区分不同业务模式下的同名方案
  namePrefix: { type: Array, default: () => [] },
  // 以租代购需要配置总期数
  showTotalPeriods: { type: Boolean, default: false },
})

const period = computed(() => props.pricingMap[props.periodKey] || null)
const isUnified = computed(() => period.value?.mode === 'unified')
const hasDays = computed(() => props.periodKey === 'week' || props.periodKey === 'month')
// 周租/月租多一个「基准天数」，三列均分；其余方案押金与租金各占一半
const fieldSpan = computed(() => (hasDays.value ? 8 : 12))

const rentOf = computed(() =>
  (period.value?.items || []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
)

// 付款日：相对期初的天数，0 = 期初当天（先付后用）；滑块范围为 0 ~ 下一期期末
const DEFAULT_PERIOD_DAYS = { day: 1, week: 7, month: 30 }
const periodDays = computed(
  () => Number(period.value?.days) || DEFAULT_PERIOD_DAYS[props.periodKey] || 1,
)
const maxPayOffset = computed(() => periodDays.value * 2)
const payDayMarks = computed(() => {
  const days = periodDays.value
  const marks = { 0: '期初', [days]: '期末', [maxPayOffset.value]: '下一期期末' }
  // 期较长时补中间的数值刻度（半期 / 1.5 期），周期过短则跳过避免重叠
  if (days >= 4) {
    marks[Math.round(days / 2)] = `${Math.round(days / 2)}`
    marks[Math.round(days * 1.5)] = `${Math.round(days * 1.5)}`
  }
  return marks
})
// 付款气泡以期末为基准：到期前 / 到期当天 / 到期后
const payDayTooltip = (value) => {
  const offset = Number(value)
  if (offset === 0) return '期初当天'
  if (offset === periodDays.value) return '到期当天'
  if (offset < periodDays.value) return `到期前${periodDays.value - offset}天`
  return `到期后${offset - periodDays.value}天`
}

// 基准天数变化时，付款日不能超出下一期期末
watch(maxPayOffset, (max) => {
  if (period.value && Number(period.value.payDayOffset) > max) {
    period.value.payDayOffset = max
  }
})

const MAX_ITEMS = 20

const addItem = () => {
  if (period.value.items.length >= MAX_ITEMS) {
    message.warning(`每个方案最多 ${MAX_ITEMS} 项明细`)
    return
  }
  period.value.items.push({ id: createItemId(), name: '', amount: null, visible: true })
}

const removeItem = (index) => {
  period.value.items.splice(index, 1)
}

const moveByDrag = (from, to) => {
  const items = period.value.items
  const [row] = items.splice(from, 1)
  items.splice(to, 0, row)
}

// 仅按住拖拽手柄时才允许拖动整行，避免影响输入框选中文字
const dragEnabled = ref(false)
const dragIndex = ref(-1)
const dragOverIndex = ref(-1)

const handleDragStart = (index, e) => {
  dragIndex.value = index
  e.dataTransfer.effectAllowed = 'move'
  e.dataTransfer.setData('text/plain', String(index))
}

const handleDragOver = (index) => {
  dragOverIndex.value = index
}

const handleDrop = (index) => {
  if (dragIndex.value !== -1 && dragIndex.value !== index) {
    moveByDrag(dragIndex.value, index)
  }
  handleDragEnd()
}

const handleDragEnd = () => {
  dragEnabled.value = false
  dragIndex.value = -1
  dragOverIndex.value = -1
}

const itemColumns = [
  { key: 'drag', width: 36 },
  { key: 'index', title: '序号', width: 60, align: 'center' },
  { key: 'name', title: '明细名称', width: 300 },
  { key: 'amount', title: '金额（IDR）', width: 320 },
  { key: 'show', title: '列表展示', width: 90, align: 'center' },
  { key: 'action', title: '', width: 56, align: 'center' },
]

const itemRowProps = (index) => ({
  class: {
    'editor-row': true,
    'is-dragging': dragIndex.value === index,
    'is-drag-over': dragOverIndex.value === index,
  },
  draggable: dragEnabled.value,
  onDragstart: (e) => handleDragStart(index, e),
  onDragover: (e) => {
    e.preventDefault()
    handleDragOver(index)
  },
  onDrop: (e) => {
    e.preventDefault()
    handleDrop(index)
  },
  onDragend: handleDragEnd,
})

// 校验规则交给 antd Form.Item 自身执行，错误提示样式与其它表单保持一致
const depositRules = [
  { required: true, message: '请输入押金', trigger: 'change' },
  { type: 'number', min: 0, message: '押金不能小于 0', trigger: 'change' },
]
const daysRules = [
  { required: true, message: '请输入基准天数', trigger: 'change' },
  { type: 'number', min: 0, message: '基准天数不能小于 0', trigger: 'change' },
]
const priceRules = [
  { required: true, message: '请输入租金', trigger: 'change' },
  { type: 'number', min: 0, message: '租金不能小于 0', trigger: 'change' },
]
const nameRules = [
  { required: true, whitespace: true, message: '明细名称不能为空', trigger: 'change' },
]
const amountRules = [{ required: true, message: '明细金额不能为空', trigger: 'change' }]
const totalPeriodsRules = [
  { required: true, message: '请输入总期数', trigger: 'change' },
  { type: 'number', min: 1, message: '总期数不能小于 1', trigger: 'change' },
]
</script>

<style scoped>
.cell-control {
  margin-bottom: 0;
}
.pane-body {
  padding: 4px 0 8px;
}

.payday-form-item {
  margin-top: 24px;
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
.list-add {
  color: #1677ff;
  font-size: 14px;
  cursor: pointer;
}
.drag-handle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: rgba(0, 0, 0, 0.35);
  cursor: grab;
}
.drag-handle:active {
  cursor: grabbing;
}
.item-table :deep(.editor-row.is-dragging) {
  opacity: 0.4;
}
.item-table :deep(.editor-row.is-drag-over td) {
  background: #e6f4ff;
}
</style>
