<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属代理商">
              <a-select
                v-model:value="queryParams.agentId"
                placeholder="请选择"
                allow-clear
                :options="agentOptions"
                style="width: 100%"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="型号名称">
              <a-input v-model:value="queryParams.modelName" placeholder="请输入" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary" @click="handleSearch">搜索</a-button>
              <a-button @click="handleReset">重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card title="电池型号">
      <template #extra>
        <a-button type="primary" @click="handleAdd">新增型号</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'mainImage'">
            <a-image :src="record.mainImage" :preview-src-list="[record.mainImage]" :width="40" />
          </template>
          <template v-else-if="column.key === 'thumbnailImage'">
            <a-image
              :src="record.thumbnailImage"
              :preview-src-list="[record.thumbnailImage]"
              :width="40"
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

    <!-- 新增/编辑弹窗：维护基础信息 -->
    <a-modal
      v-model:open="modalVisible"
      :title="formData.id ? '编辑型号' : '新增型号'"
      width="600px"
      destroy-on-close
      @ok="handleModalOk"
      @cancel="modalVisible = false"
    >
      <a-form ref="formRef" :model="formData" :rules="rules" layout="vertical">
        <a-form-item v-if="!formData.id">
          <a-button style="width: 100%" @click="openTemplatePicker">从模板库选择</a-button>
        </a-form-item>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="所属代理商" name="agentId">
              <a-select v-model:value="formData.agentId" placeholder="请选择" allow-clear>
                <a-select-option v-for="item in agentOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="排序" name="sort">
              <a-input-number
                v-model:value="formData.sort"
                style="width: 100%"
                :min="0"
                :precision="0"
                placeholder="请输入排序"
              />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="型号名称" name="modelName">
              <a-input
                v-model:value="formData.modelName"
                placeholder="请输入型号名称"
                :maxlength="64"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="电压（V）" name="voltage">
              <a-input-number
                v-model:value="formData.voltage"
                style="width: 100%"
                :min="0"
                :max="96"
                placeholder="请输入"
              />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="容量（Ah）" name="capacity">
              <a-input-number
                v-model:value="formData.capacity"
                style="width: 100%"
                :min="0"
                :max="100"
                placeholder="请输入"
              />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="电池主图" name="mainImage">
              <a-upload
                v-model:file-list="mainFileList"
                list-type="picture-card"
                :before-upload="beforeUpload"
                :max-count="1"
                @remove="handleRemove"
              >
                <div v-if="mainFileList.length < 1">
                  <PlusOutlined />
                  <div style="margin-top: 8px">上传图片</div>
                </div>
              </a-upload>
            </a-form-item>
          </a-col>
          <a-col :span="12">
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
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="型号介绍" name="remark">
          <a-textarea
            v-model:value="formData.remark"
            placeholder="请输入型号介绍"
            :rows="3"
            :maxlength="255"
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
            <a-form-item label="型号名称">
              <a-input v-model:value="templateQuery.modelName" placeholder="请输入" />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
      <a-table :columns="templateColumns" :data-source="filteredTemplates" :pagination="false">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'select'">
            <a-radio
              :checked="selectedTemplateId === record.id"
              @change="selectedTemplateId = record.id"
            />
          </template>
          <template v-else-if="column.key === 'mainImage'">
            <a-image :src="record.mainImage" :width="40" style="object-fit: cover; border-radius: 4px" />
          </template>
          <template v-else-if="column.key === 'voltage'">
            {{ record.voltage }}V
          </template>
          <template v-else-if="column.key === 'capacity'">
            {{ record.capacity }}Ah
          </template>
        </template>
      </a-table>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import dayjs from '@/utils/dayjs'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { batteryModelList } from '../mock.js'
import { batteryTemplates } from '../../../mock/model-templates'

const route = useRoute()
const router = useRouter()

