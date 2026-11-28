<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-select
                :value="selectedStoreId"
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

    <a-card
      title="消息推送"
      :tab-list="audienceTabs"
      :active-tab-key="activeKey"
      @tab-change="handleTabChange"
    >
      <!-- 端级总开关（用户端 / 商户端各自独立） -->
      <a-space size="large" align="center">
        <span class="switch-label">消息通知</span>
        <a-switch v-model:checked="currentCfg.enabled" />
      </a-space>

      <!-- 分组与事件：一排两个分组 -->
      <div class="group-grid">
        <div
          v-for="cat in currentGroups"
          :key="cat.key"
          :class="{ 'event-disabled': !currentCfg.enabled }"
        >
          <div class="rule-item rule-scope">
            <span>{{ cat.name }}</span>
            <a-switch
              v-model:checked="currentCfg.groups[cat.key]"
              :disabled="!currentCfg.enabled"
            />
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

// 订单相关分组：用户端 / 商户端 两端共用
const ORDER_GROUPS = [
  {
    key: 'orderStatus',
    name: '订单状态',
    events: [
      { key: 'orderExpiring', name: '订单即将到期' },
      { key: 'orderOverdue', name: '订单已到期' },
      { key: 'orderLeaseBreach', name: '订单超期锁单' },
      { key: 'orderRtoOverdue', name: '订单已逾期' },
      { key: 'orderRtoBreach', name: '订单逾期锁单' },
    ],
  },
  {
    key: 'renewInstallment',
    name: '订单续租与账期',
    events: [
      { key: 'renewSuccess', name: '自动续租成功' },
      { key: 'renewFailed', name: '自动续租失败' },
      { key: 'installmentPaid', name: '账期扣款成功' },
      { key: 'installmentFailed', name: '账期扣款失败' },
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

// 「租用设备」为商户端独有分组；GPS 信号丢失 / GPS 定位过时 / 疑似断电暂不上线，后续版本开放
const DEVICE_GROUP = {
  key: 'device',
  name: '租用设备',
  events: [{ key: 'deviceOffline', name: '车辆离线' }],
}

// 受众端页签与各自分组
const audienceTabs = [
  { key: 'user', tab: '用户端' },
  { key: 'merchant', tab: '商户端' },
]
const GROUPS_BY_AUDIENCE = {
  user: ORDER_GROUPS,
  merchant: [...ORDER_GROUPS, DEVICE_GROUP],
}
const AUDIENCE_LABEL = { user: '用户端', merchant: '商户端' }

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

// 门店选项（仅默认门店，与订单配置页一致）
const storeOptions = [{ id: 1, storeName: '默认门店' }]

// 各门店的已保存配置（原型：内存保存，按门店区分）
const storeCfgMap = reactive({
  1: { user: createCfg('user'), merchant: createCfg('merchant') },
})

// 当前选中的门店
const selectedStoreId = ref(1)

// 当前门店的编辑草稿（两端共用一份，各自保存）
const draftCfg = reactive(cloneCfg(storeCfgMap[1]))

const activeKey = ref('user')
const currentCfg = computed(() => draftCfg[activeKey.value])
const currentGroups = computed(() => GROUPS_BY_AUDIENCE[activeKey.value])
const savedCfg = computed(() => storeCfgMap[selectedStoreId.value])

// 当前门店是否存在未保存修改
const isDirty = (audienceKey) =>
  JSON.stringify(draftCfg[audienceKey]) !== JSON.stringify(savedCfg.value[audienceKey])

// 切换门店：有未保存修改时先确认，确认后加载该门店配置
const handleStoreChange = (nextId) => {
  if (nextId === selectedStoreId.value) return
  const load = () => {
    if (!storeCfgMap[nextId]) {
      storeCfgMap[nextId] = { user: createCfg('user'), merchant: createCfg('merchant') }
    }
    Object.assign(draftCfg, cloneCfg(storeCfgMap[nextId]))
    selectedStoreId.value = nextId
    activeKey.value = 'user'
  }
  const dirty = ['user', 'merchant'].some((key) => isDirty(key))
  if (!dirty) {
    load()
    return
  }
  Modal.confirm({
    title: '切换门店',
    content: '当前有未保存的修改，切换后将丢失，是否继续？',
    okText: '继续切换',
    cancelText: '留在当前门店',
    onOk: load,
  })
}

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
  storeCfgMap[selectedStoreId.value][activeKey.value] = cloneCfg(currentCfg.value)
  const store = storeOptions.find((item) => item.id === selectedStoreId.value)
  message.success(
    `${store ? `${store.storeName} ` : ''}${AUDIENCE_LABEL[activeKey.value]}消息推送配置保存成功`,
  )
}
</script>

<style scoped>
.text-right {
  text-align: right;
}

/* 总开关标签：字号不小于分组标题（分组标题为 14px） */
.switch-label {
  font-size: 16px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.88);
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

/* 分组两列排布：商户端第 5 组单独占左列 */
.group-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px 40px;
  margin-top: 24px;
}

@media (max-width: 1200px) {
  .group-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

.event-disabled {
  opacity: 0.45;
}

.event-name {
  min-width: 160px;
}
</style>
