<template>
  <a-modal
    :open="modelValue"
    :title="timezone ? '编辑时区' : '新增时区'"
    width="600px"
    @cancel="handleCancel"
  >
    <a-form
      ref="formRef"
      :model="formState"
      :label-col="{ span: 6 }"
      :wrapper-col="{ span: 16 }"
    >
      <a-form-item
        label="时区编码"
        name="code"
        :rules="[{ required: true, message: '请输入IANA标准时区编码' }]"
      >
        <a-input
          v-model:value="formState.code"
          :disabled="!!timezone"
          placeholder="如 Asia/Shanghai"
          maxlength="64"
          show-count
        />
      </a-form-item>
      <a-form-item
        label="时区名称"
        name="name"
        :rules="[{ required: true, message: '请输入时区名称' }]"
      >
        <a-input v-model:value="formState.name" placeholder="如 中国标准时间" :maxlength="64" show-count />
      </a-form-item>
      <a-form-item
        label="日切小时"
        name="dateCutHour"
        :rules="[{ required: true, message: '请输入日切小时' }]"
      >
        <a-input-number v-model:value="formState.dateCutHour" :min="0" :max="23" />
      </a-form-item>
      <a-form-item label="状态" name="status" :rules="[{ required: true }]">
        <a-radio-group v-model:value="formState.status">
          <a-radio value="ENABLE">启用</a-radio>
          <a-radio value="DISABLE">禁用</a-radio>
        </a-radio-group>
      </a-form-item>
    </a-form>
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary" @click="handleOk">确定</a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { message } from 'ant-design-vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  timezone: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'save'])

const formRef = ref()
const formState = reactive({
  id: null,
  code: '',
  name: '',
  dateCutHour: 0,
  status: 'ENABLE',
})

// 打开弹窗时回填（编辑）或清空（新增）
watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    if (props.timezone) {
      Object.assign(formState, {
        id: props.timezone.id,
        code: props.timezone.timezoneCode || '',
        name: props.timezone.timezoneName || '',
        dateCutHour: props.timezone.defaultDateCutHour ?? 0,
        status: props.timezone.status || 'ENABLE',
      })
    } else {
      Object.assign(formState, {
        id: null,
        code: '',
        name: '',
        dateCutHour: 0,
        status: 'ENABLE',
      })
    }
  },
  { immediate: true }
)

const handleCancel = () => {
  emit('update:modelValue', false)
}

const handleOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  emit('save', { ...formState })
}
</script>

<style scoped></style>