const columns = [
  { title: '所属代理商', dataIndex: 'agentName', key: 'agentName', width: 120 },
  { title: '型号名称', dataIndex: 'modelName', key: 'modelName', width: 120 },
  { title: '电池主图', dataIndex: 'mainImage', key: 'mainImage', width: 80 },
  { title: '缩略图', dataIndex: 'thumbnailImage', key: 'thumbnailImage', width: 80 },
  { title: '电压（V）', dataIndex: 'voltage', key: 'voltage', width: 120 },
  { title: '容量（Ah）', dataIndex: 'capacity', key: 'capacity', width: 120 },
  { title: '电池数量', dataIndex: 'batteryCount', key: 'batteryCount', width: 100 },
  { title: '排序', dataIndex: 'sort', key: 'sort', width: 80 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 180 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
]

const queryParams = reactive({
  agentId: undefined,
  modelName: '',
})

// 代理商选项（实际应从接口获取）
const agentOptions = [
  { label: '雅迪代理商A', value: '1' },
  { label: '爱玛总代理', value: '2' },
  { label: '台铃代理', value: '3' },
]

const loading = ref(false)
const dataList = ref(batteryModelList)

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

const modalVisible = ref(false)
const formRef = ref()
const mainFileList = ref([])
const thumbnailFileList = ref([])

const emptyForm = () => ({
  id: null,
  agentId: undefined,
  modelName: '',
  voltage: undefined,
  capacity: undefined,
  mainImage: '',
  thumbnailImage: '',
  remark: '',
  sort: 99,
})

const formData = reactive(emptyForm())

// 唯一键：同一代理商内 型号名称，冲突时表单内联提示
const validateModelUnique = (_rule, value) => {
  if (!value || !formData.agentId) return Promise.resolve()
  const conflict = dataList.value.find(
    (item) =>
      item.id !== formData.id && item.agentId === formData.agentId && item.modelName === value,
  )
  return conflict ? Promise.reject('该代理商下已存在同名型号') : Promise.resolve()
}

const rules = {
  agentId: [{ required: true, message: '请选择所属代理商', trigger: 'change' }],
  modelName: [
    { required: true, message: '请输入型号名称', trigger: 'blur' },
    { max: 64, message: '型号名称最多64位', trigger: 'blur' },
    { validator: validateModelUnique, trigger: ['blur', 'change'] },
  ],
  voltage: [{ required: true, message: '请输入电压', trigger: 'blur' }],
  capacity: [{ required: true, message: '请输入容量', trigger: 'blur' }],
  mainImage: [
    {
      required: true,
      validator: (_rule, _value, callback) => {
        if (!formData.mainImage) {
          callback(new Error('请上传电池主图'))
        } else {
          callback()
        }
      },
      trigger: 'change',
    },
  ],
}

const fetchData = async () => {
  loading.value = true
  try {
    // 模拟请求
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchData()
}

const handleDetail = (record) => {
  router.push({ name: 'car-rental-basic-data-battery-model-detail', query: { id: record.id } })
}

onMounted(() => {
  if (route.query.edit === '1' && route.query.id) {
    const target = dataList.value.find((item) => String(item.id) === String(route.query.id))
    if (target) handleEdit(target)
    router.replace({ name: 'car-rental-basic-data-battery-model-list' })
  }
})

const handleReset = () => {
  queryParams.agentId = undefined
  queryParams.modelName = ''
  pagination.value.current = 1
  fetchData()
}

// 电池主图上传校验
const beforeUpload = (file) => {
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = (e) => {
    mainFileList.value = [
      {
        uid: file.uid,
        name: file.name,
        status: 'done',
        url: e.target.result,
      },
    ]
    formData.mainImage = e.target.result
    formRef.value?.clearValidate('mainImage')
  }
  return false
}

const handleRemove = () => {
  mainFileList.value = []
  formData.mainImage = ''
  formRef.value?.clearValidate('mainImage')
}

// 缩略图上传校验
const beforeThumbnailUpload = (file) => {
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = (e) => {
    thumbnailFileList.value = [
      {
        uid: file.uid,
        name: file.name,
        status: 'done',
        url: e.target.result,
      },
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
  batteryTemplates.filter(
    (item) =>
      item.enabled &&
      (!templateQuery.modelName || item.modelName.includes(templateQuery.modelName)),
  ),
)

const templateColumns = [
  { title: '', key: 'select', width: 48 },
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 90 },
  { title: '型号名称', dataIndex: 'modelName', key: 'modelName', width: 160 },
  { title: '电池主图', key: 'mainImage', width: 80 },
  { title: '电压', key: 'voltage', width: 80 },
  { title: '容量', key: 'capacity', width: 80 },
  { title: '型号介绍', dataIndex: 'remark', key: 'remark', ellipsis: true },
]

const openTemplatePicker = () => {
  selectedTemplateId.value = null
  templateQuery.modelName = ''
  templatePickerVisible.value = true
}

const confirmTemplate = () => {
  const tpl = batteryTemplates.find((item) => item.id === selectedTemplateId.value)
  if (!tpl) {
    message.warning('请先选择模板')
    return
  }
  formData.modelName = tpl.modelName
  formData.mainImage = tpl.mainImage
  formData.thumbnailImage = tpl.thumbnailImage
  formData.voltage = tpl.voltage
  formData.capacity = tpl.capacity
  formData.remark = tpl.remark
  mainFileList.value = tpl.mainImage
    ? [{ uid: '-1', name: 'main.png', status: 'done', url: tpl.mainImage }]
    : []
  thumbnailFileList.value = tpl.thumbnailImage
    ? [{ uid: '-2', name: 'thumbnail.png', status: 'done', url: tpl.thumbnailImage }]
    : []
  formRef.value?.clearValidate()
  templatePickerVisible.value = false
}

const handleAdd = () => {
  Object.assign(formData, emptyForm())
  mainFileList.value = []
  thumbnailFileList.value = []
  modalVisible.value = true
}

const handleEdit = (record) => {
  Object.assign(formData, emptyForm(), { ...record })
  // 编辑时回显电池主图
  mainFileList.value = record.mainImage
    ? [{ uid: '-1', name: 'main.png', status: 'done', url: record.mainImage }]
    : []
  // 编辑时回显缩略图
  thumbnailFileList.value = record.thumbnailImage
    ? [{ uid: '-2', name: 'thumbnail.png', status: 'done', url: record.thumbnailImage }]
    : []
  modalVisible.value = true
}

const doSave = () => {
  const agentName = agentOptions.find((item) => item.value === formData.agentId)?.label || ''
  if (formData.id) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = {
        ...dataList.value[index],
        ...formData,
        agentName,
        updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      }
    }
    message.success('编辑成功')
  } else {
    dataList.value.push({
      ...formData,
      agentName,
      id: Date.now(),
      batteryCount: 0,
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
</script>

<style scoped>
:deep(.ml-1) {
  margin-left: 4px;
}
</style>
