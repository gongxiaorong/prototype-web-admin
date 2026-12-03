<template>
  <div class="price-entry-editor">
    <a-tabs v-model:activeKey="biz" class="price-tabs">
      <a-tab-pane v-for="mode in BUSINESS_MODES" :key="mode" :tab="BUSINESS_MODE_LABELS[mode]">
        <div class="toolbar">
          <span class="toolbar__stat">
            共 {{ entriesOf(mode).length }} 张 · 启用 {{ enabledCount(mode) }} 张
          </span>
        </div>

        <a-empty v-if="!entriesOf(mode).length" description="暂无数据" />

        <div v-else class="grid">
          <div
            v-for="entry in entriesOf(mode)"
            :key="entry.id"
            class="card"
            :class="{
              'is-off': !entry.enabled,
              'is-error': errorEntryIds.includes(entry.id),
            }"
          >
            <div class="card__head">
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
                <span>{{ mode === 'rentToOwn' ? '租赁方案' : '租赁方案' }}</span>
                <span>{{ PERIOD_LABELS[entry.basePeriod] || '-' }}</span>
              </div>
              <template v-if="mode === 'rentToOwn'">
                <div class="card__row">
                  <span>总价</span>
                  <span>{{ formatPrice(entry.totalPrice) }}</span>
                </div>
                <div class="card__row">
                  <span>首付</span>
                  <span>{{ formatPrice(getEntryDownPayment(entry)) }}</span>
                </div>
                <div class="card__row">
                  <span>期数</span>
                  <span>{{ entry.totalPeriods ? `${entry.totalPeriods} 期` : '-' }}</span>
                </div>
              </template>
              <div class="card__row">
                <span>租金</span>
                <span class="card__rent">{{ getEntryName(entry) }}</span>
              </div>
              <div v-if="mode !== 'rentToOwn'" class="card__row">
                <span>押金</span>
                <span>{{ formatPrice(entry.deposit ?? 0) }}</span>
              </div>
            </div>

            <div class="card__foot">
              <button type="button" class="foot-btn" @click.stop="openDetail(mode, entry)">
                详情
              </button>
              <button type="button" class="foot-btn" @click.stop="openEdit(mode, entry)">
                编辑
              </button>
              <button type="button" class="foot-btn" @click.stop="removeEntry(mode, entry)">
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
      <PriceEntryForm v-if="draft" :entry="draft" :business-mode="draftBiz" :errors="draftErrors" />
      <template #footer>
        <div class="drawer-footer">
          <a-space>
            <a-button @click="formVisible = false">取消</a-button>
            <a-button v-if="draftBiz === 'rentToOwn'" @click="openPreview">预览</a-button>
            <a-button type="primary" @click="submitDraft">确定</a-button>
          </a-space>
        </div>
      </template>
    </a-drawer>

    <!-- 分期预览：与订单「调整计划」共用组件 -->
    <installment-preview-modal
      v-model:open="previewVisible"
      :total-price="Number(previewEntry?.totalPrice) || 0"
      :periods="Number(previewEntry?.totalPeriods) || 0"
      :rent="getEntryRent(previewEntry) || 0"
      :down-payment="getEntryDownPayment(previewEntry)"
      :final-payment="Number(previewEntry?.finalPayment) || 0"
      :duration="Number(previewEntry?.duration) || 1"
      :pay-day-offset="Number(previewEntry?.payDayOffset) || 0"
    />

    <!-- 定价详情：查看单张价格卡，支持编辑 / 删除 / 启停 -->
    <a-drawer v-model:open="detailVisible" title="定价详情" width="560">
      <template v-if="detailEntry">
        <a-descriptions title="基础信息" :column="2" class="detail-block">
          <a-descriptions-item label="定价名称">
            {{ getEntryDisplayName(detailEntry) }}
          </a-descriptions-item>
          <a-descriptions-item label="业务模式">
            {{ BUSINESS_MODE_LABELS[detailBiz] || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="状态">
            <a-switch size="small" :checked="detailEntry.enabled" @change="toggleDetailEnabled" />
          </a-descriptions-item>
          <a-descriptions-item :label="detailBiz === 'rentToOwn' ? '租赁方案' : '租赁方案'">
            {{ PERIOD_LABELS[detailEntry.basePeriod] || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="每期时长">
            {{ entryDurationText(detailEntry) }}
          </a-descriptions-item>
        </a-descriptions>

        <a-descriptions
          v-if="detailBiz === 'rentToOwn'"
          title="价格信息"
          :column="2"
          class="detail-block"
        >
          <a-descriptions-item label="总价">
            {{ formatPrice(detailEntry.totalPrice) }}
          </a-descriptions-item>
          <a-descriptions-item label="期数">
            {{ detailEntry.totalPeriods ? `${detailEntry.totalPeriods} 期` : '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="首付模式">
            {{ ENTRY_COMPOSITION_LABELS[detailEntry.downPaymentComposition] || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="首付">
            {{ formatPrice(getEntryDownPayment(detailEntry)) }}
          </a-descriptions-item>
          <a-descriptions-item label="租金模式">
            {{ ENTRY_COMPOSITION_LABELS[detailEntry.composition] || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="租金">{{ getEntryName(detailEntry) }}</a-descriptions-item>
          <a-descriptions-item label="尾款">
            {{ formatPrice(detailEntry.finalPayment ?? 0) }}
          </a-descriptions-item>
          <a-descriptions-item label="押金">
            {{ formatPrice(detailEntry.deposit ?? 0) }}
          </a-descriptions-item>
          <a-descriptions-item label="付款日">
            {{ payDayText(detailEntry.payDayOffset, detailEntry.duration) }}
          </a-descriptions-item>
        </a-descriptions>

        <a-descriptions
          v-if="detailBiz !== 'rentToOwn'"
          title="价格信息"
          :column="2"
          class="detail-block"
        >
          <a-descriptions-item label="租金模式">
            {{ ENTRY_COMPOSITION_LABELS[detailEntry.composition] || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="租金">{{ getEntryName(detailEntry) }}</a-descriptions-item>
          <a-descriptions-item label="押金">
            {{ formatPrice(detailEntry.deposit ?? 0) }}
          </a-descriptions-item>
        </a-descriptions>

        <template v-if="detailEntry.downPaymentComposition === 'itemized'">
          <div class="detail-title">首付明细</div>
          <a-table
            :columns="detailItemColumns"
            :data-source="detailEntry.downPaymentItems"
            :pagination="false"
            size="small"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'name'">{{ record.name || '-' }}</template>
              <template v-else-if="column.key === 'amount'">{{
                formatPrice(record.amount)
              }}</template>
              <template v-else-if="column.key === 'visible'">
                {{ record.visible !== false ? '显示' : '隐藏' }}
              </template>
            </template>
          </a-table>
        </template>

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
              <template v-else-if="column.key === 'amount'">{{
                formatPrice(record.amount)
              }}</template>
              <template v-else-if="column.key === 'visible'">
                {{ record.visible !== false ? '显示' : '隐藏' }}
              </template>
            </template>
          </a-table>
        </template>
      </template>
      <template #footer>
        <div class="detail-footer">
          <a-space>
            <a-button v-if="detailBiz === 'rentToOwn'" @click="openPreviewEntry(detailEntry)">
              预览
            </a-button>
            <a-button danger @click="removeDetailEntry">删除</a-button>
            <a-button type="primary" @click="editDetailEntry">编辑</a-button>
          </a-space>
        </div>
      </template>
    </a-drawer>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'
import PriceEntryForm from './PriceEntryForm.vue'
import InstallmentPreviewModal from './InstallmentPreviewModal.vue'
import {
  BUSINESS_MODES,
  BUSINESS_MODE_LABELS,
  ENTRY_COMPOSITION_LABELS,
  PERIOD_LABELS,
  createEntry,
  entryDurationText,
  formatPrice,
  getEntryDisplayName,
  getEntryDownPayment,
  getEntryName,
  getEntryRent,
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

/* ── 启停 / 删除 ── */
const toggleEntry = (mode, entry, checked) => {
  entry.enabled = checked
  syncOut()
  message.success(checked ? '定价已启用' : '定价已禁用')
}

// 定价可任意删除：订单已保存下单时的价格快照，删除只影响后续选卡
const removeEntry = (mode, entry, afterRemove) => {
  Modal.confirm({
    title: '删除定价',
    content: '删除后不可恢复，已生成的订单不受影响。',
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      const list = groups[mode]
      list.splice(list.indexOf(entry), 1)
      syncOut()
      message.success('定价已删除')
      afterRemove?.()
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

/* ── 详情（只读展示 + 编辑 / 删除 / 启停） ── */
const detailVisible = ref(false)
const detailBiz = ref('lease')
const detailEntry = ref(null)
// 详情对应的原始条目，用于在详情内直接编辑、删除、启停
const detailSource = ref(null)

const detailItemColumns = [
  { key: 'name', title: '明细名称' },
  { key: 'amount', title: '金额', width: 140 },
  { key: 'visible', title: '列表展示', width: 96 },
]

const openDetail = (mode, entry) => {
  detailBiz.value = mode
  detailSource.value = entry
  detailEntry.value = JSON.parse(JSON.stringify(entry))
  detailVisible.value = true
}

// 详情内切换启用状态：同步原条目并即时提示
const toggleDetailEnabled = (checked) => {
  if (!detailSource.value) return
  toggleEntry(detailBiz.value, detailSource.value, checked)
  detailEntry.value.enabled = checked
}

// 详情内编辑：关闭详情后复用编辑抽屉
const editDetailEntry = () => {
  if (!detailSource.value) return
  const mode = detailBiz.value
  const entry = detailSource.value
  detailVisible.value = false
  openEdit(mode, entry)
}

// 详情内删除：确认删除后关闭详情
const removeDetailEntry = () => {
  if (!detailSource.value) return
  removeEntry(detailBiz.value, detailSource.value, () => {
    detailVisible.value = false
  })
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

// 首次校验失败后，随表单编辑实时刷新行内错误
watch(
  draft,
  () => {
    if (!draft.value || !draftErrors.value.length) return
    draftErrors.value = errorsOfDraft()
  },
  { deep: true },
)

const submitDraft = () => {
  const errors = errorsOfDraft()
  if (errors.length) {
    draftErrors.value = errors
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

/* ── 分期预览：首付单列、不计入期次，后续为第 1..N 期与尾款 ── */
const previewVisible = ref(false)
const previewEntry = ref(null)

const openPreviewEntry = (entry) => {
  if (!entry) return
  previewEntry.value = JSON.parse(JSON.stringify(entry))
  previewVisible.value = true
}

// 表单内预览：先校验当前填写内容，避免展示异常数据
const openPreview = () => {
  const errs = errorsOfDraft()
  if (errs.length) {
    draftErrors.value = errs
    return
  }
  openPreviewEntry(draft.value)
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
  transition:
    box-shadow 0.15s,
    border-color 0.15s;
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
.card__head {
  display: flex;
  align-items: center;
  gap: 8px;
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
.drawer-footer {
  display: flex;
  justify-content: flex-end;
}
.detail-block {
  margin-bottom: 24px;
}
.preview-summary {
  margin-bottom: 12px;
}
.detail-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
}
.detail-title {
  margin: 16px 0 8px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.88);
}
.detail-title:first-of-type {
  margin-top: 0;
}
.mb-3 {
  margin-bottom: 12px;
}
</style>
