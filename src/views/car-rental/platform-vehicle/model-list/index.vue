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
            <a-form-item label="车型名称">
              <a-input v-model:value="queryParams.modelName" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="中控类型">
              <a-select v-model:value="queryParams.protocolType" placeholder="请选择" allow-clear>
                <a-select-option value="HTTP">HTTP</a-select-option>
                <a-select-option value="TCP">TCP</a-select-option>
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
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleConfig(record)">功能配置</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑弹窗 -->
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
      </a-form>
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
import { ref, reactive, watch, computed } from 'vue'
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
  protocolType: undefined,
})

const columns = [
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 120 },
  { title: '车型名称', dataIndex: 'modelName', key: 'modelName', width: 180 },
  { title: '车型主图', dataIndex: 'modelImage', key: 'modelImage', width: 100 },
  { title: '缩略图', dataIndex: 'thumbnailImage', key: 'thumbnailImage', width: 140 },
  { title: '中控类型', dataIndex: 'protocolType', key: 'protocolType', width: 120 },
  { title: '启动方式', dataIndex: 'startModeText', key: 'startMode', width: 120 },
  { title: '车型介绍', dataIndex: 'modelIntro', key: 'modelIntro', ellipsis: true },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 180 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
]

const loading = ref(false)
const dataList = ref([
  {
    id: 1,
    brandName: '雅迪',
    modelName: '电动两轮-标准版',
    modelImage: 'https://placehold.co/454x454/1677ff/fff?text=Model-001',
    thumbnailImage: 'https://placehold.co/170x170/1677ff/thumb-001',
    protocolType: 'HTTP',
    startMode: 'oneKey',
    startModeText: '一键启动',
    modelIntro: '标准版电动两轮车，适合城市日常通勤',
    createTime: '2026-07-15 10:30:00',
    updateTime: '2026-07-28 09:15:00',
  },
  {
    id: 2,
    brandName: '雅迪',
    modelName: '电动两轮-高配版',
    modelImage: 'https://placehold.co/454x454/52c41a/fff?text=Model-002',
    thumbnailImage: 'https://placehold.co/170x170/52c41a/thumb-002',
    protocolType: 'TCP',
    startMode: '',
    startModeText: '-',
    modelIntro: '高配版电动两轮车，续航更长，动力更强',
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
  queryParams.protocolType = undefined
  fetchData()
}

const modalVisible = ref(false)
const formRef = ref()
const fileList = ref([])
const thumbnailFileList = ref([])

const formData = reactive({
  id: null,
  modelName: '',
  modelImage: '',
  thumbnailImage: '',
  modelIntro: '',
  protocolType: undefined,
  startMode: undefined,
})

const rules = {
  modelName: [
    { required: true, message: '请输入车型名称', trigger: 'blur' },
    { max: 64, message: '车型名称最多64位', trigger: 'blur' },
  ],
  modelImage: [{ required: true, message: '请上传车型主图', trigger: 'change' }],
  protocolType: [{ required: true, message: '请选择中控类型', trigger: 'change' }],
  startMode:
    formData.protocolType === 'HTTP'
      ? [{ required: true, message: '请选择启动方式', trigger: 'change' }]
      : [],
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
        message.error('图片尺寸必须为 454px × 454px')
        return
      }
      fileList.value = [{ uid: file.uid, name: file.name, status: 'done', url: e.target.result }]
      formData.modelImage = e.target.result
      formRef.value?.clearValidate('modelImage')
    }
  }
  return false
}

const handleRemove = () => {
  fileList.value = []
  formData.modelImage = ''
}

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
        { uid: file.uid, name: file.name, status: 'done', url: e.target.result },
      ]
      formData.thumbnailImage = e.target.result
    }
  }
  return false
}

const handleThumbnailRemove = () => {
  thumbnailFileList.value = []
  formData.thumbnailImage = ''
}

const handleAdd = () => {
  fileList.value = []
  thumbnailFileList.value = []
  Object.assign(formData, {
    id: null,
    modelName: '',
    modelImage: '',
    thumbnailImage: '',
    modelIntro: '',
    protocolType: undefined,
    startMode: undefined,
  })
  modalVisible.value = true
}

const handleEdit = (record) => {
  Object.assign(formData, { ...record })
  fileList.value = record.modelImage
    ? [{ uid: '-1', name: 'model.png', status: 'done', url: record.modelImage }]
    : []
  thumbnailFileList.value = record.thumbnailImage
    ? [{ uid: '-2', name: 'thumb.png', status: 'done', url: record.thumbnailImage }]
    : []
  modalVisible.value = true
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  const startModeMap = { oneKey: '一键启动', knobUnlock: '解旋钮锁' }
  const submitData = {
    ...formData,
    startModeText: formData.startMode ? startModeMap[formData.startMode] : '-',
  }
  if (formData.id) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = { ...dataList.value[index], ...submitData }
    }
    message.success('编辑成功')
  } else {
    dataList.value.push({ ...submitData, id: Date.now() })
    message.success('新增成功')
  }
  modalVisible.value = false
}

const handleModalCancel = () => {
  modalVisible.value = false
}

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
      { key: 'powerLock', name: '车辆启停', action: '开锁、关锁', enabled: true },
      { key: 'findCar', name: '寻车', action: '寻车', enabled: true },
      { key: 'antiTheft', name: '防盗报警', action: '设防、解除设防', enabled: true },
      { key: 'reportLost', name: '报失模式', action: '报失、解除报失', enabled: true },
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
.upload-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #999;
  line-height: 1.5;
}
.upload-tip p {
  margin: 0;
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
</style>
