<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属代理商">
              <a-select v-model:value="queryParams.agentId" placeholder="请选择" allow-clear>
                <a-select-option v-for="item in agentOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="车型名称">
              <a-input v-model:value="queryParams.modelName" placeholder="请输入" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary" @click="fetchData">搜索</a-button>
              <a-button @click="handleReset">重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card title="车型列表">
      <template #extra>
        <a-button type="primary" @click="handleAdd">新增车型</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'modelImage'">
            <a-image
              :src="record.modelImage"
              :width="40"
              style="object-fit: cover; border-radius: 4px"
            />
          </template>
          <template v-else-if="column.key === 'thumbnailImage'">
            <a-image
              :src="record.thumbnailImage"
              :width="40"
              style="object-fit: cover; border-radius: 4px"
            />
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑弹窗：表单与管理平台车型表单一致，末尾追加运营侧归属字段 -->
    <a-modal
      v-model:open="modalVisible"
      :title="formData.id ? '编辑车型' : '新增车型'"
      width="600px"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <a-button v-if="!formData.id" block style="margin-bottom: 16px" @click="openTemplatePicker">
        从模板库选择
      </a-button>
      <a-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item label="所属品牌" name="brandId">
          <a-select v-model:value="formData.brandId" placeholder="请选择" allow-clear>
            <a-select-option v-for="item in brandOptions" :key="item.value" :value="item.value">
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="车型名称" name="modelName">
          <a-input
            v-model:value="formData.modelName"
            placeholder="请输入车型名称"
            :maxlength="64"
          />
        </a-form-item>
        <a-form-item label="车型主图" name="modelImage">
          <a-upload
            v-model:file-list="fileList"
            list-type="picture-card"
            :before-upload="beforeUpload"
            :max-count="1"
            @remove="handleRemove"
          >
            <div v-if="fileList.length < 1">
              <PlusOutlined />
              <div style="margin-top: 8px">上传图片</div>
            </div>
          </a-upload>
          <div class="upload-tip">
            <p>尺寸：454px × 454px</p>
          </div>
        </a-form-item>
        <a-form-item label="缩略图" name="thumbnailImage">
          <a-upload
            v-model:file-list="thumbnailFileList"
            list-type="picture-card"
            :before-upload="beforeThumbnailUpload"
            :max-count="1"
            @remove="handleThumbnailRemove"
          >
            <div v-if="thumbnailFileList.length < 1">
              <PlusOutlined />
              <div style="margin-top: 8px">上传图片</div>
            </div>
          </a-upload>
          <div class="upload-tip">
            <p>尺寸：170px × 170px</p>
          </div>
        </a-form-item>
        <a-form-item label="中控类型" name="protocolType">
          <a-select v-model:value="formData.protocolType" placeholder="请选择" allow-clear>
            <a-select-option value="HTTP">HTTP</a-select-option>
            <a-select-option value="TCP">TCP</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item
          v-if="formData.protocolType === 'HTTP'"
          label="启动方式"
          name="startMode"
          :required="formData.protocolType === 'HTTP'"
        >
          <a-select v-model:value="formData.startMode" placeholder="请选择">
            <a-select-option value="oneKey">一键启动</a-select-option>
            <a-select-option value="knobUnlock">解旋钮锁</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="车型介绍" name="modelIntro">
          <a-textarea
            v-model:value="formData.modelIntro"
            placeholder="请输入车型介绍"
            :rows="3"
            :maxlength="255"
          />
        </a-form-item>
        <a-form-item label="所属代理商" name="agentId">
          <a-select v-model:value="formData.agentId" placeholder="请选择" allow-clear>
            <a-select-option v-for="item in agentOptions" :key="item.value" :value="item.value">
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="排序" name="sort">
          <a-input-number
            v-model:value="formData.sort"
            style="width: 100%"
            :min="0"
            :precision="0"
            placeholder="请输入排序"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 从模板库选择弹窗：仅预填描述性字段，保存后与模板无关联 -->
    <a-modal
      v-model:open="templatePickerVisible"
      title="从模板库选择"
      width="900px"
      @ok="confirmTemplate"
      @cancel="templatePickerVisible = false"
    >
      <a-form>
        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="车型名称">
              <a-input v-model:value="templateQuery.modelName" placeholder="请输入" />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
      <a-table
        :columns="templateColumns"
        :data-source="filteredTemplates"
        :pagination="false"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'select'">
            <a-radio
              :checked="selectedTemplateId === record.id"
              @change="selectedTemplateId = record.id"
            />
          </template>
          <template v-else-if="column.key === 'modelImage'">
            <a-image
              :src="record.modelImage"
              :width="40"
              style="object-fit: cover; border-radius: 4px"
            />
          </template>
        </template>
      </a-table>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import dayjs from '@/utils/dayjs'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { vehicleModelList } from '../mock.js'
