<template>
  <a-modal
    :open="visible"
    title="改价"
    width="680px"
    @cancel="handleCancel"
    @ok="handleOk"
    :confirm-loading="submitting"
  >
    <a-alert
      type="info"
      show-icon
      class="mb-2"
      message="各渠道金额合计即为调整后的租金/押金，确认后按渠道拆分入账"
    />

    <!-- 租金拆分（独立部分） -->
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
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }" class="mt-2">
        <a-form-item label="2C2P">
          <a-input-number
            v-model:value="form.rent2c2p"
            :min="0"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="钱包">
          <a-input-number
            v-model:value="form.rentWallet"
            :min="0"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="线下支付">
          <a-input-number
            v-model:value="form.rentOffline"
            :min="0"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
          />
        </a-form-item>
      </a-form>

    <!-- 押金拆分（独立部分） -->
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
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }" class="mt-2">
        <a-form-item label="2C2P">
          <a-input-number
            v-model:value="form.deposit2c2p"
            :min="0"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="钱包">
          <a-input-number
            v-model:value="form.depositWallet"
            :min="0"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="线下支付">
          <a-input-number
            v-model:value="form.depositOffline"
            :min="0"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
          />
        </a-form-item>
      </a-form>

    <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
      <a-form-item label="备注">
        <a-textarea
          v-model:value="form.reason"
          :rows="2"
          placeholder="请输入备注"
          maxlength="255"
          show-count
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { getCurrencySymbol } from '@/utils/utils'

const emit = defineEmits(['success'])

const visible = ref(false)
const submitting = ref(false)
const current = ref(null)
const form = reactive({
  rent2c2p: 0,
  rentWallet: 0,
  rentOffline: 0,
  deposit2c2p: 0,
  depositWallet: 0,
  depositOffline: 0,
  reason: '',
})

