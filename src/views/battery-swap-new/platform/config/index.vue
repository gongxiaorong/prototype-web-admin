<template>
  <div class="page-container">
    <a-card :bordered="false">
      <a-tabs v-model:activeKey="activeTab" :items="tabs" />
    </a-card>

    <a-card title="加盟商配置" v-if="activeTab === 'multiFranchise'" :bordered="false">
      <a-descriptions :column="2" bordered>
        <a-descriptions-item label="默认加盟商上限">
          <a-input-number v-model:value="multiFranchiseConfig.maxCount" :min="1" :max="10" />
        </a-descriptions-item>
        <a-descriptions-item label="自动分配规则">
          <a-select v-model:value="multiFranchiseConfig.autoAssignRule">
            <a-select-option value="random">随机分配</a-select-option>
            <a-select-option value="distance">距离优先</a-select-option>
            <a-select-option value="capacity">容量优先</a-select-option>
          </a-select>
        </a-descriptions-item>
      </a-descriptions>
      <div class="mt-4 text-right">
        <a-button type="primary" @click="handleSave('multiFranchise')">保存配置</a-button>
      </div>
    </a-card>

    <a-card title="价格规则配置" v-if="activeTab === 'price'" :bordered="false">
      <a-descriptions :column="2" bordered>
        <a-descriptions-item label="价格策略">
          <a-select v-model:value="priceConfig.strategy">
            <a-select-option value="fixed">固定价格</a-select-option>
            <a-select-option value="dynamic">动态定价</a-select-option>
            <a-select-option value="tiered">阶梯定价</a-select-option>
          </a-select>
        </a-descriptions-item>
        <a-descriptions-item label="基准电价(元/kWh)">
          <a-input-number v-model:value="priceConfig.basePrice" :min="0" :precision="2" />
        </a-descriptions-item>
        <a-descriptions-item label="服务费(元/次)">
          <a-input-number v-model:value="priceConfig.serviceFee" :min="0" :precision="2" />
        </a-descriptions-item>
        <a-descriptions-item label="夜间优惠">
          <a-switch v-model:checked="priceConfig.nightDiscount" />
        </a-descriptions-item>
        <a-descriptions-item label="夜间时段(开始)">
          <a-time-picker v-model:value="priceConfig.nightStart" />
        </a-descriptions-item>
        <a-descriptions-item label="夜间时段(结束)">
          <a-time-picker v-model:value="priceConfig.nightEnd" />
        </a-descriptions-item>
        <a-descriptions-item label="夜间折扣率">
          <a-input-number v-model:value="priceConfig.nightRate" :min="0" :max="1" :precision="2" />
        </a-descriptions-item>
        <a-descriptions-item label="节假日加价">
          <a-switch v-model:checked="priceConfig.holidaySurcharge" />
        </a-descriptions-item>
      </a-descriptions>
      <div class="mt-4 text-right">
        <a-button type="primary" @click="handleSave('price')">保存配置</a-button>
      </div>
    </a-card>

    <a-card title="用户规则配置" v-if="activeTab === 'user'" :bordered="false">
      <a-descriptions :column="2" bordered>
        <a-descriptions-item label="新用户首单优惠">
          <a-switch v-model:checked="userConfig.firstOrderDiscount" />
        </a-descriptions-item>
        <a-descriptions-item label="首单折扣">
          <a-input-number v-model:value="userConfig.firstOrderRate" :min="0" :max="1" :precision="2" />
        </a-descriptions-item>
        <a-descriptions-item label="用户绑定品牌">
          <a-switch v-model:checked="userConfig.brandBinding" />
        </a-descriptions-item>
        <a-descriptions-item label="绑定后可切换">
          <a-switch v-model:checked="userConfig.allowSwitch" />
        </a-descriptions-item>
        <a-descriptions-item label="切换冷却期(天)">
          <a-input-number v-model:value="userConfig.switchCoolDown" :min="0" />
        </a-descriptions-item>
        <a-descriptions-item label="用户等级体系">
          <a-switch v-model:checked="userConfig.levelSystem" />
        </a-descriptions-item>
        <a-descriptions-item label="等级折扣基准">
          <a-input-number v-model:value="userConfig.levelDiscountBase" :min="0" :max="1" :precision="2" />
        </a-descriptions-item>
        <a-descriptions-item label="等级提升积分">
          <a-input-number v-model:value="userConfig.levelUpgradePoints" :min="0" />
        </a-descriptions-item>
      </a-descriptions>
      <div class="mt-4 text-right">
        <a-button type="primary" @click="handleSave('user')">保存配置</a-button>
      </div>
    </a-card>

    <a-card title="信用免押配置" v-if="activeTab === 'credit'" :bordered="false">
      <a-descriptions :column="2" bordered>
        <a-descriptions-item label="信用免押开关">
          <a-switch v-model:checked="creditConfig.enabled" />
        </a-descriptions-item>
        <a-descriptions-item label="最低信用分">
          <a-input-number v-model:value="creditConfig.minScore" :min="0" />
        </a-descriptions-item>
        <a-descriptions-item label="免押额度(元)">
          <a-input-number v-model:value="creditConfig.maxAmount" :min="0" />
        </a-descriptions-item>
        <a-descriptions-item label="押金比例(%)">
          <a-input-number v-model:value="creditConfig.depositRate" :min="0" :max="100" />
        </a-descriptions-item>
        <a-descriptions-item label="支持芝麻信用">
          <a-switch v-model:checked="creditConfig.alipayCredit" />
        </a-descriptions-item>
        <a-descriptions-item label="支持微信支付分">
          <a-switch v-model:checked="creditConfig.wechatScore" />
        </a-descriptions-item>
      </a-descriptions>
      <div class="mt-4 text-right">
        <a-button type="primary" @click="handleSave('credit')">保存配置</a-button>
      </div>
    </a-card>

    <a-card title="电池参数标准配置" v-if="activeTab === 'battery'" :bordered="false">
      <a-descriptions :column="2" bordered>
        <a-descriptions-item label="支持电压规格">
          <a-select mode="multiple" v-model:value="batteryConfig.voltages">
            <a-select-option value="36V">36V</a-select-option>
            <a-select-option value="48V">48V</a-select-option>
            <a-select-option value="60V">60V</a-select-option>
            <a-select-option value="72V">72V</a-select-option>
          </a-select>
        </a-descriptions-item>
        <a-descriptions-item label="支持容量规格(Ah)">
          <a-select mode="multiple" v-model:value="batteryConfig.capacities">
            <a-select-option :value="20">20Ah</a-select-option>
            <a-select-option :value="30">30Ah</a-select-option>
            <a-select-option :value="40">40Ah</a-select-option>
            <a-select-option :value="50">50Ah</a-select-option>
          </a-select>
        </a-descriptions-item>
        <a-descriptions-item label="最低剩余电量(%)">
          <a-input-number v-model:value="batteryConfig.minCharge" :min="0" :max="100" />
        </a-descriptions-item>
        <a-descriptions-item label="最大循环次数">
          <a-input-number v-model:value="batteryConfig.maxCycles" :min="0" />
        </a-descriptions-item>
        <a-descriptions-item label="异常预警阈值">
          <a-input-number v-model:value="batteryConfig.warningThreshold" :min="0" :max="100" />
        </a-descriptions-item>
        <a-descriptions-item label="强制回收阈值">
          <a-input-number v-model:value="batteryConfig.recycleThreshold" :min="0" :max="100" />
        </a-descriptions-item>
      </a-descriptions>
      <div class="mt-4 text-right">
        <a-button type="primary" @click="handleSave('battery')">保存配置</a-button>
      </div>
    </a-card>

    <a-card title="换电柜联动规则配置" v-if="activeTab === 'cabinet'" :bordered="false">
      <a-descriptions :column="2" bordered>
        <a-descriptions-item label="自动换电开关">
          <a-switch v-model:checked="cabinetConfig.autoSwap" />
        </a-descriptions-item>
        <a-descriptions-item label="换电超时时间(秒)">
          <a-input-number v-model:value="cabinetConfig.timeout" :min="0" />
        </a-descriptions-item>
        <a-descriptions-item label="参数校验开关">
          <a-switch v-model:checked="cabinetConfig.paramCheck" />
        </a-descriptions-item>
        <a-descriptions-item label="异常重试次数">
          <a-input-number v-model:value="cabinetConfig.retryCount" :min="0" />
        </a-descriptions-item>
        <a-descriptions-item label="联动预警开关">
          <a-switch v-model:checked="cabinetConfig.alertEnabled" />
        </a-descriptions-item>
        <a-descriptions-item label="预警通知方式">
          <a-select mode="multiple" v-model:value="cabinetConfig.alertChannels">
            <a-select-option value="sms">短信</a-select-option>
            <a-select-option value="app">APP推送</a-select-option>
            <a-select-option value="email">邮件</a-select-option>
            <a-select-option value="wechat">微信</a-select-option>
          </a-select>
        </a-descriptions-item>
        <a-descriptions-item label="满仓预警阈值(%)">
          <a-input-number v-model:value="cabinetConfig.fullAlert" :min="0" :max="100" />
        </a-descriptions-item>
        <a-descriptions-item label="空仓预警阈值(%)">
          <a-input-number v-model:value="cabinetConfig.emptyAlert" :min="0" :max="100" />
        </a-descriptions-item>
      </a-descriptions>
      <div class="mt-4 text-right">
        <a-button type="primary" @click="handleSave('cabinet')">保存配置</a-button>
      </div>
    </a-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const activeTab = ref('multiFranchise')