import { vehicleTemplates } from '../../mock/model-templates'

const router = useRouter()
const route = useRoute()

// 代理商选项（实际应从接口获取）
const agentOptions = [
  { label: '雅迪代理商A', value: '1' },
  { label: '爱玛总代理', value: '2' },
  { label: '台铃代理', value: '3' },
]

// 品牌选项（与管理平台一致，实际应从接口获取）
const brandOptions = [
  { label: '雅迪', value: '1' },
  { label: '爱玛', value: '2' },
  { label: '台铃', value: '3' },
]

const queryParams = reactive({
  agentId: undefined,
  modelName: '',
})

const columns = [
  { title: '所属代理商', dataIndex: 'agentName', key: 'agentName', width: 120 },
  { title: '车型名称', dataIndex: 'modelName', key: 'modelName', width: 120 },
  { title: '车型主图', dataIndex: 'modelImage', key: 'modelImage', width: 80 },
  { title: '缩略图', dataIndex: 'thumbnailImage', key: 'thumbnailImage', width: 80 },
  { title: '车辆数量', dataIndex: 'vehicleCount', key: 'vehicleCount', width: 100 },
  { title: '排序', dataIndex: 'sort', key: 'sort', width: 100 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 180 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

const loading = ref(false)
const dataList = ref(vehicleModelList)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: dataList.value.length,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 300)
}

const handleReset = () => {
  queryParams.agentId = undefined
  queryParams.modelName = ''
  fetchData()
}

const handleDetail = (record) => {
  router.push({ name: 'car-rental-basic-data-vehicle-model-detail', query: { id: record.id } })
}

onMounted(() => {
  if (route.query.edit === '1' && route.query.id) {
    const target = dataList.value.find((item) => String(item.id) === String(route.query.id))
    if (target) handleEdit(target)
    router.replace({ name: 'car-rental-basic-data-vehicle-model-list' })
  }
})

const modalVisible = ref(false)
const formRef = ref()
const fileList = ref([])
const thumbnailFileList = ref([])

const emptyForm = () => ({
  id: null,
  brandId: undefined,
  agentId: undefined,
  modelName: '',
  modelImage: '',
  thumbnailImage: '',
  modelIntro: '',
  protocolType: undefined,
  startMode: undefined,
  sort: 99,
})

const formData = reactive(emptyForm())

// 唯一键：同一代理商内 车型名称 + 中控类型，冲突时表单内联提示
const validateModelUnique = (_rule, value) => {
  if (!value || !formData.agentId) return Promise.resolve()
  const conflict = dataList.value.find(
    (item) =>
      item.id !== formData.id &&
      item.agentId === formData.agentId &&
      item.modelName === value &&
      (item.protocolType || '') === (formData.protocolType || ''),
  )
  return conflict
    ? Promise.reject('该代理商下已存在同名且同中控类型的车型')
    : Promise.resolve()
}

const rules = {
  brandId: [{ required: true, message: '请选择所属品牌', trigger: 'change' }],
  agentId: [{ required: true, message: '请选择所属代理商', trigger: 'change' }],
  modelName: [
    { required: true, message: '请输入车型名称', trigger: 'blur' },
    { max: 64, message: '车型名称最多64位', trigger: 'blur' },
    { validator: validateModelUnique, trigger: ['blur', 'change'] },
  ],
  modelImage: [{ required: true, message: '请上传车型主图', trigger: 'change' }],
  protocolType: [{ required: true, message: '请选择中控类型', trigger: 'change' }],
  startMode: [{ required: true, message: '请选择启动方式', trigger: 'change' }],
}

watch(
  () => formData.protocolType,
  (val) => {
    if (val === 'TCP') {
      formData.startMode = undefined
    }
  },
)

const beforeUpload = (file) => {
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = (e) => {
    fileList.value = [{ uid: file.uid, name: file.name, status: 'done', url: e.target.result }]
    formData.modelImage = e.target.result
    formRef.value?.clearValidate('modelImage')
  }
  return false
}

