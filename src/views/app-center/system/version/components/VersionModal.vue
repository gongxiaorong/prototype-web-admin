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
          <!-- 平台字段：多平台模式可多选，单平台锁定或单选 -->
          <a-form-item
            label="系统平台"
            required
            :name="props.multiPlatform ? 'platforms' : 'platform'"
          >
            <!-- 多平台模式：可同时选择应用已有的平台 -->
            <a-select
              v-if="props.multiPlatform"
              v-model:value="formState.platforms"
              mode="multiple"
              placeholder="请选择平台（可多选）"
              :max-tag-count="2"
            >
              <a-select-option v-for="p in platformOptions" :key="p.value" :value="p.value">{{
                p.label
              }}</a-select-option>
            </a-select>
            <!-- 单平台：锁定只读 -->
            <a-tag
              v-else-if="props.defaultPlatform !== undefined"
              :color="Number(props.defaultPlatform) === 1 ? 'green' : 'blue'"
            >
              {{ Number(props.defaultPlatform) === 1 ? 'Android' : 'iOS' }}
            </a-tag>
            <!-- 单平台：从应用已有平台中选择 -->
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
              <a-select-option v-for="p in UPDATE_POLICY_OPTIONS" :key="p.value" :value="p.value">
                <div class="flex items-center justify-between gap-2">
                  <span>{{ p.label }}</span>
                  <span class="text-gray-400 text-xs">{{ p.desc }}</span>
                </div>
              </a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item label="更新标题" required name="updateTitle">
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
              maxlength="200"
              show-count
            />
          </a-form-item>
        </a-col>
      </a-row>

      <!-- ===== 平台安装配置 ===== -->
      <!-- 多平台模式：按选中的平台并列展示配置区 -->
      <template v-if="props.multiPlatform">
        <a-row :gutter="16">
          <!-- 安卓配置 -->
          <a-col v-if="hasPlatform(1)" :span="24">
            <a-divider orientation="left">Android 配置</a-divider>
            <a-form-item label="上传 APK 安装包">
              <a-upload :custom-request="customRequest" :show-upload-list="false" accept=".apk">
                <a-button type="primary"> <upload-outlined /> 上传 APK </a-button>
              </a-upload>
            </a-form-item>
            <a-form-item label="下载地址" required name="platformConfigs.1.downloadUrl">
              <a-input
                v-model:value="platformConfigs[1].downloadUrl"
                placeholder="Android APK 下载地址"
                maxlength="255"
                show-count
              />
            </a-form-item>
          </a-col>
          <!-- iOS 配置 -->
          <a-col v-if="hasPlatform(2)" :span="24">
            <a-divider orientation="left">iOS 配置</a-divider>
            <a-form-item label="下载地址" name="platformConfigs.2.downloadUrl">
              <a-input
                v-model:value="platformConfigs[2].downloadUrl"
                placeholder="iOS 下载地址（可选，如 App Store 链接）"
                maxlength="255"
                show-count
              />
            </a-form-item>
          </a-col>
        </a-row>
      </template>
      <!-- 单平台模式：按当前平台展示 -->
      <template v-else>
        <template v-if="Number(formState.platform) === 1">
          <a-divider orientation="left">Android 配置</a-divider>
          <a-form-item label="上传 APK 安装包">
            <a-upload :custom-request="customRequest" :show-upload-list="false" accept=".apk">
              <a-button type="primary"> <upload-outlined /> 上传 APK </a-button>
            </a-upload>
          </a-form-item>
          <a-form-item label="下载地址" required name="downloadUrl">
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
      </template>
    </a-form>
  </a-modal>
</template>

<script setup>
import { reactive, ref, watch, computed } from 'vue'
import { message } from 'ant-design-vue'
import { UploadOutlined } from '@ant-design/icons-vue'
import { useAppClientStore } from '@/stores/appClient'
import { useAppVersionStore, UPDATE_POLICY_OPTIONS, compareVersions } from '@/stores/appVersion'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  isEdit: { type: Boolean, default: false },
  record: { type: Object, default: null },
  defaultClientId: { type: Number, default: undefined },
  defaultPlatform: { type: Number, default: undefined },
  multiPlatform: { type: Boolean, default: false },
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
  platforms: [],
  versionName: '',
  updateTitle: '',
  updateContent: '',
  updatePolicy: 'suggest',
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

