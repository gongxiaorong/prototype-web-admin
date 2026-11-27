<template>
  <div class="page-list p-5">
    <a-card :tab-list="audienceTabs" :active-tab-key="activeKey" @tab-change="handleTabChange">
      <!-- 端级总开关（C 端 / B 端各自独立） -->
      <a-space size="large" align="center">
        <span class="font-medium">消息推送</span>
        <a-switch v-model:checked="currentCfg.enabled" />
        <span class="push-tip">关闭后该端全部消息停止推送，下方配置保留</span>
      </a-space>

      <!-- 分组与事件 -->
      <div
        v-for="(cat, catIndex) in currentGroups"
        :key="cat.key"
        :class="{ 'cat-block': catIndex > 0, 'event-disabled': !currentCfg.enabled }"
      >
        <div class="rule-item rule-scope">
          <span>{{ cat.name }}</span>
          <a-switch v-model:checked="currentCfg.groups[cat.key]" :disabled="!currentCfg.enabled" />
        </div>
        <div class="rule-sub">
          <!-- 分组级推送渠道：作用于该分组下全部事件 -->
          <div
            class="rule-item channel-row"
            :class="{ 'event-disabled': !currentCfg.groups[cat.key] }"
          >
            <span class="event-name">推送渠道</span>
            <a-checkbox-group
              v-model:value="currentCfg.channels[cat.key]"
              :disabled="!currentCfg.enabled || !currentCfg.groups[cat.key]"
              :options="CHANNELS"
              :name="`msgChannels_${activeKey}_${cat.key}`"
            />
          </div>
          <div
            v-for="ev in cat.events"
            :key="ev.key"
            class="rule-item event-row"
            :class="{ 'event-disabled': !currentCfg.groups[cat.key] }"
          >
            <span class="event-name">{{ ev.name }}</span>
            <a-switch
              v-model:checked="currentCfg.events[ev.key]"
              :disabled="!currentCfg.enabled || !currentCfg.groups[cat.key]"
            />
          </div>
        </div>
      </div>

      <div class="text-right" style="margin-top: 24px">
        <a-button type="primary" @click="handleSave">保存</a-button>
      </div>
    </a-card>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { message, Modal } from 'ant-design-vue'

// 推送渠道枚举：OS = 手机系统，EMAIL = 邮件（两端一致，按分组统一设置）
const CHANNELS = [
  { value: 'OS', label: '手机系统' },
  { value: 'EMAIL', label: '邮件' },
]

// 订单相关分组：C / B 两端共用
const ORDER_GROUPS = [
  {
    key: 'orderStatus',
    name: '订单状态',
    events: [
      { key: 'orderExpiring', name: '订单即将到期' },
      { key: 'orderOverdue', name: '订单已到期' },
      { key: 'orderRtoOverdue', name: '订单已逾期' },
      { key: 'orderBreach', name: '车辆/电池已远程锁定' },
    ],
  },
  {
    key: 'renew',
    name: '订单续租',
    events: [
      { key: 'renewSuccess', name: '自动续租成功' },
      { key: 'renewFailed', name: '自动续租失败' },
    ],
  },
  {
    key: 'installment',
    name: '订单账期',
    events: [
      { key: 'installmentPaid', name: '账期扣款成功' },
      { key: 'installmentFailed', name: '账期扣款失败' },
      { key: 'installmentOverdue', name: '账期已逾期' },
    ],
  },
  {
    key: 'feeRefund',
    name: '费用与退款',
    events: [
      { key: 'orderRefunding', name: '退款处理中' },
      { key: 'orderRefunded', name: '退款成功' },
    ],
  },
]

// 「租用设备」为 B 端独有分组
const DEVICE_GROUP = {
  key: 'device',
  name: '租用设备',
  events: [
    { key: 'deviceOffline', name: '车辆离线' },
    { key: 'deviceGpsLost', name: 'GPS信号丢失' },
    { key: 'deviceGpsStale', name: 'GPS定位过时' },
    { key: 'devicePowerOff', name: '疑似断电' },
  ],
}

// 受众端页签与各自分组
const audienceTabs = [
  { key: 'user', tab: 'C 端' },
  { key: 'merchant', tab: 'B 端' },
]
const GROUPS_BY_AUDIENCE = {
  user: ORDER_GROUPS,
  merchant: [...ORDER_GROUPS, DEVICE_GROUP],
}
const AUDIENCE_LABEL = { user: 'C 端', merchant: 'B 端' }

// 初始默认值：总开关开、分组全开、事件全开、渠道全选
const createCfg = (audienceKey) => {
  const groups = {}
  const channels = {}
  const events = {}
  GROUPS_BY_AUDIENCE[audienceKey].forEach((cat) => {
    groups[cat.key] = true
    channels[cat.key] = CHANNELS.map((item) => item.value)
    cat.events.forEach((ev) => {
      events[ev.key] = true
    })
  })
  return { enabled: true, groups, channels, events }
}

const cloneCfg = (cfg) => JSON.parse(JSON.stringify(cfg))

// 已保存配置与编辑草稿（原型：内存保存，两端各自独立）
const savedCfg = reactive({ user: createCfg('user'), merchant: createCfg('merchant') })
const draftCfg = reactive({ user: cloneCfg(savedCfg.user), merchant: cloneCfg(savedCfg.merchant) })

const activeKey = ref('user')
const currentCfg = computed(() => draftCfg[activeKey.value])
const currentGroups = computed(() => GROUPS_BY_AUDIENCE[activeKey.value])

// 当前端是否存在未保存修改
const isDirty = (audienceKey) =>
  JSON.stringify(draftCfg[audienceKey]) !== JSON.stringify(savedCfg[audienceKey])

// 切换端：有未保存修改时先确认
const handleTabChange = (key) => {
  if (key === activeKey.value) return
  if (!isDirty(activeKey.value)) {
    activeKey.value = key
    return
  }
  Modal.confirm({
    title: '切换端',
    content: `当前${AUDIENCE_LABEL[activeKey.value]}有未保存的修改，切换后将丢失，是否继续？`,
    okText: '继续切换',
    cancelText: '留在当前端',
    onOk: () => {
      activeKey.value = key
    },
  })
}

const handleSave = () => {
  // 校验：开启的分组且存在开启的事件时，至少选择一个推送渠道
  for (const cat of currentGroups.value) {
    if (!currentCfg.value.groups[cat.key]) continue
    const hasEventOn = cat.events.some((ev) => currentCfg.value.events[ev.key])
    if (hasEventOn && !currentCfg.value.channels[cat.key].length) {
      message.warning(`「${cat.name}」分组已开启，请至少选择一个推送渠道`)
      return
    }
  }
  savedCfg[activeKey.value] = cloneCfg(currentCfg.value)
  message.success(`${AUDIENCE_LABEL[activeKey.value]}消息推送配置保存成功`)
}
</script>

<style scoped>
.text-right {
  text-align: right;
}

.push-tip {
  color: rgba(0, 0, 0, 0.45);
  font-size: 12px;
}

.rule-item {
  display: flex;
  align-items: center;
  gap: 12px;
  line-height: 32px;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.88);
}

.rule-item + .rule-item {
  margin-top: 12px;
}

.rule-scope {
  margin-top: 24px;
  font-weight: 600;
}

.rule-sub {
  margin-top: 12px;
  padding-left: 28px;
}

.cat-block {
  margin-top: 12px;
}

.event-disabled {
  opacity: 0.45;
}

.event-name {
  min-width: 160px;
}
</style>
