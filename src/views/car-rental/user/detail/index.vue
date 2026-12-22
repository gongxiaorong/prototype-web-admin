<template>
  <div class="page-list p-5">
    <!-- 区块一：用户信息 + 用户钱包（并排一行） -->
    <a-row :gutter="16" class="mb-4">
      <a-col :span="12">
        <a-card title="用户信息">
          <a-descriptions :column="2" size="small">
            <a-descriptions-item label="所属门店">{{
              userInfo.storeName || '-'
            }}</a-descriptions-item>
            <a-descriptions-item label="账号">
              <span>{{ userInfo.account || '-' }}</span>
              <a-space :size="8" style="margin-left: 8px">
                <a @click="handleResetPassword">重置密码</a>
              </a-space>
            </a-descriptions-item>
            <a-descriptions-item label="手机号">
              <span>{{ userInfo.phone ? `${userInfo.areaCode} ${userInfo.phone}` : '-' }}</span>
              <a-space :size="8" style="margin-left: 8px">
                <template v-if="userInfo.phone">
                  <a @click="openContactModal('phone', 'edit')">修改</a>
                  <a style="color: #ff4d4f" @click="handleUnbindContact('phone')">解绑</a>
                </template>
                <a v-else @click="openContactModal('phone', 'bind')">绑定</a>
              </a-space>
            </a-descriptions-item>
            <a-descriptions-item label="邮箱">
              <span>{{ userInfo.email || '-' }}</span>
              <a-space :size="8" style="margin-left: 8px">
                <template v-if="userInfo.email">
                  <a @click="openContactModal('email', 'edit')">修改</a>
                  <a style="color: #ff4d4f" @click="handleUnbindContact('email')">解绑</a>
                </template>
                <a v-else @click="openContactModal('email', 'bind')">绑定</a>
              </a-space>
            </a-descriptions-item>
            <a-descriptions-item label="状态">
              <a-tag :color="userInfo.status === 'NORMAL' ? 'green' : 'red'">
                {{ userInfo.status === 'NORMAL' ? '正常' : '注销' }}
              </a-tag>
            </a-descriptions-item>
            <a-descriptions-item label="注册时间">{{
              userInfo.registerTime || '-'
            }}</a-descriptions-item>
          </a-descriptions>
        </a-card>
      </a-col>
      <a-col :span="12">
        <a-card title="用户钱包">
          <a-descriptions :column="2" size="small">
            <a-descriptions-item label="总余额">{{
              `Rp ${totalBalance}`
            }}</a-descriptions-item>
            <a-descriptions-item label="可用余额">{{
              `Rp ${availableBalance}`
            }}</a-descriptions-item>
            <a-descriptions-item label="充值余额">
              <span>Rp {{ wallet.rechargeBalance ?? '-' }}</span>
              <a-button size="small" type="link" @click="openLedger('recharge')">流水</a-button>
            </a-descriptions-item>
            <a-descriptions-item label="充值冻结">{{
              wallet.frozenRecharge != null ? `Rp ${wallet.frozenRecharge}` : '-'
            }}</a-descriptions-item>
            <a-descriptions-item label="赠送余额">
              <span>Rp {{ wallet.giftBalance ?? '-' }}</span>
              <a-button size="small" type="link" @click="openLedger('gift')">流水</a-button>
              <a-button size="small" type="link" @click="openEdit">编辑</a-button>
            </a-descriptions-item>
            <a-descriptions-item label="赠送冻结">{{
              wallet.frozenGift != null ? `Rp ${wallet.frozenGift}` : '-'
            }}</a-descriptions-item>
          </a-descriptions>
        </a-card>
      </a-col>
    </a-row>

    <!-- 区块二：车辆与电池 -->
    <a-card :tab-list="tabListNoTitle" :active-tab-key="noTitleKey" @tab-change="onTabChange">
      <!-- 车辆 -->
      <div v-if="noTitleKey === 'vehicle'">
        <div class="mb-3 flex justify-end">
          <a-button type="primary" @click="handleBind('vehicle')">绑定车辆</a-button>
        </div>
        <a-table
          :columns="vehicleColumns"
          :data-source="vehicleList"
          :loading="vehicleLoading"
          :pagination="vehiclePagination"
          :scroll="{ x: 600 }"
          row-key="frameNo"
          @change="handleVehicleTableChange"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'frameNo'">
              <a @click="goVehicleDetail(record)">{{ record.frameNo }}</a>
            </template>
            <template v-else-if="column.key === 'orderNo'">
              <a
                v-if="
                  record.useType !== 'SHARE' && record.orderNo && record.orderNo !== '-'
                "
                >{{ record.orderNo }}</a
              >
              <template v-else>-</template>
            </template>
            <template v-else-if="column.key === 'useType'">
              <a-tag :color="record.useType === 'BIND' ? 'blue' : 'orange'">
                {{ record.useType === 'BIND' ? '绑定' : '分享' }}
              </a-tag>
            </template>
            <template v-else-if="column.key === 'action'">
              <a
                v-if="record.useType === 'BIND' && (!record.orderNo || record.orderNo === '-')"
                @click="handleUnbind('vehicle', record)"
                >解绑</a
              >
              <template v-else>-</template>
            </template>
          </template>
        </a-table>
      </div>

      <!-- 电池 -->
      <div v-else-if="noTitleKey === 'battery'">
        <div class="mb-3 flex justify-end">
          <a-button type="primary" @click="handleBind('battery')">绑定电池</a-button>
        </div>
        <a-table
          :columns="batteryColumns"
          :data-source="batteryList"
          :loading="batteryLoading"
          :pagination="batteryPagination"
          :scroll="{ x: 600 }"
          row-key="batteryNo"
          @change="handleBatteryTableChange"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'batteryNo'">
              <a @click="goBatteryDetail(record)">{{ record.batteryNo }}</a>
            </template>
            <template v-else-if="column.key === 'orderNo'">
              <a v-if="record.orderNo && record.orderNo !== '-'">{{ record.orderNo }}</a>
              <template v-else>-</template>
            </template>
            <template v-else-if="column.key === 'action'">
              <a
                v-if="record.bound && (!record.orderNo || record.orderNo === '-')"
                @click="handleUnbind('battery', record)"
                >解绑</a
              >
              <template v-else>-</template>
            </template>
          </template>
        </a-table>
      </div>

    </a-card>

    <!-- 钱包拆分弹窗 -->
    <ledger-modal ref="ledgerRef" />
    <wallet-adjust ref="editRef" />

    <!-- 绑定车辆 / 电池弹窗 -->
    <a-modal
      :open="bindVisible"
      :title="bindTarget?.type === 'vehicle' ? '绑定车辆' : '绑定电池'"
      @ok="handleBindOk"
      @cancel="handleBindCancel"
    >
      <a-form
        ref="bindFormRef"
        :model="bindForm"
        :rules="bindRules"
        layout="horizontal"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item
          :label="bindTarget?.type === 'vehicle' ? '车架号' : '电池编号'"
          name="deviceNo"
        >
          <a-input
            v-model:value="bindForm.deviceNo"
            :maxlength="bindTarget?.type === 'vehicle' ? 17 : 64"
            show-count
            :placeholder="bindTarget?.type === 'vehicle' ? '请输入车架号' : '请输入电池编号'"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 绑定 / 修改手机号、邮箱弹窗 -->
    <a-modal
      :open="contactVisible"
      :title="contactTitle"
      width="600px"
      @ok="handleContactOk"
      @cancel="contactVisible = false"
    >
      <a-form
        ref="contactFormRef"
        :model="contactForm"
        :rules="contactRules"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item :label="contactType === 'phone' ? '手机号' : '邮箱'" name="value">
          <a-input-group v-if="contactType === 'phone'" compact>
            <a-select v-model:value="contactForm.areaCode" style="width: 96px">
              <a-select-option v-for="code in countryCodeOptions" :key="code" :value="code">
                {{ code }}
              </a-select-option>
            </a-select>
            <a-input
              v-model:value="contactForm.value"
              style="width: calc(100% - 96px)"
              :maxlength="20"
              placeholder="请输入手机号"
            />
          </a-input-group>
          <a-input
            v-else
            v-model:value="contactForm.value"
            :maxlength="64"
            placeholder="请输入邮箱"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 重置密码成功：回显新密码 -->
    <a-modal
      :open="newPwdVisible"
      title="重置密码成功"
      width="480px"
      ok-text="知道了"
      :cancel-button-props="{ style: { display: 'none' } }"
      @ok="newPwdVisible = false"
      @cancel="newPwdVisible = false"
    >
      <div class="new-pwd-row">
        <span>新密码：</span>
        <span class="new-pwd-value">{{ newPassword }}</span>
      </div>
    </a-modal>


  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Modal, message } from 'ant-design-vue'
