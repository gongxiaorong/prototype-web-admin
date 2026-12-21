<template>
  <a-drawer
    v-model:open="visible"
    title="重新分期"
    width="640"
    :body-style="{ paddingBottom: '24px' }"
    destroy-on-close
    @close="close"
  >
    <a-form layout="vertical">
      <a-alert v-if="errorMsg" type="error" show-icon class="mb-3" :message="errorMsg" />

      <a-row :gutter="16">
        <a-col :span="plan.periodKey !== 'day' ? 12 : 24">
          <a-form-item label="租赁方案" required>
            <a-radio-group v-model:value="plan.periodKey" button-style="solid" @change="onPeriodChange">
              <a-radio-button v-for="opt in PERIOD_OPTIONS" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </a-radio-button>
            </a-radio-group>
          </a-form-item>
        </a-col>
        <a-col v-if="plan.periodKey !== 'day'" :span="12">
          <a-form-item label="每期天数" required>
            <a-input-number
              v-model:value="plan.duration"
              style="width: 100%"
              :min="1"
              :max="365"
              :precision="0"
              placeholder="请输入每期天数"
              @change="syncFromPeriods"
            />
          </a-form-item>
        </a-col>
      </a-row>

      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="总价">
            <a-input-number
              :value="plan.totalPrice"
              style="width: 100%"
              :precision="2"
              :addon-before="currency"
              :controls="false"
              disabled
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="期数" required>
            <a-input-number
              v-model:value="plan.periods"
              style="width: 100%"
              :min="1"
              :max="100"
              :precision="0"
              @change="syncFromPeriods"
            />
          </a-form-item>
        </a-col>
      </a-row>

      <!-- 首付：仅已创建（整单重构）展示，与定价表单一致 -->
      <a-row v-if="rebuild" :gutter="16">
        <a-col :span="12">
          <a-form-item label="首付模式" required>
            <a-radio-group
              v-model:value="plan.downPaymentComposition"
              button-style="solid"
              @change="syncTotal"
            >
              <a-radio-button value="fixed">固定金额</a-radio-button>
              <a-radio-button value="itemized">按项累加</a-radio-button>
            </a-radio-group>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item
            :label="plan.downPaymentComposition === 'itemized' ? '首付（= Σ 明细）' : '首付'"
          >
            <a-input-number
              v-if="plan.downPaymentComposition === 'fixed'"
              v-model:value="plan.downPayment"
              style="width: 100%"
              :min="0"
              :precision="2"
              :addon-before="currency"
              :controls="false"
              placeholder="请输入首付"
              @change="syncTotal"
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
        v-if="rebuild && plan.downPaymentComposition === 'itemized'"
        label="首付明细"
      >
        <a-table
          :columns="itemColumns"
          :data-source="plan.downPaymentItems"
          :pagination="false"
          size="small"
          row-key="id"
          :custom-row="(_record, index) => itemRowProps(plan.downPaymentItems, index)"
        >
          <template #headerCell="{ column }">
            <template v-if="column.key === 'action'">
              <span
                v-if="plan.downPaymentItems.length < MAX_ITEMS"
                class="list-add"
                @click="addDownItem"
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
              <a-button type="text" size="small" danger @click="removeDownItem(index)"
                >删除</a-button
              >
            </template>
          </template>
        </a-table>
      </a-form-item>

      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="租金模式" required>
            <a-radio-group
              v-model:value="plan.composition"
              button-style="solid"
              @change="syncFromPeriods"
            >
              <a-radio-button value="fixed">固定金额</a-radio-button>
              <a-radio-button value="itemized">按项累加</a-radio-button>
            </a-radio-group>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item
            :label="plan.composition === 'itemized' ? '租金（= Σ 明细）' : '租金'"
            :required="plan.composition === 'fixed'"
          >
            <a-input-number
              v-if="plan.composition === 'fixed'"
              v-model:value="plan.rent"
              style="width: 100%"
              :min="0"
              :precision="2"
              :addon-before="currency"
              :controls="false"
              placeholder="请输入租金"
              @change="syncFromRent"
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

      <a-form-item v-if="plan.composition === 'itemized'" label="租金明细" required>
        <a-table
          :columns="itemColumns"
          :data-source="plan.items"
          :pagination="false"
          size="small"
          row-key="id"
          :custom-row="(_record, index) => itemRowProps(plan.items, index)"
        >
          <template #headerCell="{ column }">
            <template v-if="column.key === 'action'">
              <span v-if="plan.items.length < MAX_ITEMS" class="list-add" @click="addItem">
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
        <a-col v-if="rebuild" :span="12">
          <a-form-item label="押金">
            <a-input-number
              v-model:value="plan.deposit"
              style="width: 100%"
              :min="0"
              :precision="2"
              :addon-before="currency"
              :controls="false"
              placeholder="请输入押金"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="尾款">
            <a-input-number
              v-model:value="plan.finalPayment"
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

      <a-form-item label="付款日" required>
        <div class="payday-block">
          <div class="payday-head">
            <span>期初当天</span>
            <span>第 {{ maxPayOffset }} 天</span>
          </div>
          <a-slider
            v-model:value="plan.offset"
            class="payday-slider"
            :min="0"
            :max="maxPayOffset"
            :marks="payDayMarks"
            :tip-formatter="(value) => payDayTip(value)"
          />
        </div>
      </a-form-item>
    </a-form>

    <template #footer>
      <div class="drawer-footer">
        <a-space>
          <a-button @click="close">取消</a-button>
          <a-button @click="openPreview">预览</a-button>
          <a-button type="primary" @click="submit">确定</a-button>
        </a-space>
      </div>
    </template>
  </a-drawer>

  <!-- 分期预览：与定价表单共用组件 -->
  <installment-preview-modal
    v-model:open="previewVisible"
    :total-price="(Number(plan.totalPrice) || 0) + (rebuild ? 0 : Number(plan.finalPayment) || 0)"
    :periods="Number(plan.periods) || 0"
    :rent="previewRent"
    :down-payment="downTotal"
    :deposit="Number(plan.deposit) || 0"
    :include-deposit="rebuild"
    :final-payment="Number(plan.finalPayment) || 0"
    :duration="periodDays"
    :pay-day-offset="Number(plan.offset) || 0"
  />
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { getCurrencySymbol } from '@/utils/utils'
import InstallmentPreviewModal from '../../components/InstallmentPreviewModal.vue'
import {
  applyReschedule,
  getCurrentPeriodDays,
  getOutstandingTotal,
  isFullRebuild,
  periodsFromRent,
  splitAmounts,
} from '../utils/orderReschedule.js'
import { createItemId, payDayText } from '../../utils/pricing.js'

