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

    <a-card title="电池型号">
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
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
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
            <p>格式：PNG 透明底，大小：不超过 1MB</p>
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
            <p>格式：PNG 透明底，大小：不超过 512KB</p>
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
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'

// 品牌选项（实际应从接口获取）
const brandOptions = [
  { label: '雅迪', value: '1' },
  { label: '爱玛', value: '2' },
  { label: '台铃', value: '3' },
]

const queryParams = reactive({
  brandId: undefined,
  modelName: '',
})

const columns = [
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 120 },
  { title: '型号名称', dataIndex: 'modelName', key: 'modelName', width: 180 },
  { title: '电池主图', dataIndex: 'mainImage', key: 'mainImage', width: 100 },
  { title: '缩略图', dataIndex: 'thumbnailImage', key: 'thumbnailImage', width: 140 },
  { title: '电压', dataIndex: 'voltage', key: 'voltage', width: 120 },
  { title: '容量', dataIndex: 'capacity', key: 'capacity', width: 120 },
  { title: '型号介绍', dataIndex: 'remark', key: 'remark', ellipsis: true },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 180 },
  { title: '操作', key: 'action', width: 100, fixed: 'right' },
]

const loading = ref(false)
const dataList = ref([
  {
    id: 1,
    brandName: '雅迪',
    modelName: '石墨烯电池-标准版',
    mainImage: 'https://placehold.co/454x454/1677ff/fff?text=Battery-001',
    thumbnailImage: 'https://placehold.co/170x170/1677ff/thumb-001',
    voltage: 48,
    capacity: 20,
    batteryCount: 2,
    remark: '48V20Ah 石墨烯电池，标准续航',
    createTime: '2026-07-15 10:30:00',
    updateTime: '2026-07-28 09:15:00',
  },
  {
    id: 2,
    brandName: '雅迪',
    modelName: '石墨烯电池-高配版',
    mainImage: 'https://placehold.co/454x454/52c41a/fff?text=Battery-002',
    thumbnailImage: 'https://placehold.co/170x170/52c41a/thumb-002',
    voltage: 72,
    capacity: 32,
    batteryCount: 1,
    remark: '72V32Ah 高配电池，长续航',
    createTime: '2026-07-20 14:20:00',
    updateTime: '2026-07-30 16:40:00',
  },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 2,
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
  queryParams.brandId = undefined
  queryParams.modelName = ''
  fetchData()
}

const modalVisible = ref(false)
const formRef = ref()
const mainFileList = ref([])
const thumbnailFileList = ref([])

const formData = reactive({
  id: null,
  modelName: '',
  voltage: undefined,
  capacity: undefined,
  mainImage: '',
  thumbnailImage: '',
  remark: '',
})

// 电池主图上传校验
const beforeUpload = (file) => {
  const isPng = file.type === 'image/png'
  if (!isPng) {
    message.error('请上传 PNG 格式图片')
    return false
  }
  const isLt1M = file.size / 1024 / 1024 < 1
  if (!isLt1M) {
    message.error('图片大小不能超过 1MB')
    return false
  }
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = (e) => {
    const img = new Image()
    img.src = e.target.result
    img.onload = () => {
      if (img.width !== 454 || img.height !== 454) {
        message.error('电池主图尺寸必须为 454px × 454px')
        return
      }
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
  const isPng = file.type === 'image/png'
  if (!isPng) {
    message.error('请上传 PNG 格式图片')
    return false
  }
  const isLt512K = file.size / 1024 < 512
  if (!isLt512K) {
    message.error('图片大小不能超过 512KB')
    return false
  }
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = (e) => {
    const img = new Image()
    img.src = e.target.result
    img.onload = () => {
      if (img.width !== 170 || img.height !== 170) {
        message.error('缩略图尺寸必须为 170px × 170px')
        return
      }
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
  }
  return false
}

const handleThumbnailRemove = () => {
  thumbnailFileList.value = []
  formData.thumbnailImage = ''
  formRef.value?.clearValidate('thumbnailImage')
}

const rules = {
  modelName: [
    { required: true, message: '请输入型号名称', trigger: 'blur' },
    { max: 64, message: '型号名称最多64位', trigger: 'blur' },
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
  if (formData.id) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = { ...dataList.value[index], ...formData }
    }
    message.success('编辑成功')
  } else {
    dataList.value.push({ ...formData, id: Date.now(), createTime: new Date().toLocaleString() })
    message.success('新增成功')
  }
  modalVisible.value = false
}

const handleModalCancel = () => {
  modalVisible.value = false
}
</script>

<style scoped>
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
