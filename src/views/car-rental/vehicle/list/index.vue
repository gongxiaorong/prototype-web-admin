<template>
  <div class="vehicle-list p-5">
    <a-card title="车型列表" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="车型名称">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="定价策略">
              <a-select placeholder="请选择" style="width: 100%">
                <a-select-option value="1">默认标准定价策略</a-select-option>
              </a-select>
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
      <template #extra>
        <a-button type="primary" @click="handleAdd">
          <template #icon><PlusOutlined /></template>
          新增
        </a-button>
      </template>
      <a-table :columns="columns" :data-source="vehicleList" :pagination="pagination" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'vehicleImage'">
            <a-image :src="record.vehicleImage" :preview-src-list="[record.vehicleImage]" />
          </template>
          <template v-if="column.key === 'strategyName'">
            {{ getStrategyName(record.strategyId) }}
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
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
            </a-space>
          </template>
        </template>
      </a-table>

      <a-divider />
    </a-card>

    <!-- 新增/编辑模态框 -->
    <a-modal
      v-model:visible="modalVisible"
      :title="isEdit ? '编辑车型' : '新增车型'"
      @ok="handleModalOk"
      @cancel="modalVisible = false"
    >
      <a-form :model="formData" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="时租基价">
              <a-input-number
                v-model:value="formData.baseHourPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                addon-before="Rp"
                :controls="false"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="日租基价">
              <a-input-number
                v-model:value="formData.baseDayPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                addon-before="Rp"
                :controls="false"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="周租基价">
              <a-input-number
                v-model:value="formData.baseWeekPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                addon-before="Rp"
                :controls="false"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="月租基价">
              <a-input-number
                v-model:value="formData.baseMonthPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                addon-before="Rp"
                :controls="false"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="分期总价">
              <a-input-number
                v-model:value="formData.baseHourPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                addon-before="Rp"
                :controls="false"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="排序">
              <a-input-number
                v-model:value="formData.baseHourPrice"
                style="width: 100%"
                :min="0"
                :precision="0"
                :controls="false"
              />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="定价策略" required>
          <a-select
            v-model:value="bindFormData.strategyId"
            placeholder="请选择策略"
            style="width: 100%"
          >
            <a-select-option v-for="s in strategyList" :key="s.id" :value="s.id">
              {{ s.strategyName }}
            </a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'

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

const columns = [
  { title: '车型名称', dataIndex: 'vehicleName', key: 'vehicleName' },
  { title: '车型图片', dataIndex: 'vehicleImage', key: 'vehicleImage' },
  { title: '车辆数量', dataIndex: 'vehicleCount', key: 'vehicleCount' },
  { title: '时租基价（IDR）', dataIndex: 'baseHourPrice', key: 'baseHourPrice', width: 150 },
  { title: '日租基价（IDR）', dataIndex: 'baseDayPrice', key: 'baseDayPrice', width: 150 },
  { title: '周租基价（IDR）', dataIndex: 'baseWeekPrice', key: 'baseWeekPrice', width: 150 },
  { title: '月租基价（IDR）', dataIndex: 'baseMonthPrice', key: 'baseMonthPrice', width: 150 },
  { title: '定价策略', dataIndex: 'strategyName', key: 'strategyName' },
  { title: '排序', dataIndex: 'sort', key: 'sort', width: 100 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 200 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
]

const strategyList = ref([{ id: 1, strategyName: '默认标准定价策略' }])

const vehicleList = ref([
  {
    id: 1,
    vehicleName: '电动两轮-标准版',
    vehicleImage: 'https://img.yzcdn.cn/vant/vehicle.png',
    vehicleCount: 100,
    baseHourPrice: 5,
    baseDayPrice: 30,
    baseWeekPrice: 180,
    baseMonthPrice: 600,
    strategyId: 1,
    sort: 1,
    updateTime: '2023-08-01 12:00:00',
  },
  {
    id: 2,
    vehicleName: '电动两轮-高配版',
    vehicleImage: 'https://img.yzcdn.cn/vant/vehicle.png',
    vehicleCount: 50,
    baseHourPrice: 8,
    baseDayPrice: 50,
    baseWeekPrice: 280,
    baseMonthPrice: 900,
    strategyId: 1,
    sort: 2,
    updateTime: '2023-08-02 12:00:00',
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

const modalVisible = ref(false)
const isEdit = ref(false)

const formData = reactive({
  id: null,
  vehicleName: '',
  baseHourPrice: 0,
  baseDayPrice: 0,
  baseWeekPrice: 0,
  baseMonthPrice: 0,
  strategyId: 1,
})

const bindFormData = reactive({
  strategyId: null,
})

const getStrategyName = (strategyId) => {
  const strategy = strategyList.value.find((s) => s.id === strategyId)
  return strategy ? strategy.strategyName : '-'
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(formData, {
    id: null,
    vehicleName: '',
    baseHourPrice: 0,
    baseDayPrice: 0,
    baseWeekPrice: 0,
    baseMonthPrice: 0,
    strategyId: 1,
  })
  modalVisible.value = true
}

const handleEdit = (record) => {
  isEdit.value = true
  Object.assign(formData, { ...record })
  modalVisible.value = true
}

const handleModalOk = () => {
  if (!formData.vehicleName) {
    message.error('请输入车型名称')
    return
  }
  if (isEdit.value) {
    const index = vehicleList.value.findIndex((v) => v.id === formData.id)
    if (index !== -1) {
      vehicleList.value[index] = { ...formData }
    }
    message.success('编辑成功')
  } else {
    const ids = vehicleList.value.map((v) => v.id)
    const newId = (ids.length ? Math.max(...ids) : 0) + 1
    vehicleList.value.push({ ...formData, id: newId })
    message.success('新增成功')
  }
  modalVisible.value = false
}
</script>

<style scoped></style>
