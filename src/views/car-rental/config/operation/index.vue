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
    <a-card
      title="订单配置"
      :tab-list="tabList"
      :active-tab-key="activeKey"
      @tab-change="(key) => (activeKey = key)"
    >
      <!-- 一、订单状态流转 / 二、续租配置：仅租赁业务 -->
      <a-space v-if="activeKey === 'lease'" direction="vertical" size="middle" style="width: 100%">
        <div>
          <div class="section-title">订单状态流转</div>
          <div class="section-body">
            <div class="rule-item rule-scope">时租方案</div>
            <div class="rule-sub">
              <div class="rule-item">
                <span>到期前</span>
                <a-input-number
                  v-model:value="statusFlowConfig.hourly.preEndMinutes"
                  :min="1"
                  :max="1440"
                  style="width: 100px"
                />
                <span>分钟，自动变更为「即将到期」状态</span>
              </div>
              <div class="rule-item">
                <span>已到期</span>
                <a-input-number
                  v-model:value="statusFlowConfig.hourly.overdueMinutes"
                  :min="0"
                  :max="1440"
                  style="width: 100px"
                />
                <span>分钟，自动变更为「违约锁单」状态</span>
                <a-checkbox
                  v-model:checked="statusFlowConfig.hourly.autoLockVehicle"
                  style="margin-left: 12px"
                />
                <span>自动锁车</span>
                <a-checkbox
                  v-model:checked="statusFlowConfig.hourly.autoLockBattery"
                  style="margin-left: 12px"
                />
                <span>自动锁电池</span>
              </div>
            </div>

            <div class="rule-item rule-scope">其它方案</div>
            <div class="rule-sub">
              <div class="rule-item">
                <span>到期前</span>
                <a-input-number
                  v-model:value="statusFlowConfig.other.preEndDays"
                  :min="1"
                  :max="365"
                  style="width: 100px"
                />
                <span>天，自动变更为「即将到期」状态</span>
              </div>
              <div class="rule-item">
                <span>已到期</span>
                <a-input-number
                  v-model:value="statusFlowConfig.other.overdueDays"
                  :min="0"
                  :max="365"
                  style="width: 100px"
                />
                <span>天，自动变更为「违约锁单」状态</span>
                <a-checkbox
                  v-model:checked="statusFlowConfig.other.autoLockVehicle"
                  style="margin-left: 12px"
                />
                <span>自动锁车</span>
                <a-checkbox
                  v-model:checked="statusFlowConfig.other.autoLockBattery"
                  style="margin-left: 12px"
                />
                <span>自动锁电池</span>
              </div>
            </div>
          </div>
        </div>

        <a-divider class="group-divider" />

        <!-- 二、订单续租配置（总开关 + 手动/自动续租 + 层级配置） -->
        <div>
          <div class="section-title">订单续租配置</div>
          <div class="section-body">
            <div class="rule-item">
              <span>允许订单续租</span>
              <a-switch v-model:checked="renewConfig.enabled" />
            </div>

            <div class="rule-sub">
              <div class="rule-item">
                <span>续租适用订单类型</span>
                <a-checkbox-group
                  v-model:value="renewConfig.autoRenewOrderTypes"
                  :disabled="!renewConfig.enabled"
                  name="autoRenewOrderTypes"
                >
                  <a-checkbox
                    v-for="opt in autoRenewOrderTypeOptions"
                    :key="opt.value"
                    :value="opt.value"
                  >
                    {{ opt.label }}
                  </a-checkbox>
                </a-checkbox-group>
              </div>
              <div class="rule-item">
                <span>允许手动续租</span>
                <a-switch
                  v-model:checked="renewConfig.allowManual"
                  :disabled="!renewConfig.enabled"
                />
              </div>

              <div class="rule-sub">
                <div class="rule-item">
                  <span>允许续租的订单状态</span>
                  <a-checkbox-group
                    v-model:value="renewConfig.allowStatuses"
                    :disabled="!renewConfig.enabled || !renewConfig.allowManual"
                    name="allowStatuses"
                  >
                    <a-checkbox
                      v-for="opt in renewableStatusOptions"
                      :key="opt.value"
                      :value="opt.value"
                    >
                      {{ opt.label }}
                    </a-checkbox>
                  </a-checkbox-group>
                </div>
              </div>

              <div class="rule-item rule-scope">
                <span>允许自动续租</span>
                <a-tooltip title="开启后，订单到期时将优先从用户钱包余额自动扣款完成续租">
                  <question-circle-outlined />
                </a-tooltip>
              </div>
              <div class="rule-sub">
                <div class="rule-item">
                  <span>时租方案</span>
                  <a-switch
                    v-model:checked="renewConfig.allowAutoHourly"
                    :disabled="!renewConfig.enabled"
                  />
                  <span>到期前</span>
                  <a-input-number
                    v-model:value="renewConfig.autoRenewAdvanceMinutes"
                    :min="0"
                    :max="60"
                    :disabled="!renewConfig.enabled || !renewConfig.allowAutoHourly"
                    style="width: 100px"
                  />
                  <span>分钟自动续租</span>
                </div>
                <div class="rule-item">
                  <span>其它方案</span>
                  <a-switch
                    v-model:checked="renewConfig.allowAutoOther"
                    :disabled="!renewConfig.enabled"
                  />
                  <span>到期前</span>
                  <a-input-number
                    v-model:value="renewConfig.autoRenewAdvanceDays"
                    :min="0"
                    :max="30"
                    :disabled="!renewConfig.enabled || !renewConfig.allowAutoOther"
                    style="width: 100px"
                  />
                  <span>天自动续租</span>
                </div>
                <div class="rule-item">
                  <span>连续扣款失败次数上限</span>
                  <a-input-number
                    v-model:value="renewConfig.failThreshold"
                    :min="0"
                    :max="10"
                    :disabled="
                      !renewConfig.enabled ||
                      (!renewConfig.allowAutoHourly && !renewConfig.allowAutoOther)
                    "
                    style="width: 100px"
                  />
                  <span>次</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </a-space>

      <!-- 三、以租代购：订单状态流转 + 自动扣款 + 买断配置 -->
      <a-space v-else direction="vertical" size="middle" style="width: 100%">
        <div>
          <div class="section-title">订单状态流转</div>
          <div class="section-body">
            <div class="rule-item rule-scope">时租方案</div>
            <div class="rule-sub">
              <div class="rule-item">
                <span>到期前</span>
                <a-input-number
                  v-model:value="statusFlowConfig.rentToOwn.hourly.preEndMinutes"
                  :min="1"
                  :max="1440"
                  style="width: 100px"
                />
                <span>分钟，自动变更为「即将到期」状态</span>
              </div>
            </div>

            <div class="rule-item rule-scope">其它方案</div>
            <div class="rule-sub">
              <div class="rule-item">
                <span>到期前</span>
                <a-input-number
                  v-model:value="statusFlowConfig.rentToOwn.other.preEndDays"
                  :min="1"
                  :max="365"
                  style="width: 100px"
                />
                <span>天，自动变更为「即将到期」状态</span>
              </div>
            </div>

            <div class="rule-item">
              <span>累计逾期</span>
              <a-input-number
                v-model:value="statusFlowConfig.rentToOwn.breach.overdueTimes"
                :min="1"
                :max="999"
                style="width: 100px"
              />
              <span>期后，自动变更为「违约锁单」状态</span>
              <a-checkbox
                v-model:checked="statusFlowConfig.rentToOwn.breach.autoLockVehicle"
                style="margin-left: 12px"
              />
              <span>自动锁车</span>
              <a-checkbox
                v-model:checked="statusFlowConfig.rentToOwn.breach.autoLockBattery"
                style="margin-left: 12px"
              />
              <span>自动锁电池</span>
            </div>
          </div>
        </div>

        <a-divider class="group-divider" />

        <div>
          <div class="section-title">账期扣款配置</div>
          <div class="section-body">
            <div class="rule-item rule-scope">时租方案</div>
            <div class="rule-sub">
              <div class="rule-item">
                <span>到期前</span>
                <a-input-number
                  v-model:value="statusFlowConfig.rentToOwn.deduct.hourlyMinutes"
                  :min="0"
                  :max="60"
                  style="width: 100px"
                />
                <span>分钟自动扣款</span>
              </div>
            </div>

            <div class="rule-item rule-scope">其它方案</div>
            <div class="rule-sub">
              <div class="rule-item">
                <span>到期前</span>
                <a-input-number
                  v-model:value="statusFlowConfig.rentToOwn.deduct.otherDays"
                  :min="0"
                  :max="30"
                  style="width: 100px"
                />
                <span>天自动扣款</span>
              </div>
            </div>

            <div class="rule-item">
              <span>账期连续扣款失败</span>
              <a-input-number
                v-model:value="statusFlowConfig.rentToOwn.deduct.failThreshold"
                :min="1"
                :max="10"
                style="width: 100px"
              />
              <span>次后，履约状态转为「逾期」</span>
            </div>
          </div>
        </div>

        <a-divider class="group-divider" />

        <div>
          <div class="section-title">买断配置</div>
          <div class="section-body">
            <div class="rule-item">
              <span>允许用户自助买断</span>
              <a-switch v-model:checked="installmentConfig.allowSelfBuyout" />
            </div>
          </div>
        </div>
      </a-space>

      <!-- 四、用车人：租赁与以租代购通用，不随业务模式切换 -->
      <a-divider class="group-divider" />
      <div>
        <div class="section-title">用车人</div>
        <div class="section-body">
          <div class="rule-item">
            <span>必须上传用车人信息</span>
            <a-switch v-model:checked="realNameConfig.requireRealName" />
            <a-tooltip title="开启后，用户在下单时必须选择用车人，否则无法提交订单">
              <question-circle-outlined />
            </a-tooltip>
          </div>
        </div>
      </div>

      <div class="text-right" style="margin-top: 16px">
        <a-button type="primary" @click="handleSave">保存</a-button>
      </div>
    </a-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { message } from 'ant-design-vue'