import LedgerModal from '../wallet/ledger/modal.vue'
import WalletAdjust from '../wallet/adjust/modal.vue'

const route = useRoute()
const router = useRouter()

// 跳转车辆详情
const goVehicleDetail = (record) => {
  router.push({ name: 'car-rental-basic-data-vehicle-model-detail', query: { id: record.frameNo } })
}

// 跳转电池详情
const goBatteryDetail = (record) => {
  router.push({ name: 'car-rental-device-battery-detail', query: { id: record.batteryNo } })
}

// TODO: 接口接入 - 用户详情
const userInfo = reactive({
  userId: '55',
  account: route.query.account || 'V012306151225219297',
  phone: '81390946647',
  areaCode: '+62',
  email: 'tzh08261@163.com',
  status: 'NORMAL',
  registerTime: '2026-06-15 12:29:21',
  storeName: '成都测试店',
  bindVehicleCount: 4,
})

// 钱包概览（香港钱包）
// 充值余额 / 赠送余额 = 各自可用部分（不含冻结）；冻结单独列示
// 可用余额 = 充值余额 + 赠送余额
// 总余额   = 可用余额 + 充值冻结 + 赠送冻结
const wallet = reactive({
  rechargeBalance: 30000, // 充值余额可用部分
  giftBalance: 2000, // 赠送余额可用部分
  frozenRecharge: 20000, // 充值余额冻结部分
  frozenGift: 0, // 赠送余额冻结部分
})
const availableBalance = computed(
  () => (wallet.rechargeBalance || 0) + (wallet.giftBalance || 0),
)
const totalBalance = computed(
  () =>
    availableBalance.value + (wallet.frozenRecharge || 0) + (wallet.frozenGift || 0),
)

