<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="国家/地区">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="币种名称">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="币种代码">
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

    <a-card title="币种规则配置">
      <div class="flex flex-col gap-4">
        <div class="flex justify-end">
          <a-button type="primary" @click="handleAdd">新增</a-button>
        </div>
        <a-table
          :columns="columns"
          :data-source="sortedCurrencyList"
          :loading="loading"
          :pagination="pagination"
        >
          <template #bodyCell="{ record, column }">
            <template v-if="column.key === 'decimals'">
              {{ getCurrencyDecimals(record.currencyCode) }}
            </template>
            <template v-else-if="column.key === 'action'">
              <a-space>
                <a @click="handleEdit(record)">编辑</a>
              </a-space>
            </template>
          </template>
        </a-table>
      </div>
    </a-card>
  </div>

  <!-- 币种配置弹窗 -->
  <currency-modal v-model="modalVisible" :currency="currentCurrency" @save="handleSave" />
</template>

<script setup>
import { ref, computed } from 'vue'
import CurrencyModal from './components/CurrencyModal.vue'

// 表格数据（国际惯例：按 currencyCode 字母升序排序）
const currencyList = ref([
  {
    id: 7,
    country: '中国',
    currencyName: '人民币',
    currencyCode: 'CNY',
  },
  {
    id: 8,
    country: '中国香港',
    currencyName: '港币',
    currencyCode: 'HKD',
  },
  {
    id: 4,
    country: '印度尼西亚',
    currencyName: '印尼盾',
    currencyCode: 'IDR',
  },
])

// 根据币种代码推导小数位数（ISO 4217 次要货币单位位数），借助 Intl 内置 ICU 数据，无需维护映射表
const getCurrencyDecimals = (code) => {
  try {
    const fraction = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
    })
      .formatToParts(1)
      .find((part) => part.type === 'fraction')
    return fraction ? fraction.value.length : 0
  } catch {
    return 2
  }
}

// 按 currencyCode 字母升序输出（ISO 4217 国际惯例）
const sortedCurrencyList = computed(() =>
  [...currencyList.value].sort((a, b) => a.currencyCode.localeCompare(b.currencyCode)),
)

// 加载状态
const loading = ref(false)

// 分页配置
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

// 弹窗状态
const modalVisible = ref(false)
const currentCurrency = ref(null)

// 表格列配置
const columns = [
  {
    title: '国家/地区',
    dataIndex: 'country',
    key: 'country',
    width: 100,
  },
  {
    title: '币种名称',
    dataIndex: 'currencyName',
    key: 'currencyName',
    width: 100,
  },
  {
    title: '币种代码',
    dataIndex: 'currencyCode',
    key: 'currencyCode',
    width: 80,
  },
  {
    title: '小数位数',
    dataIndex: 'decimals',
    key: 'decimals',
    width: 80,
  },
  {
    title: '操作',
    key: 'action',
    width: 80,
    fixed: 'right',
  },
]

// 新增币种配置
const handleAdd = () => {
  currentCurrency.value = null
  modalVisible.value = true
}

// 编辑币种配置
const handleEdit = (record) => {
  currentCurrency.value = record
  modalVisible.value = true
}

// 保存币种配置（新增/编辑）
const handleSave = (data) => {
  if (data.id) {
    const index = currencyList.value.findIndex((item) => item.id === data.id)
    if (index !== -1) {
      currencyList.value[index] = { ...currencyList.value[index], ...data }
    }
  } else {
    const maxId = currencyList.value.reduce((max, item) => Math.max(max, item.id), 0)
    currencyList.value.push({ id: maxId + 1, ...data })
  }
  pagination.value.total = currencyList.value.length
  modalVisible.value = false
}
</script>

<style scoped></style>
