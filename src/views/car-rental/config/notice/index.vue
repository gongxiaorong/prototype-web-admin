<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-select
                v-model:value="selectedStoreId"
                placeholder="请选择门店"
                style="width: 100%"
                @change="handleStoreChange"
              >
                <a-select-option v-for="item in storeOptions" :key="item.id" :value="item.id">
                  {{ item.storeName }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <!-- 消息推送总开关（独立卡片，结构与客服电话/充值配置一致） -->
    <a-card class="mb-4">
      <a-space size="large" align="center">
        <span class="font-medium">消息推送</span>
        <a-switch v-model:checked="msgCfg.enabled" />
      </a-space>
    </a-card>

    <!-- 消息类型（总开关关闭时下方内容禁用，不隐藏） -->
    <a-card class="mb-4" title="消息类型">
      <div
        v-for="(cat, catIndex) in categories"
        :key="cat.key"
        :class="{ 'cat-block': catIndex > 0, 'event-disabled': !msgCfg.enabled }"
      >
        <div class="rule-item rule-scope">
          <span>{{ cat.name }}</span>
          <a-switch v-model:checked="msgCfg.cats[cat.key]" :disabled="!msgCfg.enabled" />
        </div>
        <div class="rule-sub">
          <!-- 分组级推送渠道：作用于该分组下全部事件 -->
          <div
            class="rule-item channel-row"
            :class="{ 'event-disabled': !msgCfg.cats[cat.key] }"
          >
            <span class="event-name">推送渠道</span>
            <a-checkbox-group
              v-model:value="msgChannel[cat.key]"
              :disabled="!msgCfg.enabled || !msgCfg.cats[cat.key]"
              :options="CHANNELS"
              :name="`msgChannels_${cat.key}`"
              @change="handleGroupChannelChange(cat.key)"
            />
          </div>
          <div
            v-for="ev in cat.events"
            :key="ev.key"
            class="rule-item event-row"
            :class="{ 'event-disabled': !msgCfg.cats[cat.key] }"
          >
            <span class="event-name">{{ ev.name }}</span>
            <a-switch v-model:checked="msgCfg.events[ev.key]" :disabled="!msgCfg.enabled || !msgCfg.cats[cat.key]" />
          </div>
        </div>
      </div>
      <div class="text-right" style="margin-top: 24px">
        <a-button type="primary" :loading="saving" @click="handleSave">保存</a-button>
      </div>
    </a-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

// 推送渠道枚举：OS = 手机系统，EMAIL = 邮件
const CHANNELS = [
  { value: 'OS', label: '手机系统' },
  { value: 'EMAIL', label: '邮件' },
]

// 事件字典（大类 → 事件），触发时机由「订单配置」页管理
const categories = [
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

// 初始默认值：总开关开、大类全开、事件全开、渠道全选
const createDefaultCfg = () => {
  const events = {}
  const channel = {}
  categories.forEach((cat) => {
    cat.events.forEach((ev) => {
      events[ev.key] = true
      channel[ev.key] = CHANNELS.map((item) => item.value)
    })
  })
  return {
    enabled: true,
    cats: { orderStatus: true, renew: true, installment: true, feeRefund: true },
    events,
    channel,
  }
}

const defaultCfg = createDefaultCfg()

// 深拷贝配置（events/channel 为嵌套结构）
const cloneCfg = (cfg) => ({
  enabled: cfg.enabled,
  cats: { ...cfg.cats },
  events: { ...cfg.events },
  channel: Object.fromEntries(Object.entries(cfg.channel).map(([key, value]) => [key, [...value]])),
})

// 门店选项（仅默认门店，与订单配置页一致）
const storeOptions = [{ id: 1, storeName: '默认门店' }]

// 当前选中的门店
const selectedStoreId = ref(1)

// 各门店的消息推送配置（原型：内存保存，按门店区分）
const storeMsgCfgMap = reactive({ 1: cloneCfg(defaultCfg) })

// 当前编辑中的配置
const msgCfg = reactive(cloneCfg(storeMsgCfgMap[1]))

// 加载指定门店的配置（不存在时按默认值创建）
const loadMsgCfg = (storeId) => {
  if (!storeMsgCfgMap[storeId]) {
    storeMsgCfgMap[storeId] = cloneCfg(defaultCfg)
  }
  const cfg = cloneCfg(storeMsgCfgMap[storeId])
  msgCfg.enabled = cfg.enabled
  msgCfg.cats = cfg.cats
  msgCfg.events = cfg.events
  msgCfg.channel = cfg.channel
  syncGroupChannel()
}

// 分组级推送渠道（显示值，作用于该分组下全部事件）
const msgChannel = reactive({ orderStatus: [], renew: [], installment: [], feeRefund: [] })

// 从当前配置重算分组级渠道（取组内第一个事件的渠道）
function syncGroupChannel() {
  categories.forEach((cat) => {
    const first = cat.events[0]
    msgChannel[cat.key] = [...(msgCfg.channel[first.key] || [])]
  })
}

// 分组渠道修改：应用到该组全部事件
const handleGroupChannelChange = (catKey) => {
  const cat = categories.find((item) => item.key === catKey)
  if (!cat) return
  const value = [...msgChannel[catKey]]
  cat.events.forEach((ev) => {
    msgCfg.channel[ev.key] = value
  })
}

// 初始化分组级渠道
syncGroupChannel()

// 切换门店：加载该门店配置（未保存的修改将丢失）
const handleStoreChange = () => {
  loadMsgCfg(selectedStoreId.value)
}

const saving = ref(false)

const handleSave = () => {
  // 校验：开启的分组必须至少选择一个推送渠道
  for (const cat of categories) {
    const hasEventOn = cat.events.some((ev) => msgCfg.events[ev.key])
    if (msgCfg.cats[cat.key] && hasEventOn && !msgChannel[cat.key].length) {
      message.warning(`「${cat.name}」分组已开启，请至少选择一个推送渠道`)
      return
    }
  }
  saving.value = true
  setTimeout(() => {
    // 写回当前门店配置（原型：内存保存）
    storeMsgCfgMap[selectedStoreId.value] = cloneCfg(msgCfg)
    saving.value = false
    const store = storeOptions.find((item) => item.id === selectedStoreId.value)
    message.success(`${store ? store.storeName + ' ' : ''}消息推送配置保存成功`)
  }, 400)
}
</script>

<style scoped>
.text-right {
  text-align: right;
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

