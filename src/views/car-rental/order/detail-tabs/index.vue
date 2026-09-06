<template>
  <a-card
    class="mb-4"
    :tab-list="tabList"
    :active-tab-key="activeKey"
    @tab-change="(key) => (activeKey = key)"
  >
    <!-- 用户信息：账号信息 + C 端下单提交的实名信息 + 补充资料 -->
    <template v-if="activeKey === 'user'">
      <a-descriptions title="账号信息" :column="3">
        <a-descriptions-item label="账号">{{ orderDetail.account || '-' }}</a-descriptions-item>
        <a-descriptions-item label="手机号">{{ orderDetail.phone || '-' }}</a-descriptions-item>
        <a-descriptions-item label="邮箱">{{ orderDetail.email || '-' }}</a-descriptions-item>
      </a-descriptions>

      <a-descriptions title="实名信息" :column="3">
        <a-descriptions-item label="姓名">{{
          orderDetail.realNameInfo?.name || '—'
        }}</a-descriptions-item>
        <a-descriptions-item label="身份证">{{
          orderDetail.realNameInfo?.idNo || '—'
        }}</a-descriptions-item>
        <a-descriptions-item label="驾驶证">{{
          orderDetail.realNameInfo?.driverNo || '—'
        }}</a-descriptions-item>
        <a-descriptions-item label="身份证照片">
          <template v-if="(orderDetail.realNameInfo?.idPhotos || []).length">
            <a-image
              v-for="p in orderDetail.realNameInfo.idPhotos"
              :key="p.id"
              :width="80"
              :src="p.url"
              style="margin-right: 8px"
            />
          </template>
          <span v-else>—</span>
        </a-descriptions-item>
        <a-descriptions-item label="驾驶证照片">
          <template v-if="(orderDetail.realNameInfo?.driverPhotos || []).length">
            <a-image
              v-for="p in orderDetail.realNameInfo.driverPhotos"
              :key="p.id"
              :width="80"
              :src="p.url"
              style="margin-right: 8px"
            />
          </template>
          <span v-else>—</span>
        </a-descriptions-item>
      </a-descriptions>

      <a-descriptions title="补充资料" :column="1" size="small"> </a-descriptions>
    </template>

    <!-- 车辆 / 电池 轨迹：公用同一套时间轴与设备列表，按当前 tab 切换数据源 -->
    <template v-else>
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
        <a-form-item>
          <a-radio-group v-model:value="trackQuickRange" button-style="solid">
            <a-radio-button value="all">全部轨迹</a-radio-button>
            <a-radio-button value="7">近7天</a-radio-button>
            <a-radio-button value="15">近15天</a-radio-button>
            <a-radio-button value="30">近30天</a-radio-button>
          </a-radio-group>
        </a-form-item>
      </a-form>

      <div class="track-slider-wrap">
        <a-button type="primary" shape="circle" class="play-btn">
          <template #icon>
            <caret-right-outlined />
          </template>
        </a-button>
        <a-slider v-model:value="sliderValue" :step="null" />
      </div>

      <div class="track-body">
        <div class="track-map map-placeholder">
          <environment-outlined class="map-icon" />
          <span>地图区域</span>
        </div>
        <div class="track-device-panel">
          <!-- 已创建/待取用：设备尚未绑定；仅待取用显示与换绑入口一致的卡片项 -->
          <template
            v-if="orderDetail.orderStatus === 'CREATED' || orderDetail.orderStatus === 'READY'"
          >
            <div v-if="orderDetail.orderStatus === 'READY'" class="device-item">
              <div class="device-info">
                <span class="device-model">{{ modelLabel }}</span>
              </div>
              <a-space :size="4">
                <a-button type="primary" @click.stop="onAssign">{{ assignBtnText }}</a-button>
              </a-space>
            </div>
            <div v-else class="empty-tip">暂无{{ deviceName }}数据</div>
          </template>
          <!-- 其他状态：展示已绑定设备历史列表 -->
          <template v-else>
            <div v-for="group in currentGroups" :key="group.type" class="device-group">
              <div class="device-group-title">{{ group.title }}</div>
              <div
                v-for="item in group.list"
                :key="item.id"
                class="device-item"
                :class="{ active: item.id === activeDeviceId }"
                @click="activeDeviceId = item.id"
              >
                <div class="device-info">
                  <span class="device-model">{{ item.model }}</span>
                  <span class="device-sn">{{ item.sn }}</span>
                  <span v-if="item.bindTime" class="device-time">{{ item.bindTime }}</span>
                </div>
                <a-space :size="4">
                  <a-button
                    v-if="item.status === 'bound' && inUse"
                    type="primary"
                    @click.stop="onAssign"
                    >{{ replaceBtnText }}</a-button
                  >
                  <a-tag v-if="item.status !== 'bound'" color="orange">已解绑</a-tag>
                </a-space>
              </div>
            </div>
          </template>
        </div>
      </div>
    </template>
  </a-card>