const round2 = (n) => Number((Number(n) || 0).toFixed(2))
const fmt = (n) => round2(n).toFixed(2)
const now = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(
    d.getMinutes(),
  )}:${p(d.getSeconds())}`
}

// 当前订单金额（决定是否展示对应拆分区）
const rentPart = computed(() => (current.value ? round2(current.value.rentFee) : 0))
const depositPart = computed(() => (current.value ? round2(current.value.deposit) : 0))
// 各渠道合计 = 拆分后的金额（可自由调整，实现改价）
const rentSum = computed(() => round2(form.rent2c2p + form.rentWallet + form.rentOffline))
const depositSum = computed(() =>
  round2(form.deposit2c2p + form.depositWallet + form.depositOffline),
)
// 相对原金额的增减（>0 增加，<0 减少）
const rentDiff = computed(() => round2(rentSum.value - rentPart.value))
const depositDiff = computed(() => round2(depositSum.value - depositPart.value))

// 渠道 -> 表单字段（[租金字段, 押金字段]）
const METHOD_FIELD = {
  '2C2P': ['rent2c2p', 'deposit2c2p'],
  WALLET: ['rentWallet', 'depositWallet'],
  OFFLINE: ['rentOffline', 'depositOffline'],
}

const open = (record) => {
  current.value = record
  const rent = round2(record.rentFee)
  const deposit = round2(record.deposit)
  const init = {
    rent2c2p: 0,
    rentWallet: 0,
    rentOffline: 0,
    deposit2c2p: 0,
    depositWallet: 0,
    depositOffline: 0,
    reason: '',
  }
  const saved = record.paymentSplit
  const hasSaved =
    saved &&
    ((Array.isArray(saved.rentSplit) && saved.rentSplit.length) ||
      (Array.isArray(saved.depositSplit) && saved.depositSplit.length))
  if (hasSaved) {
    const apply = (list, idx) =>
      (list || []).forEach((c) => {
        const f = METHOD_FIELD[c.method]
        if (f) init[f[idx]] = round2(c.amount)
      })
    apply(saved.rentSplit, 0)
    apply(saved.depositSplit, 1)
  } else {
    // 无已存拆分：按原支付方式默认单渠道分配
    const ch = record.payChannel
    if (ch === 'WALLET') {
      init.rentWallet = rent
      init.depositWallet = deposit
    } else if (ch === 'OFFLINE') {
      init.rentOffline = rent
      init.depositOffline = deposit
    } else {
      init.rent2c2p = rent
      init.deposit2c2p = deposit
    }
  }
  Object.assign(form, init)
  visible.value = true
}

const handleCancel = () => {
  visible.value = false
}

// 仅保留 >0 的渠道，构成该部分分配
const build = (a, b, c) => {
  const list = []
  if (a > 0) list.push({ method: '2C2P', amount: round2(a) })
  if (b > 0) list.push({ method: 'WALLET', amount: round2(b) })
  if (c > 0) list.push({ method: 'OFFLINE', amount: round2(c) })
  return list
}

const submit = async () => {
  submitting.value = true
  try {
    const rentSplit = build(form.rent2c2p, form.rentWallet, form.rentOffline)
    const depositSplit = build(form.deposit2c2p, form.depositWallet, form.depositOffline)
    // TODO: api.paySplit({ orderNo: current.value?.orderNo, ... })
    // 各渠道合计即调整后的租金 / 押金；记录按「订单拆分」形态沉淀，并记录改价前/后快照
    const newRent = rentSum.value
    const newDeposit = depositSum.value
    // 改价前快照：已存在的拆分原样记录；若从未拆分，回退为原支付渠道的默认单渠道分配
    const prevSplit = current.value?.paymentSplit || {}
    const prevChannel = current.value?.payChannel
    const beforeRentFee = round2(current.value.rentFee)
    const beforeDeposit = round2(current.value.deposit)
    const prevRentSplit = (prevSplit.rentSplit || []).map((c) => ({ ...c }))
    const prevDepositSplit = (prevSplit.depositSplit || []).map((c) => ({ ...c }))
    if (!prevRentSplit.length && beforeRentFee > 0 && prevChannel) {
      prevRentSplit.push({ method: prevChannel, amount: beforeRentFee })
    }
    if (!prevDepositSplit.length && beforeDeposit > 0 && prevChannel) {
      prevDepositSplit.push({ method: prevChannel, amount: beforeDeposit })
    }
    const audit = {
      splitNo: `CF${Date.now()}`,
      operator: 'op_admin',
      createTime: now(),
      reason: form.reason,
      before: {
        rentFee: beforeRentFee,
        deposit: beforeDeposit,
        rentSplit: prevRentSplit,
        depositSplit: prevDepositSplit,
      },
      after: {
        rentFee: newRent,
        deposit: newDeposit,
        rentSplit,
        depositSplit,
      },
    }
    visible.value = false
    emit('success', {
      orderNo: current.value?.orderNo,
      newRent,
      newDeposit,
      rentSplit,
      depositSplit,
      audit,
    })
  } finally {
    submitting.value = false
  }
}

const handleOk = async () => {
  // 拆分即改价：不做「各渠道之和 = 原金额」的强制校验；
  // 各渠道金额录入框已受 min=0 约束，允许整体调整为 0（如免租/免押），不拦截
  if (rentSum.value < 0) {
    message.error('租金拆分金额不能为负')
    return
  }
  if (depositSum.value < 0) {
    message.error('押金拆分金额不能为负')
    return
  }
  // 二次确认：提交后订单金额按各渠道合计更新
  Modal.confirm({
    title: '确认改价',
    content: `原租金 ${getCurrencySymbol()} ${fmt(rentPart.value)}、原押金 ${getCurrencySymbol()} ${fmt(depositPart.value)}；改价后租金 ${getCurrencySymbol()} ${fmt(rentSum.value)}、押金 ${getCurrencySymbol()} ${fmt(depositSum.value)}，并按填写渠道拆分入账。`,
    onOk: submit,
  })
}

defineExpose({ open })
</script>

<style scoped>
.mb-2 {
  margin-bottom: 8px;
}
.mt-2 {
  margin-top: 8px;
}
.my-2 {
  margin: 8px 0;
}
</style>
