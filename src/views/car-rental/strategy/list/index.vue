<template>
  <div class="strategy-list p-5">
    <a-card title="车型定价策略" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="策略名称">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary">搜索</a-button>
              <a-button>重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card>
      <!-- <template #extra>
        <a-button type="primary" @click="handleAdd">

          新增
        </a-button>
      </template> -->
      <a-table :columns="columns" :data-source="strategyList" :pagination="pagination" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'isDefault'">
            <a-tag :color="record.isDefault ? 'green' : 'default'">
              {{ record.isDefault ? '是' : '否' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'enableRentTypes'">
            <a-tag v-for="type in record.enableRentTypes" :key="type" color="blue">
              {{ getRentTypeName(type) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'depositAmount'">
            {{ formatPrice(record.depositAmount) }}
          </template>
          <template v-else-if="column.key === 'hourlyRate'">
            <a-tag :color="isHourlyConfigured(record) ? 'green' : 'default'">
              {{ isHourlyConfigured(record) ? '已配置' : '未配置' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'dailyRate'">
            <a-tag :color="isDailyConfigured(record) ? 'green' : 'default'">
              {{ isDailyConfigured(record) ? '已配置' : '未配置' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'weeklyDiscount'">
            <a-tag :color="isWeeklyConfigured(record) ? 'green' : 'default'">
              {{ isWeeklyConfigured(record) ? '已配置' : '未配置' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'monthlyDiscount'">
            <a-tag :color="isMonthlyConfigured(record) ? 'green' : 'default'">
              {{ isMonthlyConfigured(record) ? '已配置' : '未配置' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a-popconfirm title="确定要删除该策略吗？" @confirm="handleDelete(record)">
                <a :style="{ color: '#f5222d' }">删除</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑模态框 -->
    <a-modal
      v-model:visible="modalVisible"
      :title="isEdit ? '编辑策略' : '新增策略'"
      width="1000px"
      @ok="handleModalOk"
      @cancel="modalVisible = false"
    >
      <a-form :model="formData" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="策略名称" required>
              <a-input v-model:value="formData.strategyName" placeholder="请输入策略名称" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="免费时长">
              <a-input-number
                v-model:value="formData.freeStartMin"
                style="width: 100%"
                :min="0"
                addon-after="分钟"
                :controls="false"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="默认策略">
              <a-radio-group v-model:value="formData.isDefault">
                <a-radio :value="1">是</a-radio>
                <a-radio :value="0">否</a-radio>
              </a-radio-group>
              <template #help>默认策略将自动应用于未绑定策略的车型</template>
            </a-form-item>
          </a-col>
          <!-- <a-col :span="12">
            <a-form-item label="调休按节假日执行（仅国内版本）">
              <a-radio-group v-model:value="formData.holidayAdjust">
                <a-radio :value="1">开启</a-radio>
                <a-radio :value="0">关闭</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col> -->
          <a-col :span="12">
            <a-form-item label="租期类型">
              <a-checkbox-group v-model:value="formData.enableRentTypes">
                <a-checkbox value="hourly">时租</a-checkbox>
                <a-checkbox value="daily">日租</a-checkbox>
                <a-checkbox value="weekly">周租</a-checkbox>
                <a-checkbox value="monthly">月租</a-checkbox>
              </a-checkbox-group>
            </a-form-item>
          </a-col>
        </a-row>

        <!-- 时租倍率配置 -->
        <a-divider v-if="formData.enableRentTypes.includes('hourly')">时租倍率配置</a-divider>
        <a-row v-if="formData.enableRentTypes.includes('hourly')" :gutter="16">
          <a-col :span="12">
            <a-form-item label="周末倍率">
              <a-input-number
                v-model:value="formData.hourlyWeekend"
                style="width: 100%"
                :min="0"
                :precision="2"
                :controls="false"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="节假日倍率">
              <a-input-number
                v-model:value="formData.hourlyHoliday"
                style="width: 100%"
                :min="0"
                :precision="2"
                :controls="false"
              />
            </a-form-item>
          </a-col>
        </a-row>
        <div v-if="formData.enableRentTypes.includes('hourly')" class="mb-4">
          <div class="config-header">
            <div>
              <span class="font-weight-bold">时段倍率</span>
              <span class="config-hint">未被时段覆盖的时间，默认倍率为1.0</span>
            </div>
            <a-button type="primary" size="small" @click="addRateRow('hourly')">新增时段</a-button>
          </div>
          <div v-for="(item, idx) in formData.rateData.hourly" :key="idx" class="rate-row">
            <a-space :size="12" class="flex-1">
              <a-time-picker
                v-model:value="item.startTime"
                format="HH:00"
                value-format="HH:00"
                placeholder="开始时间"
              />
              <span class="separator">~</span>
              <a-time-picker
                v-model:value="item.endTime"
                format="HH:00"
                value-format="HH:00"
                placeholder="结束时间"
              />
              <span>倍率</span>
              <a-input-number
                v-model:value="item.rate"
                :min="0"
                :precision="2"
                :style="{ width: '100px' }"
                :controls="false"
                placeholder="倍率"
              />
            </a-space>
            <a-popconfirm title="确定删除该时段？" @confirm="delRate('hourly', idx)">
              <a-button type="link" danger size="small">删除</a-button>
            </a-popconfirm>
          </div>
        </div>

        <!-- 日租倍率配置 -->
        <a-divider v-if="formData.enableRentTypes.includes('daily')">日租倍率配置</a-divider>
        <a-row v-if="formData.enableRentTypes.includes('daily')" :gutter="16">
          <a-col :span="12">
            <a-form-item label="周末倍率">
              <a-input-number
                v-model:value="formData.dailyWeekend"
                style="width: 100%"
                :min="0"
                :precision="2"
                :controls="false"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="节假日倍率">
              <a-input-number
                v-model:value="formData.dailyHoliday"
                style="width: 100%"
                :min="0"
                :precision="2"
                :controls="false"
              />
            </a-form-item>
          </a-col>
        </a-row>
        <div v-if="formData.enableRentTypes.includes('daily')" class="mb-4">
          <div class="config-header">
            <div>
              <span class="font-weight-bold">时段倍率</span>
              <span class="config-hint">未被时段覆盖的时间，默认倍率为1.0</span>
            </div>
            <a-button type="primary" size="small" @click="addRateRow('daily')">新增时段</a-button>
          </div>
          <div v-for="(item, idx) in formData.rateData.daily" :key="idx" class="rate-row">
            <a-space :size="12" class="flex-1">
              <a-time-picker
                v-model:value="item.startTime"
                format="HH:00"
                value-format="HH:00"
                placeholder="开始时间"
              />
              <span class="separator">~</span>
              <a-time-picker
                v-model:value="item.endTime"
                format="HH:00"
                value-format="HH:00"
                placeholder="结束时间"
              />
              <span>倍率</span>
              <a-input-number
                v-model:value="item.rate"
                :min="0"
                :precision="2"
                :style="{ width: '100px' }"
                :controls="false"
                placeholder="倍率"
              />
            </a-space>
            <a-popconfirm title="确定删除该时段？" @confirm="delRate('daily', idx)">
              <a-button type="link" danger size="small">删除</a-button>
            </a-popconfirm>
          </div>
        </div>

        <!-- 周租折扣配置 -->
        <a-divider v-if="formData.enableRentTypes.includes('weekly')">周租阶梯折扣</a-divider>
        <div v-if="formData.enableRentTypes.includes('weekly')" class="mb-4">
          <div class="config-header">
            <div>
              <span class="font-weight-bold">折扣阶梯</span>
              <span class="config-hint"
                >租赁时长达到阈值时，按对应倍率计算；满足多个阈值时取最高折扣</span
              >
            </div>
            <a-button type="primary" size="small" @click="addDiscountRow('weekly')"
              >新增阶梯</a-button
            >
          </div>
          <div v-for="(item, idx) in formData.discountData.weekly" :key="idx" class="discount-row">
            <a-space :size="8" class="flex-1">
              <span>租期≥</span>
              <a-input-number
                v-model:value="item.threshold"
                :min="1"
                :style="{ width: '80px' }"
                :controls="false"
                placeholder="周"
              />
              <span>周</span>
              <span class="arrow">→</span>
              <span>倍率</span>
              <a-input-number
                v-model:value="item.discount"
                :min="0.1"
                :max="1.0"
                :precision="2"
                :controls="false"
                :style="{ width: '80px' }"
                placeholder="0.00"
              />
            </a-space>
            <a-popconfirm title="确定删除该阶梯？" @confirm="delDiscount('weekly', idx)">
              <a-button type="link" danger size="small">删除</a-button>
            </a-popconfirm>
          </div>
        </div>

        <!-- 月租折扣配置 -->
        <a-divider v-if="formData.enableRentTypes.includes('monthly')">月租阶梯折扣</a-divider>
        <div v-if="formData.enableRentTypes.includes('monthly')" class="mb-4">
          <div class="config-header">
            <div>
              <span class="font-weight-bold">折扣阶梯</span>
              <span class="config-hint"
                >租赁时长达到阈值时，按对应倍率计算；满足多个阈值时取最高折扣</span
              >
            </div>
            <a-button type="primary" size="small" @click="addDiscountRow('monthly')"
              >新增阶梯</a-button
            >
          </div>
          <div v-for="(item, idx) in formData.discountData.monthly" :key="idx" class="discount-row">
            <a-space :size="8" class="flex-1">
              <span>租期≥</span>
              <a-input-number
                v-model:value="item.threshold"
                :min="1"
                :style="{ width: '80px' }"
                :controls="false"
                placeholder="月"
              />
              <span>月</span>
              <span class="arrow">→</span>
              <span>倍率</span>
              <a-input-number
                v-model:value="item.discount"
                :min="0.1"
                :max="1.0"
                :precision="2"
                :controls="false"
                :style="{ width: '80px' }"
                placeholder="0.00"
              />
            </a-space>
            <a-popconfirm title="确定删除该阶梯？" @confirm="delDiscount('monthly', idx)">
              <a-button type="link" danger size="small">删除</a-button>
            </a-popconfirm>
          </div>
        </div>

        <!-- 押金配置 -->
        <a-divider>押金配置</a-divider>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="押金">
              <a-input-number
                v-model:value="formData.depositAmount"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addonBefore="getCurrencySymbol()"
                :controls="false"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="押金退还天数">
              <a-input-number
                v-model:value="formData.depositRefundDay"
                style="width: 100%"
                :min="0"
                addon-after="天"
              />
            </a-form-item>
          </a-col>
          <!-- <a-col :span="12">
            <a-form-item label="信用免押（仅国内版本）">
              <a-select v-model:value="formData.creditFreeSwitch">
                <a-select-option :value="1">开启</a-select-option>
                <a-select-option :value="0">关闭</a-select-option>
              </a-select>
            </a-form-item>
          </a-col> -->
          <!-- <a-col :span="12">
            <a-form-item label="信用分门槛（仅国内版本）">
              <a-input-number
                v-model:value="formData.creditScoreLimit"
                style="width: 100%"
                :min="0"
                addon-after="分"
                :controls="false"
              />
            </a-form-item>
          </a-col> -->
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const currencyConfig = {
  CNY: { symbol: '¥', name: '人民币', code: 'CNY' },
  IDR: { symbol: 'Rp', name: '印尼盾', code: 'IDR' },
  USD: { symbol: '$', name: '美元', code: 'USD' },
  EUR: { symbol: '€', name: '欧元', code: 'EUR' },
}

const currentCurrency = ref('IDR')

const formatPrice = (price) => {
  const config = currencyConfig[currentCurrency.value]
  return `${config.symbol} ${price.toFixed(2)}`
}

const getCurrencySymbol = () => {
  return currencyConfig[currentCurrency.value].symbol
}

const columns = [
  { title: '策略名称', dataIndex: 'strategyName', key: 'strategyName', width: 120 },
  { title: '默认策略', dataIndex: 'isDefault', key: 'isDefault', width: 60 },
  { title: '支持租期', key: 'enableRentTypes', width: 150 },
  { title: '时租倍率', key: 'hourlyRate', width: 100 },
  { title: '日租倍率', key: 'dailyRate', width: 100 },
  { title: '周租折扣', key: 'weeklyDiscount', width: 100 },
  { title: '月租折扣', key: 'monthlyDiscount', width: 100 },
  { title: '押金（IDR）', dataIndex: 'depositAmount', key: 'depositAmount', width: 120 },
  { title: '押金退还天数', dataIndex: 'depositRefundDay', width: 120 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
]

const strategyList = ref([
  {
    id: 1,
    strategyName: '默认标准定价策略',
    isDefault: 1,
    freeStartMin: 15,
    enableRentTypes: ['hourly', 'daily'],
    hourlyWeekend: 1.2,
    hourlyHoliday: 1.5,
    dailyWeekend: 1.1,
    dailyHoliday: 1.3,
    holidayAdjust: 0,
    depositAmount: 200.0,
    creditFreeSwitch: 1,
    creditScoreLimit: 650,
    depositRefundDay: 7,
    rateData: {
      hourly: [
        { startTime: '08:00', endTime: '10:00', rate: 1.3 },
        { startTime: '17:00', endTime: '19:00', rate: 1.2 },
      ],
      daily: [{ startTime: '09:00', endTime: '18:00', rate: 1.1 }],
    },
    discountData: {
      weekly: [],
      monthly: [],
    },
  },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 1,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const modalVisible = ref(false)
const isEdit = ref(false)

const defaultFormData = {
  id: null,
  strategyName: '',
  isDefault: 0,
  freeStartMin: 15,
  enableRentTypes: ['hourly', 'daily'],
  hourlyWeekend: 1.2,
  hourlyHoliday: 1.5,
  dailyWeekend: 1.1,
  dailyHoliday: 1.3,
  holidayAdjust: 0,
  depositAmount: 200.0,
  creditFreeSwitch: 1,
  creditScoreLimit: 650,
  depositRefundDay: 7,
  rateData: {
    hourly: [],
    daily: [],
  },
  discountData: {
    weekly: [],
    monthly: [],
  },
}

const formData = reactive({ ...defaultFormData })

const getRentTypeName = (type) => {
  const map = {
    hourly: '时租',
    daily: '日租',
    weekly: '周租',
    monthly: '月租',
  }
  return map[type] || type
}

const isHourlyConfigured = (record) => {
  const hasSpecialRate = record.hourlyWeekend !== 1.0 || record.hourlyHoliday !== 1.0
  const hasTimeRate = record.rateData?.hourly?.length > 0
  return hasSpecialRate || hasTimeRate
}

const isDailyConfigured = (record) => {
  const hasSpecialRate = record.dailyWeekend !== 1.0 || record.dailyHoliday !== 1.0
  const hasTimeRate = record.rateData?.daily?.length > 0
  return hasSpecialRate || hasTimeRate
}

const isWeeklyConfigured = (record) => {
  return record.discountData?.weekly?.length > 0
}

const isMonthlyConfigured = (record) => {
  return record.discountData?.monthly?.length > 0
}

const handleEdit = (record) => {
  isEdit.value = true
  Object.assign(formData, JSON.parse(JSON.stringify(record)))
  modalVisible.value = true
}

const handleDelete = (record) => {
  const index = strategyList.value.findIndex((s) => s.id === record.id)
  if (index !== -1) {
    strategyList.value.splice(index, 1)
    message.success('删除成功')
  }
}

const addRateRow = (type) => {
  formData.rateData[type].push({ startTime: '00:00', endTime: '23:00', rate: 1.0 })
}

const delRate = (type, idx) => {
  formData.rateData[type].splice(idx, 1)
}

const addDiscountRow = (type) => {
  formData.discountData[type].push({ threshold: 1, discount: 1.0 })
}

const delDiscount = (type, idx) => {
  formData.discountData[type].splice(idx, 1)
}

const handleModalOk = () => {
  if (!formData.strategyName) {
    message.error('请输入策略名称')
    return
  }
  if (isEdit.value) {
    const index = strategyList.value.findIndex((s) => s.id === formData.id)
    if (index !== -1) {
      strategyList.value[index] = JSON.parse(JSON.stringify(formData))
    }
    message.success('编辑成功')
  } else {
    const ids = strategyList.value.map((s) => s.id)
    const newId = (ids.length ? Math.max(...ids) : 0) + 1
    strategyList.value.push({ ...JSON.parse(JSON.stringify(formData)), id: newId })
    message.success('新增成功')
  }
  modalVisible.value = false
}
</script>

<style scoped>
.config-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.config-hint {
  color: #999;
  font-size: 12px;
  margin-left: 8px;
}
.rate-row {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  margin-bottom: 8px;
  background: #fafafa;
  border-radius: 8px;
  gap: 12px;
}
.discount-row {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  margin-bottom: 8px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  gap: 12px;
}
.separator {
  color: #d9d9d9;
}
.arrow {
  color: #1890ff;
  font-weight: bold;
}
.font-weight-bold {
  font-weight: 600;
}
</style>