const props = defineProps({
  orderDetail: { type: Object, required: true },
})
const emit = defineEmits(['success'])

const PERIOD_OPTIONS = [
  { value: 'day', label: '日租' },
  { value: 'week', label: '周租' },
  { value: 'month', label: '月租' },
]

const visible = ref(false)
const previewVisible = ref(false)
const currency = computed(() => getCurrencySymbol())
const rebuild = computed(() => isFullRebuild(props.orderDetail))

const plan = reactive({
  periodKey: 'day',
  duration: 1,
  totalPrice: 0,
  periods: 1,
  deposit: 0,
  finalPayment: 0,
  downPayment: 0,
  downPaymentComposition: 'fixed',
  downPaymentItems: [],
  composition: 'fixed',
  rent: 0,
  items: [],
  offset: 0,
})
const errorMsg = ref('')
let syncing = false
const round2 = (n) => Number((Number(n) || 0).toFixed(2))

const MAX_ITEMS = 20
const itemColumns = [
  { key: 'drag', width: 36 },
  { key: 'index', title: '序号', width: 56, align: 'center' },
  { key: 'name', title: '明细名称' },
  { key: 'amount', title: '金额', width: 200 },
  { key: 'show', title: '列表展示', width: 88, align: 'center' },
  { key: 'action', title: '', width: 72, align: 'center' },
]
const itemSum = computed(() =>
  (plan.items || []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
)
const downSum = computed(() =>
  (plan.downPaymentItems || []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
)
// 首付：按项累加时取明细合计
const downTotal = computed(() =>
  plan.downPaymentComposition === 'itemized' ? downSum.value : Number(plan.downPayment) || 0,
)

const periodDays = computed(() => Math.max(1, Number(plan.duration) || 1))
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
const payDayTip = (value) => payDayText(value, periodDays.value)

const open = () => {
  const d = props.orderDetail
  const rentTypeKey = { daily: 'day', weekly: 'week', monthly: 'month' }[d.rentType] || 'day'
  const days = getCurrentPeriodDays(d)
  const unpaidCount = (d.installmentBills || []).filter(
    (b) => !b.cancelled && b.payStatus !== '已支付',
  ).length
  // 回显原计费方式：取最近的有效账期快照（整单重构取订单快照）
  const sourceSnapshot =
    (!rebuild.value &&
      [...(d.installmentBills || [])]
        .reverse()
        .find((b) => !b.cancelled && b.pricingSnapshot)) ||
    d.pricingSnapshot ||
    null
  const isItemized = sourceSnapshot?.mode === 'detail'
  const cloneItems = (list) =>
    (list || []).map((item) => ({
      id: item.id || createItemId(),
      name: item.name || '',
      amount: item.amount == null ? null : Number(item.amount),
      visible: item.visible !== false,
    }))
  Object.assign(plan, {
    periodKey: rentTypeKey,
    duration: rentTypeKey === 'day' ? 1 : days || (rentTypeKey === 'week' ? 7 : 30),
    totalPrice: round2(getOutstandingTotal(d)),
    periods: rebuild.value
      ? Number(d.totalPeriods) || 1
      : Math.max(1, unpaidCount || Number(d.totalPeriods) || 1),
    deposit: rebuild.value ? Number(d.deposit) || 0 : 0,
    finalPayment: Number(d.finalPayment) || 0,
    downPayment: rebuild.value ? Number(d.downPayment) || 0 : 0,
    downPaymentComposition: rebuild.value ? d.downPaymentComposition || 'fixed' : 'fixed',
    downPaymentItems: rebuild.value ? cloneItems(d.downPaymentItems) : [],
    composition: isItemized ? 'itemized' : 'fixed',
    rent: 0,
    items: isItemized ? cloneItems(sourceSnapshot?.items) : [],
    offset: Number(d.payDayOffset) || 0,
  })
  // 默认租金：按项累加取明细合计；固定金额按剩余本金均摊
  if (isItemized) {
    plan.rent = itemSum.value
  } else {
    const principal = rebuild.value
      ? Math.max(
          0,
          plan.totalPrice -
            (Number(plan.deposit) || 0) -
            (Number(plan.finalPayment) || 0) -
            downTotal.value,
        )
      : plan.totalPrice
    plan.rent = splitAmounts(principal, plan.periods).base
  }
  errorMsg.value = ''
  previewVisible.value = false
  syncTotal()
  visible.value = true
}

// 总价只读派生：整单重构 = 首付 + 每期租金 × 期数（不含押金、尾款）；后续分支固定为未付租金
const syncTotal = () => {
  if (syncing) return
  syncing = true
  if (rebuild.value) {
    const rent = plan.composition === 'itemized' ? itemSum.value : Number(plan.rent) || 0
    plan.totalPrice = round2(downTotal.value + rent * plan.periods)
  }
  syncing = false
}

// 改期数 → 整单重构重算总价；后续分支按总价重新均摊租金
const syncFromPeriods = () => {
  if (syncing) return
  syncing = true
  if (rebuild.value) {
    const rent = plan.composition === 'itemized' ? itemSum.value : Number(plan.rent) || 0
    plan.totalPrice = round2(downTotal.value + rent * plan.periods)
  } else if (plan.composition === 'fixed') {
    plan.rent = splitAmounts(Number(plan.totalPrice) || 0, plan.periods).base
  }
  syncing = false
}

// 改租金：整单重构时总价跟随；后续分支反算期数（尾期兜底）
const syncFromRent = () => {
  if (syncing) return
  syncing = true
  const rent = Number(plan.rent) || 0
  if (rebuild.value) {
    if (rent > 0) {
      plan.totalPrice = round2(downTotal.value + rent * plan.periods)
    }
  } else {
    const total = Number(plan.totalPrice) || 0
    if (rent > 0 && rent <= total) {
      plan.periods = Math.min(100, periodsFromRent(total, rent))
    }
  }
  syncing = false
}

// 按项累加：明细变化时同步总价（仅整单重构；后续分支总价固定）
watch(itemSum, () => {
  if (rebuild.value && plan.composition === 'itemized') syncTotal()
})
watch(downSum, () => {
  if (rebuild.value && plan.downPaymentComposition === 'itemized') syncTotal()
})

const onPeriodChange = () => {
  if (plan.periodKey === 'day') plan.duration = 1
  else if (plan.periodKey === 'week') plan.duration = 7
  else plan.duration = 30
  if (Number(plan.offset) > maxPayOffset.value) plan.offset = maxPayOffset.value
  syncFromPeriods()
}

const addItemTo = (list) => {
  if (list.length >= MAX_ITEMS) return
  list.push({ id: createItemId(), name: '', amount: null, visible: true })
}
const removeItemFrom = (list, index) => list.splice(index, 1)
const addItem = () => addItemTo(plan.items)
const removeItem = (index) => removeItemFrom(plan.items, index)
const addDownItem = () => addItemTo(plan.downPaymentItems)
const removeDownItem = (index) => removeItemFrom(plan.downPaymentItems, index)

// 行拖拽排序（与定价表单一致）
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

const validate = () => {
  if (!plan.periods || plan.periods < 1 || plan.periods > 100) return '期数需为 1 ~ 100 的整数'
  if (!rebuild.value && !(Number(plan.totalPrice) > 0)) {
    return '暂无剩余未付租金，无法重新分期'
  }
  if (
    rebuild.value &&
    plan.downPaymentComposition === 'itemized' &&
    plan.downPaymentItems.some((item) => !String(item.name || '').trim())
  ) {
    return '首付明细名称不能为空'
  }
  if (plan.composition === 'fixed') {
    if (!(Number(plan.rent) > 0)) return '租金必填且大于 0'
    if (!rebuild.value && Number(plan.rent) > Number(plan.totalPrice)) {
      return '租金不能大于总价'
    }
  } else {
    if (!plan.items.length) return '请至少添加一条租金明细'
    if (plan.items.some((item) => !String(item.name || '').trim()))
      return '明细名称不能为空'
    if (plan.items.some((item) => !(Number(item.amount) >= 0))) return '明细金额必填且不小于 0'
    if (!(itemSum.value > 0)) return '租金明细合计需大于 0'
  }
  if (Number(plan.offset) > maxPayOffset.value) return '付款日不能超出下一期期末'
  return ''
}

const submit = () => {
  errorMsg.value = validate()
  if (errorMsg.value) return
  Modal.confirm({
    title: '确认重新分期',
    content: '调整后未支付的原账期将作废、不可恢复',
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      const rent = plan.composition === 'itemized' ? itemSum.value : Number(plan.rent) || 0
      const result = applyReschedule(props.orderDetail, {
        periodKey: plan.periodKey,
        duration: periodDays.value,
        periods: Number(plan.periods),
        rent,
        totalPrice: Number(plan.totalPrice),
        deposit: Number(plan.deposit) || 0,
        finalPayment: Number(plan.finalPayment) || 0,
        downPayment: downTotal.value,
        downPaymentComposition: plan.downPaymentComposition,
        downPaymentItems: plan.downPaymentItems,
        offset: Number(plan.offset) || 0,
        composition: plan.composition,
        items: plan.items,
      })
      if (!result) {
        message.error('当前订单不可重新分期')
        return
      }
      message.success('重新分期已生效')
      visible.value = false
      emit('success')
    },
  })
}

const close = () => {
  visible.value = false
}

const openPreview = () => {
  errorMsg.value = validate()
  if (errorMsg.value) return
  previewVisible.value = true
}

// 预览用租金：按项累加取明细合计
const previewRent = computed(() =>
  plan.composition === 'itemized' ? itemSum.value : Number(plan.rent) || 0,
)

defineExpose({ open })
</script>

<style scoped>
.drawer-footer {
  display: flex;
  justify-content: flex-end;
}
.drag-handle {
  cursor: grab;
  color: rgba(0, 0, 0, 0.35);
}
.list-add {
  cursor: pointer;
  color: #1677ff;
  font-size: 15px;
}
:deep(.editor-row) td {
  padding: 4px 8px;
}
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
.mt-2 {
  margin-top: 8px;
}
.preview-summary {
  margin-bottom: 12px;
}
</style>
