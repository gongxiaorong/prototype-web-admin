<template>
  <a-modal :visible="modelValue" title="切换时区" width="600px" @cancel="handleCancel">
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="当前时区" required>
        <a-input :value="currentTimezone" disabled />
      </a-form-item>
      <a-form-item label="目标时区" required>
        <a-select v-model:value="selectedTimezone" placeholder="请选择时区">
          <a-select-option
            v-for="timezone in timezoneList"
            :key="timezone.value"
            :value="timezone.value"
          >
            {{ timezone.label }}
          </a-select-option>
        </a-select>
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  currentTimezone: {
    type: String,
    default: 'Asia/Shanghai - 中国标准时间 (北京) UTC+8',
  },
})

const emit = defineEmits(['update:modelValue', 'switch'])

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

// 选中的时区
const selectedTimezone = ref('')

// 取消
const handleCancel = () => {
  emit('update:modelValue', false)
}
</script>

<style scoped></style>
