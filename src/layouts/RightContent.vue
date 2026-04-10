<template>
  <div style="margin-right: 12px">
    <a-space>
      <a-dropdown>
        <template #overlay>
          <a-menu>
            <a-menu-item>
              <span>修改密码</span>
            </a-menu-item>
            <a-menu-item @click="handleTimezoneSwitch">
              <span>切换时区</span>
            </a-menu-item>
            <a-menu-item>
              <span>退出登录</span>
            </a-menu-item>
          </a-menu>
        </template>
        <div class="flex items-center justify-center gap-2">
          <a-avatar shape="square" size="small">
            <template #icon>
              <UserOutlined />
            </template>
          </a-avatar>
          <div>{{ currentUser.nickname }}</div>
        </div>
      </a-dropdown>
    </a-space>

    <!-- 时区切换弹窗 -->
    <timezone-switch-modal
      v-model="timezoneSwitchModalVisible"
      :current-timezone="currentTimezone"
      @switch="handleTimezoneChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { UserOutlined } from '@ant-design/icons-vue'
import TimezoneSwitchModal from '@/layouts/TimezoneSwitchModal.vue'

defineProps(['currentUser'])

// 时区列表
const timezoneList = [
  { value: 'Asia/Shanghai', label: 'Asia/Shanghai - 中国标准时间 (北京) UTC+8' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo - 日本标准时间 UTC+9' },
  { value: 'Asia/Seoul', label: 'Asia/Seoul - 韩国标准时间 UTC+9' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore - 新加坡标准时间 UTC+8' },
  { value: 'Asia/Bangkok', label: 'Asia/Bangkok - 泰国标准时间 UTC+7' },
  { value: 'Asia/Dubai', label: 'Asia/Dubai - 阿联酋标准时间 UTC+4' },
  { value: 'Europe/London', label: 'Europe/London - 格林威治标准时间 UTC+0' },
  { value: 'Europe/Paris', label: 'Europe/Paris - 中欧标准时间 UTC+1' },
  { value: 'Europe/Moscow', label: 'Europe/Moscow - 莫斯科标准时间 UTC+3' },
  { value: 'America/New_York', label: 'America/New_York - 美国东部标准时间 UTC-5' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles - 美国西部标准时间 UTC-8' },
  { value: 'America/Toronto', label: 'America/Toronto - 加拿大东部标准时间 UTC-5' },
  { value: 'America/Sao_Paulo', label: 'America/Sao_Paulo - 巴西利亚标准时间 UTC-3' },
  { value: 'Australia/Sydney', label: 'Australia/Sydney - 澳大利亚东部标准时间 UTC+10' },
  { value: 'Pacific/Auckland', label: 'Pacific/Auckland - 新西兰标准时间 UTC+12' },
]

// 当前时区
const currentTimezone = ref('Asia/Shanghai - 中国标准时间 (北京) UTC+8')

// 时区切换弹窗状态
const timezoneSwitchModalVisible = ref(false)

// 处理时区切换
const handleTimezoneSwitch = () => {
  console.log('1 :>> ', 1)
  timezoneSwitchModalVisible.value = true
}

// 处理时区变更
const handleTimezoneChange = (data: { targetTimezone: string; effectiveTime: Date }) => {
  // 这里可以添加时区变更的逻辑
  console.log('时区切换:', data)
  // 更新当前时区
  const timezoneLabel = timezoneList.find((item) => item.value === data.targetTimezone)?.label
  if (timezoneLabel) {
    currentTimezone.value = timezoneLabel
  }
}
</script>
