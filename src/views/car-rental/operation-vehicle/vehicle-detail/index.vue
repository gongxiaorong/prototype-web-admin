<template>
  <div class="page-detail p-5">
    <!-- 车辆信息 -->
    <a-card title="车辆信息">
      <template #extra>
        <a-space>
          <a-button type="primary" @click="handleViewLog">查看日志</a-button>
          <a-button type="primary">车辆二维码</a-button>
        </a-space>
      </template>
      <a-descriptions :column="5">
        <a-descriptions-item label="车型">{{ detailData?.modelName || '-' }}</a-descriptions-item>
        <a-descriptions-item label="车架号">{{ detailData?.vin || '-' }}</a-descriptions-item>
        <a-descriptions-item label="中控编号">{{
          detailData?.controllerNo || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="车牌号">{{ detailData?.plateNo || '-' }}</a-descriptions-item>
        <a-descriptions-item label="颜色">{{ detailData?.color || '-' }}</a-descriptions-item>
        <a-descriptions-item label="电机编号">{{ detailData?.motorNo || '-' }}</a-descriptions-item>
        <a-descriptions-item label="中控类型">{{
          detailData?.controllerType || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="中控版本">{{
          detailData?.controllerVersion || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="控制器版本">{{
          detailData?.controlVersion || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="仪表版本">{{
          detailData?.meterVersion || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="蓝牙Mac地址">{{
          detailData?.bluetoothMac || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="运营状态">
          <a-tag :color="statusColor[detailData?.operationStatus]">{{
            detailData?.operationStatusText || '-'
          }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="关联用户">
          <template v-if="detailData?.boundUser && detailData?.boundUser !== '-'">
            <a @click="goUserDetail"
              >{{ detailData?.boundUser
              }}<template v-if="userContactText">（{{ userContactText }}）</template></a
            >
            <a class="ml-1" @click="handleUnbind">解绑</a>
          </template>
          <template v-else>
            <a @click="handleBind">绑定</a>
          </template>
        </a-descriptions-item>
        <a-descriptions-item
          v-if="detailData?.operationStatus === 2 && detailData?.orderNo"
          label="关联订单"
        >
          <a @click="goOrderDetail">{{ detailData?.orderNo }}</a>
        </a-descriptions-item>
      </a-descriptions>
    </a-card>

    <!-- 车辆状态 -->
    <a-card title="车辆状态" style="margin-top: 16px">
      <template #extra>
        <span class="last-report-time">最后信号时间：{{ detailData?.lastReportTime || '-' }}</span>
      </template>
      <a-descriptions :column="5">
        <a-descriptions-item label="在线状态">
          <a-tag :color="onlineStatusColor[detailData?.onlineStatus]">
            {{ detailData?.onlineStatus === 1 ? '在线' : '离线' }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="休眠状态">{{
          detailData?.sleepStatus || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="蓝牙状态">{{
          detailData?.bluetoothStatus || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="通电状态">{{
          detailData?.powerStatus || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="电池状态">
          {{ detailData?.batteryStatus || '-' }}
          <a-tag v-if="detailData?.batteryStatus === '未知'" color="orange" class="ml-gap"
            >关锁</a-tag
          >
        </a-descriptions-item>
        <a-descriptions-item label="电池电量"
          >主 {{ detailData?.batteryMainLevel || '0%' }} 副
          {{ detailData?.batterySubLevel || '0%' }}</a-descriptions-item
        >
        <a-descriptions-item label="电机状态">
          <a-tag :color="motorStatusColor[motorStatus]">{{ motorStatusText }}</a-tag>
          <template v-if="motorStatus === 0">
            <a @click="handleLockMotor">锁定</a>
          </template>
          <template v-else>
            <a @click="handleUnlockMotor">解锁</a>
          </template>
        </a-descriptions-item>
        <a-descriptions-item label="卫星数量">{{
          detailData?.satelliteCount ?? '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="GSM信号">{{
          detailData?.gsmSignal || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="骑行状态">{{
          detailData?.ridingStatus || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="运动状态">{{
          detailData?.motionStatus || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="车载状态">
          {{ detailData?.onboardStatus || '-' }}
          <a-tag v-if="detailData?.onboardStatus === '未知'" color="orange" class="ml-gap"
            >关锁</a-tag
          >
        </a-descriptions-item>
        <a-descriptions-item label="座垫锁状态">
          {{ detailData?.seatLockStatus || '-' }}
          <a-tag v-if="detailData?.seatLockStatus === '未知'" color="orange" class="ml-gap"
            >关锁</a-tag
          >
        </a-descriptions-item>
        <a-descriptions-item label="轮毂锁状态">
          {{ detailData?.wheelLockStatus || '-' }}
          <a-tag v-if="detailData?.wheelLockStatus === '未知'" color="orange" class="ml-gap"
            >关锁</a-tag
          >
        </a-descriptions-item>
        <a-descriptions-item label="转把状态">
          {{ detailData?.throttleStatus || '-' }}
          <a-tag v-if="detailData?.throttleStatus === '未知'" color="orange" class="ml-gap"
            >关锁</a-tag
          >
        </a-descriptions-item>
      </a-descriptions>
    </a-card>

    <!-- 车辆轨迹 -->
    <a-card title="车辆轨迹" style="margin-top: 16px">
      <a-form layout="inline" class="track-time-form" style="margin-bottom: 12px">
        <a-form-item label="选择时间">
          <a-range-picker
            v-model:value="trackTimeRange"
            class="track-time-picker"
            show-time
            :allow-clear="false"
            format="YYYY-MM-DD HH:mm:ss"
          >
            <template #suffixIcon>
              <calendar-outlined />
            </template>
          </a-range-picker>
        </a-form-item>
      </a-form>

      <div class="track-slider-wrap">
        <a-button type="primary" shape="circle" size="small" class="play-btn">
          <template #icon>
            <caret-right-outlined />
          </template>
        </a-button>
        <a-slider v-model:value="sliderValue" :step="null" />
      </div>

      <div class="map-placeholder">
        <environment-outlined class="map-icon" />
        <span>地图区域</span>
      </div>
    </a-card>

    <!-- 绑定用户弹窗 -->
    <a-modal :open="bindVisible" title="绑定用户" @ok="handleBindOk" @cancel="handleBindCancel">
      <a-form ref="bindFormRef" :model="bindForm" :rules="bindRules" layout="vertical">
        <a-form-item label="绑定方式" name="bindType">
          <a-select
            v-model:value="bindForm.bindType"
            placeholder="请选择绑定方式"
            @change="handleBindTypeChange"
          >
            <a-select-option value="account">账号</a-select-option>
            <a-select-option value="phone">手机号</a-select-option>
            <a-select-option value="email">邮箱</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item v-if="bindForm.bindType === 'account'" label="账号" name="account">
          <a-input v-model:value="bindForm.account" placeholder="请输入账号" />
        </a-form-item>
        <a-form-item v-if="bindForm.bindType === 'phone'" label="手机号" name="phone">
          <a-input-group compact>
            <a-select v-model:value="bindForm.areaCode" style="width: 96px">
              <a-select-option value="+86">+86</a-select-option>
              <a-select-option value="+852">+852</a-select-option>
              <a-select-option value="+853">+853</a-select-option>
              <a-select-option value="+886">+886</a-select-option>
            </a-select>
            <a-input
              v-model:value="bindForm.phone"
              style="width: calc(100% - 96px)"
              placeholder="请输入手机号"
            />
          </a-input-group>
        </a-form-item>
        <a-form-item v-if="bindForm.bindType === 'email'" label="邮箱" name="email">
          <a-input v-model:value="bindForm.email" placeholder="请输入邮箱" />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 查看日志弹窗 -->
    <a-modal
      :open="logVisible"
      title="查看日志"
      width="720px"
      :footer="null"
      @cancel="logVisible = false"
    >
      <a-table :columns="logColumns" :data-source="logData" :pagination="false" size="small" />
    </a-modal>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import dayjs from 'dayjs'
import { Modal } from 'ant-design-vue'
import { CalendarOutlined, CaretRightOutlined, EnvironmentOutlined } from '@ant-design/icons-vue'

const route = useRoute()
const router = useRouter()

// 跳转用户详情：绑定用户为可点击的蓝色链接
const goUserDetail = () => {
  if (!detailData.value?.boundUser) return
  router.push({ name: 'car-rental-user-detail', query: { account: detailData.value.boundUser } })
}

// 跳转关联订单详情
const goOrderDetail = () => {
  if (!detailData.value?.orderNo) return
  router.push({ name: 'car-rental-order-detail', query: { orderNo: detailData.value.orderNo } })
}

const mockData = reactive({
  id: 1,
  vin: '12345678900987654321...',
  motorNo: 'DJ-2025-0001',
  controllerType: 'Yadea TCP',
  controllerNo: '1234567890...',
  controllerVersion: '-',
  controlVersion: '-',
  meterVersion: '-',
  bluetoothMac: '-',
  plateNo: 'B 1234 XYZ',
  color: '珍珠白',
  onlineStatus: 1,
  modelName: 'Top车型',
  boundUser: 'user001',
  userPhone: '+86 13571893628',
  userEmail: 'user001@example.com',
  orderNo: 'YD202608130001',
  operationStatus: 2,
  operationStatusText: '租用中',
  sleepStatus: '未知',
  bluetoothStatus: '未知',
  powerStatus: '未知',
  batteryStatus: '未知',
  batteryMainLevel: '0%',
  batterySubLevel: '0%',
  satelliteCount: '-',
  gsmSignal: '-',
  ridingStatus: '未知',
  motionStatus: '未知',
  onboardStatus: '未知',
  seatLockStatus: '未知',
  wheelLockStatus: '未知',
  throttleStatus: '未知',
  lastReportTime: '2025-08-11 08:35:34',
})

const detailData = computed(() => {
  // 原型仅一份 mock 数据：自订单列表跳入时参数为车架号（非数字），同样展示 mock
  // TODO: 接入接口后按 id / 车架号查询
  const id = Number(route.params.id)
  return Number.isNaN(id) || id === 1 ? mockData : {}
})

// 关联用户的联系方式：手机号 / 邮箱，用「 / 」连接，空值忽略
const userContactText = computed(() =>
  [detailData.value?.userPhone, detailData.value?.userEmail].filter(Boolean).join(' / '),
)

// 运营状态：0-空闲 1-占用中 2-租用中 3-已买断
const statusColor = {
  0: 'green',
  1: 'blue',
  2: 'red',
  3: 'default',
}

// 在线状态：0-离线 1-在线
const onlineStatusColor = {
  0: 'red',
  1: 'green',
}

// 电机状态：0-未锁 1-已锁
const motorStatusColor = {
  0: 'green',
  1: 'red',
}

// 电机状态：0-未锁 1-已锁
const motorStatus = ref(0)
const motorStatusText = ref('未锁')

const bindVisible = ref(false)
const bindForm = reactive({
  bindType: undefined,
  areaCode: '+86',
  account: '',
  phone: '',
  email: '',
})
const bindFormRef = ref()

const bindRules = {
  bindType: [{ required: true, message: '请选择绑定方式', trigger: 'change' }],
  account: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
  email: [{ required: true, message: '请输入邮箱', trigger: 'blur' }],
}

const handleBindTypeChange = () => {
  bindForm.account = ''
  bindForm.phone = ''
  bindForm.email = ''
  bindFormRef.value?.clearValidate(['account', 'phone', 'email'])
}

const handleBind = () => {
  bindForm.bindType = 'account'
  bindForm.areaCode = '+86'
  bindForm.account = ''
  bindForm.phone = ''
  bindForm.email = ''
  bindVisible.value = true
}

const handleBindOk = () => {
  bindFormRef.value
    ?.validate()
    .then(() => {
      // 绑定操作（实际应调用接口）
      console.log('绑定', { ...bindForm, vehicleId: detailData.value?.id })
      bindVisible.value = false
    })
    .catch(() => {})
}

const handleBindCancel = () => {
  bindVisible.value = false
}

const trackTimeRange = ref([dayjs('2026-08-20 00:00:00'), dayjs('2026-08-21 23:59:59')])

const sliderValue = ref(0)

const handleUnbind = () => {
  Modal.confirm({
    title: '解绑用户',
    content: '确认将该车辆与用户解绑？解绑后将变为空闲车辆，可重新绑定用户',
    onOk: () => {
      // 解绑操作（实际应调用接口）
      console.log('解绑', detailData.value)
    },
  })
}

// 查看日志
const logVisible = ref(false)
const handleViewLog = () => {
  logVisible.value = true
}

// 电机锁定/解锁
const handleLockMotor = () => {
  Modal.confirm({
    title: '锁电机',
    content: '电机锁定后车辆将无法骑行',
    onOk: () => {
      motorStatus.value = 1
      motorStatusText.value = '已锁'
    },
  })
}

const handleUnlockMotor = () => {
  Modal.confirm({
    title: '解锁电机',
    content: '电机解锁后车辆将恢复骑行',
    onOk: () => {
      motorStatus.value = 0
      motorStatusText.value = '未锁'
    },
  })
}

const logColumns = [
  { title: '操作时间', dataIndex: 'time', key: 'time' },
  { title: '操作类型', dataIndex: 'type', key: 'type' },
  { title: '操作账号', dataIndex: 'operator', key: 'operator' },
  { title: '操作内容', dataIndex: 'content', key: 'content' },
]

const logData = [
  {
    key: 1,
    time: '2026-08-04 09:15:30',
    type: '绑定',
    operator: 'admin',
    content: '绑定用户 user001',
  },
  {
    key: 2,
    time: '2026-08-03 14:22:10',
    type: '解绑',
    operator: 'admin',
    content: '解绑用户 user000',
  },
  { key: 3, time: '2026-08-01 10:05:48', type: '编辑', operator: 'admin', content: '修改车型信息' },
]
</script>

<style scoped>
.page-detail {
  min-height: 100%;
}

.last-report-time {
  color: #666;
  font-size: 14px;
}

.ml-1 {
  margin-left: 4px;
}

.ml-gap {
  margin-left: 10px;
}

.map-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 320px;
  background: #f0f0f0;
  border-radius: 4px;
  color: #999;
  font-size: 14px;
}

.map-icon {
  font-size: 48px;
  margin-bottom: 8px;
}

.track-slider-wrap {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.track-slider-wrap .play-btn {
  flex-shrink: 0;
  margin-right: 12px;
}

.track-slider-wrap .ant-slider {
  flex: 1;
}

/* 时间选择框：浅灰圆角边框，去除蓝色高亮与清除叉号 */
.track-time-picker.ant-picker {
  border-color: #d9d9d9;
  border-radius: 6px;
  width: 420px;
}

.track-time-picker.ant-picker:hover,
.track-time-picker.ant-picker-focused,
.track-time-picker.ant-picker.ant-picker-focused {
  border-color: #d9d9d9;
  box-shadow: none;
}

.track-time-picker.ant-picker .ant-picker-clear {
  display: none;
}

.track-time-picker.ant-picker .ant-picker-suffix .anticon {
  color: rgba(0, 0, 0, 0.45);
}
</style>
