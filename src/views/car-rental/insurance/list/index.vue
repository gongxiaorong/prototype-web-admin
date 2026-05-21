<template>
  <div class="insurance-list p-5">
    <a-card title="保险定价策略" class="mb-4">
      <template #extra>
        <a-button type="primary" @click="handleAdd">新增</a-button>
      </template>
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="保险名称">
              <a-input v-model:value="searchForm.insuranceName" placeholder="请输入" />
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

    <a-card>
      <a-table
        :columns="columns"
        :data-source="insuranceList"
        :pagination="pagination"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'insuranceType'">
            <a-tag :color="getTypeColor(record.insuranceType)">
              {{ getTypeName(record.insuranceType) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'adaptVehicle'">
            <a-tag v-for="vehicle in record.adaptVehicle" :key="vehicle" color="blue">
              {{ vehicle }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a-popconfirm title="确定要删除该保险吗？" @confirm="handleDelete(record)">
                <a :style="{ color: '#f5222d' }">删除</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      v-model:visible="modalVisible"
      :title="isEdit ? '编辑保险' : '新增保险'"
      width="700px"
      @ok="handleModalOk"
      @cancel="modalVisible = false"
    >
      <a-form :model="formData" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="保险名称" required>
              <a-input
                v-model:value="formData.insuranceName"
                placeholder="请输入保险名称"
                :maxlength="50"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="保险类型" required>
              <a-select v-model:value="formData.insuranceType" style="width: 100%">
                <a-select-option value="basic">基础保障型</a-select-option>
                <a-select-option value="comprehensive">全面保障型</a-select-option>
                <a-select-option value="premium">尊享保障型</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>

        <a-divider>保费配置</a-divider>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="时租保费" required>
              <a-input-number
                v-model:value="formData.premium.hourly"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addonBefore="getCurrencySymbol()"
                placeholder="0.00"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="日租保费" required>
              <a-input-number
                v-model:value="formData.premium.daily"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addonBefore="getCurrencySymbol()"
                placeholder="0.00"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="周租保费" required>
              <a-input-number
                v-model:value="formData.premium.weekly"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addonBefore="getCurrencySymbol()"
                placeholder="0.00"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="月租保费" required>
              <a-input-number
                v-model:value="formData.premium.monthly"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addonBefore="getCurrencySymbol()"
                placeholder="0.00"
              />
            </a-form-item>
          </a-col>
        </a-row>

        <a-divider>保障范围</a-divider>
        <div class="config-header">
          <span class="font-weight-bold">保障范围</span>
          <a-button type="primary" size="small" @click="addCoverageItem">
            <template #icon><PlusOutlined /></template>
            添加保障项
          </a-button>
        </div>
        <div v-if="formData.coverageDetails.length === 0" class="empty-tip">
          <p>请添加保障范围</p>
        </div>
        <div v-for="(item, idx) in formData.coverageDetails" :key="idx" class="detail-row">
          <a-space :size="12" class="flex-1">
            <a-input
              v-model:value="item.name"
              placeholder="保障项目名称"
              :style="{ width: '200px' }"
            />
            <a-input
              v-model:value="item.amount"
              placeholder="赔付金额"
              :style="{ width: '150px' }"
            />
          </a-space>
          <a-popconfirm title="确定删除该保障项？" @confirm="delCoverageItem(idx)">
            <a-button type="link" danger size="small">删除</a-button>
          </a-popconfirm>
        </div>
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

const getCurrencySymbol = () => {
  return currencyConfig[currentCurrency.value].symbol
}

const getTypeName = (type) => {
  const map = {
    basic: '基础保障型',
    comprehensive: '全面保障型',
    premium: '尊享保障型',
  }
  return map[type] || type
}

const getTypeColor = (type) => {
  const map = {
    basic: 'green',
    comprehensive: 'blue',
    premium: 'gold',
  }
  return map[type] || 'default'
}

const columns = [
  { title: '保险名称', dataIndex: 'insuranceName', key: 'insuranceName', width: 150 },
  { title: '保险类型', key: 'insuranceType', width: 120 },
  { title: '关联车型', dataIndex: 'adaptVehicle', key: 'adaptVehicle', width: 150 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 120 },
]

const searchForm = reactive({
  insuranceName: '',
})

const insuranceList = ref([
  {
    id: 1,
    insuranceName: '基础意外险',
    insuranceType: 'basic',
    adaptVehicle: ['电动两轮车', '电动三轮车'],
    createTime: '2024-01-10 09:00:00',
    operator: 'admin',
    premium: {
      hourly: 5.0,
      daily: 30.0,
      weekly: 180.0,
      monthly: 600.0,
    },
    coverageDetails: [
      { name: '意外身故/伤残保障', amount: '10万' },
      { name: '意外医疗费用报销', amount: '5000元' },
    ],
  },
  {
    id: 2,
    insuranceName: '全面保障险',
    insuranceType: 'comprehensive',
    adaptVehicle: ['电动三轮车', '电动四轮车'],
    createTime: '2024-01-12 14:30:00',
    operator: 'admin',
    premium: {
      hourly: 10.0,
      daily: 60.0,
      weekly: 350.0,
      monthly: 1200.0,
    },
    coverageDetails: [
      { name: '车辆损失保障', amount: '5万' },
      { name: '第三者责任险', amount: '20万' },
      { name: '盗抢险', amount: '全额' },
    ],
  },
  {
    id: 3,
    insuranceName: '尊享保障险',
    insuranceType: 'premium',
    adaptVehicle: ['电动四轮车', '燃油车'],
    createTime: '2024-01-15 11:00:00',
    operator: 'admin',
    premium: {
      hourly: 20.0,
      daily: 120.0,
      weekly: 700.0,
      monthly: 2400.0,
    },
    coverageDetails: [
      { name: '车辆损失保障', amount: '20万' },
      { name: '第三者责任险', amount: '50万' },
      { name: '盗抢险', amount: '全额' },
      { name: '道路救援服务', amount: '不限次' },
    ],
  },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 3,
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
  insuranceName: '',
  insuranceType: 'basic',
  premium: {
    hourly: 0,
    daily: 0,
    weekly: 0,
    monthly: 0,
  },
  coverageDetails: [],
})

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.insuranceName = ''
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(formData, {
    id: null,
    insuranceName: '',
    insuranceType: 'basic',
    premium: {
      hourly: 0,
      daily: 0,
      weekly: 0,
      monthly: 0,
    },
    coverageDetails: [],
  })
  modalVisible.value = true
}

const handleEdit = (record) => {
  isEdit.value = true
  Object.assign(formData, {
    id: record.id,
    insuranceName: record.insuranceName,
    insuranceType: record.insuranceType,
    premium: { ...record.premium },
    coverageDetails: record.coverageDetails.map((item) => ({ ...item })),
  })
  modalVisible.value = true
}

const handleDelete = (record) => {
  const index = insuranceList.value.findIndex((t) => t.id === record.id)
  if (index !== -1) {
    insuranceList.value.splice(index, 1)
    pagination.value.total -= 1
    message.success('删除成功')
  }
}

const handleModalOk = () => {
  if (!formData.insuranceName) {
    message.error('请输入保险名称')
    return
  }
  if (!formData.insuranceType) {
    message.error('请选择保险类型')
    return
  }
  if (
    formData.premium.hourly <= 0 &&
    formData.premium.daily <= 0 &&
    formData.premium.weekly <= 0 &&
    formData.premium.monthly <= 0
  ) {
    message.error('请至少设置一种保费')
    return
  }
  if (formData.coverageDetails.length === 0) {
    message.error('请至少添加一项保障范围')
    return
  }
  if (isEdit.value) {
    const index = insuranceList.value.findIndex((t) => t.id === formData.id)
    if (index !== -1) {
      insuranceList.value[index] = { ...formData }
    }
    message.success('编辑成功')
  } else {
    const ids = insuranceList.value.map((t) => t.id)
    const newId = (ids.length ? Math.max(...ids) : 0) + 1
    const now = new Date()
    const createTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
    insuranceList.value.push({ ...formData, id: newId, createTime, operator: 'admin' })
    pagination.value.total += 1
    message.success('新增成功')
  }
  modalVisible.value = false
}

const addCoverageItem = () => {
  formData.coverageDetails.push({ name: '', amount: '' })
}

const delCoverageItem = (idx) => {
  formData.coverageDetails.splice(idx, 1)
}
</script>

<style scoped>
.config-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.font-weight-bold {
  font-weight: 600;
}

.empty-tip {
  padding: 40px;
  text-align: center;
  background: #fafafa;
  border-radius: 8px;
  color: #999;
}

.detail-row {
  display: flex;
  align-items: flex-start;
  padding: 12px 16px;
  margin-bottom: 8px;
  background: #fafafa;
  border-radius: 8px;
  gap: 12px;
}

.flex-1 {
  flex: 1;
}
</style>
