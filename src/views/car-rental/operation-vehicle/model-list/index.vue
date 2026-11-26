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
          <a-col :span="6">
            <a-form-item label="中控类型">
              <a-select
                v-model:value="queryParams.protocolType"
                placeholder="请选择"
                allow-clear
              >
                <a-select-option value="HTTP">HTTP</a-select-option>
                <a-select-option value="TCP">TCP</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select v-model:value="queryParams.enabled" placeholder="请选择" allow-clear>
                <a-select-option :value="true">启用</a-select-option>
                <a-select-option :value="false">禁用</a-select-option>
              </a-select>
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

    <a-card title="车型管理">
      <template #extra>
        <a-dropdown>
          <a-button type="primary">新增车型</a-button>
          <template #overlay>
            <a-menu @click="handleAddMenuClick">
              <a-menu-item key="blank">新增车型</a-menu-item>
              <a-menu-item key="template">从模板库选择</a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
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
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.enabled ? 'green' : 'default'">
              {{ record.enabled ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleConfig(record)">功能配置</a>
              <a @click="handleToggleStatus(record)">{{ record.enabled ? '禁用' : '启用' }}</a>
              <a-popconfirm title="确认删除该车型？" @confirm="handleDelete(record)">
                <a class="danger-text">删除</a>
              </a-popconfirm>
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
            show-count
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
            show-count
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

    <!-- 从模板库选择弹窗：卡片网格，点击卡片即回填表单并关闭 -->
    <a-modal
      v-model:open="templatePickerVisible"
      title="从模板库选择"
      width="1100px"
      :footer="null"
      @cancel="templatePickerVisible = false"
    >
      <!-- 筛选区：与钱包流水等弹窗一致，卡片包表单 + 独立操作行 -->
      <a-card class="mb-3" :bordered="false">
        <a-form>
          <a-row :gutter="16">
            <a-col :span="8">
              <a-form-item label="车型名称">
                <a-input
                  v-model:value="templateQuery.modelName"
                  placeholder="请输入车型名称"
                  allow-clear
                />
              </a-form-item>
            </a-col>
          </a-row>
          <a-row justify="end">
            <a-col>
              <a-space>
                <a-button type="primary" @click="handleTemplateSearch">搜索</a-button>
                <a-button @click="handleTemplateReset">重置</a-button>
              </a-space>
            </a-col>
          </a-row>
        </a-form>
      </a-card>
      <div v-if="filteredTemplates.length" class="template-grid">
        <a-card
          v-for="item in pagedTemplates"
          :key="item.id"
          hoverable
          @click="applyTemplate(item)"
        >
          <template #cover>
            <img class="template-card__cover" :src="item.modelImage" :alt="item.modelName" />
          </template>
          <a-card-meta :title="item.modelName" :description="item.modelIntro || '-'" />
        </a-card>
      </div>
      <a-empty v-else description="没有匹配的模板" />
      <a-pagination
        v-if="filteredTemplates.length"
        v-model:current="templatePagination.current"
        class="template-pagination"
        :page-size="templatePagination.pageSize"
        :total="filteredTemplates.length"
        :show-size-changer="false"
        show-quick-jumper
        :show-total="(total) => `共 ${total} 条`"
      />
    </a-modal>

    <!-- 功能配置弹窗 -->
    <a-modal
      v-model:open="configVisible"
      title="功能配置"
      width="720px"
      :footer="null"
      @cancel="handleConfigCancel"
    >
      <a-table
        :columns="configColumns"
        :data-source="configData"
        :pagination="false"
        :show-header="true"
        :custom-row="configCustomRow"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="record.isGroupHeader">
            <template v-if="column.key === 'group'">
              <span class="group-name">{{ record.groupName }}</span>
            </template>
            <template v-else-if="column.key === 'selectAll'">
              <span class="comm-cell">
                <span class="comm-label">全选</span>
                <a-checkbox
                  :checked="record.groupAllSelected"
                  @change="toggleGroupAll(record.groupKey)"
                />
              </span>
            </template>
          </template>
          <template v-else>
            <template v-if="column.key === 'featureName'">
              {{ record.name }}
            </template>
            <template v-else-if="column.key === 'action'">
              {{ record.action }}
            </template>
            <template v-else-if="column.key === 'commType'">
              <span class="comm-cell">
                <span class="comm-label">网络</span>
                <a-checkbox :checked="record.enabled" @change="toggleFeature(record)" />
              </span>
            </template>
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
import { message, Modal } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { vehicleModelList } from '../mock.js'
import { vehicleTemplates } from '../../mock/model-templates'

const router = useRouter()
const route = useRoute()

// 代理商 / 品牌选项（实际应从接口获取）
const agentOptions = [
  { label: '雅迪代理商A', value: '1' },
  { label: '爱玛总代理', value: '2' },
  { label: '台铃代理', value: '3' },
]

const brandOptions = [
  { label: '雅迪', value: '1' },
  { label: '爱玛', value: '2' },
  { label: '台铃', value: '3' },
]

const queryParams = reactive({
  agentId: undefined,
  modelName: '',
  protocolType: undefined,
  enabled: undefined,
})

const columns = [
  { title: '所属代理商', dataIndex: 'agentName', key: 'agentName', width: 140 },
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 100 },
  { title: '车型名称', dataIndex: 'modelName', key: 'modelName', width: 120 },
  { title: '车型主图', dataIndex: 'modelImage', key: 'modelImage', width: 90 },
  { title: '缩略图', dataIndex: 'thumbnailImage', key: 'thumbnailImage', width: 90 },
  { title: '中控类型', dataIndex: 'protocolType', key: 'protocolType', width: 120 },
  { title: '启动方式', dataIndex: 'startModeText', key: 'startMode', width: 120 },
  { title: '车型介绍', dataIndex: 'modelIntro', key: 'modelIntro', ellipsis: true },
  { title: '数量', dataIndex: 'vehicleCount', key: 'vehicleCount', width: 100 },
  { title: '排序', dataIndex: 'sort', key: 'sort', width: 100 },
  { title: '状态', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 180 },
  { title: '操作', key: 'action', width: 260, fixed: 'right' },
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
  queryParams.protocolType = undefined
  queryParams.enabled = undefined
  fetchData()
}

// 删除：车型下仍有车辆时不允许删除
const handleDelete = (record) => {
  if (Number(record.vehicleCount) > 0) {
    message.warning('该车型下仍有车辆，无法删除')
    return
  }
  dataList.value = dataList.value.filter((item) => item.id !== record.id)
  pagination.value.total = dataList.value.length
  message.success('删除成功')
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

// 唯一键：当前运营商内 车型名称 + 中控类型，冲突时表单内联提示
const validateModelUnique = (_rule, value) => {
  if (!value) return Promise.resolve()
  const conflict = dataList.value.find(
    (item) =>
      item.id !== formData.id &&
      item.modelName === value &&
      (item.protocolType || '') === (formData.protocolType || ''),
  )
  return conflict
    ? Promise.reject('已存在同名且同中控类型的车型')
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

// 从模板库选择：点击卡片即回填描述性字段并关闭，保存后与模板无关联
const templatePickerVisible = ref(false)
const templateQuery = reactive({ modelName: '' })
const templateFilters = reactive({ modelName: '' })

const filteredTemplates = computed(() =>
  vehicleTemplates.filter(
    (item) =>
      item.enabled &&
      (!templateFilters.modelName || item.modelName.includes(templateFilters.modelName)),
  ),
)

// 模板库模拟分页：一页 10 个
const templatePagination = reactive({ current: 1, pageSize: 10 })

const pagedTemplates = computed(() => {
  const { current, pageSize } = templatePagination
  const start = (current - 1) * pageSize
  return filteredTemplates.value.slice(start, start + pageSize)
})

const handleTemplateSearch = () => {
  templateFilters.modelName = templateQuery.modelName
  templatePagination.current = 1
}

const handleTemplateReset = () => {
  templateQuery.modelName = ''
  templateFilters.modelName = ''
  templatePagination.current = 1
}

const openTemplatePicker = () => {
  templateQuery.modelName = ''
  templateFilters.modelName = ''
  templatePagination.current = 1
  templatePickerVisible.value = true
}

const applyTemplate = (tpl) => {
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
  modalVisible.value = true
}

// 新增车型：新增车型 / 从模板库选择
const handleAddMenuClick = ({ key }) => {
  Object.assign(formData, emptyForm())
  fileList.value = []
  thumbnailFileList.value = []
  if (key === 'template') {
    openTemplatePicker()
    return
  }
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
      enabled: true,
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

// 启用 / 禁用：与平台端同口径，二次确认后切换
const handleToggleStatus = (record) => {
  const actionText = record.enabled ? '禁用' : '启用'
  Modal.confirm({
    title: `${actionText}车型`,
    content: `确定要${actionText}该车型吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      record.enabled = !record.enabled
      message.success(`车型已${actionText}`)
    },
  })
}

// 功能配置：按分组维护车型支持的中控功能项
const configVisible = ref(false)
const configRecord = ref(null)

const configColumns = [
  { title: '分组', dataIndex: 'groupName', key: 'group' },
  { title: '功能名称', dataIndex: 'name', key: 'featureName' },
  { title: '功能操作', dataIndex: 'action', key: 'action' },
  { title: '通信方式', dataIndex: 'commType', key: 'commType' },
  { title: '', dataIndex: 'selectAll', key: 'selectAll' },
]

const featureGroups = reactive([
  {
    key: 'smartControl',
    name: '智能控制',
    features: [
      { key: 'powerLock', name: '车辆启停', action: '启动、停止', enabled: true },
      { key: 'findCar', name: '寻车', action: '寻车', enabled: true },
      { key: 'antiTheft', name: '防盗报警', action: '设防、解除设防', enabled: true },
      { key: 'reportLost', name: '报失模式', action: '锁车、解锁', enabled: true },
    ],
  },
])

const configData = computed(() => {
  const rows = []
  featureGroups.forEach((group) => {
    rows.push({
      groupKey: group.key,
      groupName: group.name,
      isGroupHeader: true,
      groupAllSelected: group.features.every((item) => item.enabled),
    })
    group.features.forEach((feature) => {
      rows.push({
        ...feature,
        groupKey: group.key,
        isGroupHeader: false,
      })
    })
  })
  return rows
})

const toggleGroupAll = (groupKey) => {
  const group = featureGroups.find((item) => item.key === groupKey)
  if (!group) return
  const allSelected = group.features.every((item) => item.enabled)
  group.features.forEach((item) => {
    item.enabled = !allSelected
  })
}

const toggleFeature = (record) => {
  const group = featureGroups.find((item) => item.key === record.groupKey)
  const feature = group?.features.find((item) => item.key === record.key)
  if (feature) {
    feature.enabled = !feature.enabled
  }
}

const configCustomRow = (record) => {
  return record.isGroupHeader ? { class: 'group-header-row' } : {}
}

const handleConfig = (record) => {
  configRecord.value = record
  configVisible.value = true
}

const handleConfigCancel = () => {
  configVisible.value = false
}
</script>

<style scoped>
:deep(.ant-table-thead > tr > th) {
  white-space: nowrap;
}
:deep(.ant-table-tbody > tr > td:last-child) {
  white-space: nowrap;
}
:deep(.ml-1) {
  margin-left: 4px;
}
.danger-text {
  color: #ff4d4f;
}
.group-name {
  font-weight: 600;
  font-size: 15px;
}
.group-header-row {
  background-color: #f0f5ff;
}
.comm-cell {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.comm-label {
  white-space: nowrap;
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
/* 模板库卡片网格 */
.template-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
}
.template-pagination {
  margin-top: 16px;
  text-align: right;
}
.template-grid :deep(.ant-card) {
  cursor: pointer;
}
.template-card__cover {
  display: block;
  width: 100%;
  height: 120px;
  object-fit: cover;
  background: #fafafa;
}
/* 描述最多两行，卡片高度保持一致 */
.template-grid :deep(.ant-card-meta-description) {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
