<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-select v-model:value="queryParams.store_id" placeholder="请选择" allow-clear>
                <a-select-option
                  v-for="item in storeOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="订单编号">
              <a-input v-model:value="queryParams.merchant_order_no" placeholder="请输入" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="投保单号">
              <a-input v-model:value="queryParams.apply_no" placeholder="请输入" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="车架号">
              <a-input v-model:value="queryParams.chassis_no" placeholder="请输入" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="车牌号">
              <a-input v-model:value="queryParams.license_no" placeholder="请输入" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="受理状态">
              <a-select v-model:value="queryParams.status" placeholder="请选择" allow-clear>
                <a-select-option
                  v-for="(text, value) in insuranceAcceptStatusMap"
                  :key="value"
                  :value="Number(value)"
                >
                  {{ text }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="保单状态">
              <a-select v-model:value="queryParams.policy_status" placeholder="请选择" allow-clear>
                <a-select-option
                  v-for="(text, value) in insurancePolicyStatusMap"
                  :key="value"
                  :value="Number(value)"
                >
                  {{ text }}
                </a-select-option>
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

    <a-card title="车辆保险">
      <template #extra>
        <a-button type="primary" @click="handleOpenInsure">新增投保</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1900 }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getInsuranceAcceptStatusColor(record.status)">
              {{ record.status_desc || getInsuranceAcceptStatusText(record.status) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'policy_status'">
            <a-tag
              v-if="record.policy_status !== null && record.policy_status !== undefined"
              :color="getInsurancePolicyStatusColor(record.policy_status)"
            >
              {{ record.policy_status_desc || getInsurancePolicyStatusText(record.policy_status) }}
            </a-tag>
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleView(record)">详情</a>
              <a @click="handleEndorse(record)">更新</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增投保弹窗 -->
    <a-modal
      v-model:open="insureModalVisible"
      title="新增投保"
      width="600px"
      @ok="handleInsureOk"
      @cancel="handleInsureCancel"
    >
      <a-form
        ref="insureFormRef"
        :model="insureForm"
        :rules="insureRules"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item label="选择车辆" name="chassis_no">
          <a-select
            v-model:value="insureForm.chassis_no"
            show-search
            :filter-option="false"
            placeholder="请输入车架号"
            :options="vehicleOptions"
            @search="handleVehicleSearch"
            @change="handleVehicleChange"
          />
        </a-form-item>
        <a-form-item label="所属门店">
          <span>{{ selectedVehicle?.shopName || '-' }}</span>
        </a-form-item>
        <a-form-item label="车型">
          <span>{{ selectedVehicle?.modelName || '-' }}</span>
        </a-form-item>
        <a-form-item label="车架号">
          <span>{{ selectedVehicle?.vin || '-' }}</span>
        </a-form-item>
        <a-form-item label="车牌号">
          <a-input v-model:value="insureForm.license_no" placeholder="请输入车牌号" allow-clear />
        </a-form-item>
        <a-form-item label="颜色">
          <a-input v-model:value="insureForm.color" placeholder="请输入颜色" allow-clear />
        </a-form-item>
        <a-form-item label="电机编号">
          <a-input v-model:value="insureForm.engine_no" placeholder="请输入电机编号" allow-clear />
        </a-form-item>
        <a-form-item label="购买年份">
          <a-input-number
            v-model:value="insureForm.purchase_year"
            :min="1900"
            :max="maxPurchaseYear"
            placeholder="请输入购买年份"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="承租人">
          <a-input v-model:value="insureForm.person_name" placeholder="请输入承租人" allow-clear />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 更新（批改）弹窗 -->
    <endorse-modal
      v-model:open="endorseModalVisible"
      :record="endorseRecord"
      @success="fetchData"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import dayjs from '@/utils/dayjs'
import {
  insuranceAcceptStatusMap,
  insurancePolicyStatusMap,
  getInsuranceAcceptStatusText,
  getInsuranceAcceptStatusColor,
  getInsurancePolicyStatusText,
  getInsurancePolicyStatusColor,
} from '@/utils/utils'
import {
  insuranceRecords,
  insuranceVehicles,
  getVehicleByChassisNo,
  getUninsuredVehicles,
  createInsuranceApplication,
} from '../../mock'
import EndorseModal from '../../components/endorse-modal.vue'

const router = useRouter()
const maxPurchaseYear = dayjs().year() + 1

const queryParams = reactive({
  merchant_order_no: '',
  apply_no: '',
  chassis_no: '',
  license_no: '',
  status: undefined,
  policy_status: undefined,
  store_id: undefined,
})

// 门店选项（取车辆基础数据中的门店，按 shopId 去重）
const storeOptions = computed(() => {
  const seen = new Map()
  insuranceVehicles.forEach((item) => {
    if (!seen.has(item.shopId)) {
      seen.set(item.shopId, { label: item.shopName, value: item.shopId })
    }
  })
  return Array.from(seen.values())
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const loading = ref(false)
const dataList = ref([])

const columns = [
  { title: '所属门店', dataIndex: 'storeName', key: 'storeName', width: 140 },
  { title: '订单编号', dataIndex: 'merchant_order_no', key: 'merchant_order_no', width: 170 },
  { title: '投保单号', dataIndex: 'apply_no', key: 'apply_no', width: 190 },
  { title: '车架号', dataIndex: 'chassis_no', key: 'chassis_no', width: 200 },
  { title: '车牌号', dataIndex: 'license_no', key: 'license_no', width: 140 },
  { title: '车型', dataIndex: 'vehicle_model', key: 'vehicle_model', width: 160 },
  { title: '承租人', dataIndex: 'person_name', key: 'person_name', width: 140 },
  { title: '受理状态', key: 'status', width: 110 },
  { title: '受理时间', dataIndex: 'apply_time', key: 'apply_time', width: 180 },
  { title: '保单状态', key: 'policy_status', width: 140 },
  { title: '保单号', dataIndex: 'policy_no', key: 'policy_no', width: 150 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const includesText = (value, keyword) =>
  !keyword || String(value ?? '').toLowerCase().includes(String(keyword).trim().toLowerCase())

const fetchData = async () => {
  loading.value = true
  try {
    let list = insuranceRecords.map((record) => ({
      ...record,
      storeName: getVehicleByChassisNo(record.chassis_no)?.shopName || '-',
    }))
    list = list.filter((item) => {
      if (!includesText(item.merchant_order_no, queryParams.merchant_order_no)) return false
      if (!includesText(item.apply_no, queryParams.apply_no)) return false
      if (!includesText(item.chassis_no, queryParams.chassis_no)) return false
      if (!includesText(item.license_no, queryParams.license_no)) return false
      if (queryParams.status !== undefined && item.status !== queryParams.status) return false
      if (
        queryParams.policy_status !== undefined &&
        item.policy_status !== queryParams.policy_status
      ) {
        return false
      }
      if (queryParams.store_id && item.store_id !== queryParams.store_id) return false
      return true
    })
    pagination.value.total = list.length
    const start = (pagination.value.current - 1) * pagination.value.pageSize
    dataList.value = list.slice(start, start + pagination.value.pageSize)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchData()
}

const handleReset = () => {
  Object.assign(queryParams, {
    merchant_order_no: '',
    apply_no: '',
    chassis_no: '',
    license_no: '',
    status: undefined,
    policy_status: undefined,
    store_id: undefined,
  })
  handleSearch()
}

const handleTableChange = (pag) => {
  pagination.value.current = pag.current
  pagination.value.pageSize = pag.pageSize
  fetchData()
}

const handleView = (record) => {
  router.push({
    name: 'car-rental-insurance-vehicle-detail',
    query: { chassisNo: record.chassis_no },
  })
}

// 更新（批改）
const endorseModalVisible = ref(false)
const endorseRecord = ref(null)
const handleEndorse = (record) => {
  endorseRecord.value = record
  endorseModalVisible.value = true
}

// 新增投保
const insureModalVisible = ref(false)
const insureFormRef = ref()
const uninsuredVehicles = ref([])
const insureForm = reactive({
  chassis_no: undefined,
  license_no: '',
  color: '',
  engine_no: '',
  purchase_year: null,
  person_name: '',
})

const insureRules = {
  chassis_no: [{ required: true, message: '请选择车辆', trigger: 'change' }],
}

const vehicleKeyword = ref('')

const vehicleOptions = computed(() => {
  const keyword = vehicleKeyword.value.trim().toLowerCase()
  return uninsuredVehicles.value
    .filter((item) => {
      if (!keyword) return true
      return String(item.vin ?? '')
        .toLowerCase()
        .includes(keyword)
    })
    .map((item) => ({
      value: item.vin,
      label: `${item.vin}（${item.plateNo} / ${item.modelName}）`,
    }))
})

const handleVehicleSearch = (value) => {
  vehicleKeyword.value = value
}

const selectedVehicle = computed(() =>
  insureForm.chassis_no ? getVehicleByChassisNo(insureForm.chassis_no) : null,
)

const resetInsureForm = () => {
  Object.assign(insureForm, {
    chassis_no: undefined,
    license_no: '',
    color: '',
    engine_no: '',
    purchase_year: null,
    person_name: '',
  })
}

const handleOpenInsure = () => {
  resetInsureForm()
  vehicleKeyword.value = ''
  uninsuredVehicles.value = getUninsuredVehicles()
  insureModalVisible.value = true
}

const handleVehicleChange = (vin) => {
  vehicleKeyword.value = ''
  const vehicle = getVehicleByChassisNo(vin)
  if (!vehicle) return
  insureForm.license_no = vehicle.plateNo || ''
  insureForm.color = vehicle.color || ''
  insureForm.engine_no = vehicle.motorNo || ''
  insureForm.person_name = vehicle.personName || ''
  insureForm.purchase_year = null
}

const handleInsureCancel = () => {
  resetInsureForm()
  insureFormRef.value?.clearValidate()
  insureModalVisible.value = false
}

const handleInsureOk = async () => {
  try {
    await insureFormRef.value.validate()
  } catch {
    return
  }
  const vehicle = selectedVehicle.value
  if (!vehicle?.orderNo) {
    message.error('该车辆无关联订单，无法投保')
    return
  }
  const res = createInsuranceApplication({
    chassis_no: insureForm.chassis_no,
    license_no: (insureForm.license_no || '').trim(),
    color: (insureForm.color || '').trim(),
    engine_no: (insureForm.engine_no || '').trim(),
    purchase_year: insureForm.purchase_year,
    person_name: (insureForm.person_name || '').trim(),
  })
  if (res.code !== '0000') {
    message.error(`${res.code}：${res.message}`)
    return
  }
  message.success('投保受理成功')
  handleInsureCancel()
  fetchData()
}

fetchData()
</script>
