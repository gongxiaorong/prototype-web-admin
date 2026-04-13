<template>
  <div class="currency-config-list p-5">
    <a-card title="货币规则配置" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="国家/地区">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="货币名称">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="货币代码">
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
      <div class="flex flex-col gap-4">
        <!-- <div class="flex justify-end">
          <a-button type="primary" @click="handleAdd">新增</a-button>
        </div> -->
        <a-table
          :columns="columns"
          :data-source="currencyList"
          :loading="loading"
          :pagination="pagination"
        >
          <!-- <template #bodyCell="{ record, column }">
            <template v-if="column.key === 'action'">
              <a-space>
                <a @click="handleEdit(record)">编辑</a>
              </a-space>
            </template>
          </template> -->
        </a-table>
      </div>
    </a-card>
  </div>

  <!-- 货币配置弹窗 -->
  <currency-modal v-model="modalVisible" :currency="currentCurrency" />
</template>

<script setup>
import { ref } from 'vue'
import CurrencyModal from './components/CurrencyModal.vue'

// 表格数据
const currencyList = ref([
  {
    id: 1,
    country: '泰国',
    currencyName: '泰铢',
    currencyCode: 'THB',
    decimalPlaces: 2,
    minUnit: 0.01,
    minTransactionAmount: 1.0,
    roundingRule: '四舍五入',
    roundingStep: 0.25,
    currencySymbol: '฿',
    symbolPosition: '后置',
    thousandSeparator: ',',
    decimalSeparator: '.',
    financialExample: '1,000.00 ฿',
  },
  {
    id: 2,
    country: '马来西亚',
    currencyName: '林吉特',
    currencyCode: 'MYR',
    decimalPlaces: 2,
    minUnit: 0.01,
    minTransactionAmount: 1.0,
    roundingRule: '四舍五入',
    roundingStep: 0.01,
    currencySymbol: 'RM',
    symbolPosition: '前置',
    thousandSeparator: ',',
    decimalSeparator: '.',
    financialExample: 'RM 1,000.00',
  },
  {
    id: 3,
    country: '新加坡',
    currencyName: '新加坡元',
    currencyCode: 'SGD',
    decimalPlaces: 2,
    minUnit: 0.01,
    minTransactionAmount: 1.0,
    roundingRule: '四舍五入',
    roundingStep: 0.01,
    currencySymbol: 'S$',
    symbolPosition: '前置',
    thousandSeparator: ',',
    decimalSeparator: '.',
    financialExample: 'S$ 1,000.00',
  },
  {
    id: 4,
    country: '印度尼西亚',
    currencyName: '印尼盾',
    currencyCode: 'IDR',
    decimalPlaces: 0,
    minUnit: 1,
    minTransactionAmount: 1000,
    roundingRule: '向上取整',
    roundingStep: 1,
    currencySymbol: 'Rp',
    symbolPosition: '前置',
    thousandSeparator: '.',
    decimalSeparator: '无',
    financialExample: 'Rp 1.000.000',
  },
  {
    id: 5,
    country: '越南',
    currencyName: '越南盾',
    currencyCode: 'VND',
    decimalPlaces: 0,
    minUnit: 1,
    minTransactionAmount: 1000,
    roundingRule: '向上取整',
    roundingStep: 1000,
    currencySymbol: '₫',
    symbolPosition: '后置',
    thousandSeparator: '.',
    decimalSeparator: '无',
    financialExample: '1.000.000 ₫',
  },
  {
    id: 6,
    country: '菲律宾',
    currencyName: '菲律宾比索',
    currencyCode: 'PHP',
    decimalPlaces: 2,
    minUnit: 0.01,
    minTransactionAmount: 1.0,
    roundingRule: '四舍五入',
    roundingStep: 0.01,
    currencySymbol: '₱',
    symbolPosition: '前置',
    thousandSeparator: ',',
    decimalSeparator: '.',
    financialExample: '₱ 1,000.00',
  },
  {
    id: 7,
    country: '中国',
    currencyName: '人民币',
    currencyCode: 'CNY',
    decimalPlaces: 2,
    minUnit: 0.01,
    minTransactionAmount: 0.01,
    roundingRule: '四舍五入',
    roundingStep: 0.01,
    currencySymbol: '¥',
    symbolPosition: '前置',
    thousandSeparator: ',',
    decimalSeparator: '.',
    financialExample: '¥ 1,000.00',
  },
])

// 加载状态
const loading = ref(false)

// 分页配置
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 7,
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
    title: '货币名称',
    dataIndex: 'currencyName',
    key: 'currencyName',
    width: 100,
  },
  {
    title: '货币代码',
    dataIndex: 'currencyCode',
    key: 'currencyCode',
    width: 80,
  },
  {
    title: '小数位数',
    dataIndex: 'decimalPlaces',
    key: 'decimalPlaces',
    width: 80,
  },
  {
    title: '最小单位',
    dataIndex: 'minUnit',
    key: 'minUnit',
    width: 80,
  },
  {
    title: '最小交易金额',
    dataIndex: 'minTransactionAmount',
    key: 'minTransactionAmount',
    width: 100,
  },
  {
    title: '取整规则',
    dataIndex: 'roundingRule',
    key: 'roundingRule',
    width: 100,
  },
  // {
  //   title: '取整步长',
  //   dataIndex: 'roundingStep',
  //   key: 'roundingStep',
  //   width: 80,
  // },
  {
    title: '货币符号',
    dataIndex: 'currencySymbol',
    key: 'currencySymbol',
    width: 80,
  },
  {
    title: '符号位置',
    dataIndex: 'symbolPosition',
    key: 'symbolPosition',
    width: 80,
  },
  {
    title: '千分位分隔符',
    dataIndex: 'thousandSeparator',
    key: 'thousandSeparator',
    width: 100,
  },
  {
    title: '小数点分隔符',
    dataIndex: 'decimalSeparator',
    key: 'decimalSeparator',
    width: 100,
  },
  {
    title: '金额示例',
    dataIndex: 'financialExample',
    key: 'financialExample',
    width: 120,
  },
  {
    title: '操作',
    key: 'action',
    width: 80,
    fixed: 'right',
  },
]

// // 新增货币配置
// const handleAdd = () => {
//   currentCurrency.value = null
//   modalVisible.value = true
// }

// // 编辑货币配置
// const handleEdit = (record) => {
//   currentCurrency.value = record
//   modalVisible.value = true
// }
</script>

<style scoped></style>
