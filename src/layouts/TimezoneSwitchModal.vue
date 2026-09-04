<template>
  <a-modal
    :open="modelValue"
    title="切换时区"
    width="600px"
    @cancel="handleCancel"
    :footer="false"
  >
    <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
      <a-form-item label="当前时区">
        <a-input :value="currentTimezoneLabel" disabled />
      </a-form-item>
      <a-form-item label="目标时区" required>
        <a-select
          v-model:value="selectedTimezone"
          placeholder="请选择时区"
          :style="{ width: '100%' }"
        >
          <a-select-option
            v-for="timezone in enabledTimezones"
            :key="timezone.value"
            :value="timezone.value"
          >
            {{ timezone.label }}
          </a-select-option>
        </a-select>
      </a-form-item>
    </a-form>

    <div class="flex justify-end gap-2 mt-4">
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary" @click="handleConfirm" :disabled="!selectedTimezone">
        确认切换
      </a-button>
    </div>
  </a-modal>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useConfigStore } from '../stores/config'
import { enabledTimezones } from '@/config'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'switch'])

const configStore = useConfigStore()
const selectedTimezone = ref(configStore.timezone)

const currentTimezoneLabel = ref(configStore.currentTimezoneLabel)

watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) {
      selectedTimezone.value = configStore.timezone
      currentTimezoneLabel.value = configStore.currentTimezoneLabel
    }
  }
)

const handleCancel = () => {
  emit('update:modelValue', false)
}

const handleConfirm = () => {
  if (!selectedTimezone.value) return

  configStore.setTimezone(selectedTimezone.value)
  emit('switch', {
    targetTimezone: selectedTimezone.value,
    effectiveTime: new Date(),
  })
  emit('update:modelValue', false)
}
</script>