import { QuestionCircleOutlined } from '@ant-design/icons-vue'
import {
  renewConfig,
  statusFlowConfig,
  realNameConfig,
  installmentConfig,
  loadStoreConfig,
  saveStoreConfig,
} from './renewConfigStore.js'

// 门店选项（仅默认门店）
const storeOptions = [{ id: 1, storeName: '默认门店' }]

// 当前选中的门店，切换门店时加载对应配置
const selectedStoreId = ref(1)

// 业务模式 tab：租赁（状态流转 / 续租）与以租代购（分期配置）
const activeKey = ref('lease')
const tabList = [
  { key: 'lease', tab: '租赁' },
  { key: 'rentToOwn', tab: '以租代购' },
]

// 允许续租的订单状态：订单未结束（未完成 / 未买断 / 未取消）即可续租
const renewableStatusOptions = [
  { value: 'CREATED', label: '已创建' },
  { value: 'READY', label: '待绑定' },
  { value: 'IN_USE', label: '租赁中' },
  { value: 'TO_RETURN', label: '即将到期' },
  { value: 'OVERDUE', label: '已到期' },
  { value: 'BREACH', label: '违约锁单' },
]

// 续租适用的订单类型选项（手动 + 自动续租共用，大类维度）
const autoRenewOrderTypeOptions = [
  { value: 'VEHICLE', label: '车辆租赁' },
  { value: 'BATTERY', label: '电池租赁' },
  { value: 'PACKAGE', label: '车电套餐' },
]

