<template>
  <a-modal
    :open="visible"
    title="改价"
    width="640px"
    @cancel="handleCancel"
    @ok="handleOk"
    :confirm-loading="submitting"
  >
    <a-form
      ref="formRef"
      :model="form"
      :rules="rules"
      hide-required-mark
      :label-col="{ span: 6 }"
      :wrapper-col="{ span: 16 }"
    >
      <!-- 租金分区（单渠道：原支付渠道） -->
      <a-divider orientation="left">租金</a-divider>
      <a-alert
        v-if="rentDiff > 0"
        type="info"
        show-icon
        class="mb-2"
        :message="`原租金 ${getCurrencySymbol()} ${fmt(rentPart)}，各渠道合计 ${getCurrencySymbol()} ${fmt(rentSum)}，当前增加 ${getCurrencySymbol()} ${fmt(rentDiff)}`"
      />
      <a-alert
        v-if="rentDiff < 0"
        type="warning"
        show-icon
        class="mb-2"
        :message="`原租金 ${getCurrencySymbol()} ${fmt(rentPart)}，各渠道合计 ${getCurrencySymbol()} ${fmt(rentSum)}，当前减少 ${getCurrencySymbol()} ${fmt(-rentDiff)}`"
      />
      <a-form-item :label="channelText" name="newRent">
        <a-input-number
          v-model:value="form.newRent"
          :min="0"
          :precision="2"
          :addon-before="getCurrencySymbol()"
          :controls="false"
          style="width: 100%"
        />
      </a-form-item>
      <!-- 押金分区（单渠道：原支付渠道）；账期无押金时整段隐藏 -->
      <template v-if="hasDeposit">
        <a-divider orientation="left">押金</a-divider>
        <a-alert
          v-if="depositDiff > 0"
          type="info"
          show-icon
          class="mb-2"
          :message="`原押金 ${getCurrencySymbol()} ${fmt(depositPart)}，各渠道合计 ${getCurrencySymbol()} ${fmt(depositSum)}，当前增加 ${getCurrencySymbol()} ${fmt(depositDiff)}`"
        />
        <a-alert
          v-if="depositDiff < 0"
          type="warning"
          show-icon
          class="mb-2"
          :message="`原押金 ${getCurrencySymbol()} ${fmt(depositPart)}，各渠道合计 ${getCurrencySymbol()} ${fmt(depositSum)}，当前减少 ${getCurrencySymbol()} ${fmt(-depositDiff)}`"
        />
        <a-form-item :label="channelText" name="newDeposit">
          <a-input-number
            v-model:value="form.newDeposit"
            :min="0"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
          />
        </a-form-item>
      </template>
      <a-form-item label="备注" name="reason">
        <a-textarea
          v-model:value="form.reason"
          :rows="3"
          :maxlength="255"
          show-count
          placeholder="请输入备注"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { Modal } from 'ant-design-vue'
import { getCurrencySymbol } from '@/utils/utils'

const emit = defineEmits(['success'])

const visible = ref(false)
const submitting = ref(false)
const current = ref(null)
const formRef = ref()

const form = reactive({
  newRent: 0,
  newDeposit: 0,
  reason: '',
})

const fmt = (n) => (Number(n) || 0).toFixed(2)
const round2 = (n) => Number((Number(n) || 0).toFixed(2))

const payChannelMap = {
  WECHAT: '微信支付',
  ALIPAY: '支付宝',
  '2C2P': '2C2P',
  OFFLINE: '线下支付',
  WALLET: '钱包',
}
// 分区行 label：单渠道（原支付渠道）
const channelText = computed(
  () => payChannelMap[current.value?.payChannel] || current.value?.payChannel || '-',
)

// 当前订单金额（决定是否展示对应分区提示）
const rentPart = computed(() => (current.value ? round2(current.value.rentFee) : 0))
const depositPart = computed(() => (current.value ? round2(current.value.deposit) : 0))
// 是否有押金分区（账期 deposit 传 null）
const hasDeposit = computed(() => current.value?.deposit != null)
// 账期无押金时只校验租金
const rules = computed(() => ({
  newRent: [{ required: true, message: '请输入新租金' }],
  ...(hasDeposit.value ? { newDeposit: [{ required: true, message: '请输入新押金' }] } : {}),
}))
// 各渠道合计 = 调整后的金额（单渠道即输入值）
const rentSum = computed(() => round2(Number(form.newRent) || 0))
const depositSum = computed(() => round2(Number(form.newDeposit) || 0))
// 相对原金额的增减（>0 增加，<0 减少）
const rentDiff = computed(() => round2(rentSum.value - rentPart.value))
const depositDiff = computed(() => round2(depositSum.value - depositPart.value))

const now = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(
    d.getMinutes(),
  )}:${p(d.getSeconds())}`
}

const open = (record) => {
  current.value = record
  Object.assign(form, {
    newRent: record.rentFee,
    newDeposit: record.deposit ?? 0,
    reason: '',
  })
  visible.value = true
}

const handleCancel = () => {
  visible.value = false
}

const handleOk = async () => {
  await formRef.value?.validate()
  // 二次确认：确认后订单金额按改价结果更新
  Modal.confirm({
    title: '确认改价',
    content: `原租金 ${getCurrencySymbol()} ${fmt(rentPart.value)}、原押金 ${getCurrencySymbol()} ${fmt(depositPart.value)}；改价后租金 ${getCurrencySymbol()} ${fmt(rentSum.value)}、押金 ${getCurrencySymbol()} ${fmt(depositSum.value)}。`,
    okText: '确认',
    cancelText: '取消',
    onOk: applyChange,
  })
}

const applyChange = async () => {
  submitting.value = true
  try {
    const oldRent = current.value?.rentFee || 0
    const oldDeposit = current.value?.deposit || 0
    const ts = now()
    const baseNo = `GJ${Date.now()}`
    // 每次改价仅生成一条「整单改价」记录
    const changeRecords = [
      {
        changeNo: baseNo,
        changeType: 'ORDER',
        oldAmount: oldRent,
        newAmount: form.newRent,
        diffAmount: form.newRent - oldRent,
        oldDeposit: oldDeposit,
        newDeposit: form.newDeposit,
        diffDeposit: form.newDeposit - oldDeposit,
        reason: form.reason,
        operator: 'op_admin',
        status: 'EFFECTIVE',
        createTime: ts,
      },
    ]
    // TODO: api.priceChange({ orderNo: current.value?.orderNo, ... })
    visible.value = false
    emit('success', {
      orderNo: current.value?.orderNo,
      changeRecords,
      newRent: form.newRent,
      newDeposit: form.newDeposit,
    })
  } finally {
    submitting.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
.mb-2 {
  margin-bottom: 8px;
}
</style>