const ledgerRef = ref()
const editRef = ref()

const openLedger = (type) => {
  ledgerRef.value?.open(userInfo.account, type)
}
const openEdit = () => {
  editRef.value?.open(wallet)
}

// 归属类型选项

const vehiclePagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const vehicleLoading = ref(false)

// 模拟车辆数据（按车架号倒序）
const mockVehicles = [
  {
    frameNo: 'VIN-0005',
    vehicleType: 'My Ebike5',
    orderNo: 'ORD20260815002',
    useType: 'SHARE',
  },
  {
    frameNo: 'VIN-0004',
    vehicleType: 'My Ebike1',
    orderNo: '-',
    useType: 'SHARE',
  },
  {
    frameNo: 'VIN-0003',
    vehicleType: 'My Ebike3',
    orderNo: 'ORD20260801001',
    useType: 'BIND',
  },
  {
    frameNo: 'VIN-0002',
    vehicleType: 'My Ebike3',
    orderNo: '-',
    useType: 'BIND',
  },
  {
    frameNo: 'VIN-0001',
    vehicleType: 'My Ebike1',
    orderNo: '-',
    useType: 'BIND',
  },
]

const vehicleList = ref([])

const vehicleColumns = [
  { title: '车型', dataIndex: 'vehicleType', key: 'vehicleType', width: 140 },
  { title: '车架号', dataIndex: 'frameNo', key: 'frameNo', width: 160 },
  { title: '关联订单', dataIndex: 'orderNo', key: 'orderNo', width: 180 },
  { title: '用车类型', dataIndex: 'useType', key: 'useType', width: 100 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' },
]

const fetchVehicles = async () => {
  vehicleLoading.value = true
  try {
    // TODO: api.getUserVehicles(route.query.account, vehiclePagination.value)
    vehicleList.value = mockVehicles
    vehiclePagination.value.total = mockVehicles.length
  } finally {
    vehicleLoading.value = false
  }
}

const handleVehicleTableChange = (pag) => {
  vehiclePagination.value.current = pag.current
  vehiclePagination.value.pageSize = pag.pageSize
  fetchVehicles()
}

// === 车辆与电池（card tab） ===
const noTitleKey = ref('vehicle')
const tabListNoTitle = [
  { key: 'vehicle', tab: '车辆列表' },
  { key: 'battery', tab: '电池列表' },
]
const onTabChange = (key) => {
  noTitleKey.value = key
}

const batteryList = ref([])
const batteryLoading = ref(false)
const batteryPagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const batteryColumns = [
  { title: '电池型号', dataIndex: 'batteryModel', key: 'batteryModel', width: 140 },
  { title: '电池编号', dataIndex: 'batteryNo', key: 'batteryNo', width: 160 },
  { title: '关联订单', dataIndex: 'orderNo', key: 'orderNo', width: 180 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' },
]

// 模拟电池数据（按编号倒序）
const mockBatteries = [
  { batteryModel: '48V20Ah', batteryNo: 'BT-005', orderNo: 'ORD20260815002', bound: true },
  { batteryModel: '48V20Ah', batteryNo: 'BT-004', orderNo: '-', bound: false },
  { batteryModel: '36V15Ah', batteryNo: 'BT-003', orderNo: 'ORD20260801001', bound: true },
  { batteryModel: '36V15Ah', batteryNo: 'BT-002', orderNo: '-', bound: false },
  { batteryModel: '48V20Ah', batteryNo: 'BT-001', orderNo: '-', bound: true },
]

const fetchBatteries = async () => {
  batteryLoading.value = true
  try {
    // TODO: api.getUserBatteries(route.query.account, batteryPagination.value)
    batteryList.value = mockBatteries
    batteryPagination.value.total = mockBatteries.length
  } finally {
    batteryLoading.value = false
  }
}

const handleBatteryTableChange = (pag) => {
  batteryPagination.value.current = pag.current
  batteryPagination.value.pageSize = pag.pageSize
  fetchBatteries()
}

// === 登录密码 / 手机号 / 邮箱 ===
const contactVisible = ref(false)
const contactType = ref('phone')
const contactMode = ref('bind')
const contactFormRef = ref()
const contactForm = reactive({
  areaCode: '+62',
  value: '',
})
const countryCodeOptions = ['+62', '+86', '+60', '+65', '+63', '+852']

const contactLabel = computed(() => (contactType.value === 'phone' ? '手机号' : '邮箱'))
const contactTitle = computed(
  () => `${contactMode.value === 'bind' ? '绑定' : '修改'}${contactLabel.value}`,
)

const contactRules = {
  value: [
    {
      required: true,
      trigger: 'blur',
      validator: (rule, value) => {
        const val = (value || '').trim()
        if (!val) return Promise.reject(`请输入${contactLabel.value}`)
        if (contactType.value === 'phone' && !/^\d{8,20}$/.test(val)) {
          return Promise.reject('请输入正确的手机号')
        }
        if (
          contactType.value === 'email' &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)
        ) {
          return Promise.reject('请输入正确的邮箱')
        }
        return Promise.resolve()
      },
    },
  ],
}

const newPwdVisible = ref(false)
const newPassword = ref('')
const handleResetPassword = () => {
  Modal.confirm({
    title: '重置密码',
    content: '确认重置该用户的登录密码？重置后原密码将失效，用户需使用新密码登录',
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      // TODO: api.resetUserPassword(userInfo.userId) 返回新密码
      newPassword.value = Math.random().toString(36).slice(-8)
      newPwdVisible.value = true
    },
  })
}