// 续租/状态流配置来自共享模块（与订单详情页共用，作为单一数据源）

// 切换门店：加载该门店配置（未保存的修改将丢失）
const handleStoreChange = () => {
  loadStoreConfig(selectedStoreId.value)
}

// 初始化加载默认门店配置
loadStoreConfig(selectedStoreId.value)

const handleSave = () => {
  // 开启续租时，至少选择一种适用订单类型（手动 + 自动共用）
  if (renewConfig.enabled && !renewConfig.autoRenewOrderTypes.length) {
    // 续租相关校验项在「租赁」tab，切换到该 tab 提示
    activeKey.value = 'lease'
    message.warning('请至少选择一种续租适用订单类型')
    return
  }
  // 开启手动续租时，至少选择一个允许续租的订单状态
  if (renewConfig.enabled && renewConfig.allowManual && !renewConfig.allowStatuses.length) {
    activeKey.value = 'lease'
    message.warning('请至少选择一种允许续租的订单状态')
    return
  }
  // 写回当前门店配置（原型：内存保存，区分各门店规则）
  saveStoreConfig(selectedStoreId.value)
  const store = storeOptions.find((item) => item.id === selectedStoreId.value)
  message.success(`${store ? store.storeName + ' ' : ''}订单配置保存成功`)
}
</script>

<style scoped>
.text-right {
  text-align: right;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 18px;
  font-weight: 700;
  color: rgba(0, 0, 0, 0.88);
  margin-bottom: 16px;
}

.section-body {
  padding-left: 16px;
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

.rule-sub + .rule-item {
  margin-top: 12px;
}

.group-divider {
  margin: 12px 0;
}
</style>
