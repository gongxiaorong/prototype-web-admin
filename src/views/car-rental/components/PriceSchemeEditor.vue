<template>
  <a-form ref="formRef" class="price-scheme-editor" :model="pricing" @submit.prevent>
    <a-tabs v-model:activeKey="activeKey" size="small" class="period-tabs">
      <template #rightExtra>
        <a-dropdown v-if="isEnabled(activeKey) && copyTargets.length" :trigger="['click']">
          <a-button size="small">同步其它方案</a-button>
          <template #overlay>
            <a-menu @click="({ key: target }) => copyTo(activeKey, target)">
              <a-menu-item v-for="target in copyTargets" :key="target">
                {{ PERIOD_LABELS[target] }}
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </template>
      <a-tab-pane v-for="key in PERIOD_KEYS" :key="key" force-render>
        <template #tab>
          <span class="tab-title">
            <a-checkbox
              :checked="isEnabled(key)"
              @click.stop
              @change="(e) => togglePeriod(key, e.target.checked)"
            />
            <span class="tab-text" :class="{ 'is-off': !isEnabled(key) }">
              {{ PERIOD_LABELS[key] }}
            </span>
          </span>
        </template>
        <template v-if="isEnabled(key) && pricing[key]">
          <div class="pane-body">
            <div class="mode-bar">
              <div class="field field-mode">
                <label class="field-label">计费方式</label>
                <a-radio-group
                  :value="pricing[key].mode"
                  size="small"
                  @change="(e) => (pricing[key].mode = e.target.value)"
                >
                  <a-radio-button v-for="mode in PRICING_MODES" :key="mode" :value="mode">
                    {{ PRICING_MODE_LABELS[mode] }}
                  </a-radio-button>
                </a-radio-group>
              </div>
            </div>

            <div class="field-grid">
              <div class="field">
                <label class="field-label">押金</label>
                <a-form-item class="field-control" :name="[key, 'deposit']" :rules="depositRules">
                  <a-input-number
                    v-model:value="pricing[key].deposit"
                    style="width: 100%"
                    :min="0"
                    :precision="2"
                    :addon-before="getCurrencySymbol()"
                    :controls="false"
                    placeholder="请输入押金"
                  />
                </a-form-item>
              </div>
              <div v-if="key === 'week' || key === 'month'" class="field">
                <label class="field-label">基准天数</label>
                <a-form-item class="field-control" :name="[key, 'days']" :rules="daysRules">
                  <a-input-number
                    v-model:value="pricing[key].days"
                    style="width: 100%"
                    :min="0"
                    :max="365"
                    :precision="0"
                    placeholder="请输入"
                  />
                </a-form-item>
              </div>
              <div v-if="isUnified(key)" class="field">
                <label class="field-label">租金</label>
                <a-form-item class="field-control" :name="[key, 'price']" :rules="priceRules">
                  <a-input-number
                    v-model:value="pricing[key].price"
                    style="width: 100%"
                    :min="0"
                    :precision="2"
                    :addon-before="getCurrencySymbol()"
                    :controls="false"
                    placeholder="请输入租金"
                  />
                </a-form-item>
              </div>
              <div v-else class="field">
                <label class="field-label">租金（= Σ明细）</label>
                <a-input-number
                  :value="rentOf(key)"
                  style="width: 100%"
                  :precision="2"
                  :addon-before="getCurrencySymbol()"
                  :controls="false"
                  disabled
                  placeholder="-"
                />
              </div>
            </div>

            <div class="progress-bar">
              <div class="field progress-switch">
                <label class="field-label">租期进度</label>
                <a-switch v-model:checked="pricing[key].progressEnabled" />
              </div>
              <div class="field progress-periods">
                <label class="field-label">总期数</label>
                <a-input-number
                  v-model:value="pricing[key].totalPeriods"
                  style="width: 100%"
                  :min="1"
                  :precision="0"
                  :disabled="!pricing[key].progressEnabled"
                  placeholder="请输入总期数"
                />
              </div>
            </div>

            <a-table
              v-if="!isUnified(key)"
              class="item-table"
              :columns="itemColumns"
              :data-source="pricing[key].items"
              :pagination="false"
              size="small"
              row-key="id"
              :custom-row="(_record, index) => itemRowProps(key, index)"
            >
              <template #headerCell="{ column }">
                <template v-if="column.key === 'action'">
                  <span
                    v-if="pricing[key].items.length < MAX_ITEMS"
                    class="list-add"
                    title="新增明细"
                    @click="addItem(key)"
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
                    :name="[key, 'items', index, 'name']"
                    :rules="nameRules"
                  >
                    <a-input v-model:value="record.name" :maxlength="64" placeholder="明细名称" />
                  </a-form-item>
                </template>
                <template v-else-if="column.key === 'amount'">
                  <a-form-item
                    class="cell-control"
                    :name="[key, 'items', index, 'amount']"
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
                  <a-button type="text" size="small" danger @click="removeItem(key, index)">
                    <DeleteOutlined />
                  </a-button>
                </template>
              </template>
            </a-table>
          </div>
        </template>
        <a-empty v-else description="该方案未开启" :image-style="{ height: '40px' }" />
      </a-tab-pane>
    </a-tabs>

    <!-- 同步进行中订单定价暂不开放
    <div v-if="rentalPeriod.length" class="sync-orders">
      <a-checkbox v-model:checked="syncOrders">
        同步 {{ syncOrderCount }} 个订单为新定价，同步后无法回退，请谨慎操作
      </a-checkbox>
    </div>
    -->
  </a-form>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { message } from 'ant-design-vue'