</template>

<script setup>
import { ref, computed } from 'vue'
import dayjs from 'dayjs'
import { CalendarOutlined, CaretRightOutlined, EnvironmentOutlined } from '@ant-design/icons-vue'

const props = defineProps({
  orderDetail: { type: Object, required: true },
  showVehicle: { type: Boolean, default: false },
  showBattery: { type: Boolean, default: false },
})
const emit = defineEmits(['assignVehicle', 'assignBattery'])

// 合并 tab：用户信息始终显示，车辆/电池轨迹按订单类型控制
const activeKey = ref('user')
const tabList = computed(() => {
  const list = [{ key: 'user', tab: '用户信息' }]
  if (props.showVehicle) list.push({ key: 'vehicle', tab: '车辆轨迹' })
  if (props.showBattery) list.push({ key: 'battery', tab: '电池轨迹' })
  return list
})

// 轨迹：时间范围与回放（演示数据）
const trackTimeRange = ref([dayjs('2026-08-20 00:00:00'), dayjs('2026-08-21 23:59:59')])
const trackQuickRange = ref('all')
const sliderValue = ref(0)
const activeDeviceId = ref('v1')

const vehicleGroups = [
  {
    type: 'vehicle',
    title: '车辆',
    list: [
      {
        id: 'v1',
        model: '雅迪 T5',
        sn: 'VIN20260820001',
        status: 'bound',
        bindTime: '2026-08-22 09:00:00',
      },
      {
        id: 'v2',
        model: '雅迪 T5',
        sn: 'VIN20260715007',
        status: 'replaced',
        bindTime: '2026-07-15 10:00:00',
      },
    ],
  },
]
const batteryGroups = [
  {
    type: 'battery',
    title: '电池',
    list: [
      {
        id: 'b1',
        model: '天能 48V20Ah',
        sn: 'BAT20260820033',
        status: 'bound',
        bindTime: '2026-08-20 09:00:00',
      },
      {
        id: 'b2',
        model: '天能 48V20Ah',
        sn: 'BAT20260718015',
        status: 'replaced',
        bindTime: '2026-07-18 10:00:00',
      },
    ],
  },
]
const isBattery = computed(() => activeKey.value === 'battery')
const currentGroups = computed(() => (isBattery.value ? batteryGroups : vehicleGroups))
// 设备面板型号：显示订单已定的车型/电池型号（车辆订单 vehicleModel，套餐订单 carModel），无值展示 '-'
const modelLabel = computed(() =>
  isBattery.value
    ? props.orderDetail.batteryModel || '-'
    : props.orderDetail.vehicleModel || props.orderDetail.carModel || '-',
)
const deviceName = computed(() => (isBattery.value ? '电池' : '车辆'))
const assignBtnText = computed(() => (isBattery.value ? '绑定电池' : '绑定车辆'))
const replaceBtnText = computed(() => (isBattery.value ? '换绑电池' : '换绑车辆'))
const inUse = computed(() =>
  ['IN_USE', 'TO_RETURN', 'OVERDUE', 'BREACH'].includes(props.orderDetail.orderStatus),
)
const onAssign = () => {
  if (isBattery.value) emit('assignBattery')
  else emit('assignVehicle')
}
</script>

<style scoped>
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
.track-body {
  display: flex;
  gap: 16px;
  align-items: stretch;
}
.track-map {
  flex: 1;
  min-height: 360px;
}
.track-device-panel {
  width: 320px;
  flex-shrink: 0;
  border-left: 1px solid #f0f0f0;
  padding-left: 16px;
}
.device-group {
  margin-bottom: 16px;
}
.device-group-title {
  font-weight: 600;
  margin-bottom: 8px;
  color: rgba(0, 0, 0, 0.85);
}
.device-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border: 1px solid #f0f0f0;
  border-radius: 6px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s;
}
.device-item:hover {
  border-color: #91caff;
}
.device-item.active {
  border-color: #1677ff;
  background: #e6f4ff;
}
.device-info {
  display: flex;
  flex-direction: column;
}
.device-model {
  font-weight: 500;
  color: rgba(0, 0, 0, 0.85);
}
.device-sn {
  color: #999;
  font-size: 12px;
  margin-top: 2px;
}
.device-time {
  color: #999;
  font-size: 12px;
  margin-top: 2px;
}
.empty-tip {
  color: #999;
  font-size: 13px;
  padding: 16px 0;
  text-align: center;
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
