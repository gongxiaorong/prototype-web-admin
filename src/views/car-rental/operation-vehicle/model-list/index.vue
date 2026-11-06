<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-select v-model:value="queryParams.shopId" placeholder="请选择" allow-clear>
                <a-select-option v-for="item in shopOptions" :key="item.value" :value="item.value">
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
          <template v-else-if="column.key === 'hourRent'">
            <template v-if="record.rentalPeriod?.includes('hour')">
              <div>租金 {{ formatPrice(getPeriodRent(record, 'hour')) }}</div>
              <div>押金 {{ formatPrice(record.pricing?.hour?.deposit) }}</div>
            </template>
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'dayRent'">
            <template v-if="record.rentalPeriod?.includes('day')">
              <div>租金 {{ formatPrice(getPeriodRent(record, 'day')) }}</div>
              <div>押金 {{ formatPrice(record.pricing?.day?.deposit) }}</div>
            </template>
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'weekRent'">
            <template v-if="record.rentalPeriod?.includes('week')">
              <div>租金 {{ formatPrice(getPeriodRent(record, 'week')) }}</div>
              <div>押金 {{ formatPrice(record.pricing?.week?.deposit) }}</div>
            </template>
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'monthRent'">
            <template v-if="record.rentalPeriod?.includes('month')">
              <div>租金 {{ formatPrice(getPeriodRent(record, 'month')) }}</div>
              <div>押金 {{ formatPrice(record.pricing?.month?.deposit) }}</div>
            </template>
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handlePricing(record)">定价</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 编辑弹窗：仅维护基础信息 -->
    <a-modal
      v-model:open="modalVisible"
      title="编辑车型"
      width="600px"
      destroy-on-close
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <a-form ref="formRef" :model="formData" :rules="rules" layout="vertical">
        <a-row :gutter="16">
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
          <!-- 以租代购、缴费次数暂不开放，先隐藏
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
          -->
        </a-row>
      </a-form>
    </a-modal>

    <!-- 定价弹窗：仅维护定价方案 -->
    <a-modal
      v-model:open="pricingModalVisible"
      title="定价"
      width="900px"
      destroy-on-close
      @ok="handlePricingOk"
      @cancel="pricingModalVisible = false"
    >
      <PriceSchemeEditor
        ref="pricingRef"
        v-model:rental-period="pricingData.rentalPeriod"
        v-model:pricing="pricingData.pricing"
        v-model:sync-orders="syncOrders"
        :sync-order-count="syncOrderCount"
      />
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import dayjs from '@/utils/dayjs'
import { useRoute, useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import { vehicleModelList } from '../mock.js'
import PriceSchemeEditor from '@/views/car-rental/components/PriceSchemeEditor.vue'
import {
  formatPrice,
  getPeriodRent,
  appendVersion,
  normalizePricing,
  getSyncOrderCount,
} from '@/views/car-rental/utils/pricing'

const router = useRouter()
const route = useRoute()

// 门店选项（实际应从接口获取）
const shopOptions = [
  { label: '雅迪中心店', value: '1' },
  { label: '爱玛旗舰店', value: '2' },
  { label: '台铃体验店', value: '3' },
]

const queryParams = reactive({
  shopId: undefined,
  modelName: '',
})

const columns = [
  { title: '车型名称', dataIndex: 'modelName', key: 'modelName', width: 120 },
  { title: '车型主图', dataIndex: 'modelImage', key: 'modelImage', width: 80 },
  { title: '缩略图', dataIndex: 'thumbnailImage', key: 'thumbnailImage', width: 80 },
  { title: '车辆数量', dataIndex: 'vehicleCount', key: 'vehicleCount', width: 100 },
  { title: '时租（IDR）', dataIndex: 'hourRent', key: 'hourRent', width: 150 },
  { title: '日租（IDR）', dataIndex: 'dayRent', key: 'dayRent', width: 150 },
  { title: '周租（IDR）', dataIndex: 'weekRent', key: 'weekRent', width: 150 },
  { title: '月租（IDR）', dataIndex: 'monthRent', key: 'monthRent', width: 150 },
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
  queryParams.shopId = undefined
  queryParams.modelName = ''
  fetchData()
}

const handleDetail = (record) => {
  router.push({ name: 'car-rental-product-vehicle-model-detail', query: { id: record.id } })
}

onMounted(() => {
  if (route.query.edit === '1' && route.query.id) {
    const target = dataList.value.find((item) => String(item.id) === String(route.query.id))
    if (target) handleEdit(target)
    router.replace({ name: 'car-rental-product-vehicle-model-list' })
  }
})

const modalVisible = ref(false)
const formRef = ref()

const formData = reactive({
  id: null,
  sort: 0,
  rentalPeriod: ['hour', 'day', 'week', 'month'],
  pricing: {},
  versions: [],
  rentToOwn: false,
  rentToOwnTimes: null,
})

const rules = {
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }],
  // 缴费次数暂不开放，先隐藏校验
  // rentToOwnTimes: [
  //   {
  //     validator: (_rule, value, callback) => {
  //       if (formData.rentToOwn) {
  //         if (value == null || value === '') {
  //           callback(new Error('请输入缴费次数'))
  //         } else if (value < 1) {
  //           callback(new Error('缴费次数不能小于 1'))
  //         } else {
  //           callback()
  //         }
  //       } else {
  //         callback()
  //       }
  //     },
  //     trigger: 'blur',
  //   },
  // ],
}