const openContactModal = (type, mode) => {
  contactType.value = type
  contactMode.value = mode
  contactForm.areaCode = userInfo.areaCode || '+62'
  contactForm.value = mode === 'edit' ? userInfo[type] || '' : ''
  contactVisible.value = true
  contactFormRef.value?.clearValidate()
}

const handleContactOk = () => {
  contactFormRef.value
    ?.validate()
    .then(() => {
      const type = contactType.value
      // TODO: api.updateUserContact({ userId: userInfo.userId, type, value: contactForm.value.trim() })
      if (type === 'phone') userInfo.areaCode = contactForm.areaCode
      userInfo[type] = contactForm.value.trim()
      contactVisible.value = false
      message.success(
        `已${contactMode.value === 'bind' ? '绑定' : '修改'}${contactLabel.value}`,
      )
    })
    .catch(() => {})
}

const handleUnbindContact = (type) => {
  const label = type === 'phone' ? '手机号' : '邮箱'
  Modal.confirm({
    title: `解绑${label}`,
    content: `确认解绑该用户的${label}？解绑后用户将无法使用${label}登录或接收通知`,
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      // TODO: api.unbindUserContact({ userId: userInfo.userId, type })
      userInfo[type] = ''
      message.success(`已解绑${label}`)
    },
  })
}

