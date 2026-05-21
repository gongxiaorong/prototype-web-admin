<template>
  <div class="insurance-template-list p-5">
    <a-card title="产品模板管理" class="mb-4">
      <template #extra>
        <a-space>
          <a-button type="primary" @click="handleAdd">
            <template #icon><PlusOutlined /></template>
            新增模板
          </a-button>
          <a-button @click="handleBatchDelete" v-if="selectedTemplates.length > 0">
            <template #icon><DeleteOutlined /></template>
            删除模板
          </a-button>
          <a-button @click="handleBatchReuse" v-if="selectedTemplates.length > 0">
            <template #icon><CopyOutlined /></template>
            模板复用
          </a-button>
        </a-space>
      </template>
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="模板名称">
              <a-input v-model:value="searchForm.templateName" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="模板类型">
              <a-select v-model:value="searchForm.templateType" placeholder="请选择" style="width: 100%">
                <a-select-option value="">全部</a-select-option>
                <a-select-option value="basic">基础保障型</a-select-option>
                <a-select-option value="comprehensive">全面保障型</a-select-option>
                <a-select-option value="premium">尊享保障型</a-select-option>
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

    <a-card>
      <a-table
        :columns="columns"
        :data-source="templateList"
        :pagination="pagination"
        row-key="id"
        :row-selection="rowSelection"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'templateType'">
            <a-tag :color="getTypeColor(record.templateType)">
              {{ getTypeName(record.templateType) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'adaptTier'">
            <a-tag v-for="tier in record.adaptTier" :key="tier" color="blue">
              {{ tier }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a-divider type="vertical" />
              <a-popconfirm title="确定要删除该模板吗？" @confirm="handleDelete(record)">
                <a :style="{ color: '#f5222d' }">删除</a>
              </a-popconfirm>
              <a-divider type="vertical" />
              <a @click="handleReuse(record)" :style="{ color: '#1890ff' }">复用</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      v-model:visible="reuseModalVisible"
      title="复用模板生成保险分档"
      width="800px"
      @ok="handleReuseConfirm"
      @cancel="reuseModalVisible = false"
    >
      <a-form :model="reuseForm" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="分档名称" required>
              <a-input
                v-model:value="reuseForm.tierName"
                placeholder="请输入分档名称"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="产品编码" required>
              <a-input
                v-model:value="reuseForm.productCode"
                placeholder="请输入产品编码"
              />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="适配车型" required>
              <a-checkbox-group v-model:value="reuseForm.vehicleTypes">
                <a-space wrap>
                  <a-checkbox value="electric_two">电动两轮车</a-checkbox>
                  <a-checkbox value="electric_three">电动三轮车</a-checkbox>
                  <a-checkbox value="electric_four">电动四轮车</a-checkbox>
                  <a-checkbox value="gasoline">燃油车</a-checkbox>
                </a-space>
              </a-checkbox-group>
            </a-form-item>
          </a-col>
        </a-row>
        <a-divider />
        <a-card title="模板信息预览" :bordered="false">
          <a-descriptions :column="2">
            <a-descriptions-item label="模板名称">{{ currentTemplate?.templateName }}</a-descriptions-item>
            <a-descriptions-item label="模板类型">{{ getTypeName(currentTemplate?.templateType) }}</a-descriptions-item>
            <a-descriptions-item label="保费标准" :span="2">
              <span v-if="currentTemplate">
                时租: {{ formatPrice(currentTemplate.premium.hourly) }} |
                日租: {{ formatPrice(currentTemplate.premium.daily) }} |
                周租: {{ formatPrice(currentTemplate.premium.weekly) }} |
                月租: {{ formatPrice(currentTemplate.premium.monthly) }}
              </span>
            </a-descriptions-item>
            <a-descriptions-item label="保障范围" :span="2">{{ currentTemplate?.coverageSummary }}</a-descriptions-item>
          </a-descriptions>
        </a-card>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { PlusOutlined, DeleteOutlined, CopyOutlined } from '@ant-design/icons-vue'

const router = useRouter()

const currencyConfig = {
  CNY: { symbol: '¥', name: '人民币', code: 'CNY' },
  IDR: { symbol: 'Rp', name: '印尼盾', code: 'IDR' },
  USD: { symbol: '$', name: '美元', code: 'USD' },
  EUR: { symbol: '€', name: '欧元', code: 'EUR' },
}

const currentCurrency = ref('IDR')

const formatPrice = (price) => {
  const config = currencyConfig[currentCurrency.value]
  return `${config.symbol} ${(price || 0).toFixed(2)}`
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
  { title: '模板名称', dataIndex: 'templateName', key: 'templateName' },
  { title: '模板类型', key: 'templateType', width: 120 },
  { title: '适配分档', key: 'adaptTier', width: 150 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作人', dataIndex: 'operator', key: 'operator', width: 100 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
]

const searchForm = reactive({
  templateName: '',
  templateType: '',
})

const templateList = ref([
  {
    id: 1,
    templateName: '基础意外险模板',
    templateType: 'basic',
    adaptTier: ['A档', '入门档'],
    createTime: '2024-01-10 09:00:00',
    operator: 'admin',
    premium: {
      hourly: 5.0,
      daily: 30.0,
      weekly: 180.0,
      monthly: 600.0,
    },
    coverageSummary: '基础车辆与人身保障',
    coverageDetails: [
      { name: '意外身故/伤残保障', amount: '10万', description: '因意外导致身故或伤残的，最高赔付10万元' },
      { name: '意外医疗费用报销', amount: '5000元', description: '因意外产生的医疗费用，最高报销5000元' },
    ],
    insureRules: [
      { type: 'age', content: '投保人年龄限制：18-60周岁' },
      { type: 'vehicle', content: '被保车辆需为已登记在册车辆' },
    ],
  },
  {
    id: 2,
    templateName: '全面保障险模板',
    templateType: 'comprehensive',
    adaptTier: ['B档', '进阶档'],
    createTime: '2024-01-12 14:30:00',
    operator: 'admin',
    premium: {
      hourly: 10.0,
      daily: 60.0,
      weekly: 350.0,
      monthly: 1200.0,
    },
    coverageSummary: '碰撞盗抢全方面保障，含第三者责任险',
    coverageDetails: [
      { name: '车辆损失保障', amount: '5万', description: '车辆因碰撞、倾覆等原因造成的损失' },
      { name: '第三者责任险', amount: '20万', description: '因意外造成第三者人身伤亡或财产损失' },
      { name: '盗抢险', amount: '全额', description: '车辆被盗抢的损失赔付' },
    ],
    insureRules: [
      { type: 'age', content: '投保人年龄限制：18-65周岁' },
      { type: 'vehicle', content: '被保车辆价值不超过5万' },
      { type: 'document', content: '需提供车辆行驶证' },
    ],
  },
  {
    id: 3,
    templateName: '尊享保障险模板',
    templateType: 'premium',
    adaptTier: ['C档', '高端档'],
    createTime: '2024-01-15 11:00:00',
    operator: 'admin',
    premium: {
      hourly: 20.0,
      daily: 120.0,
      weekly: 700.0,
      monthly: 2400.0,
    },
    coverageSummary: '高端车辆专属保障，全方位服务',
    coverageDetails: [
      { name: '车辆损失保障', amount: '20万', description: '车辆因碰撞、倾覆等原因造成的损失' },
      { name: '第三者责任险', amount: '50万', description: '因意外造成第三者人身伤亡或财产损失' },
      { name: '盗抢险', amount: '全额', description: '车辆被盗抢的损失赔付' },
      { name: '道路救援服务', amount: '不限次', description: '全国道路救援服务' },
    ],
    insureRules: [
      { type: 'age', content: '投保人年龄限制：20-60周岁' },
      { type: 'vehicle', content: '被保车辆价值不超过20万' },
      { type: 'document', content: '需提供车辆年检证明' },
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

const selectedTemplates = ref([])

const rowSelection = {
  onChange: (selectedRowKeys) => {
    selectedTemplates.value = selectedRowKeys
  },
}

const reuseModalVisible = ref(false)
const currentTemplate = ref(null)

const reuseForm = reactive({
  tierName: '',
  productCode: '',
  vehicleTypes: [],
})

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.templateName = ''
  searchForm.templateType = ''
}

const handleAdd = () => {
  router.push('/car-rental/insurance/template/form')
}

const handleEdit = (record) => {
  router.push({ path: '/car-rental/insurance/template/form', query: { id: record.id } })
}

const handleDelete = (record) => {
  const index = templateList.value.findIndex((t) => t.id === record.id)
  if (index !== -1) {
    templateList.value.splice(index, 1)
    pagination.value.total -= 1
    message.success('删除成功')
  }
}

const handleBatchDelete = () => {
  templateList.value = templateList.value.filter((t) => !selectedTemplates.value.includes(t.id))
  pagination.value.total = templateList.value.length
  selectedTemplates.value = []
  message.success('批量删除成功')
}

const handleReuse = (record) => {
  currentTemplate.value = record
  reuseForm.tierName = ''
  reuseForm.productCode = ''
  reuseForm.vehicleTypes = []
  reuseModalVisible.value = true
}

const handleBatchReuse = () => {
  message.info('批量复用功能')
}

const handleReuseConfirm = () => {
  if (!reuseForm.tierName) {
    message.error('请输入分档名称')
    return
  }
  if (!reuseForm.productCode) {
    message.error('请输入产品编码')
    return
  }
  if (!reuseForm.vehicleTypes || reuseForm.vehicleTypes.length === 0) {
    message.error('请选择适配车型')
    return
  }
  message.success('分档生成成功')
  reuseModalVisible.value = false
  router.push('/car-rental/insurance/tier/list')
}
</script>

<style scoped></style>