<template>
  <a-form
    ref="formRef"
    class="price-scheme-editor"
    layout="vertical"
    :model="pricing"
    @submit.prevent
  >
    <a-tabs
      v-model:activeKey="businessMode"
      size="small"
      tab-position="left"
      :animated="false"
      class="business-tabs"
    >
      <a-tab-pane v-for="opt in businessModeOptions" :key="opt.value" force-render>
        <template #tab>
          <span class="mode-tab-text">{{ opt.label }}</span>
        </template>

        <template v-if="opt.value === 'lease'">
      <a-tabs v-model:activeKey="leaseKey" size="small" :animated="false" class="period-tabs">
        <template #rightExtra>
          <a-dropdown v-if="isEnabled(leaseKey) && copyTargets.length" :trigger="['click']">
            <a-button size="small">同步其它方案</a-button>
            <template #overlay>
              <a-menu @click="({ key: target }) => copyTo(leaseKey, target)">
                <a-menu-item v-for="target in copyTargets" :key="target">
                  {{ PERIOD_LABELS[target] }}
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </template>
        <a-tab-pane v-for="key in PERIOD_KEYS" :key="key" force-render>
          <template #tab>
            <period-tab-title
              :checked="isEnabled(key)"
              :label="PERIOD_LABELS[key]"
              @toggle="(checked) => togglePeriod(key, checked)"
            />
          </template>
          <price-period-form
            v-if="isEnabled(key)"
            :pricing-map="pricing"
            :period-key="key"
            :name-prefix="[key]"
          />
          <a-empty v-else description="该方案未开启" :image-style="{ height: '40px' }" />
        </a-tab-pane>
      </a-tabs>
        </template>

        <template v-else>
      <a-tabs v-model:activeKey="rtoKey" size="small" :animated="false" class="period-tabs">
        <template #rightExtra>
          <a-dropdown v-if="isEnabled(rtoKey) && rtoCopyTargets.length" :trigger="['click']">
            <a-button size="small">同步其它方案</a-button>
            <template #overlay>
              <a-menu @click="({ key: target }) => copyRtoTo(rtoKey, target)">
                <a-menu-item v-for="target in rtoCopyTargets" :key="target">
                  {{ PERIOD_LABELS[target] }}
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </template>
        <a-tab-pane v-for="key in RTO_PERIOD_KEYS" :key="key" force-render>
          <template #tab>
            <period-tab-title
              :checked="isEnabled(key)"
              :label="PERIOD_LABELS[key]"
              @toggle="(checked) => togglePeriod(key, checked)"
            />
          </template>
          <price-period-form
            v-if="isEnabled(key)"
            :pricing-map="pricing.rto.periods"
            :period-key="key"
            :name-prefix="['rto', 'periods', key]"
            show-total-periods
          />
          <a-empty v-else description="该方案未开启" :image-style="{ height: '40px' }" />
        </a-tab-pane>
      </a-tabs>
        </template>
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
import {
  PERIOD_KEYS,
  RTO_PERIOD_KEYS,
  PERIOD_LABELS,
  BUSINESS_MODES,
  BUSINESS_MODE_LABELS,
  createPeriod,
  createRtoPeriod,
  createRtoConfig,
  createItemId,
} from '../utils/pricing'
import PricePeriodForm from './PricePeriodForm.vue'
import PeriodTabTitle from './PeriodTabTitle.vue'

const rentalPeriod = defineModel('rentalPeriod', { default: () => [] })
const pricing = defineModel('pricing', { default: () => ({}) })

defineProps({
  syncOrderCount: { type: Number, default: 0 },
})

// 顶层业务模式：租赁 / 以租代购（可同时支持，价格独立）
const businessModeOptions = BUSINESS_MODES.map((mode) => ({
  label: BUSINESS_MODE_LABELS[mode],
  value: mode,
}))
const businessMode = ref('lease')
const leaseKey = ref('hour')
const rtoKey = ref('day')

const isEnabled = (key) => rentalPeriod.value.includes(key)

