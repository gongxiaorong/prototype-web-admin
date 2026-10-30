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
                style="width: 100%"
                allow-clear
                :options="shopOptions"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="套餐名称">
              <a-input v-model:value="queryParams.packageName" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="适用车型">
              <a-select
                v-model:value="queryParams.vehicleId"
                mode="multiple"
                placeholder="请选择"
                style="width: 100%"
                allow-clear
              >
                <a-select-option v-for="item in vehicleOptions" :key="item.id" :value="item.id">
                  {{ item.vehicleName }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="适用电池">
              <a-select
                v-model:value="queryParams.batteryId"
                mode="multiple"
                placeholder="请选择"
                style="width: 100%"
                allow-clear
              >
                <a-select-option v-for="item in batteryOptions" :key="item.id" :value="item.id">
                  {{ item.modelName }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select
                v-model:value="queryParams.status"
                placeholder="请选择"
                style="width: 100%"
                allow-clear
              >
                <a-select-option value="ENABLE">上架</a-select-option>
                <a-select-option value="DISABLE">下架</a-select-option>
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

    <a-card title="套餐列表">
      <template #extra>
        <a-button type="primary" @click="handleAdd"> 新增套餐 </a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getPackageStatusColor(record.status)">
              {{ getPackageStatusText(record.status) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'mainImage'">
            <a-image :src="record.mainImage" :preview-src-list="[record.mainImage]" :width="40" />
          </template>
          <template v-else-if="column.key === 'thumbnailImage'">
            <a-image
              :src="record.thumbnailImage"
              :preview-src-list="[record.thumbnailImage]"
              :width="40"
            />
          </template>
          <template v-else-if="column.key === 'vehicleId'">
            {{ getVehicleName(record.vehicleId) }}
          </template>
          <template v-else-if="column.key === 'batteryId'">
            {{ getBatteryName(record.batteryId) }}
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
              <a @click="handleView(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '下架' : '上架' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑套餐' : '新增套餐'"
      width="800px"
      @ok="handleModalOk"
      @cancel="modalVisible = false"
    >
      <a-form ref="formRef" :model="formData" :rules="rules" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="所属门店">
              <a-input :value="displayShopName" disabled />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="套餐名称" name="packageName">
              <a-input
                v-model:value="formData.packageName"
                placeholder="请输入套餐名称"
                :maxlength="64"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="状态" name="status">
              <a-radio-group v-model:value="formData.status">
                <a-radio value="ENABLE">上架</a-radio>
                <a-radio value="DISABLE">下架</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="排序" name="sort">
              <a-input-number
                v-model:value="formData.sort"
                style="width: 100%"
                :min="0"
                placeholder="请输入排序"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="适用车型" name="vehicleId">
              <a-select
                v-model:value="formData.vehicleId"
                mode="multiple"
                placeholder="请选择车型"
                allow-clear
              >
                <a-select-option v-for="item in vehicleOptions" :key="item.id" :value="item.id">
                  {{ item.vehicleName }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="适用电池" name="batteryId">
              <a-select
                v-model:value="formData.batteryId"
                mode="multiple"
                placeholder="请选择电池"
                allow-clear
              >
                <a-select-option v-for="item in batteryOptions" :key="item.id" :value="item.id">
                  {{ item.modelName }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="套餐主图" name="mainImage">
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
              <div class="upload-tip">
                <p>尺寸：170px × 170px</p>
              </div>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="租赁方案">
              <a-checkbox-group v-model:value="formData.rentalPeriod">
                <a-checkbox value="hour">时租</a-checkbox>
                <a-checkbox value="day">日租</a-checkbox>
                <a-checkbox value="week">周租</a-checkbox>
                <a-checkbox value="month">月租</a-checkbox>
              </a-checkbox-group>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item
              label="时租"
              name="baseHourPrice"
              :required="formData.rentalPeriod.includes('hour')"
            >
              <a-input-number
                v-model:value="formData.baseHourPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addon-before="getCurrencySymbol()"
                :controls="false"
                placeholder="请输入"
                :disabled="!formData.rentalPeriod.includes('hour')"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item
              label="日租"
              name="baseDayPrice"
              :required="formData.rentalPeriod.includes('day')"
            >
              <a-input-number
                v-model:value="formData.baseDayPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addon-before="getCurrencySymbol()"
                :controls="false"
                placeholder="请输入"
                :disabled="!formData.rentalPeriod.includes('day')"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item
              label="周租"
              name="baseWeekPrice"
              :required="formData.rentalPeriod.includes('week')"
            >
              <a-input-number
                v-model:value="formData.baseWeekPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addon-before="getCurrencySymbol()"
                :controls="false"
                placeholder="请输入"
                :disabled="!formData.rentalPeriod.includes('week')"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item
              label="周租天数"
              name="baseWeekDays"
              :required="formData.rentalPeriod.includes('week')"
            >
              <a-input-number
                v-model:value="formData.baseWeekDays"
                style="width: 100%"
                :min="0"
                :max="365"
                :precision="0"
                placeholder="请输入"
                :disabled="!formData.rentalPeriod.includes('week')"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item
              label="月租"
              name="baseMonthPrice"
              :required="formData.rentalPeriod.includes('month')"
            >
              <a-input-number
                v-model:value="formData.baseMonthPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addon-before="getCurrencySymbol()"
                :controls="false"
                placeholder="请输入"
                :disabled="!formData.rentalPeriod.includes('month')"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item
              label="月租天数"
              name="baseMonthDays"
              :required="formData.rentalPeriod.includes('month')"
            >
              <a-input-number
                v-model:value="formData.baseMonthDays"
                style="width: 100%"
                :min="0"
                :max="365"
                :precision="0"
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
                :addon-before="getCurrencySymbol()"
                :controls="false"
                placeholder="请输入"
              />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="备注" name="remark">
              <a-textarea
                v-model:value="formData.remark"
                placeholder="请输入备注"
                :rows="3"
                :maxlength="255"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="以租代购" name="rentToOwn">
              <a-switch v-model:checked="formData.rentToOwn" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="缴费次数" name="rentToOwnTimes">
              <a-input-number
                v-model:value="formData.rentToOwnTimes"
                style="width: 100%"
                :min="1"
                :max="999"
                :precision="0"
                :disabled="!formData.rentToOwn"
                placeholder="请输入缴费次数"
              />
            </a-form-item>
          </a-col>
          <a-col v-if="isEdit" :span="24">
            <a-form-item label="同步订单定价">
              <a-checkbox v-model:checked="syncOrders">
                同步 {{ syncOrderCount }} 个订单为新定价，同步后无法回退，请谨慎操作
              </a-checkbox>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { getPackageStatusText, getPackageStatusColor, getCurrencySymbol } from '@/utils/utils'
import { mockData } from './mock'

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

// 所属门店选项（实际应从接口获取）
const shopOptions = [
  { label: '雅迪总店', value: '1' },
  { label: '雅迪代理商A', value: '2' },
  { label: '雅迪门店B', value: '3' },
]

// 车型选项（实际应从接口获取）
const vehicleOptions = ref([
  { id: 1, vehicleName: '电动两轮-标准版' },
  { id: 2, vehicleName: '电动两轮-高配版' },
])

// 电池选项（实际应从接口获取）
const batteryOptions = ref([
  { id: 1, modelName: 'YD-BAT-001' },
  { id: 2, modelName: 'YD-BAT-002' },
])

const formatNames = (ids, options, labelKey) => {
  const list = Array.isArray(ids) ? ids : ids != null ? [ids] : []
  if (!list.length) return '-'
  const names = list.map((id) => {
    const item = options.value.find((o) => o.id === id)
    return item ? item[labelKey] : null
  })
  return names.filter(Boolean).join('、') || '-'
}

const getVehicleName = (ids) => formatNames(ids, vehicleOptions, 'vehicleName')

const getBatteryName = (ids) => formatNames(ids, batteryOptions, 'modelName')

const columns = [
  { title: '套餐名称', dataIndex: 'packageName', key: 'packageName' },
  { title: '套餐主图', dataIndex: 'mainImage', key: 'mainImage' },
  { title: '缩略图', dataIndex: 'thumbnailImage', key: 'thumbnailImage' },
  { title: '适用车型', dataIndex: 'vehicleId', key: 'vehicleId', width: 160 },
  { title: '适用电池', dataIndex: 'batteryId', key: 'batteryId', width: 140 },
  { title: '租赁方案', dataIndex: 'rentalPeriod', key: 'rentalPeriod', width: 180 },
  { title: '时租（IDR）', dataIndex: 'baseHourPrice', key: 'baseHourPrice', width: 150 },
  { title: '日租（IDR）', dataIndex: 'baseDayPrice', key: 'baseDayPrice', width: 150 },
  { title: '周租（IDR）', dataIndex: 'baseWeekPrice', key: 'baseWeekPrice', width: 150 },
  { title: '月租（IDR）', dataIndex: 'baseMonthPrice', key: 'baseMonthPrice', width: 150 },
  { title: '押金（IDR）', dataIndex: 'deposit', key: 'deposit', width: 150 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '排序', dataIndex: 'sort', key: 'sort', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 180 },
  { title: '操作', key: 'action', width: 220, fixed: 'right' },
]

const queryParams = reactive({
  shopId: undefined,
  packageName: '',
  vehicleId: [],
  batteryId: [],
  status: null,
})

const loading = ref(false)
const dataList = ref([...mockData])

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

const modalVisible = ref(false)
const isEdit = ref(false)
const formRef = ref()
const fileList = ref([])
const thumbnailFileList = ref([])

// 详情跳转（独立详情页，与车型/电池 model-detail 一致）
const handleView = (record) => {
  router.push({ name: 'car-rental-package-detail', query: { id: record.id } })
}

// 主图上传校验
const beforeUpload = (file) => {
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = (e) => {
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
  return false
}

const handleRemove = () => {
  fileList.value = []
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

const formData = reactive({
  id: null,
  shopId: undefined,
  packageName: '',
  vehicleId: [],
  batteryId: [],
  sort: null,
  status: 'ENABLE',
  mainImage: '',
  thumbnailImage: '',
  rentalPeriod: ['hour', 'day', 'week', 'month'],
  baseHourPrice: null,
  baseDayPrice: null,
  baseWeekPrice: null,
  baseMonthPrice: null,
  baseWeekDays: 7,
  baseMonthDays: 30,
  deposit: null,
  rentToOwn: false,
  rentToOwnTimes: null,
  remark: '',
})

// 所属门店回显固定值（占位，后续按业务确定归属门店）
const displayShopName = computed(() => {
  const match = shopOptions.find((item) => item.value === formData.shopId)
  return match ? match.label : '雅迪总店（占位）'
})

// 同步订单定价：编辑打开时默认显示，勾选后保存前需二次确认
const syncOrders = ref(false)

// 已有订单数为占位值：按 id 取固定数（原型，后续接入真实统计）
const syncOrderCount = computed(() => 3 + (((Number(formData.id) || 1) * 7) % 20))

const rules = {
  packageName: [
    { required: true, message: '请输入套餐名称', trigger: 'blur' },
    { max: 64, message: '套餐名称最多64位', trigger: 'blur' },
  ],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
  rentToOwnTimes: [
    {
      validator: (_rule, value, callback) => {
        if (formData.rentToOwn) {
          if (value == null || value === '') {
            callback(new Error('请输入缴费次数'))
          } else if (value < 1) {
            callback(new Error('缴费次数不能小于 1'))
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
  mainImage: [
    {
      required: true,
      validator: (_rule, _value, callback) => {
        if (!formData.mainImage) {
          callback(new Error('请上传套餐主图'))
        } else {
          callback()
        }
      },
      trigger: 'change',
    },
  ],
  // 空值统一由表单项的必填规则（:required 动态标记 + 标签文案）提示，校验器只负责取值范围，避免同一条提示出现两次
  baseHourPrice: [
    {
      validator: (_rule, value, callback) => {
        if (formData.rentalPeriod.includes('hour')) {
          if (value < 0) {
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
          if (value < 0) {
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
          if (value < 0) {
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
          if (value < 0) {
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
  baseWeekDays: [
    {
      validator: (_rule, value, callback) => {
        if (formData.rentalPeriod.includes('week')) {
          if (value < 0) {
            callback(new Error('基准天数不能小于 0'))
          } else if (value > 365) {
            callback(new Error('基准天数不能大于 365'))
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
  baseMonthDays: [
    {
      validator: (_rule, value, callback) => {
        if (formData.rentalPeriod.includes('month')) {
          if (value < 0) {
            callback(new Error('基准天数不能小于 0'))
          } else if (value > 365) {
            callback(new Error('基准天数不能大于 365'))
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
    // 模拟请求：按所属门店筛选（接入接口后由后端处理）
    let list = [...mockData]
    if (queryParams.shopId) {
      list = list.filter((item) => item.shopId === queryParams.shopId)
    }
    dataList.value = list
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchData()
}

const handleReset = () => {
  queryParams.shopId = undefined
  queryParams.packageName = ''
  queryParams.vehicleId = []
  queryParams.batteryId = []
  queryParams.status = null
  pagination.value.current = 1
  fetchData()
}

const handleAdd = () => {
  isEdit.value = false
  syncOrders.value = false
  fileList.value = []
  thumbnailFileList.value = []
  Object.assign(formData, {
    id: null,
    shopId: undefined,
    packageName: '',
    vehicleId: [],
    batteryId: [],
    sort: null,
    status: 'ENABLE',
    mainImage: '',
    thumbnailImage: '',
    rentalPeriod: ['hour', 'day', 'week', 'month'],
    baseHourPrice: null,
    baseDayPrice: null,
    baseWeekPrice: null,
    baseMonthPrice: null,
    baseWeekDays: 7,
    baseMonthDays: 30,
    deposit: null,
    rentToOwn: false,
    rentToOwnTimes: null,
    remark: '',
  })
  modalVisible.value = true
}

const handleEdit = (record) => {
  isEdit.value = true
  syncOrders.value = false
  Object.assign(formData, {
    rentToOwn: false,
    rentToOwnTimes: null,
    ...record,
    // 车型/电池兼容旧单值数据，统一转为数组（多选）
    vehicleId: Array.isArray(record.vehicleId)
      ? record.vehicleId
      : record.vehicleId != null
        ? [record.vehicleId]
        : [],
    batteryId: Array.isArray(record.batteryId)
      ? record.batteryId
      : record.batteryId != null
        ? [record.batteryId]
        : [],
    rentalPeriod: record.rentalPeriod || ['hour', 'day', 'week', 'month'],
  })
  // 编辑时回显主图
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
  // 编辑时回显缩略图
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

const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '上架' : '下架'}套餐`,
    content: `确定要${newStatus === 'ENABLE' ? '上架' : '下架'}该套餐吗？`,
    onOk() {
      const target = dataList.value.find((item) => item.id === record.id)
      if (target) {
        target.status = newStatus
        message.success(`套餐已${newStatus === 'ENABLE' ? '上架' : '下架'}`)
      }
    },
  })
}

// 实际保存（勾选同步订单定价时由二次确认的 onOk 调用）
const doSave = () => {
  // 关闭以租代购时清空缴费次数，避免残留
  const rentToOwnTimes = formData.rentToOwn ? formData.rentToOwnTimes : null
  if (isEdit.value) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = {
        ...formData,
        rentToOwnTimes,
        updateTime: new Date().toLocaleString(),
      }
    }
    message.success(
      syncOrders.value
        ? `编辑成功，已同步 ${syncOrderCount.value} 个订单为新定价`
        : '编辑成功',
    )
  } else {
    const ids = dataList.value.map((item) => item.id)
    const newId = (ids.length ? Math.max(...ids) : 0) + 1
    dataList.value.push({
      ...formData,
      rentToOwnTimes,
      id: newId,
      createTime: new Date().toLocaleString(),
      updateTime: new Date().toLocaleString(),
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
  // 勾选同步订单定价需二次确认，确认后才保存并同步已有订单
  if (syncOrders.value) {
    Modal.confirm({
      title: '同步订单定价',
      content: `确定同步 ${syncOrderCount.value} 个订单为新定价吗？同步后无法回退，请谨慎操作。`,
      onOk: doSave,
    })
    return
  }
  doSave()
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
