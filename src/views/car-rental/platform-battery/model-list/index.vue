<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属品牌">
              <a-select v-model:value="queryParams.brandId" placeholder="请选择" allow-clear>
                <a-select-option v-for="item in brandOptions" :key="item.value" :value="item.value">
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
              <a-button type="primary" @click="fetchData">搜索</a-button>
              <a-button @click="handleReset">重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card title="电池型号管理">
      <template #extra>
        <a-button type="primary" @click="handleAdd">新增型号</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'mainImage'">
            <a-image
              :src="record.mainImage"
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
          <template v-else-if="column.key === 'voltage'">
            {{ record.voltage }}V
          </template>
          <template v-else-if="column.key === 'capacity'">
            {{ record.capacity }}Ah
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
              <a class="danger-link" @click="handleDelete(record)">删除</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="formData.id ? '编辑型号' : '新增型号'"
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
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import dayjs from '@/utils/dayjs'
import { message, Modal } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { batteryTemplates } from '../../mock/model-templates'

// 品牌选项（实际应从接口获取）
const brandOptions = [
  { label: '品牌A', value: '1' },
  { label: '品牌B', value: '2' },
  { label: '品牌C', value: '3' },
]

const queryParams = reactive({
  brandId: undefined,
  modelName: '',
  enabled: undefined,
})

const columns = [
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 120 },
  { title: '型号名称', dataIndex: 'modelName', key: 'modelName', width: 120 },
  { title: '电池主图', dataIndex: 'mainImage', key: 'mainImage', width: 90 },
  { title: '缩略图', dataIndex: 'thumbnailImage', key: 'thumbnailImage', width: 90 },
  { title: '电压（V）', dataIndex: 'voltage', key: 'voltage', width: 120 },
  { title: '容量（Ah）', dataIndex: 'capacity', key: 'capacity', width: 120 },
  { title: '型号介绍', dataIndex: 'remark', key: 'remark', ellipsis: true },
  { title: '状态', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 180 },
  { title: '操作', key: 'action', width: 260, fixed: 'right' },
]

const loading = ref(false)
// 模板库数据（与运营端模板选择弹窗共享）
const dataList = ref(batteryTemplates)

const pagination = computed(() => ({
  current: 1,
  pageSize: 10,
  total: dataList.value.length,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
}))

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 300)
}

const handleReset = () => {
  queryParams.brandId = undefined
  queryParams.modelName = ''
  queryParams.enabled = undefined
  fetchData()
}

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

const handleDelete = (record) => {
  Modal.confirm({
    title: '删除型号',
    content: '确定要删除该型号吗？',
    okText: '确定',
    cancelText: '取消',
    onOk() {
      dataList.value = dataList.value.filter((item) => item.id !== record.id)
      message.success('删除成功')
    },
  })
}

const modalVisible = ref(false)
const formRef = ref()
const mainFileList = ref([])
const thumbnailFileList = ref([])

const formData = reactive({
  id: null,
  brandId: undefined,
  modelName: '',
  voltage: undefined,
  capacity: undefined,
  mainImage: '',
  thumbnailImage: '',
  remark: '',
})

// 模板唯一键：品牌 + 型号名称，冲突时表单内联提示
const validateModelUnique = (_rule, value) => {
  if (!value || !formData.brandId) return Promise.resolve()
  const conflict = dataList.value.find(
    (item) => item.id !== formData.id && item.brandId === formData.brandId && item.modelName === value,
  )
  return conflict
    ? Promise.reject('该品牌下已存在同名型号')
    : Promise.resolve()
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
    formRef.value?.clearValidate('thumbnailImage')
  }
  return false
}

const handleThumbnailRemove = () => {
  thumbnailFileList.value = []
  formData.thumbnailImage = ''
  formRef.value?.clearValidate('thumbnailImage')
}

const rules = {
  brandId: [{ required: true, message: '请选择所属品牌', trigger: 'change' }],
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

const handleAdd = () => {
  mainFileList.value = []
  thumbnailFileList.value = []
  Object.assign(formData, {
    id: null,
    brandId: undefined,
    modelName: '',
    voltage: undefined,
    capacity: undefined,
    mainImage: '',
    thumbnailImage: '',
    remark: '',
  })
  modalVisible.value = true
}

const handleEdit = (record) => {
  Object.assign(formData, { ...record })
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

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  const brandName = brandOptions.find((item) => item.value === formData.brandId)?.label || ''
  const updateTime = dayjs().format('YYYY-MM-DD HH:mm:ss')
  if (formData.id) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = { ...dataList.value[index], ...formData, brandName, updateTime }
    }
    message.success('编辑成功')
  } else {
    dataList.value.push({
      ...formData,
      brandName,
      enabled: true,
      id: Date.now(),
      createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    })
    message.success('新增成功')
  }
  modalVisible.value = false
}

const handleModalCancel = () => {
  modalVisible.value = false
}
</script>

<style scoped>
:deep(.ant-table-thead > tr > th) {
  white-space: nowrap;
}
:deep(.ant-table-tbody > tr > td:last-child) {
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
.danger-link {
  color: #ff4d4f;
}
</style>
