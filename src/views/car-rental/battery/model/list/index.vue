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
            <a-form-item label="型号名称">
              <a-input v-model:value="queryParams.modelName" placeholder="请输入" />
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
              <a-button type="primary" @click="handleSearch">搜索</a-button>
              <a-button @click="handleReset">重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card title="电池型号管理">
      <template #extra>
        <a-dropdown>
          <a-button type="primary">新增型号</a-button>
          <template #overlay>
            <a-menu @click="handleAddMenuClick">
              <a-menu-item key="blank">新增型号</a-menu-item>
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
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.enabled ? 'green' : 'default'">
              {{ record.enabled ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleToggleStatus(record)">{{ record.enabled ? '禁用' : '启用' }}</a>
              <a-popconfirm title="确认删除该型号？" @confirm="handleDelete(record)">
                <a class="danger-text">删除</a>
              </a-popconfirm>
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
        <a-form-item label="型号名称" name="modelName">
          <a-input
            v-model:value="formData.modelName"
            placeholder="请输入型号名称"
            :maxlength="64"
            show-count
          />
        </a-form-item>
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
        <a-form-item label="电压" name="voltage">
          <a-input-number
            v-model:value="formData.voltage"
            style="width: 100%"
            :min="0"
            :max="96"
            addon-after="V"
            placeholder="请输入"
          />
        </a-form-item>
        <a-form-item label="容量" name="capacity">
          <a-input-number
            v-model:value="formData.capacity"
            style="width: 100%"
            :min="0"
            :max="100"
            addon-after="Ah"
            placeholder="请输入"
          />
        </a-form-item>
        <a-form-item label="型号介绍" name="remark">
          <a-textarea
            v-model:value="formData.remark"
            placeholder="请输入型号介绍"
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
              <a-form-item label="型号名称">
                <a-input
                  v-model:value="templateQuery.modelName"
                  placeholder="请输入型号名称"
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
            <img class="template-card__cover" :src="item.mainImage" :alt="item.modelName" />
          </template>
          <a-card-meta :title="item.modelName" :description="item.remark || '-'" />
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
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import dayjs from '@/utils/dayjs'
import { useRoute, useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { batteryModelList } from '../mock.js'
import { batteryTemplates } from '../../../mock/model-templates'

const route = useRoute()
const router = useRouter()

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

const columns = [
  { title: '所属代理商', dataIndex: 'agentName', key: 'agentName', width: 140 },
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 100 },
  { title: '型号名称', dataIndex: 'modelName', key: 'modelName', width: 120 },
  { title: '电池主图', dataIndex: 'mainImage', key: 'mainImage', width: 90 },
  { title: '缩略图', dataIndex: 'thumbnailImage', key: 'thumbnailImage', width: 90 },
  { title: '电压（V）', dataIndex: 'voltage', key: 'voltage', width: 120 },
  { title: '容量（Ah）', dataIndex: 'capacity', key: 'capacity', width: 120 },
  { title: '型号介绍', dataIndex: 'remark', key: 'remark', ellipsis: true },
  { title: '数量', dataIndex: 'batteryCount', key: 'batteryCount', width: 100 },
  { title: '排序', dataIndex: 'sort', key: 'sort', width: 80 },
  { title: '状态', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 180 },
  { title: '操作', key: 'action', width: 260, fixed: 'right' },
]

const queryParams = reactive({
  agentId: undefined,
  modelName: '',
  enabled: undefined,
})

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
  brandId: undefined,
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

// 唯一键：当前运营商内 型号名称，冲突时表单内联提示
const validateModelUnique = (_rule, value) => {
  if (!value) return Promise.resolve()
  const conflict = dataList.value.find(
    (item) => item.id !== formData.id && item.modelName === value,
  )
  return conflict ? Promise.reject('已存在同名型号') : Promise.resolve()
}

const rules = {
  brandId: [{ required: true, message: '请选择所属品牌', trigger: 'change' }],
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

// 启用 / 禁用：与平台端同口径，二次确认后切换
const handleToggleStatus = (record) => {
  const actionText = record.enabled ? '禁用' : '启用'
  Modal.confirm({
    title: `${actionText}型号`,
    content: `确定要${actionText}该型号吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      record.enabled = !record.enabled
      message.success(`型号已${actionText}`)
    },
  })
}

// 删除：型号下仍有电池时不允许删除
const handleDelete = (record) => {
  if (Number(record.batteryCount) > 0) {
    message.warning('该型号下仍有电池，无法删除')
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
    router.replace({ name: 'car-rental-basic-data-battery-model-list' })
  }
})

const handleReset = () => {
  queryParams.agentId = undefined
  queryParams.modelName = ''
  queryParams.enabled = undefined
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

// 从模板库选择：点击卡片即回填描述性字段并关闭，保存后与模板无关联
const templatePickerVisible = ref(false)
const templateQuery = reactive({ modelName: '' })
const templateFilters = reactive({ modelName: '' })

const filteredTemplates = computed(() =>
  batteryTemplates.filter(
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
  modalVisible.value = true
}

// 新增型号：新增型号 / 从模板库选择
const handleAddMenuClick = ({ key }) => {
  Object.assign(formData, emptyForm())
  mainFileList.value = []
  thumbnailFileList.value = []
  if (key === 'template') {
    openTemplatePicker()
    return
  }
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
  const brandName = brandOptions.find((item) => item.value === formData.brandId)?.label || ''
  const agentName = agentOptions.find((item) => item.value === formData.agentId)?.label || ''
  if (formData.id) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = {
        ...dataList.value[index],
        ...formData,
        brandName,
        agentName,
        updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      }
    }
    message.success('编辑成功')
  } else {
    dataList.value.push({
      ...formData,
      brandName,
      agentName,
      id: Date.now(),
      batteryCount: 0,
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
