<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-select
                v-model:value="queryParams.shopId"
                placeholder="请选择"
                allow-clear
                :options="shopOptions"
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
        <a-button type="primary" @click="handleAdd"> 新增型号 </a-button>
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
          <template v-else-if="column.key === 'rentalPeriod'">
            {{ formatRentalPeriod(record.rentalPeriod) }}
          </template>
          <template v-else-if="column.key === 'baseHourPrice'">
            {{ formatPrice(record.baseHourPrice) }}
          </template>
          <template v-else-if="column.key === 'baseDayPrice'">
            {{ formatPrice(record.baseDayPrice) }}
          </template>
          <template v-else-if="column.key === 'baseWeekPrice'">
            {{ formatPrice(record.baseWeekPrice) }}
          </template>
          <template v-else-if="column.key === 'baseMonthPrice'">
            {{ formatPrice(record.baseMonthPrice) }}
          </template>
          <template v-else-if="column.key === 'deposit'">
            {{ formatPrice(record.deposit) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a-popconfirm title="确认删除该型号？" @confirm="handleDelete(record)">
                <a class="danger-text">删除</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑型号' : '新增型号'"
      width="800px"
      @ok="handleModalOk"
      @cancel="modalVisible = false"
    >
      <a-form ref="formRef" :model="formData" :rules="rules" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="型号名称" name="modelName">
              <a-input
                v-model:value="formData.modelName"
                placeholder="请输入型号名称"
                show-count
                :maxlength="64"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="排序" name="sort">
              <a-input-number
                v-model:value="formData.sort"
                style="width: 100%"
                :min="0"
                placeholder="请输入排序值"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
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
          </a-col>
          <a-col :span="12">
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
          </a-col>
          <a-col :span="12">
            <a-form-item label="电池主图" name="mainImage">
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
          </a-col>
          <a-col :span="12">
            <a-form-item label="电池缩略图" name="thumbnailImage">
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
          </a-col>
          <a-col :span="24">
            <a-form-item label="租赁方案" required>
              <a-checkbox-group v-model:value="formData.rentalPeriod">
                <a-checkbox value="hour">时租</a-checkbox>
                <a-checkbox value="day">日租</a-checkbox>
                <a-checkbox value="week">周租</a-checkbox>
                <a-checkbox value="month">月租</a-checkbox>
              </a-checkbox-group>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="baseHourPrice" :required="formData.rentalPeriod.includes('hour')">
              <template #label>
                时租
                <a-tooltip title="按小时计算">
                  <question-circle-outlined class="ml-1" />
                </a-tooltip>
              </template>
              <a-input-number
                v-model:value="formData.baseHourPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addon-before="getCurrencySymbol('IDR')"
                :controls="false"
                placeholder="请输入"
                :disabled="!formData.rentalPeriod.includes('hour')"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="baseDayPrice" :required="formData.rentalPeriod.includes('day')">
              <template #label>
                日租
                <a-tooltip title="按天计算">
                  <question-circle-outlined class="ml-1" />
                </a-tooltip>
              </template>
              <a-input-number
                v-model:value="formData.baseDayPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addon-before="getCurrencySymbol('IDR')"
                :controls="false"
                placeholder="请输入"
                :disabled="!formData.rentalPeriod.includes('day')"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="baseWeekPrice" :required="formData.rentalPeriod.includes('week')">
              <template #label>
                周租
                <a-tooltip title="按 7 天计算">
                  <question-circle-outlined class="ml-1" />
                </a-tooltip>
              </template>
              <a-input-number
                v-model:value="formData.baseWeekPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addon-before="getCurrencySymbol('IDR')"
                :controls="false"
                placeholder="请输入"
                :disabled="!formData.rentalPeriod.includes('week')"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="baseMonthPrice" :required="formData.rentalPeriod.includes('month')">
              <template #label>
                月租
                <a-tooltip title="按 30 天计算">
                  <question-circle-outlined class="ml-1" />
                </a-tooltip>
              </template>
              <a-input-number
                v-model:value="formData.baseMonthPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addon-before="getCurrencySymbol('IDR')"
                :controls="false"
                placeholder="请输入"
                :disabled="!formData.rentalPeriod.includes('month')"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="押金" name="deposit">
              <a-input-number
                v-model:value="formData.deposit"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addon-before="getCurrencySymbol('IDR')"
                :controls="false"
                placeholder="请输入"
              />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="电池介绍" name="remark">
              <a-textarea
                v-model:value="formData.remark"
                placeholder="请输入电池介绍"
                :rows="3"
                show-count
                :maxlength="255"
              />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { PlusOutlined, QuestionCircleOutlined } from '@ant-design/icons-vue'
import { batteryModelList } from '../mock.js'
import { getCurrencySymbol } from '@/utils/utils'

const route = useRoute()
const router = useRouter()

const formatPrice = (price) => {
  if (price == null || isNaN(price)) return '-'
  return `Rp ${Number(price).toFixed(2)}`
}

const rentalPeriodMap = {
  hour: '时租',
  day: '日租',
  week: '周租',
  month: '月租',
}

const formatRentalPeriod = (periods) => {
  if (!periods || !periods.length) return '-'
  return periods.map((p) => rentalPeriodMap[p] || p).join('、')
}

const columns = [
  { title: '型号名称', dataIndex: 'modelName', key: 'modelName' },
  { title: '电池主图', dataIndex: 'mainImage', key: 'mainImage' },
  { title: '电池缩略图', dataIndex: 'thumbnailImage', key: 'thumbnailImage' },
  { title: '电压（V）', dataIndex: 'voltage', key: 'voltage', width: 120 },
  { title: '容量（Ah）', dataIndex: 'capacity', key: 'capacity', width: 120 },
  { title: '电池数量', dataIndex: 'batteryCount', key: 'batteryCount', width: 100 },
  { title: '租赁方案', dataIndex: 'rentalPeriod', key: 'rentalPeriod', width: 180 },
  { title: '时租（IDR）', dataIndex: 'baseHourPrice', key: 'baseHourPrice', width: 150 },
  { title: '日租（IDR）', dataIndex: 'baseDayPrice', key: 'baseDayPrice', width: 150 },
  { title: '周租（IDR）', dataIndex: 'baseWeekPrice', key: 'baseWeekPrice', width: 150 },
  { title: '月租（IDR）', dataIndex: 'baseMonthPrice', key: 'baseMonthPrice', width: 150 },
  { title: '押金（IDR）', dataIndex: 'deposit', key: 'deposit', width: 150 },
  { title: '排序', dataIndex: 'sort', key: 'sort', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 180 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
]

const queryParams = reactive({
  shopId: undefined,
  modelName: '',
})

const shopOptions = [
  { label: '雅迪中心店', value: '1' },
  { label: '雅迪城东店', value: '2' },
  { label: '雅迪城西店', value: '3' },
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
const isEdit = ref(false)
const formRef = ref()
const fileList = ref([])
const thumbnailFileList = ref([])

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
        message.error('图片尺寸必须为 454px × 454px')
        return
      }
      fileList.value = [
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
  fileList.value = []
  formData.mainImage = ''
  formRef.value?.clearValidate('mainImage')
}

// 电池缩略图上传校验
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
        message.error('图片尺寸必须为 170px × 170px')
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

const formData = reactive({
  id: null,
  modelName: '',
  voltage: null,
  capacity: null,
  sort: null,
  mainImage: '',
  thumbnailImage: '',
  rentalPeriod: ['hour', 'day', 'week', 'month'],
  baseHourPrice: null,
  baseDayPrice: null,
  baseWeekPrice: null,
  baseMonthPrice: null,
  deposit: null,
  remark: '',
})

const rules = {
  modelName: [
    { required: true, message: '请输入型号名称', trigger: 'blur' },
    { max: 64, message: '型号名称最多64位', trigger: 'blur' },
  ],
  voltage: [{ required: true, message: '请输入电压', trigger: 'blur' }],
  capacity: [{ required: true, message: '请输入容量', trigger: 'blur' }],
  sort: [{ required: true, message: '请输入排序值', trigger: 'blur' }],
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
  baseHourPrice: [
    {
      validator: (_rule, value, callback) => {
        if (formData.rentalPeriod.includes('hour')) {
          if (value == null || value === '') {
            callback(new Error('请输入时租'))
          } else if (value < 0) {
            callback(new Error('时租不能小于 0'))
          } else {
            callback()
          }
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
  baseDayPrice: [
    {
      validator: (_rule, value, callback) => {
        if (formData.rentalPeriod.includes('day')) {
          if (value == null || value === '') {
            callback(new Error('请输入日租'))
          } else if (value < 0) {
            callback(new Error('日租不能小于 0'))
          } else {
            callback()
          }
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
  baseWeekPrice: [
    {
      validator: (_rule, value, callback) => {
        if (formData.rentalPeriod.includes('week')) {
          if (value == null || value === '') {
            callback(new Error('请输入周租'))
          } else if (value < 0) {
            callback(new Error('周租不能小于 0'))
          } else {
            callback()
          }
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
  baseMonthPrice: [
    {
      validator: (_rule, value, callback) => {
        if (formData.rentalPeriod.includes('month')) {
          if (value == null || value === '') {
            callback(new Error('请输入月租'))
          } else if (value < 0) {
            callback(new Error('月租不能小于 0'))
          } else {
            callback()
          }
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
  deposit: [{ type: 'number', min: 0, message: '押金不能小于 0', trigger: 'blur' }],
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
  router.push({ name: 'battery-model-detail', query: { id: record.id } })
}

onMounted(() => {
  if (route.query.edit === '1' && route.query.id) {
    const target = dataList.value.find((item) => String(item.id) === String(route.query.id))
    if (target) handleEdit(target)
    router.replace({ name: 'car-rental-battery-model-list' })
  }
})

const handleReset = () => {
  queryParams.shopId = undefined
  queryParams.modelName = ''
  pagination.value.current = 1
  fetchData()
}

const handleAdd = () => {
  isEdit.value = false
  fileList.value = []
  thumbnailFileList.value = []
  Object.assign(formData, {
    id: null,
    modelName: '',
    voltage: null,
    capacity: null,
    sort: null,
    mainImage: '',
    thumbnailImage: '',
    rentalPeriod: ['hour', 'day', 'week', 'month'],
    baseHourPrice: null,
    baseDayPrice: null,
    baseWeekPrice: null,
    baseMonthPrice: null,
    deposit: null,
    remark: '',
  })
  modalVisible.value = true
}

const handleEdit = (record) => {
  isEdit.value = true
  Object.assign(formData, {
    ...record,
    rentalPeriod: record.rentalPeriod || ['hour', 'day', 'week', 'month'],
  })
  // 编辑时回显电池主图
  if (record.mainImage) {
    fileList.value = [
      {
        uid: '-1',
        name: 'main.png',
        status: 'done',
        url: record.mainImage,
      },
    ]
  } else {
    fileList.value = []
  }
  // 编辑时回显电池缩略图
  if (record.thumbnailImage) {
    thumbnailFileList.value = [
      {
        uid: '-2',
        name: 'thumbnail.png',
        status: 'done',
        url: record.thumbnailImage,
      },
    ]
  } else {
    thumbnailFileList.value = []
  }
  modalVisible.value = true
}

const handleDelete = (record) => {
  dataList.value = dataList.value.filter((item) => item.id !== record.id)
  message.success('删除成功')
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  if (isEdit.value) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = { ...formData }
    }
    message.success('编辑成功')
  } else {
    const ids = dataList.value.map((item) => item.id)
    const newId = (ids.length ? Math.max(...ids) : 0) + 1
    dataList.value.push({ ...formData, id: newId, createTime: new Date().toLocaleString() })
    message.success('新增成功')
  }
  modalVisible.value = false
}
</script>

<style scoped>
.danger-text {
  color: #ff4d4f;
}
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