import { DeleteOutlined, HolderOutlined, PlusOutlined } from '@ant-design/icons-vue'
import { getCurrencySymbol } from '@/utils/utils'
import {
  PERIOD_KEYS,
  PERIOD_LABELS,
  PRICING_MODES,
  PRICING_MODE_LABELS,
  createPeriod,
  createItemId,
  isItemVisible,
} from '../utils/pricing'

const rentalPeriod = defineModel('rentalPeriod', { default: () => [] })
const pricing = defineModel('pricing', { default: () => ({}) })

defineProps({
  syncOrderCount: { type: Number, default: 0 },
})

const activeKey = ref('hour')

const isEnabled = (key) => rentalPeriod.value.includes(key)
const isUnified = (key) => pricing.value[key]?.mode === 'unified'

// 当前开放且可复制到的目标方案（排除当前 Tab）
const copyTargets = computed(() => rentalPeriod.value.filter((key) => key !== activeKey.value))

// 为开放方案补齐默认结构；取消开放仅隐藏，数据保留
const ensurePeriods = (next) => {
  for (const key of next) {
    if (!pricing.value[key]) pricing.value[key] = createPeriod(key)
  }
}

// 勾选 Tab 标题上的复选框：开放/关闭该方案（关闭仅隐藏，数据保留）
const togglePeriod = (key, checked) => {
  const current = rentalPeriod.value.filter((item) => item !== key)
  const next = checked ? [...current, key] : current
  rentalPeriod.value = PERIOD_KEYS.filter((item) => next.includes(item))
  ensurePeriods(rentalPeriod.value)
  if (checked) activeKey.value = key
}

// 新增/首次进入时 pricing 为空，需按已勾选方案初始化，否则 Tab 内无内容可编辑
// 仅在首次渲染时定位到已开放方案；之后关闭 Tab 不自动切换
let initialized = false
watch(
  () => rentalPeriod.value,
  (next) => {
    ensurePeriods(next || [])
    if (!initialized) {
      initialized = true
      if (next?.length && !next.includes(activeKey.value)) {
        activeKey.value = next[0]
      }
    }
  },
  { immediate: true, deep: true },
)

const rentOf = (key) => {
  const items = pricing.value[key]?.items || []
  return items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
}

const MAX_ITEMS = 20