const copyTargets = computed(() =>
  rentalPeriod.value.filter((key) => key !== leaseKey.value),
)
const rtoCopyTargets = computed(() =>
  RTO_PERIOD_KEYS.filter((key) => key !== rtoKey.value && isEnabled(key)),
)

// 为开放方案补齐默认结构；取消开放仅隐藏，数据保留
const ensurePeriods = (next) => {
  if (!pricing.value.rto) pricing.value.rto = createRtoConfig()
  if (!pricing.value.rto.periods) pricing.value.rto.periods = {}
  for (const key of next) {
    if (!pricing.value[key]) pricing.value[key] = createPeriod(key)
    // 以租代购不支持时租，不为 hour 生成期次配置
    if (RTO_PERIOD_KEYS.includes(key) && !pricing.value.rto.periods[key]) {
      pricing.value.rto.periods[key] = createRtoPeriod(key)
    }
  }
}

// 勾选 Tab 标题上的复选框：开放/关闭该方案（两种业务模式共用同一套方案）
const togglePeriod = (key, checked) => {
  const current = rentalPeriod.value.filter((item) => item !== key)
  const next = checked ? [...current, key] : current
  rentalPeriod.value = PERIOD_KEYS.filter((item) => next.includes(item))
  ensurePeriods(rentalPeriod.value)
  if (checked) {
    if (businessMode.value === 'rentToOwn') {
      rtoKey.value = key
    } else {
      leaseKey.value = key
    }
  }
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
      if (next?.length && !next.includes(leaseKey.value)) {
        leaseKey.value = next[0]
      }
      if (next?.length && !next.includes(rtoKey.value)) {
        rtoKey.value = next.find((key) => RTO_PERIOD_KEYS.includes(key)) || RTO_PERIOD_KEYS[0]
      }
    }
  },
  { immediate: true, deep: true },
)

const copyTo = (sourceKey, target) => {
  const source = pricing.value[sourceKey]
  const next = JSON.parse(JSON.stringify(source))
  next.items = (next.items || []).map((item) => ({ ...item, id: createItemId() }))
  pricing.value[target] = next
  message.success('同步成功')
}

const copyRtoTo = (sourceKey, target) => {
  const source = pricing.value.rto.periods[sourceKey]
  const next = JSON.parse(JSON.stringify(source))
  next.items = (next.items || []).map((item) => ({ ...item, id: createItemId() }))
  pricing.value.rto.periods[target] = next
  message.success('同步成功')
}

// 供父表单在保存前调用：走 antd 表单校验，所有方案的错误会一次性抛出
const formRef = ref()

const validate = async () => {
  if (!rentalPeriod.value.length) {
    message.warning('请至少开放一个租赁周期')
    return false
  }
  try {
    await formRef.value.validate()
    return true
  } catch (errorInfo) {
    const names = (errorInfo?.errorFields || []).map((field) => field.name || [])
    // 以租代购字段前缀为 ['rto', 'periods', key, ...]，租赁为 [key, ...]
    const errors = names
      .map((name) => (name[0] === 'rto' ? { mode: 'rentToOwn', key: name[2] } : { mode: 'lease', key: name[0] }))
      .filter((item) => item.key)
    const currentKey = businessMode.value === 'rentToOwn' ? rtoKey.value : leaseKey.value
    // 当前 Tab 有错误：留在当前 Tab，直接展示输入框下方的红色提示
    if (errors.some((item) => item.mode === businessMode.value && item.key === currentKey)) {
      return false
    }
    // 当前 Tab 无错误：切到第一条错误所在的方案 Tab（按期次顺序）
    const first = errors
      .slice()
      .sort((a, b) => PERIOD_KEYS.indexOf(a.key) - PERIOD_KEYS.indexOf(b.key))[0]
    if (!first) return false
    businessMode.value = first.mode
    if (first.mode === 'rentToOwn') rtoKey.value = first.key
    else leaseKey.value = first.key
    return false
  }
}

defineExpose({ validate })
</script>

<style scoped>
.mode-tab-text {
  font-weight: 600;
}
.business-tabs :deep(.ant-tabs-nav) {
  margin-bottom: 0;
}
</style>
