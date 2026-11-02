<template>
  <a-modal
    :open="modelValue"
    :title="isEdit ? '编辑版本' : '新增版本'"
    width="760px"
    @update:open="(v) => emit('update:modelValue', v)"
    @ok="handleOk"
    @cancel="() => emit('update:modelValue', false)"
  >
    <a-form ref="formRef" :model="formState" :rules="rules" layout="vertical">
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="应用名称" required name="clientId">
            <a-select
              v-model:value="formState.clientId"
              placeholder="请选择业务端（仅启用端）"
              show-search
              option-filter-prop="label"
              :disabled="!!props.defaultClientId"
            >
              <a-select-option
                v-for="c in enabledClients"
                :key="c.id"
                :value="c.id"
                :label="c.clientName"
              >
                {{ c.clientName }}
              </a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <!-- 平台字段：从版本管理进入时锁定，否则从应用已有平台中选择 -->
          <a-form-item label="系统平台" name="platform">
            <!-- 锁定只读 -->
            <a-tag
              v-if="props.defaultPlatform !== undefined"
              :color="Number(props.defaultPlatform) === 1 ? 'green' : 'blue'"
            >
              {{ Number(props.defaultPlatform) === 1 ? 'Android' : 'iOS' }}
            </a-tag>
            <!-- 从应用已有平台中选择 -->
            <a-select v-else v-model:value="formState.platform" placeholder="请选择平台">
              <a-select-option v-for="p in platformOptions" :key="p.value" :value="p.value">{{
                p.label
              }}</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="版本号" required name="versionName">
            <a-input
              v-model:value="formState.versionName"
              placeholder="如 2.1.0"
              maxlength="32"
              show-count
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="更新策略" name="updatePolicy">
            <a-select v-model:value="formState.updatePolicy" placeholder="请选择更新策略">
              <a-select-option v-for="p in policyOptions" :key="p.value" :value="p.value">
                {{ p.label }}
              </a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item label="更新标题" name="updateTitle">
            <a-input
              v-model:value="formState.updateTitle"
              placeholder="请输入更新标题"
              maxlength="64"
              show-count
            />
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item label="更新日志" name="updateContent">
            <a-textarea
              v-model:value="formState.updateContent"
              placeholder="请输入更新日志"
              :rows="3"
              maxlength="255"
              show-count
            />
          </a-form-item>
        </a-col>
      </a-row>

      <!-- ===== 平台安装配置 ===== -->
      <template v-if="Number(formState.platform) === 1">
        <a-divider orientation="left">Android 配置</a-divider>
        <a-form-item label="上传 APK 安装包">
          <a-upload :custom-request="customRequest" :show-upload-list="false" accept=".apk">
            <a-button type="primary"> <upload-outlined /> 上传 APK </a-button>
          </a-upload>
        </a-form-item>
        <a-form-item label="下载地址" name="downloadUrl">
          <a-input
            v-model:value="formState.downloadUrl"
            placeholder="Android APK 下载地址"
            maxlength="255"
            show-count
          />
        </a-form-item>
      </template>
      <template v-else>
        <a-divider orientation="left">iOS 配置</a-divider>
        <a-form-item label="下载地址" name="iOSDownloadUrl">
          <a-input
            v-model:value="formState.iOSDownloadUrl"
            placeholder="iOS 下载地址（可选，如 App Store 链接）"
            maxlength="255"
            show-count
          />
        </a-form-item>
      </template>
    </a-form>
  </a-modal>
</template>

<script setup>
import { reactive, ref, watch, computed } from 'vue'
import { message } from 'ant-design-vue'
import { UploadOutlined } from '@ant-design/icons-vue'
import { useAppClientStore } from '@/stores/appClient'
import { useAppVersionStore, updatePolicyOptionsByPlatform, compareVersions } from '@/stores/appVersion'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  isEdit: { type: Boolean, default: false },
  record: { type: Object, default: null },
  defaultClientId: { type: Number, default: undefined },
  defaultPlatform: { type: Number, default: undefined },
})
const emit = defineEmits(['update:modelValue', 'save'])

const clientStore = useAppClientStore()
const versionStore = useAppVersionStore()
const enabledClients = clientStore.enabledClients

const formRef = ref()

const createEmpty = () => ({
  id: null,
  clientId: undefined,
  platform: props.defaultPlatform !== undefined ? Number(props.defaultPlatform) : 1,
  versionName: '',
  updateTitle: '',
  updateContent: '',
  updatePolicy: undefined,
  status: 'draft',
  downloadUrl: '',
  iOSDownloadUrl: '',
})

const formState = reactive(createEmpty())

