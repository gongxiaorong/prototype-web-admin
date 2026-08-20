<template>
  <div class="page-list p-5">
    <a-card title="订单配置">
      <!-- 一、订单状态流转 -->
      <a-space direction="vertical" size="middle" style="width: 100%">
        <div>
          <div class="section-title">订单状态流转</div>
          <div class="section-body">
            <div class="rule-item">
              <span>订单结束前</span>
              <a-input-number
                v-model:value="statusFlowConfig.preEndDays"
                :min="1"
                :max="365"
                style="width: 100px"
              />
              <span>天，自动变更为「待还车」状态</span>
            </div>
            <div class="rule-item">
              <span>订单超期</span>
              <a-input-number
                v-model:value="statusFlowConfig.overdueDays"
                :min="1"
                :max="365"
                style="width: 100px"
              />
              <span>天，自动变更为「已违约」状态</span>
            </div>
          </div>
        </div>

        <a-divider class="group-divider" />

        <!-- 二、订单续租 -->
        <div>
          <div class="section-title">订单续租</div>
          <div class="section-body">
            <div class="rule-item">
              <span>允许订单续租</span>
              <a-switch v-model:checked="renewalConfig.enabled" />
              <a-tooltip title="开启后，用户可对未结束订单发起续租；关闭则全部订单禁止续租">
                <question-circle-outlined />
              </a-tooltip>
            </div>
            <div class="rule-item">
              <span>订单到期前</span>
              <a-input-number
                v-model:value="renewalConfig.advanceDays"
                :min="0"
                :max="365"
                :disabled="!renewalConfig.enabled"
                style="width: 100px"
              />
              <span>天允许发起续租</span>
              <a-tooltip
                title="距离订单到期至少 N 天，用户才可以提交续租申请；填 0 代表到期当天也可续租"
              >
                <question-circle-outlined />
              </a-tooltip>
            </div>
            <div class="rule-item">
              <span>允许续租的订单状态</span>
              <a-checkbox-group
                v-model:value="renewalConfig.allowStatuses"
                :disabled="!renewalConfig.enabled"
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
              <a-tooltip title="只有处于选中状态的订单，用户才能够发起续租">
                <question-circle-outlined />
              </a-tooltip>
            </div>
          </div>
        </div>

        <div class="text-right">
          <a-button type="primary" @click="handleSave">保存</a-button>
        </div>
      </a-space>
    </a-card>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { message } from 'ant-design-vue'
import { QuestionCircleOutlined } from '@ant-design/icons-vue'

const statusFlowConfig = reactive({
  preEndDays: 1,
  overdueDays: 1,
})

// 允许续租的订单状态选项（与订单列表一致）
const renewableStatusOptions = [
  { value: 'IN_USE', label: '进行中' },
  { value: 'TO_RETURN', label: '待归还' },
  { value: 'OVERDUE', label: '已超期' },
  { value: 'BREACH', label: '已违约' },
]

const renewalConfig = reactive({
  enabled: true,
  advanceDays: 1,
  allowStatuses: ['IN_USE', 'TO_RETURN'],
})

const handleSave = () => {
  message.success('订单配置保存成功')
}
</script>

<style scoped>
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

.group-divider {
  margin: 12px 0;
}
</style>