const tabs = [
  { key: 'multiFranchise', label: '加盟商配置' },
  { key: 'price', label: '价格规则配置' },
  { key: 'user', label: '用户规则配置' },
  { key: 'credit', label: '信用免押配置' },
  { key: 'battery', label: '电池参数标准' },
  { key: 'cabinet', label: '换电柜联动规则' },
]

const multiFranchiseConfig = reactive({
  maxCount: 5,
  autoAssignRule: 'distance',
})

const priceConfig = reactive({
  strategy: 'tiered',
  basePrice: 1.2,
  serviceFee: 1.0,
  nightDiscount: true,
  nightStart: null,
  nightEnd: null,
  nightRate: 0.8,
  holidaySurcharge: false,
})

const userConfig = reactive({
  firstOrderDiscount: true,
  firstOrderRate: 0.8,
  brandBinding: true,
  allowSwitch: true,
  switchCoolDown: 30,
  levelSystem: true,
  levelDiscountBase: 0.95,
  levelUpgradePoints: 1000,
})

const creditConfig = reactive({
  enabled: true,
  minScore: 550,
  maxAmount: 2000,
  depositRate: 30,
  alipayCredit: true,
  wechatScore: true,
})

const batteryConfig = reactive({
  voltages: ['36V', '48V'],
  capacities: [20, 30],
  minCharge: 20,
  maxCycles: 1000,
  warningThreshold: 80,
  recycleThreshold: 95,
})

const cabinetConfig = reactive({
  autoSwap: true,
  timeout: 60,
  paramCheck: true,
  retryCount: 3,
  alertEnabled: true,
  alertChannels: ['sms', 'app'],
  fullAlert: 90,
  emptyAlert: 10,
})

const handleSave = (type) => {
  message.success(`${tabs.find((t) => t.key === type)?.label}保存成功`)
}
</script>