// 平台选项：仅来自当前选中应用已包含的系统平台
const platformOptions = computed(() => {
  const app = clientStore.clients.find((c) => c.id === formState.clientId)
  if (!app?.children?.length) return []
  const names = { 1: 'Android', 2: 'iOS' }
  return app.children
    .map((ch) => ({ value: ch.platform, label: names[ch.platform] || `平台${ch.platform}` }))
    .filter((p) => p.label)
})

// 更新策略选项：iOS 不支持静默更新，只给建议/强制两档；
// 存量 iOS 版本若历史值为 silent，回显时仍展示原值（不让编辑回显为空）
const policyOptions = computed(() => {
  const opts = updatePolicyOptionsByPlatform(formState.platform)
  const current = formState.updatePolicy
  if (current && !opts.some((p) => p.value === current)) {
    return [...opts, ...updatePolicyOptionsByPlatform(1).filter((p) => p.value === current)]
  }
  return opts
})

// 版本号格式 + 递增校验（不能小于同端同平台已存在最大版本号）
const validateVersionName = (_rule, value) => {
  if (!value) return Promise.resolve()
  // 1. 格式校验：点分数字，如 3 / 3.4 / 3.4.2
  if (!/^\d+(\.\d+){0,2}$/.test(value.trim())) {
    return Promise.reject(new Error('版本号格式应为数字和点组成，如 3.4.2'))
  }
  const v = value.trim()
  // 2. 递增校验
  const excludeId = props.isEdit ? formState.id : null
  const max = versionStore.maxVersionOf(formState.clientId, Number(formState.platform), excludeId)
  if (max && compareVersions(v, max) < 0) {
    return Promise.reject(new Error(`版本号不能小于当前平台已存在的版本 ${max}`))
  }
  return Promise.resolve()
}

// 校验规则
const rules = computed(() => {
  const base = {
    clientId: [{ required: true, message: '请选择客户端' }],
    versionName: [
      { required: true, message: '请输入版本号' },
      { validator: validateVersionName, trigger: 'blur' },
    ],
    updateTitle: [],
    updateContent: [{ message: '请输入更新日志' }],
    updatePolicy: [{ required: true, message: '请选择更新策略' }],
  }
  return base
})

// OSS 上传模拟：根据文件名自动回填安卓下载地址
const customRequest = (options) => {
  const { file, onSuccess } = options
  setTimeout(() => {
    const client = clientStore.clients.find((c) => c.id === formState.clientId)
    const code = client?.clientCode || 'app'
    const url = `https://oss.example.com/app/${code}_${formState.versionName || 'x'}.apk`
    formState.downloadUrl = url
    onSuccess({}, file)
    message.success('上传成功，已自动回填下载地址')
  }, 800)
}

// 查询同客户端同平台「上一个版本」（版本号最大的历史版本）的下载地址，用于新增时默认回填
const prevDownloadUrl = (clientId, platform) => {
  if (clientId === undefined || clientId === null) return ''
  const list = versionStore.versions.filter(
    (v) => v.clientId === clientId && v.platform === Number(platform),
  )
  if (!list.length) return ''
  const latest = list.reduce((max, v) =>
    compareVersions(v.versionName, max.versionName) > 0 ? v : max,
  )
  return latest.downloadUrl || ''
}

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    if (props.isEdit && props.record) {
      Object.assign(formState, JSON.parse(JSON.stringify(props.record)))
    } else {
      Object.assign(formState, createEmpty())
      if (props.defaultClientId !== undefined) {
        formState.clientId = props.defaultClientId
      }
      if (props.defaultPlatform !== undefined) {
        formState.platform = Number(props.defaultPlatform)
      }
    }
    formState.downloadUrl = ''
    formState.iOSDownloadUrl = ''
    if (props.isEdit && props.record) {
      // 编辑：回填对应平台下载地址
      if (Number(formState.platform) === 2) {
        formState.iOSDownloadUrl = props.record.downloadUrl || ''
      } else {
        formState.downloadUrl = props.record.downloadUrl || ''
      }
    } else {
      // 新增：安卓 / iOS 下载地址默认取上一个版本（同客户端同平台版本号最大）的地址
      if (Number(formState.platform) === 1) {
        formState.downloadUrl = prevDownloadUrl(formState.clientId, formState.platform)
      } else {
        formState.iOSDownloadUrl = prevDownloadUrl(formState.clientId, formState.platform)
      }
    }
    formRef.value?.clearValidate?.()
  },
)

const handleOk = () => {
  formRef.value
    .validate()
    .then(() => {
      // iOS 的可选下载地址统一映射到 downloadUrl 输出
      const payload = JSON.parse(JSON.stringify(formState))
      if (Number(formState.platform) === 2) {
        payload.downloadUrl = formState.iOSDownloadUrl || ''
      }
      emit('save', payload)
      emit('update:modelValue', false)
    })
    .catch(() => {})
}
</script>

<style scoped></style>
