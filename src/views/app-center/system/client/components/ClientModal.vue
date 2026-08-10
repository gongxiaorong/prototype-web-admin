<template>
  <a-modal
    :open="modelValue"
    :title="isEdit ? '编辑应用' : '新增应用'"
    width="640px"
    @update:open="(v) => emit('update:modelValue', v)"
    @ok="handleOk"
    @cancel="() => emit('update:modelValue', false)"
  >
    <a-form ref="formRef" :model="formState" :rules="rules" layout="vertical">
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="应用编码" required name="clientCode">
            <a-input
              v-model:value="formState.clientCode"
              placeholder="请输入应用编码，仅英文与下划线"
              :disabled="isEdit"
              maxlength="32"
              show-count
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="应用名称" required name="clientName">
            <a-input
              v-model:value="formState.clientName"
              placeholder="请输入应用名称"
              maxlength="50"
              show-count
            />
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item label="系统平台" required name="platformChildren">
            <a-select
              v-model:value="formState.platformChildren"
              mode="multiple"
              placeholder="请选择系统平台"
              :options="PLATFORM_OPTIONS.map((p) => ({ value: p.value, label: p.label }))"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="排序" name="sort">
            <a-input-number
              v-model:value="formState.sort"
              style="width: 100%"
              :min="1"
              :max="99"
              :precision="0"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="状态" name="status">
            <a-switch
              v-model:checked="statusChecked"
              checked-children="启用"
              un-checked-children="禁用"
            />
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item label="备注" name="remark">
            <a-textarea
              v-model:value="formState.remark"
              placeholder="请输入备注"
              :rows="3"
              maxlength="64"
              show-count
            />
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>
  </a-modal>
</template>

<script setup>
import { reactive, ref, watch, computed } from 'vue'
import { useAppClientStore, PLATFORM_OPTIONS } from '@/stores/appClient'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  isEdit: { type: Boolean, default: false },
  record: { type: Object, default: null },
})
const emit = defineEmits(['update:modelValue', 'save'])

const clientStore = useAppClientStore()
const formRef = ref()
const statusChecked = computed({
  get: () => formState.status === 1,
  set: (v) => (formState.status = v ? 1 : 0),
})

const createEmpty = () => ({
  id: null,
  clientCode: '',
  clientName: '',
  platformChildren: [],
  sort: 1,
  status: 1,
  remark: '',
})

const formState = reactive(createEmpty())

const rules = {
  clientCode: [
    { required: true, message: '请输入应用编码' },
    {
      pattern: /^[a-zA-Z_]+$/,
      message: '仅支持英文字母和下划线',
    },
    {
      validator: async (_rule, value) => {
        if (value && !clientStore.isCodeUnique(value, formState.id)) {
          return Promise.reject('该编码已存在，不可重复')
        }
        return Promise.resolve()
      },
    },
  ],
  clientName: [{ required: true, message: '请输入应用名称' }],
  platformChildren: [{ required: true, message: '请选择至少一个平台', type: 'array', min: 1 }],
}

// 打开弹窗时填充数据
watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    if (props.isEdit && props.record) {
      const raw = JSON.parse(JSON.stringify(props.record))
      // 将 children 转为 platformChildren（多选值数组）
      raw.platformChildren = (raw.children || []).map((c) => c.platform)
      delete raw.children
      Object.assign(formState, raw)
    } else {
      Object.assign(formState, createEmpty())
    }
    formRef.value?.clearValidate?.()
  },
)

const handleOk = () => {
  formRef.value
    .validate()
    .then(() => {
      const data = JSON.parse(JSON.stringify(formState))
      // 将 platformChildren 转为 children 结构
      data.children = (data.platformChildren || []).map((p) => ({ platform: p }))
      delete data.platformChildren
      emit('save', data)
      emit('update:modelValue', false)
    })
    .catch(() => {})
}
</script>

<style scoped></style>