const handleRemove = () => {
  fileList.value = []
  formData.modelImage = ''
}

const beforeThumbnailUpload = (file) => {
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = (e) => {
    thumbnailFileList.value = [
      { uid: file.uid, name: file.name, status: 'done', url: e.target.result },
    ]
    formData.thumbnailImage = e.target.result
  }
  return false
}

const handleThumbnailRemove = () => {
  thumbnailFileList.value = []
  formData.thumbnailImage = ''
}

// 从模板库选择：仅预填描述性字段，选中后可继续修改，保存后与模板无关联
const templatePickerVisible = ref(false)
const selectedTemplateId = ref(null)
const templateQuery = reactive({ modelName: '' })

const filteredTemplates = computed(() =>
  vehicleTemplates.filter(
    (item) =>
      item.enabled &&
      (!templateQuery.modelName || item.modelName.includes(templateQuery.modelName)),
  ),
)

const templateColumns = [
  { title: '', key: 'select', width: 48 },
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 90 },
  { title: '车型名称', dataIndex: 'modelName', key: 'modelName', width: 140 },
  { title: '车型主图', key: 'modelImage', width: 80 },
  { title: '中控类型', dataIndex: 'protocolType', key: 'protocolType', width: 90 },
  { title: '启动方式', dataIndex: 'startModeText', key: 'startModeText', width: 100 },
  { title: '车型介绍', dataIndex: 'modelIntro', key: 'modelIntro', ellipsis: true },
]

const openTemplatePicker = () => {
  selectedTemplateId.value = null
  templateQuery.modelName = ''
  templatePickerVisible.value = true
}

const confirmTemplate = () => {
  const tpl = vehicleTemplates.find((item) => item.id === selectedTemplateId.value)
  if (!tpl) {
    message.warning('请先选择模板')
    return
  }
  formData.brandId = tpl.brandId
  formData.modelName = tpl.modelName
  formData.modelImage = tpl.modelImage
  formData.thumbnailImage = tpl.thumbnailImage
  formData.protocolType = tpl.protocolType
  formData.startMode = tpl.startMode || undefined
  formData.modelIntro = tpl.modelIntro
  fileList.value = tpl.modelImage
    ? [{ uid: '-1', name: 'model.png', status: 'done', url: tpl.modelImage }]
    : []
  thumbnailFileList.value = tpl.thumbnailImage
    ? [{ uid: '-2', name: 'thumb.png', status: 'done', url: tpl.thumbnailImage }]
    : []
  formRef.value?.clearValidate()
  templatePickerVisible.value = false
}

const handleAdd = () => {
  Object.assign(formData, emptyForm())
  fileList.value = []
  thumbnailFileList.value = []
  modalVisible.value = true
}

const handleEdit = (record) => {
  Object.assign(formData, emptyForm(), { ...record })
  fileList.value = record.modelImage
    ? [{ uid: '-1', name: 'model.png', status: 'done', url: record.modelImage }]
    : []
  thumbnailFileList.value = record.thumbnailImage
    ? [{ uid: '-2', name: 'thumb.png', status: 'done', url: record.thumbnailImage }]
    : []
  modalVisible.value = true
}

const doSave = () => {
  const startModeMap = { oneKey: '一键启动', knobUnlock: '解旋钮锁' }
  const brandName = brandOptions.find((item) => item.value === formData.brandId)?.label || ''
  const agentName = agentOptions.find((item) => item.value === formData.agentId)?.label || ''
  const submitData = {
    ...formData,
    brandName,
    agentName,
    startModeText: formData.startMode ? startModeMap[formData.startMode] : '-',
  }
  if (formData.id) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = {
        ...dataList.value[index],
        ...submitData,
        updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      }
    }
    message.success('编辑成功')
  } else {
    dataList.value.push({
      ...submitData,
      id: Date.now(),
      vehicleCount: 0,
      createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    })
    message.success('新增成功')
  }
  modalVisible.value = false
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  doSave()
}

const handleModalCancel = () => {
  modalVisible.value = false
}
</script>

<style scoped>
:deep(.ml-1) {
  margin-left: 4px;
}
.upload-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #999;
  line-height: 1.5;
}
.upload-tip p {
  margin: 0;
}
</style>
