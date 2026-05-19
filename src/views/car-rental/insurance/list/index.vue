<template>
  <div class="insurance-list p-5">
    <a-card title="保险列表" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="保险名称">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select placeholder="请选择" style="width: 100%">
                <a-select-option value="1">上架</a-select-option>
                <a-select-option value="0">下架</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="币种">
              <a-select v-model:value="currentCurrency" style="width: 100%">
                <a-select-option value="CNY">¥ 人民币</a-select-option>
                <a-select-option value="IDR">Rp 印尼盾</a-select-option>
                <a-select-option value="USD">$ 美元</a-select-option>
                <a-select-option value="EUR">€ 欧元</a-select-option>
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
      <a-table
        :columns="columns"
        :data-source="insuranceList"
        :pagination="pagination"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'green' : 'default'">
              {{ record.status === 1 ? '上架' : '下架' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'shortRentPrice'">
            {{ formatPrice(record.shortRentPrice) }}
          </template>
          <template v-else-if="column.key === 'weekRentPrice'">
            {{ formatPrice(record.weekRentPrice) }}
          </template>
          <template v-else-if="column.key === 'monthRentPrice'">
            {{ formatPrice(record.monthRentPrice) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a-divider type="vertical" />
              <template v-if="record.status === 1">
                <a-popconfirm
                  title="确定要下架该保险产品吗？"
                  @confirm="handleToggleStatus(record)"
                >
                  <a :style="{ color: '#faad14' }">下架</a>
                </a-popconfirm>
              </template>
              <template v-else>
                <a-popconfirm
                  title="确定要删除该保险产品吗？删除后将不再参与前端展示"
                  @confirm="handleDelete(record)"
                >
                  <a :style="{ color: '#f5222d' }">删除</a>
                </a-popconfirm>
              </template>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑模态框 -->
    <a-modal
      v-model:visible="modalVisible"
      :title="isEdit ? '编辑保险产品' : '新增保险产品'"
      @ok="handleModalOk"
      @cancel="modalVisible = false"
    >
      <a-form :model="formData" layout="vertical">
        <a-form-item label="保险名称" required>
          <a-input v-model:value="formData.insuranceName" placeholder="请输入保险名称" />
        </a-form-item>
        <a-form-item label="生效时长">
          <a-select v-model:value="formData.effectiveDuration">
            <a-select-option value="立即生效">立即生效</a-select-option>
            <a-select-option value="次日生效">次日生效</a-select-option>
            <a-select-option value="T+2生效">T+2生效</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="保障简述">
          <a-textarea
            v-model:value="formData.insuranceDesc"
            placeholder="请输入保障简述"
            :rows="3"
          />
        </a-form-item>
        <a-row :gutter="16">
          <a-col :span="8">
            <a-form-item label="短租保费">
              <a-input-number
                v-model:value="formData.shortRentPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addonBefore="getCurrencySymbol()"
              />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="周租保费">
              <a-input-number
                v-model:value="formData.weekRentPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addonBefore="getCurrencySymbol()"
              />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="月租保费">
              <a-input-number
                v-model:value="formData.monthRentPrice"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addonBefore="getCurrencySymbol()"
              />
            </a-form-item>
          </a-col>
        </a-row>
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

const getCurrencySymbol = () => {
  return currencyConfig[currentCurrency.value].symbol
}

const columns = [
  { title: '保险ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '保险名称', dataIndex: 'insuranceName', key: 'insuranceName' },
  { title: '保障简述', dataIndex: 'insuranceDesc', key: 'insuranceDesc' },
  { title: '短租保费', key: 'shortRentPrice', width: 100 },
  { title: '周租保费', key: 'weekRentPrice', width: 100 },
  { title: '月租保费', key: 'monthRentPrice', width: 100 },
  { title: '生效时长', dataIndex: 'effectiveDuration', key: 'effectiveDuration', width: 100 },
  { title: '状态', key: 'status', width: 100 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
]

const insuranceList = ref([
  {
    id: 1,
    insuranceName: '基础意外险',
    insuranceDesc: '基础车辆与人身保障',
    shortRentPrice: 5.0,
    weekRentPrice: 20.0,
    monthRentPrice: 50.0,
    effectiveDuration: '立即生效',
    status: 1,
  },
  {
    id: 2,
    insuranceName: '全面保障险',
    insuranceDesc: '碰撞盗抢全方面保障',
    shortRentPrice: 10.0,
    weekRentPrice: 35.0,
    monthRentPrice: 80.0,
    effectiveDuration: '次日生效',
    status: 0,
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
  insuranceName: '',
  insuranceDesc: '',
  shortRentPrice: 0,
  weekRentPrice: 0,
  monthRentPrice: 0,
  effectiveDuration: '立即生效',
  status: 1,
})

const handleAdd = () => {
  isEdit.value = false
  Object.assign(formData, {
    id: null,
    insuranceName: '',
    insuranceDesc: '',
    shortRentPrice: 0,
    weekRentPrice: 0,
    monthRentPrice: 0,
    effectiveDuration: '立即生效',
    status: 1,
  })
  modalVisible.value = true
}

const handleEdit = (record) => {
  isEdit.value = true
  Object.assign(formData, { ...record })
  modalVisible.value = true
}

const handleToggleStatus = (record) => {
  record.status = record.status === 1 ? 0 : 1
  message.success(record.status === 1 ? '上架成功' : '下架成功')
}

const handleDelete = (record) => {
  const index = insuranceList.value.findIndex((i) => i.id === record.id)
  if (index !== -1) {
    insuranceList.value.splice(index, 1)
    message.success('删除成功')
  }
}

const handleModalOk = () => {
  if (!formData.insuranceName) {
    message.error('请输入保险名称')
    return
  }
  if (isEdit.value) {
    const index = insuranceList.value.findIndex((i) => i.id === formData.id)
    if (index !== -1) {
      insuranceList.value[index] = { ...formData }
    }
    message.success('编辑成功')
  } else {
    const ids = insuranceList.value.map((i) => i.id)
    const newId = (ids.length ? Math.max(...ids) : 0) + 1
    insuranceList.value.push({ ...formData, id: newId })
    message.success('新增成功')
  }
  modalVisible.value = false
}
</script>

<style scoped></style>
