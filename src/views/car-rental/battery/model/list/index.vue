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
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      title="编辑型号"
      width="800px"
      @ok="handleModalOk"
      @cancel="modalVisible = false"
    >
      <a-form ref="formRef" :model="formData" :rules="rules" layout="vertical">
        <a-row :gutter="16">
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
          <a-col v-if="isPriceChanged" :span="24">
            <a-form-item label="同步订单">
              <a-checkbox v-model:checked="syncOrders">
                同步 {{ syncOrderCount }} 个订单为新价格，同步后无法回退，请谨慎操作
              </a-checkbox>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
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
  { title: '缩略图', dataIndex: 'thumbnailImage', key: 'thumbnailImage' },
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
const formRef = ref()

const formData = reactive({
  id: null,
  sort: null,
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
})

const rules = {
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }],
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
  deposit: [
    { required: true, message: '请输入押金', trigger: 'blur' },
    { type: 'number', min: 0, message: '押金不能小于 0', trigger: 'blur' },
  ],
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

// 价格字段：编辑打开时记录原价格快照，变动后提示同步已有订单
const PRICE_FIELDS = ['baseHourPrice', 'baseDayPrice', 'baseWeekPrice', 'baseMonthPrice', 'deposit']
const originPrice = ref(null)
const syncOrders = ref(false)

const isPriceChanged = computed(() => {
  if (!originPrice.value) return false
  return PRICE_FIELDS.some((key) => (formData[key] ?? null) !== (originPrice.value[key] ?? null))
})

// 已有订单数为占位值：按 id 取固定数（原型，后续接入真实统计）
const syncOrderCount = computed(() => 3 + (((Number(formData.id) || 1) * 7) % 20))

const handleEdit = (record) => {
  originPrice.value = Object.fromEntries(PRICE_FIELDS.map((key) => [key, record[key] ?? null]))
  syncOrders.value = false
  Object.assign(formData, {
    rentToOwn: false,
    rentToOwnTimes: null,
    ...record,
    rentalPeriod: record.rentalPeriod || ['hour', 'day', 'week', 'month'],
  })
  modalVisible.value = true
}

// 实际保存（勾选同步订单时由二次确认的 onOk 调用）
const doSave = () => {
  const index = dataList.value.findIndex((item) => item.id === formData.id)
  if (index !== -1) {
    dataList.value[index] = {
      ...formData,
      rentToOwnTimes: formData.rentToOwn ? formData.rentToOwnTimes : null,
    }
  }
  message.success(
    isPriceChanged.value && syncOrders.value
      ? `编辑成功，已同步 ${syncOrderCount.value} 个订单为新价格`
      : '编辑成功',
  )
  modalVisible.value = false
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  // 勾选同步订单需二次确认，确认后才保存并同步已有订单
  if (isPriceChanged.value && syncOrders.value) {
    Modal.confirm({
      title: '同步订单',
      content: `确定同步 ${syncOrderCount.value} 个订单为新价格吗？同步后无法回退，请谨慎操作。`,
      onOk: doSave,
    })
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