const addItem = (key) => {
  if (pricing.value[key].items.length >= MAX_ITEMS) {
    message.warning(`每个方案最多 ${MAX_ITEMS} 项明细`)
    return
  }
  pricing.value[key].items.push({ id: createItemId(), name: '', amount: null, visible: true })
}

const removeItem = (key, index) => {
  pricing.value[key].items.splice(index, 1)
}

const moveByDrag = (key, from, to) => {
  const items = pricing.value[key].items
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

const handleDrop = (key, index) => {
  if (dragIndex.value !== -1 && dragIndex.value !== index) {
    moveByDrag(key, dragIndex.value, index)
  }
  handleDragEnd()
}

const handleDragEnd = () => {
  dragEnabled.value = false
  dragIndex.value = -1
  dragOverIndex.value = -1
}

// 费用明细表：列定义与行属性（行属性用于挂载原生拖拽）
const itemColumns = [
  { key: 'drag', width: 36 },
  { key: 'index', title: '序号', width: 60, align: 'center' },
  { key: 'name', title: '明细名称', width: 300 },
  { key: 'amount', title: '金额（IDR）', width: 320 },
  { key: 'show', title: '列表汇总', width: 90, align: 'center' },
  { key: 'action', title: '', width: 56, align: 'center' },
]

const itemRowProps = (key, index) => ({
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
    handleDrop(key, index)
  },
  onDragend: handleDragEnd,
})

const copyTo = (sourceKey, target) => {
  const source = pricing.value[sourceKey]
  const next = JSON.parse(JSON.stringify(source))
  next.items = (next.items || []).map((item) => ({ ...item, id: createItemId() }))
  pricing.value[target] = next
  message.success('同步成功')
}

// 校验规则交给 antd Form.Item 自身执行，错误提示样式与其它表单保持一致
const depositRules = [
  { required: true, message: '请输入押金', trigger: 'change' },
  { type: 'number', min: 0, message: '押金不能小于 0', trigger: 'change' },
]
const daysRules = [{ type: 'number', min: 0, message: '基准天数不能小于 0', trigger: 'change' }]
const priceRules = [
  { required: true, message: '请输入租金', trigger: 'change' },
  { type: 'number', min: 0, message: '租金不能小于 0', trigger: 'change' },
]
const nameRules = [
  { required: true, whitespace: true, message: '明细名称不能为空', trigger: 'change' },
]
const amountRules = [{ required: true, message: '明细金额不能为空', trigger: 'change' }]

// 供父表单在保存前调用：走 antd 表单校验，所有方案的错误会一次性抛出
const formRef = ref()

const validate = async () => {
  if (!rentalPeriod.value.length) {
    message.warning('请至少开放一个租赁方案')
    return false
  }
  try {
    await formRef.value.validate()
    return true
  } catch (errorInfo) {
    const names = (errorInfo?.errorFields || []).map((field) => field.name?.[0]).filter(Boolean)
    // 当前 Tab 本身没有错误时才切到第一条错误所在的方案；有错误则停留，方便直接看到提示
    if (names.length && !names.includes(activeKey.value)) {
      activeKey.value = names[0]
    }
    return false
  }
}

defineExpose({ validate })
</script>

<style scoped>
.tab-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.tab-text.is-off {
  color: rgba(0, 0, 0, 0.25);
}
.field-control {
  margin-bottom: 0;
}
.cell-control {
  margin-bottom: 0;
}
.sync-orders {
  margin-top: 12px;
}
.field-label {
  display: block;
  margin-bottom: 4px;
  color: rgba(0, 0, 0, 0.65);
  font-size: 13px;
}
.pane-body {
  padding: 4px 0 8px;
}
.mode-bar {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 16px;
}
.field-mode {
  flex: 1;
  min-width: 0;
}
.field-grid {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
}
.field-grid .field {
  flex: 1;
  min-width: 0;
}
.progress-bar {
  display: flex;
  align-items: flex-end;
  gap: 16px;
  margin-bottom: 20px;
}
.progress-bar .field {
  flex: 1;
  min-width: 0;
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
