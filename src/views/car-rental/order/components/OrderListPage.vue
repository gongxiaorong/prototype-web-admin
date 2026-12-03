<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-select
                v-model:value="queryParams.shopName"
                allow-clear
                placeholder="请选择"
                style="width: 100%"
              >
                <a-select-option v-for="shop in shopOptions" :key="shop" :value="shop">
                  {{ shop }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="订单编号">
              <a-input v-model:value="queryParams.orderNo" allow-clear placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="用户信息">
              <a-input
                v-model:value="queryParams.userKeyword"
                allow-clear
                placeholder="请输入账号 / 手机号 / 邮箱"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="商品类型">
              <a-select
                v-model:value="queryParams.productTypes"
                mode="multiple"
                allow-clear
                placeholder="请选择"
                style="width: 100%"
                :options="productTypeOptions"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="商品信息">
              <a-select
                v-model:value="queryParams.productNames"
                mode="multiple"
                allow-clear
                show-search
                option-filter-prop="label"
                placeholder="请输入搜索"
                style="width: 100%"
                :options="productOptions"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="设备编号">
              <a-input v-model:value="queryParams.assetNo" allow-clear placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="订单状态">
              <a-select
                v-model:value="queryParams.orderStatuses"
                mode="multiple"
                allow-clear
                placeholder="请选择"
                style="width: 100%"
              >
                <a-select-option
                  v-for="item in orderStatusOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item :label="isRto ? '租赁方案' : '租赁方案'">
              <a-select
                v-model:value="queryParams.rentTypes"
                mode="multiple"
                allow-clear
                placeholder="请选择"
                style="width: 100%"
              >
                <a-select-option
                  v-for="item in rentTypeOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="租期">
              <a-range-picker
                v-model:value="queryParams.rentTimeRange"
                show-time
                :placeholder="['开始时间', '结束时间']"
                style="width: 100%"
              />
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

    <a-card :title="listTitle">
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1800 }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'productType'">
            <a-tag :color="productTypeColorMap[record.productType]">
              {{ productTypeTextMap[record.productType] || '-' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'productInfo'">
            <!-- 统一商品模型：商品名 → 车型 / 电池型号 → 车架号 → 电池编号；后三行仅已绑定资产时展示 -->
            <div>{{ record.productName || '-' }}</div>
            <template v-if="isAssetBound(record)">
              <div class="product-sub-text">{{ productModelText(record) || '-' }}</div>
              <div v-if="record.vin">
                <a class="contact-link" @click="goVehicleDetail(record)">{{ record.vin }}</a>
              </div>
              <div v-if="record.batteryNo">
                <a class="contact-link" @click="goBatteryDetail(record)">
                  {{ record.batteryNo }}
                </a>
              </div>
            </template>
          </template>
          <template v-else-if="column.key === 'accountInfo'">
            <div>
              <a class="contact-link" @click="goUserDetail(record)">
                {{ record.account || '-' }}
              </a>
            </div>
            <div>
              <a class="contact-link" @click="goUserDetail(record)">
                {{ record.phone || '-' }}
              </a>
            </div>
            <div>
              <a class="contact-link" @click="goUserDetail(record)">
                {{ record.email || '-' }}
              </a>
            </div>
          </template>
          <template v-else-if="column.key === 'rentType'">
            <a-tag color="blue">
              {{ getRentTypeText(record.rentType) }}
              <template v-if="isLease && record.rentCount"> × {{ record.rentCount }}</template>
            </a-tag>
          </template>
          <template v-else-if="column.key === 'leaseRange'">
            {{ getLeaseRange(record) }}
          </template>
          <template v-else-if="column.key === 'renewRecord'">
            <template v-if="record.renewSubOrders?.length">
              <div>{{ record.renewSubOrders.length }} 条</div>
              <div v-if="renewPendingCount(record)" class="renew-pending">
                待支付 {{ renewPendingCount(record) }} 条
              </div>
            </template>
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'orderStatus'">
            <a-tag :color="getOrderStatusColor(record.orderStatus, record.businessMode)">
              {{ getOrderStatusText(record.orderStatus, record.businessMode) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'rtoProgress'">
            {{ getRtoProgressText(record) }}
          </template>
          <template v-else-if="column.key === 'rtoOverdue'">
            <a-tag v-if="getRtoOverdueInfo(record)" color="red">
              {{ getRtoOverdueText(record) }}
            </a-tag>
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'rentFee'">
            <div class="amount-text">已支付 {{ formatAmount(getLifecyclePaidRent(record)) }}</div>
            <div class="amount-text amount-sub-text">
              待支付
              {{
                formatAmount(sumBalance(getLifecycleRentFee(record), getLifecyclePaidRent(record)))
              }}
            </div>
          </template>
          <template v-else-if="column.key === 'deposit'">
            <div class="amount-text">
              已支付 {{ formatAmount(getLifecyclePaidDeposit(record)) }}
            </div>
            <div class="amount-text amount-sub-text">
              待支付
              {{
                formatAmount(
                  sumBalance(getLifecycleDeposit(record), getLifecyclePaidDeposit(record)),
                )
              }}
            </div>
          </template>
          <template v-else-if="column.key === 'total'">
            <div class="amount-text">已支付 {{ formatAmount(getLifecyclePaidTotal(record)) }}</div>
            <div class="amount-text amount-sub-text">
              待支付
              {{
                formatAmount(sumBalance(getLifecycleTotal(record), getLifecyclePaidTotal(record)))
              }}
            </div>
          </template>
          <template v-else-if="column.key === 'action'">
            <a @click="handleView(record)">订单详情</a>
          </template>
          <template v-else>
            {{ record[column.dataIndex] || '-' }}
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import dayjs from '@/utils/dayjs'
import {
  formatAmount,
  getOrderStatusColor,
  getOrderStatusOrderMap,
  getOrderStatusText,
  getOrderStatusTextMap,
  getRentTypeText,
  productTypeColorMap,
  productTypeTextMap,
  rentTypeMap,
} from '@/utils/utils'
import {
  getLeasePeriod,
  getLeaseRange,
  getLifecycleDeposit,
  getLifecyclePaidDeposit,
  getLifecyclePaidRent,
  getLifecyclePaidTotal,
  getLifecycleRentFee,
  getLifecycleTotal,
  getRtoOverdueInfo,
  getRtoProgress,
} from '../../utils/orderLifecycle.js'
import { orderListMock } from './orderListMock.js'

const props = defineProps({
  mode: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    default: '订单列表',
  },
})

const router = useRouter()

const isLease = computed(() => props.mode === 'lease')
const isRto = computed(() => props.mode === 'rentToOwn')
const listTitle = computed(() => props.title || '订单列表')

const shopOptions = ['旗舰店', '体验店', '直营店']

// 商品类型选项：与租赁商品页枚举一致
const productTypeOptions = computed(() =>
  Object.entries(productTypeTextMap).map(([value, label]) => ({ value, label })),
)

// 商品信息选项：取当前业务模式订单中出现的商品，按已选商品类型过滤；label 带类型，支持本地搜索
const productOptions = computed(() => {
  const typeFilter = queryParams.productTypes
  const map = new Map()
  orderListMock
    .filter((record) => (record.businessMode || 'lease') === props.mode)
    .filter((record) => !typeFilter.length || typeFilter.includes(record.productType))
    .forEach((record) => {
      if (!record.productName || map.has(record.productName)) return
      map.set(record.productName, {
        value: record.productName,
        label: `${record.productName}（${productTypeTextMap[record.productType] || '-'}）`,
      })
    })
  return [...map.values()]
})

// 租赁方案选项：以租代购不支持时租，筛选项同步剔除
const rentTypeOptions = computed(() =>
  Object.entries(rentTypeMap)
    .filter(([value]) => !(isRto.value && value === 'hourly'))
    .map(([value, label]) => ({ value, label })),
)

// 订单状态选项：两套状态机按业务模式取对应集合（已含「无即将到期」）
const orderStatusOptions = computed(() =>
  Object.entries(getOrderStatusTextMap(props.mode)).map(([value, label]) => ({ value, label })),
)

const statusOrder = computed(() => getOrderStatusOrderMap(props.mode))

const createDefaultQueryParams = () => ({
  shopName: undefined,
  orderNo: '',
  userKeyword: '',
  assetNo: '',
  productTypes: [],
  productNames: [],
  orderStatuses: [],
  rentTypes: [],
  rentTimeRange: null,
})

const queryParams = reactive(createDefaultQueryParams())

// 商品类型变化后，移除已不在候选内的商品选择，避免两个条件互相冲突
watch(
  () => queryParams.productTypes,
  () => {
    const valid = new Set(productOptions.value.map((item) => item.value))
    queryParams.productNames = queryParams.productNames.filter((name) => valid.has(name))
  },
  { deep: true },
)

const pagination = ref({
  current: 1,
  pageSize: 20,
  total: 0,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const loading = ref(false)
const dataList = ref([])

const columns = computed(() => {
  const baseColumns = [
    { title: '所属门店', dataIndex: 'shopName', key: 'shopName', width: 100 },
    { title: '订单编号', dataIndex: 'orderNo', key: 'orderNo', width: 170 },
    { title: '用户信息', key: 'accountInfo', width: 170 },
    { title: '商品类型', key: 'productType', width: 100 },
    { title: '商品信息', key: 'productInfo', width: 240 },
    { title: isRto.value ? '租赁方案' : '租赁方案', key: 'rentType', width: 110 },
    { title: '租期', key: 'leaseRange', width: 230 },
  ]
  if (!isLease.value) {
    baseColumns.push(
      { title: '进度', key: 'rtoProgress', width: 110 },
      { title: '逾期', key: 'rtoOverdue', width: 130 },
    )
  } else {
    // 租赁列表保留「续租记录」列（以租代购无续租语义）
    baseColumns.push({ title: '续租记录', key: 'renewRecord', width: 120 })
  }
  baseColumns.push(
    { title: '订单状态', key: 'orderStatus', width: 100 },
    { title: '租金', key: 'rentFee', width: 140 },
    { title: '押金', key: 'deposit', width: 140 },
    { title: '合计', key: 'total', width: 150 },
    { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 170 },
    { title: '操作', key: 'action', fixed: 'right', width: 100 },
  )
  return baseColumns
})

// 待支付金额 = 应收 - 已支付（不小于 0）
const sumBalance = (amount, paid) => Math.max(Number(amount || 0) - Number(paid || 0), 0)

// 续租记录：续租单总数与其中待支付条数（已取消不计）
const renewPendingCount = (record) =>
  (record.renewSubOrders || []).filter((r) => (r.subPayStatus || '') === '待支付').length

// 是否已绑定具体资产：已创建 / 待绑定 / 已取消 尚未绑定车辆、电池
const isAssetBound = (record) => !['CREATED', 'READY', 'CANCELLED'].includes(record.orderStatus)

// 产品信息副标题：车辆展示车型，电池展示电池型号，组合商品展示车型 / 电池型号
const productModelText = (record) => {
  if (record.productType === 'battery') return record.batteryModel
  if (record.productType === 'package') {
    return [record.vehicleModel, record.batteryModel].filter(Boolean).join(' / ')
  }
  return record.vehicleModel
}

const getRtoProgressText = (record) => {
  const { paid, total } = getRtoProgress(record)
  return total ? `${paid} / ${total} 期` : '-'
}

const getRtoOverdueText = (record) => {
  const info = getRtoOverdueInfo(record)
  return info ? `${info.count} 期 / 最长 ${info.maxDays} 天` : '-'
}

const keywordMatch = (value, keyword) => {
  if (!keyword) return true
  return String(value || '')
    .toLowerCase()
    .includes(keyword.trim().toLowerCase())
}

const matchFilters = (record) => {
  if (queryParams.shopName && record.shopName !== queryParams.shopName) return false
  if (!keywordMatch(record.orderNo, queryParams.orderNo)) return false
  // 用户信息：账号 / 手机号 / 邮箱任一命中即可
  if (
    queryParams.userKeyword &&
    !keywordMatch(record.account, queryParams.userKeyword) &&
    !keywordMatch(record.phone, queryParams.userKeyword) &&
    !keywordMatch(record.email, queryParams.userKeyword)
  ) {
    return false
  }
  // 设备编号：车架号与电池编号统一模糊匹配
  if (
    queryParams.assetNo &&
    !keywordMatch(record.vin, queryParams.assetNo) &&
    !keywordMatch(record.batteryNo, queryParams.assetNo)
  ) {
    return false
  }
  if (queryParams.productTypes.length && !queryParams.productTypes.includes(record.productType)) {
    return false
  }
  if (queryParams.productNames.length && !queryParams.productNames.includes(record.productName)) {
    return false
  }
  if (queryParams.orderStatuses.length && !queryParams.orderStatuses.includes(record.orderStatus)) {
    return false
  }
  if (queryParams.rentTypes.length && !queryParams.rentTypes.includes(record.rentType)) {
    return false
  }
  if (queryParams.rentTimeRange && queryParams.rentTimeRange.length === 2) {
    const [rangeStart, rangeEnd] = queryParams.rentTimeRange
    const { start, end } = getLeasePeriod(record)
    if (rangeStart && dayjs(end).isBefore(rangeStart)) return false
    if (rangeEnd && dayjs(start).isAfter(rangeEnd)) return false
  }
  return true
}

const fetchData = async () => {
  loading.value = true
  try {
    const list = orderListMock
      .filter((record) => (record.businessMode || 'lease') === props.mode)
      .filter(matchFilters)
      .sort((a, b) => (statusOrder[a.orderStatus] ?? 99) - (statusOrder[b.orderStatus] ?? 99))
    dataList.value = list
    pagination.value.total = list.length
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchData()
}

const handleReset = () => {
  Object.assign(queryParams, createDefaultQueryParams())
  pagination.value.current = 1
  fetchData()
}

const handleTableChange = (pag) => {
  pagination.value.current = pag.current
  pagination.value.pageSize = pag.pageSize
}

const goUserDetail = (record) => {
  router.push({ name: 'car-rental-user-detail', query: { account: record.account } })
}

// 跳转车辆详情（原型以车架号作为定位参数）
const goVehicleDetail = (record) => {
  router.push({ name: 'car-rental-device-vehicle-detail', params: { id: record.vin } })
}

// 跳转电池详情（原型以电池编号作为定位参数）
const goBatteryDetail = (record) => {
  router.push({ name: 'car-rental-device-battery-detail', params: { id: record.batteryNo } })
}

// 查看详情：订单不再区分车辆 / 电池 / 商品，统一进同一详情页
const handleView = (record) => {
  router.push({
    name: 'car-rental-order-detail',
    query: { orderNo: record.orderNo },
  })
}

fetchData()
</script>

<style scoped>
.product-sub-text {
  color: rgba(0, 0, 0, 0.45);
  font-size: 12px;
  line-height: 20px;
}

.contact-link {
  display: block;
  color: #1677ff;
  font-size: 12px;
  line-height: 20px;
}

.amount-text {
  font-size: 12px;
  line-height: 20px;
}

.amount-sub-text {
  color: rgba(0, 0, 0, 0.45);
}

.renew-pending {
  color: #ff4d4f;
  font-size: 12px;
  line-height: 20px;
}
</style>
