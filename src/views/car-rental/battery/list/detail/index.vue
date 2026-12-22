<template>
  <div class="page-detail p-5">
    <!-- 电池信息 -->
    <a-card title="电池信息">
      <a-descriptions :column="5">
        <a-descriptions-item label="电池型号">{{
          detailData?.modelName || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="电池编号">{{
          detailData?.batteryNo || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="运营状态">
          <a-tag :color="statusColor[detailData?.status]">{{
            detailData?.statusText || '-'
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
          v-if="detailData?.status === 2 && detailData?.orderNo"
          label="关联订单"
        >
          <a @click="goOrderDetail">{{ detailData?.orderNo }}</a>
        </a-descriptions-item>
      </a-descriptions>
    </a-card>

    <!-- 电池状态 -->
    <a-card title="电池状态" style="margin-top: 16px">
      <template #extra>
        <span class="last-location-time"
          >最后信号时间：{{ detailData?.lastSignalTime || '-' }}</span
        >
      </template>
      <a-descriptions :column="5">
        <a-descriptions-item label="在线状态">
          <a-tag :color="onlineStatusColor[detailData?.onlineStatus]">{{
            detailData?.onlineStatus === 1 ? '在线' : '离线'
          }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="电量">{{
          detailData?.batteryLevel || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="电压">{{
          detailData?.ratedVoltage || '-'
        }}</a-descriptions-item>
        <a-descriptions-item label="温度">{{ detailData?.temperature ?? '-' }}</a-descriptions-item>
        <a-descriptions-item label="放电状态">
          <a-tag :color="dischargeStatus === 'allow' ? 'green' : 'red'">
            {{ dischargeStatus === 'allow' ? '允许放电' : '禁止放电' }}
          </a-tag>
          <a-button type="link" size="small" @click="toggleDischarge">
            {{ dischargeStatus === 'allow' ? '禁止放电' : '允许放电' }}
          </a-button>
        </a-descriptions-item>
      </a-descriptions>
    </a-card>

    <!-- 电池轨迹 -->
    <a-card title="电池轨迹" style="margin-top: 16px">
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
    <a-modal
      :open="bindVisible"
      title="绑定用户"
      width="600px"
      @ok="handleBindOk"
      @cancel="handleBindCancel"
    >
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
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import dayjs from 'dayjs'
import { message, Modal } from 'ant-design-vue'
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
  router.push({
    name: 'car-rental-order-detail',
    query: { orderNo: detailData.value.orderNo },
  })
}

const mockData = reactive({
  id: 1,
  batteryNo: 'BAT-2024-0001',
  modelName: 'YD-BAT-001',
  shopName: '雅迪中心店',
  boundUser: 'user001',
  userPhone: '+86 13571893628',
  userEmail: 'user001@example.com',
  orderNo: 'BAT202608130003',
  onlineStatus: 1,
  status: 2,
  statusText: '租用中',
  sort: 1,
  createTime: '2026-05-20 10:30:00',
  updateTime: '2026-08-04 09:15:30',
  batteryType: '-',
  ratedCapacity: '-',
  ratedVoltage: '-',
  batteryLevel: '0%',
  dischargeStatus: 'allow',
  batteryStatus: '未知',
  chargeStatus: '未知',
  cycleCount: '-',
  temperature: '-',
  lastSignalTime: '2026-08-04 09:20:00',
})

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

const detailData = computed(() => {
  // 原型仅一份 mock 数据：自订单列表跳入时参数为电池编号（非数字），同样展示 mock
  // TODO: 接入接口后按 id / 电池编号查询
  const id = Number(route.params.id)
  return Number.isNaN(id) || id === 1 ? mockData : {}
})

// 关联用户的联系方式：手机号 / 邮箱，用「 / 」连接，空值忽略
const userContactText = computed(() =>
  [detailData.value?.userPhone, detailData.value?.userEmail].filter(Boolean).join(' / '),
)

const dischargeStatus = ref(mockData.dischargeStatus)

const toggleDischarge = () => {
  const next = dischargeStatus.value === 'allow' ? 'forbid' : 'allow'
  Modal.confirm({
    title: next === 'forbid' ? '禁止放电' : '允许放电',
    content: next === 'forbid' ? '禁止后设备将无法放电' : '允许后设备可正常放电',
    onOk: () => {
      dischargeStatus.value = next
    },
  })
}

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
      console.log('绑定', { ...bindForm, batteryId: detailData.value?.id })
      bindVisible.value = false
      message.success('绑定成功')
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
    content: '确认将该电池与用户解绑？解绑后将变为空闲电池，可重新绑定用户',
    onOk: () => {
      // 解绑操作（实际应调用接口）
      console.log('解绑', detailData.value)
      message.success('解绑成功')
    },
  })
}
</script>

<style scoped>
.page-detail {
  min-height: 100%;
}

.ml-1 {
  margin-left: 4px;
}

.ml-gap {
  margin-left: 10px;
}

.last-location-time {
  color: rgba(0, 0, 0, 0.45);
  font-size: 14px;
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

.map-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 240px;
  background: #f5f5f5;
  border-radius: 6px;
  color: #999;
}

.map-icon {
  font-size: 48px;
  margin-bottom: 8px;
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
