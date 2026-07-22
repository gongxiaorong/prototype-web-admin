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
          <a-form-item label="客户端" required name="clientId">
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
          <a-form-item label="版本状态" name="status">
            <a-select v-model:value="formState.status">
              <a-select-option :value="1">线上生效</a-select-option>
              <a-select-option :value="0">停用</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="版本号" required name="versionName">
            <a-input v-model:value="formState.versionName" placeholder="如 2.1.0" maxlength="32" show-count />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="最低兼容版本" required name="minCompatibleVersion">
            <a-select
              v-model:value="formState.minCompatibleVersion"
              placeholder="请选择当前某版本号"
              show-search
              :options="versionOptions"
            />
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item label="更新弹窗标题" required name="updateTitle">
            <a-input v-model:value="formState.updateTitle" placeholder="如 重大体验优化" maxlength="50" show-count />
          </a-form-item>
        </a-col>
        <a-col :span="24">
          <a-form-item label="更新内容（更新日志）" required name="updateContent">
            <a-textarea
              v-model:value="formState.updateContent"
              placeholder="填写新增功能、bug 修复，可多行"
              :rows="3"
              maxlength="500"
              show-count
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="强制更新" name="isForce">
            <a-switch
              v-model:checked="forceChecked"
              checked-children="强制"
              un-checked-children="非强制"
            />
          </a-form-item>
        </a-col>

      </a-row>

      <a-divider orientation="left">平台配置</a-divider>
      <a-tabs v-model:activeKey="activeTab" @change="(k) => (formState.platform = Number(k))">
        <a-tab-pane :key="1" tab="安卓配置" :disabled="platformLocked && props.defaultPlatform !== 1">
          <a-form-item label="上传 APK 安装包">
            <a-upload :custom-request="customRequest" :show-upload-list="false" accept=".apk">
              <a-button type="primary"> <upload-outlined /> 上传 APK </a-button>
            </a-upload>
            <div v-if="formState.fileSize" class="mt-2 text-gray-500">
              安装包大小：{{ formState.fileSize }}
            </div>
          </a-form-item>
          <a-form-item label="下载地址（可手动填写第三方链接）" required name="downloadUrl">
            <a-input v-model:value="formState.downloadUrl" placeholder="安卓 APK 下载地址" maxlength="255" />
          </a-form-item>
        </a-tab-pane>

        <a-tab-pane :key="2" tab="iOS 配置" :disabled="platformLocked && props.defaultPlatform !== 2">
          <a-form-item label="上传 Plist 文件">
            <a-upload :custom-request="customRequest" :show-upload-list="false" accept=".plist">
              <a-button type="primary"> <upload-outlined /> 上传 Plist </a-button>
            </a-upload>
          </a-form-item>
          <a-form-item label="Plist 更新地址" required name="downloadUrlIos">
            <a-input v-model:value="formState.downloadUrl" placeholder="iOS plist 更新地址" maxlength="255" />
          </a-form-item>
          <a-form-item label="企业证书更新链接（辅助配置）" name="certUrl">
            <a-input v-model:value="formState.certUrl" placeholder="企业分发证书链接，选填" maxlength="255" />
          </a-form-item>
        </a-tab-pane>
      </a-tabs>
    </a-form>
  </a-modal>
</template>

<script setup>
import { reactive, ref, watch, computed } from 'vue'
import { message } from 'ant-design-vue'
import { UploadOutlined } from '@ant-design/icons-vue'
import { useAppClientStore } from '@/stores/appClient'
import { useAppVersionStore } from '@/stores/appVersion'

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

// 所有版本号去重后作为下拉候选
const versionOptions = computed(() => {
  const set = new Set(versionStore.versions.map((v) => v.versionName).filter(Boolean))
  return [...set].map((v) => ({ label: v, value: v }))
})

const formRef = ref()
const activeTab = ref(1)
const forceChecked = computed({
  get: () => formState.isForce === 1,
  set: (v) => (formState.isForce = v ? 1 : 0),
})

// 来自版本管理弹窗且指定了平台时锁定平台（只负责对应平台）
const platformLocked = computed(() => props.defaultPlatform !== undefined)

const createEmpty = () => ({
  id: null,
  clientId: undefined,
  platform: 1,
  versionName: '',
  minCompatibleVersion: '',
  updateTitle: '',
  updateContent: '',
  isForce: 0,
  downloadUrl: '',
  fileSize: '',
  certUrl: '',
  status: 1,
})

const formState = reactive(createEmpty())

// 校验规则随平台变化：安卓校验 downloadUrl，iOS 校验 downloadUrlIos
const rules = computed(() => ({
  clientId: [{ required: true, message: '请选择客户端' }],
  versionName: [{ required: true, message: '请输入版本号' }],
  minCompatibleVersion: [{ required: true, message: '请输入最低兼容版本' }],
  updateTitle: [{ required: true, message: '请输入更新标题' }],
  updateContent: [{ required: true, message: '请输入更新内容' }],
  downloadUrl:
    formState.platform === 1
      ? [{ required: true, message: '请上传或填写安卓下载地址' }]
      : [],
  downloadUrlIos:
    formState.platform === 2
      ? [{ required: true, message: '请填写 Plist 更新地址' }]
      : [],
}))

// OSS 上传模拟：根据文件名/大小自动回填下载地址与文件大小
const customRequest = (options) => {
  const { file, onSuccess } = options
  setTimeout(() => {
    const sizeMB = (file.size / 1024 / 1024).toFixed(1)
    formState.fileSize = `${sizeMB} MB`
    const client = clientStore.clients.find((c) => c.id === formState.clientId)
    const code = client?.clientCode || 'app'
    const ext = formState.platform === 1 ? 'apk' : 'plist'
    formState.downloadUrl = `https://oss.example.com/app/${code}_${formState.versionName || 'x'}.${ext}`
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
    } else {
      Object.assign(formState, createEmpty())
      if (props.defaultClientId !== undefined) {
        formState.clientId = props.defaultClientId
      }
      if (props.defaultPlatform !== undefined) {
        formState.platform = props.defaultPlatform
      }
    }
    activeTab.value = formState.platform === 2 ? 2 : 1
    formRef.value?.clearValidate?.()
  },
)

const handleOk = () => {
  formRef.value
    .validate()
    .then(() => {
      emit('save', JSON.parse(JSON.stringify(formState)))
      emit('update:modelValue', false)
    })
    .catch(() => {})
}
</script>

<style scoped>
.mt-2 {
  margin-top: 8px;
}
</style>