// 定价方案编辑器（仅定价弹窗使用）
const pricingRef = ref()

const handleEdit = (record) => {
  Object.assign(formData, { rentToOwn: false, rentToOwnTimes: null, ...record })
  modalVisible.value = true
}

const doSave = () => {
  const submitData = {
    ...formData,
    rentToOwnTimes: formData.rentToOwn ? formData.rentToOwnTimes : null,
  }
  const index = dataList.value.findIndex((item) => item.id === formData.id)
  if (index !== -1) {
    dataList.value[index] = {
      ...dataList.value[index],
      ...submitData,
      updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    }
  }
  message.success('编辑成功')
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

// 定价弹窗：只维护租赁方案与计价方式，不改动基础信息
const pricingModalVisible = ref(false)

const pricingData = reactive({
  id: null,
  rentalPeriod: [],
  pricing: {},
  versions: [],
})

const handlePricing = (record) => {
  pricingData.id = record.id
  pricingData.rentalPeriod = [...(record.rentalPeriod || [])]
  pricingData.pricing = normalizePricing(record)
  pricingData.versions = record.versions ? JSON.parse(JSON.stringify(record.versions)) : []
  syncOrders.value = false
  pricingModalVisible.value = true
}

// 同步进行中订单（勾选后保存时二次确认）
const syncOrders = ref(false)
const syncOrderCount = computed(() => getSyncOrderCount(pricingData.id))

const doSavePricing = () => {
  const versions = appendVersion(pricingData.versions, pricingData)
  const index = dataList.value.findIndex((item) => item.id === pricingData.id)
  if (index !== -1) {
    dataList.value[index] = {
      ...dataList.value[index],
      rentalPeriod: [...pricingData.rentalPeriod],
      pricing: JSON.parse(JSON.stringify(pricingData.pricing)),
      versions,
      updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    }
  }
  message.success(
    syncOrders.value
      ? `定价已保存，已同步 ${syncOrderCount.value} 个订单为新定价`
      : '定价已保存',
  )
  pricingModalVisible.value = false
}

const handlePricingOk = async () => {
  if (!(await pricingRef.value?.validate())) return
  if (syncOrders.value) {
    Modal.confirm({
      title: '同步订单定价',
      content: `确定同步 ${syncOrderCount.value} 个订单为新定价吗？同步后无法回退，请谨慎操作。`,
      onOk: doSavePricing,
    })
    return
  }
  doSavePricing()
}
</script>

<style scoped>
:deep(.ml-1) {
  margin-left: 4px;
}
</style>
