<template>
  <div class="price-entry-editor">
    <a-tabs v-model:activeKey="biz" class="price-tabs">
      <a-tab-pane v-for="mode in BUSINESS_MODES" :key="mode" :tab="BUSINESS_MODE_LABELS[mode]">
        <div class="toolbar">
          <span class="toolbar__stat">
            共 {{ entriesOf(mode).length }} 张 · 启用 {{ enabledCount(mode) }} 张
          </span>
        </div>

        <a-empty v-if="!entriesOf(mode).length" description="暂无价格，点击「新增定价」新增" />

        <div v-else class="grid">
          <div
            v-for="(entry, index) in entriesOf(mode)"
            :key="entry.id"
            class="card"
            :class="{
              'is-off': !entry.enabled,
              'is-error': errorEntryIds.includes(entry.id),
              'is-dragging': dragIndex === index && dragBiz === mode,
            }"
            draggable="true"
            @dragstart="onDragStart(mode, index)"
            @dragover.prevent
            @drop="onDrop(mode, index)"
            @dragend="resetDrag"
          >
            <div class="card__head">
              <span class="card__handle" title="按住拖拽排序" @click.stop>⠿</span>
              <span class="card__name">{{ getEntryDisplayName(entry) }}</span>
              <a-tag :color="entry.composition === 'fixed' ? 'blue' : 'green'">
                {{ ENTRY_COMPOSITION_LABELS[entry.composition] }}
              </a-tag>
              <a-switch
                size="small"
                class="card__switch"
                :checked="entry.enabled"
                @click.stop
                @change="(checked) => toggleEntry(mode, entry, checked)"
              />
            </div>

            <div class="card__rows">
              <div class="card__row">
                <span>租赁方案</span>
                <span>{{ PERIOD_LABELS[entry.basePeriod] || '-' }}</span>
              </div>
              <div v-if="mode === 'rentToOwn'" class="card__row">
                <span>总期数</span>
                <span>{{ entry.totalPeriods ? `${entry.totalPeriods} 期` : '-' }}</span>
              </div>
              <div v-if="mode === 'rentToOwn'" class="card__row">
                <span>尾款</span>
                <span>{{ formatPrice(entry.finalPayment ?? 0) }}</span>
              </div>
              <div
                class="card__row"
                :class="{ 'is-clickable': entry.composition === 'itemized' }"
                @click.stop="entry.composition === 'itemized' && toggleExpand(entry)"
              >
                <span>租金</span>
                <span class="card__rent">
                  {{ getEntryName(entry) }}
                  <DownOutlined
                    v-if="entry.composition === 'itemized'"
                    class="card__chevron"
                    :class="{ 'is-open': expandedEntryIds.includes(entry.id) }"
                  />
                </span>
              </div>
              <div
                v-if="entry.composition === 'itemized' && expandedEntryIds.includes(entry.id)"
                class="card__detail"
              >
                <div v-for="item in visibleItemsOf(entry)" :key="item.id" class="items-pop__row">
                  <span class="items-pop__name">{{ item.name }}</span>
                  <span class="items-pop__amt">{{ formatPrice(item.amount) }}</span>
                </div>
                <div v-if="hiddenSumOf(entry) > 0" class="items-pop__row">
                  <span class="items-pop__name">已含其他费用</span>
                  <span class="items-pop__amt">{{ formatPrice(hiddenSumOf(entry)) }}</span>
                </div>
              </div>
              <div class="card__row">
                <span>押金</span>
                <span>{{ formatPrice(entry.deposit ?? 0) }}</span>
              </div>
              <div v-if="mode === 'rentToOwn'" class="card__row">
                <span>付款日</span>
                <span>{{ payDayText(entry.payDayOffset, entry.duration) }}</span>
              </div>
            </div>

            <div class="card__foot">
              <button type="button" class="foot-btn" @click.stop="openDetail(mode, entry)">详情</button>
              <button type="button" class="foot-btn" @click.stop="openEdit(mode, entry)">编辑</button>
              <button
                type="button"
                class="foot-btn"
                :class="{ 'is-disabled': entry.referenced }"
                :title="entry.referenced ? '已被订单引用，仅可停用' : ''"
                @click.stop="removeEntry(mode, entry)"
              >
                删除
              </button>
            </div>
          </div>
        </div>
      </a-tab-pane>
    </a-tabs>

    <a-drawer
      v-model:open="formVisible"
      :title="formMode === 'create' ? '新增定价' : '编辑定价'"
      width="640"
      :body-style="{ paddingBottom: '24px' }"
      destroy-on-close
    >
      <PriceEntryForm
        v-if="draft"
        :entry="draft"
        :business-mode="draftBiz"
        :errors="draftErrors"
      />
      <template #footer>
        <div class="drawer-footer">
          <a-space>
            <a-button @click="formVisible = false">取消</a-button>
            <a-button type="primary" @click="submitDraft">确定</a-button>
          </a-space>
        </div>
      </template>
    </a-drawer>

    <!-- 定价详情：只读查看单张价格卡 -->
    <a-drawer v-model:open="detailVisible" title="定价详情" width="560" :footer="null">
      <template v-if="detailEntry">
        <a-descriptions title="基础信息" :column="2" class="detail-block">
          <a-descriptions-item label="定价名称">{{ detailEntry.name || '-' }}</a-descriptions-item>
          <a-descriptions-item label="业务模式">
            {{ BUSINESS_MODE_LABELS[detailBiz] || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="租赁方案">
            {{ PERIOD_LABELS[detailEntry.basePeriod] || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="每期时长">
            {{ entryDurationText(detailEntry) }}
          </a-descriptions-item>
          <a-descriptions-item label="定价方式">
            {{ ENTRY_COMPOSITION_LABELS[detailEntry.composition] || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="状态">
            <a-tag :color="detailEntry.enabled ? 'blue' : 'default'">
              {{ detailEntry.enabled ? '启用' : '停用' }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item v-if="detailBiz === 'rentToOwn'" label="总期数">
            {{ detailEntry.totalPeriods ? `${detailEntry.totalPeriods} 期` : '-' }}
          </a-descriptions-item>
          <a-descriptions-item v-if="detailBiz === 'rentToOwn'" label="尾款">
            {{ formatPrice(detailEntry.finalPayment ?? 0) }}
          </a-descriptions-item>
          <a-descriptions-item v-if="detailBiz === 'rentToOwn'" label="付款日">
            {{ payDayText(detailEntry.payDayOffset, detailEntry.duration) }}
          </a-descriptions-item>
        </a-descriptions>

        <a-descriptions title="价格" :column="2" class="detail-block">
          <a-descriptions-item label="租金">{{ getEntryName(detailEntry) }}</a-descriptions-item>
          <a-descriptions-item label="押金">
            {{ formatPrice(detailEntry.deposit ?? 0) }}
          </a-descriptions-item>
        </a-descriptions>

        <template v-if="detailEntry.composition === 'itemized'">
          <div class="detail-title">租金明细</div>
          <a-table
            :columns="detailItemColumns"
            :data-source="detailEntry.items"
            :pagination="false"
            size="small"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'name'">{{ record.name || '-' }}</template>
              <template v-else-if="column.key === 'amount'">{{ formatPrice(record.amount) }}</template>
              <template v-else-if="column.key === 'visible'">
                {{ record.visible !== false ? '展示' : '不展示' }}
              </template>
            </template>
          </a-table>
        </template>
      </template>
    </a-drawer>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { DownOutlined } from '@ant-design/icons-vue'
import PriceEntryForm from './PriceEntryForm.vue'
import {
  BUSINESS_MODES,
  BUSINESS_MODE_LABELS,
  ENTRY_COMPOSITION_LABELS,
  PERIOD_LABELS,
  createEntry,
  entryDurationText,
  formatPrice,
  getEntryDisplayName,
  getEntryName,
  isItemVisible,
  normalizeEntryGroups,
  payDayText,
  validateEntries,
} from '../utils/pricing'

const props = defineProps({
  pricing: { type: Object, default: () => ({}) },
  // 兼容旧绑定：仅用于把旧结构迁移为条目
  rentalPeriod: { type: Array, default: () => [] },
  syncOrders: { type: Boolean, default: false },
  syncOrderCount: { type: Number, default: 0 },
})

const emit = defineEmits(['update:pricing'])

const biz = ref('lease')
const groups = reactive({ lease: [], rentToOwn: [] })

const fillGroups = (pricing, rentalPeriod) => {
  const next = normalizeEntryGroups(pricing, rentalPeriod)
  groups.lease = next.lease.entries
  groups.rentToOwn = next.rentToOwn.entries
}

fillGroups(props.pricing, props.rentalPeriod)

const snapshot = () => JSON.stringify({ lease: groups.lease, rentToOwn: groups.rentToOwn })
const initialSnapshot = ref(snapshot())

watch(
  () => props.pricing,
  (next) => {
    fillGroups(next, props.rentalPeriod)
    initialSnapshot.value = snapshot()
  },
)

const syncOut = () => {
  emit('update:pricing', {
    lease: { entries: groups.lease },
    rentToOwn: { entries: groups.rentToOwn },
  })
}

const entriesOf = (mode) => groups[mode] || []
const enabledCount = (mode) => entriesOf(mode).filter((entry) => entry.enabled).length

// 卡片明细：行内 accordion。租金行整行可点（仅按项累加），点击在租金与押金之间展开明细，
// 展开区限高 160px 内部滚动，隐藏项合并为「已含其他费用」
const visibleItemsOf = (entry) => (entry.items || []).filter(isItemVisible)
const hiddenSumOf = (entry) =>
  (entry.items || [])
    .filter((item) => item.visible === false)
    .reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
const expandedEntryIds = ref([])
const toggleExpand = (entry) => {
  const index = expandedEntryIds.value.indexOf(entry.id)
  if (index === -1) expandedEntryIds.value.push(entry.id)
  else expandedEntryIds.value.splice(index, 1)
}

/* ── 排序 ── */
const dragBiz = ref('')
const dragIndex = ref(-1)

const onDragStart = (mode, index) => {
  dragBiz.value = mode
  dragIndex.value = index
}
const resetDrag = () => {
  dragBiz.value = ''
  dragIndex.value = -1
}
const onDrop = (mode, index) => {
  if (dragBiz.value !== mode || dragIndex.value === -1 || dragIndex.value === index) return resetDrag()
  const list = groups[mode]
  const [row] = list.splice(dragIndex.value, 1)
  list.splice(index, 0, row)
  resetDrag()
  syncOut()
}

/* ── 启停 / 删除 ── */
const toggleEntry = (mode, entry, checked) => {
  entry.enabled = checked
  syncOut()
  message.success(checked ? '定价已启用' : '定价已停用')
}

const removeEntry = (mode, entry) => {
  if (entry.referenced) {
    message.warning('该定价已被订单引用，只能停用，不能删除')
    return
  }
  Modal.confirm({
    title: '删除定价',
    content: '确定删除该定价吗？删除后不可恢复。',
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      const list = groups[mode]
      list.splice(list.indexOf(entry), 1)
      syncOut()
      message.success('定价已删除')
    },
  })
}

/* ── 添加 / 修改 ── */
const formVisible = ref(false)
const formMode = ref('create')
const draftBiz = ref('lease')
const draft = ref(null)
const draftErrors = ref([])

const openCreate = (mode) => {
  formMode.value = 'create'
  draftBiz.value = mode
  draft.value = createEntry('day', mode)
  draftErrors.value = []
  formVisible.value = true
}

const openEdit = (mode, entry) => {
  formMode.value = 'edit'
  draftBiz.value = mode
  draft.value = JSON.parse(JSON.stringify(entry))
  if (!draft.value.items?.length && draft.value.composition === 'itemized') draft.value.items = []
  draftErrors.value = []
  formVisible.value = true
}

/* ── 详情（只读） ── */
const detailVisible = ref(false)
const detailBiz = ref('lease')
const detailEntry = ref(null)

const detailItemColumns = [
  { key: 'name', title: '明细名称' },
  { key: 'amount', title: '金额', width: 140 },
  { key: 'visible', title: '列表展示', width: 96 },
]

const openDetail = (mode, entry) => {
  detailBiz.value = mode
  detailEntry.value = JSON.parse(JSON.stringify(entry))
  detailVisible.value = true
}

const errorsOfDraft = () => {
  const list = groups[draftBiz.value] || []
  const next =
    formMode.value === 'create'
      ? [...list, draft.value]
      : list.map((entry) => (entry.id === draft.value.id ? draft.value : entry))
  const groupsForMode = {
    lease: { entries: [] },
    rentToOwn: { entries: [] },
    [draftBiz.value]: { entries: next },
  }
  return validateEntries(groupsForMode).filter((item) => item.entryId === draft.value.id)
}

const submitDraft = () => {
  const errors = errorsOfDraft()
  if (errors.length) {
    draftErrors.value = errors
    message.error(errors[0].message)
    return
  }
  draftErrors.value = []
  const list = groups[draftBiz.value]
  if (formMode.value === 'create') {
    draft.value.sort = list.length
    list.push(JSON.parse(JSON.stringify(draft.value)))
    message.success('定价已新增')
  } else {
    const index = list.findIndex((entry) => entry.id === draft.value.id)
    if (index !== -1) list.splice(index, 1, JSON.parse(JSON.stringify(draft.value)))
    message.success('定价已更新')
  }
  formVisible.value = false
  syncOut()
}

/* ── 校验 / 状态 ── */
const errors = ref([])
const errorEntryIds = computed(() => errors.value.map((item) => item.entryId).filter(Boolean))

const validate = () => {
  errors.value = validateEntries({
    lease: { entries: groups.lease },
    rentToOwn: { entries: groups.rentToOwn },
  })
  if (!errors.value.length) return true
  const first = errors.value[0]
  const mode = BUSINESS_MODES.find((item) =>
    entriesOf(item).some((entry) => entry.id === first.entryId),
  )
  if (mode) biz.value = mode
  message.error(first.message)
  return false
}

defineExpose({
  validate,
  // 弹窗底部「新增定价」：在当前业务模式下打开条目表单
  openCreate: () => openCreate(biz.value),
  isDirty: () => snapshot() !== initialSnapshot.value,
})
</script>

<style scoped>
/* 业务模式 Tab：与详情页「定价方案」一致的大号下划线样式 */
.price-tabs :deep(.ant-tabs-nav) {
  margin-bottom: 8px;
}
.price-tabs :deep(.ant-tabs-tab) {
  padding: 10px 2px;
  font-size: 15px;
}
.price-tabs :deep(.ant-tabs-tab + .ant-tabs-tab) {
  margin-left: 24px;
}
.price-tabs :deep(.ant-tabs-ink-bar) {
  height: 2px;
}
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.toolbar__stat {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
}
.grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  gap: 12px;
}
.card {
  border: 1px solid #ebedf0;
  border-radius: 10px;
  padding: 12px;
  background: #fff;
  display: flex;
  flex-direction: column;
  transition: box-shadow 0.15s, border-color 0.15s;
}
.card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}
.card.is-off {
  background: #fafafa;
}
.card.is-error {
  border-color: #ff4d4f;
}
.card.is-dragging {
  opacity: 0.5;
}
.card__head {
  display: flex;
  align-items: center;
  gap: 8px;
}
.card__handle {
  cursor: grab;
  color: rgba(0, 0, 0, 0.35);
}
.card__name {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 16px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.92);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.card__switch {
  margin-left: auto;
}
.card__rows {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.card__row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: rgba(0, 0, 0, 0.65);
}
.card__row > span:first-child {
  color: rgba(0, 0, 0, 0.45);
}
.card__row > span:last-child {
  color: rgba(0, 0, 0, 0.85);
}
.card__rent {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  max-width: 100%;
  overflow: hidden;
}
.card__row.is-clickable {
  cursor: pointer;
}
.card__chevron {
  font-size: 10px;
  color: rgba(0, 0, 0, 0.45);
  transition: transform 0.15s ease;
}
.card__chevron.is-open {
  transform: rotate(180deg);
}
.card__detail {
  margin: 2px 0 4px;
  padding: 8px 10px;
  background: #fafafa;
  border-radius: 6px;
  max-height: 160px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.items-pop__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
  line-height: 1.5;
}
.items-pop__name {
  color: rgba(0, 0, 0, 0.65);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.items-pop__amt {
  color: rgba(0, 0, 0, 0.85);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.card__foot {
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid #f0f0f0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}
.foot-btn {
  border: 0;
  background: transparent;
  height: 32px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  line-height: 1;
  color: #1677ff;
  cursor: pointer;
}
.foot-btn + .foot-btn {
  border-left: 1px solid #f0f0f0;
}
.foot-btn.is-disabled {
  color: rgba(0, 0, 0, 0.25);
  cursor: not-allowed;
}
.drawer-footer {
  display: flex;
  justify-content: flex-end;
}
.detail-block {
  margin-bottom: 24px;
}
.detail-title {
  margin-bottom: 8px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.88);
}
.mb-3 {
  margin-bottom: 12px;
}
</style>