// 多平台模式下，各平台的独立配置（下载地址等）
const platformConfigs = reactive({ 1: { downloadUrl: '' }, 2: { downloadUrl: '' } })

const hasPlatform = (p) => formState.platforms.includes(Number(p))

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
  if (props.multiPlatform) {
    // 多平台：每个选中平台都不能低于其已存在最大版本
    const conflict = formState.platforms.find((p) => {
      const max = versionStore.maxVersionOf(formState.clientId, Number(p), excludeId)
      return max && compareVersions(v, max) < 0
    })
    if (conflict) {
      const platformName = Number(conflict) === 1 ? 'Android' : 'iOS'
      return Promise.reject(new Error(`版本号不能小于${platformName}端已存在的版本`))
    }
  } else {
    const max = versionStore.maxVersionOf(formState.clientId, Number(formState.platform), excludeId)
    if (max && compareVersions(v, max) < 0) {
      return Promise.reject(new Error(`版本号不能小于当前平台已存在的版本 ${max}`))
    }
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
    updateTitle: [{ required: true, message: '请输入更新标题' }],
    updateContent: [{ message: '请输入更新日志' }],
    updatePolicy: [{ required: true, message: '请选择更新策略' }],
  }
  if (props.multiPlatform) {
    base.platforms = [{ required: true, type: 'array', min: 1, message: '请至少选择一个平台' }]
    // 选中安卓时校验安卓下载地址
    if (hasPlatform(1)) {
      base['platformConfigs.1.downloadUrl'] = [
        { required: true, message: '请填写 Android 下载地址' },
      ]
    }
  } else {
    base.platform = [{ required: true, message: '请选择平台' }]
    if (Number(formState.platform) === 1) {
      base.downloadUrl = [{ required: true, message: '请上传或填写 Android 下载地址' }]
    }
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
    if (props.multiPlatform) {
      platformConfigs[1].downloadUrl = url
    } else {
      formState.downloadUrl = url
    }
    onSuccess({}, file)
    message.success('上传成功，已自动回填下载地址')
  }, 800)
}

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    if (props.isEdit && props.record) {
      Object.assign(formState, JSON.parse(JSON.stringify(props.record)))
      formState.platforms = formState.platforms?.length ? formState.platforms : []
    } else {
      Object.assign(formState, createEmpty())
      if (props.defaultClientId !== undefined) {
        formState.clientId = props.defaultClientId
      }
      if (props.defaultPlatform !== undefined) {
        formState.platform = Number(props.defaultPlatform)
      }
      // 多平台模式默认选中当前应用的全部可用平台
      if (props.multiPlatform) {
        const app = clientStore.clients.find((c) => c.id === formState.clientId)
        formState.platforms = (app?.children || []).map((ch) => ch.platform)
      }
    }
    // 重置各平台配置（用 Object.assign 保留响应性，避免整体赋值破坏绑定）
    platformConfigs[1].downloadUrl = ''
    platformConfigs[2].downloadUrl = ''
    if (props.multiPlatform && props.isEdit && props.record) {
      platformConfigs[1].downloadUrl = props.record.downloadUrl || ''
    }
    // 单平台 iOS：回填 iOS 下载地址
    formState.iOSDownloadUrl =
      !props.multiPlatform && props.isEdit && props.record ? props.record.downloadUrl || '' : ''
    formRef.value?.clearValidate?.()
  },
)

const handleOk = () => {
  formRef.value
    .validate()
    .then(() => {
      if (props.multiPlatform) {
        // 多平台：输出基础信息 + 各平台独立配置
        emit('save', {
          ...JSON.parse(JSON.stringify(formState)),
          platforms: formState.platforms.map((p) => ({
            platform: Number(p),
            downloadUrl: platformConfigs[Number(p)]?.downloadUrl || '',
          })),
        })
      } else {
        // 单平台 iOS：将可选下载地址映射到 downloadUrl 输出
        const payload = JSON.parse(JSON.stringify(formState))
        if (Number(formState.platform) === 2) {
          payload.downloadUrl = formState.iOSDownloadUrl || ''
        }
        emit('save', payload)
      }
      emit('update:modelValue', false)
    })
    .catch(() => {})
}
</script>

<style scoped></style>