// === 绑定 / 解绑（车辆 / 电池） ===
const bindVisible = ref(false)
const bindTarget = ref(null)
const bindFormRef = ref()
const bindForm = reactive({
  deviceNo: '',
})

const bindRules = {
  deviceNo: [
    {
      required: true,
      trigger: 'blur',
      validator: (rule, value) => {
        if (value) return Promise.resolve()
        return Promise.reject(
          bindTarget.value?.type === 'vehicle' ? '请输入车架号' : '请输入电池编号',
        )
      },
    },
  ],
}

const handleBind = (type) => {
  bindTarget.value = { type }
  bindForm.deviceNo = ''
  bindVisible.value = true
}

const handleBindOk = () => {
  bindFormRef.value
    ?.validate()
    .then(() => {
      // TODO: api.bindDevice({ type: bindTarget.value.type, account: route.query.account, ...bindForm })
      console.log('绑定', {
        type: bindTarget.value.type,
        account: route.query.account,
        ...bindForm,
      })
      bindVisible.value = false
      const deviceName = bindTarget.value.type === 'vehicle' ? '车辆' : '电池'
      message.success(`已绑定${deviceName}`)
    })
    .catch(() => {})
}

const handleBindCancel = () => {
  bindVisible.value = false
}

const handleUnbind = (type, record) => {
  const deviceName = type === 'vehicle' ? '车辆' : '电池'
  Modal.confirm({
    title: `解绑${deviceName}`,
    content: `确认将该${deviceName}与当前用户解绑？解绑后该${deviceName}将变为空闲，可重新绑定${deviceName}`,
    onOk: () => {
      // TODO: api.unbindDevice({ type, id: record?.id })
      console.log('解绑', { type, id: record?.id })
      message.success(`已解绑${deviceName}`)
    },
  })
}



onMounted(() => {
  // TODO: api.getUserDetail(route.query.account)
  // if (!account) return
  fetchVehicles()
  fetchBatteries()
})
</script>

<style scoped>
.new-pwd-row {
  font-size: 14px;
  color: rgba(0, 0, 0, 0.85);
}
.new-pwd-value {
  font-weight: 600;
  font-size: 16px;
  letter-spacing: 1px;
}
</style>
