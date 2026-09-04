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
            <a-descriptions-item label="账号">{{ userInfo.account || '-' }}</a-descriptions-item>
            <a-descriptions-item label="手机号">{{ userInfo.phone || '-' }}</a-descriptions-item>
            <a-descriptions-item label="邮箱">{{ userInfo.email || '-' }}</a-descriptions-item>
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
              wallet.totalBalance != null ? `Rp ${wallet.totalBalance}` : '-'
            }}</a-descriptions-item>
            <a-descriptions-item label="可用余额">{{
              wallet.availableBalance != null ? `Rp ${wallet.availableBalance}` : '-'
            }}</a-descriptions-item>
            <a-descriptions-item label="充值余额">
              <span>Rp {{ wallet.rechargeBalance ?? '-' }}</span>
              <a-button size="small" type="link" @click="openLedger('recharge')">流水</a-button>
              <a-button size="small" type="link" @click="openWithdraw">手动提现</a-button>
              <a-button size="small" type="link" @click="openWithdrawRecord">提现记录</a-button>
            </a-descriptions-item>
            <a-descriptions-item label="充值冻结">{{
              wallet.frozenRecharge != null ? `Rp ${wallet.frozenRecharge}` : '-'
            }}</a-descriptions-item>
            <a-descriptions-item label="赠送余额">
              <span>Rp {{ wallet.giftBalance ?? '-' }}</span>
              <a-button size="small" type="link" @click="openLedger('gift')">流水</a-button>
              <a-button size="small" type="link" @click="openAdjust">调账</a-button>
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
              <a v-if="record.orderNo && record.orderNo !== '-'">{{ record.orderNo }}</a>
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
    <withdraw-record-modal ref="withdrawRecordRef" @balance-change="handleBalanceChange" />
    <wallet-adjust ref="adjustRef" />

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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Modal, message } from 'ant-design-vue'
import LedgerModal from '../wallet/ledger/modal.vue'
import WithdrawRecordModal from '../wallet/withdraw-record/modal.vue'
import WalletAdjust from '../wallet/adjust/modal.vue'

const route = useRoute()
const router = useRouter()

// 跳转：按订单类型跳转到对应的订单详情（三类型路由不同，均以 ?orderNo= 定位）
const orderDetailRouteName = {
  VEHICLE: 'car-rental-order-detail',
  BATTERY: 'car-rental-order-battery-detail',
  PACKAGE: 'car-rental-order-package-detail',
}
const goOrderDetail = (record) => {
  const name = orderDetailRouteName[record.orderType]
  if (!name) {
    Modal.warning({ title: '提示', content: '未知订单类型，无法跳转' })
    return
  }
  router.push({ name, query: { orderNo: record.orderNo } })
}

// 跳转车辆详情
const goVehicleDetail = (record) => {
  router.push({ name: 'car-rental-vehicle-detail', query: { id: record.frameNo } })
}

// 跳转电池详情
const goBatteryDetail = (record) => {
  router.push({ name: 'car-rental-battery-info-detail', query: { id: record.batteryNo } })
}

// TODO: 接口接入 - 用户详情
const userInfo = reactive({
  userId: '55',
  account: route.query.account || 'V012306151225219297',
  phone: '81390946647',
  email: 'tzh08261@163.com',
  status: 'NORMAL',
  registerTime: '2026-06-15 12:29:21',
  storeName: '成都测试店',
  bindVehicleCount: 4,
})

// 钱包概览（香港钱包：充值余额 / 赠送余额 / 双冻结 / 可用余额）
const wallet = reactive({
  rechargeBalance: 50000,
  giftBalance: 2000,
  frozenRecharge: 20000,
  frozenGift: 0,
  availableBalance: 32000,
  totalBalance: 52000,
})

const ledgerRef = ref()
const withdrawRecordRef = ref()
const adjustRef = ref()

const openLedger = (type) => {
  ledgerRef.value?.open(userInfo.account, type)
}
const openWithdrawRecord = () => {
  withdrawRecordRef.value?.open(userInfo.account, wallet.rechargeBalance)
}
const openWithdraw = () => {
  withdrawRecordRef.value?.openManualWithdraw(wallet.rechargeBalance)
}
const handleBalanceChange = (newRecharge) => {
  wallet.rechargeBalance = newRecharge
  wallet.totalBalance = wallet.rechargeBalance + wallet.giftBalance
  wallet.availableBalance = wallet.totalBalance - wallet.frozenRecharge - wallet.frozenGift
}
const openAdjust = () => {
  adjustRef.value?.open(wallet)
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
