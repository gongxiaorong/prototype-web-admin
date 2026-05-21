<template>
  <div class="insurance-tier-list p-5">
    <a-card title="保险分档管理" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="分档名称">
              <a-input v-model:value="searchForm.tierName" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="产品编码">
              <a-input v-model:value="searchForm.productCode" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择" style="width: 100%">
                <a-select-option value="">全部</a-select-option>
                <a-select-option value="1">上架</a-select-option>
                <a-select-option value="0">下架</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="适配车型">
              <a-select v-model:value="searchForm.vehicleType" placeholder="请选择" style="width: 100%">
                <a-select-option value="">全部</a-select-option>
                <a-select-option value="electric_two">电动两轮车</a-select-option>
                <a-select-option value="electric_three">电动三轮车</a-select-option>
                <a-select-option value="electric_four">电动四轮车</a-select-option>
                <a-select-option value="gasoline">燃油车</a-select-option>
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
      <template #extra>
        <a-button type="primary" @click="handleAdd">
          <template #icon><PlusOutlined /></template>
          新增分档
        </a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="tierList"
        :pagination="pagination"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'green' : 'default'">
              {{ record.status === 1 ? '上架' : '下架' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'premiumStandard'">
            {{ formatPrice(record.premiumStandard) }}
          </template>
          <template v-else-if="column.key === 'vehicleType'">
            {{ getVehicleTypeName(record.vehicleType) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a-divider type="vertical" />
              <a @click="handleView(record)">查看</a>
              <a-divider type="vertical" />
              <template v-if="record.status === 1">
                <a-popconfirm
                  title="确定要下架该分档吗？"
                  @confirm="handleToggleStatus(record)"
                >
                  <a :style="{ color: '#faad14' }">下架</a>
                </a-popconfirm>
              </template>
              <template v-else>
                <a @click="handleToggleStatus(record)" :style="{ color: '#52c41a' }">上架</a>
              </template>
              <a-divider type="vertical" />
              <a-popconfirm
                title="确定要删除该分档吗？删除后将不再参与前端展示"
                @confirm="handleDelete(record)"
              >
                <a :style="{ color: '#f5222d' }">删除</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      v-model:visible="viewModalVisible"
      title="保险分档详情"
      width="800px"
      :footer="null"
      @cancel="viewModalVisible = false"
    >
      <div class="view-content">
        <a-descriptions :column="2" bordered>
          <a-descriptions-item label="分档名称">{{ viewData.tierName }}</a-descriptions-item>
          <a-descriptions-item label="产品编码">{{ viewData.productCode }}</a-descriptions-item>
          <a-descriptions-item label="保费标准">{{ formatPrice(viewData.premiumStandard) }}</a-descriptions-item>
          <a-descriptions-item label="适配车型">{{ getVehicleTypeName(viewData.vehicleType) }}</a-descriptions-item>
          <a-descriptions-item label="保障范围摘要">{{ viewData.coverageSummary }}</a-descriptions-item>
          <a-descriptions-item label="状态">{{ viewData.status === 1 ? '上架' : '下架' }}</a-descriptions-item>
          <a-descriptions-item label="创建时间">{{ viewData.createTime }}</a-descriptions-item>
          <a-descriptions-item label="操作人">{{ viewData.operator }}</a-descriptions-item>
        </a-descriptions>
        <a-divider />
        <h4>保障范围详情</h4>
        <ul v-if="viewData.coverageDetails && viewData.coverageDetails.length">
          <li v-for="(item, idx) in viewData.coverageDetails" :key="idx">{{ item }}</li>
        </ul>
        <p v-else>暂无保障范围详情</p>
        <a-divider />
        <h4>投保规则</h4>
        <ul v-if="viewData.insureRules && viewData.insureRules.length">
          <li v-for="(item, idx) in viewData.insureRules" :key="idx">{{ item }}</li>
        </ul>
        <p v-else>暂无投保规则</p>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'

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
  return `${config.symbol} ${price.toFixed(2)}`
}

const getVehicleTypeName = (type) => {
  const map = {
    electric_two: '电动两轮车',
    electric_three: '电动三轮车',
    electric_four: '电动四轮车',
    gasoline: '燃油车',
  }
  return map[type] || type
}

const columns = [
  { title: '分档名称', dataIndex: 'tierName', key: 'tierName' },
  { title: '产品编码', dataIndex: 'productCode', key: 'productCode', width: 120 },
  { title: '保费标准', key: 'premiumStandard', width: 120 },
  { title: '适配车型', key: 'vehicleType', width: 120 },
  { title: '保障范围摘要', dataIndex: 'coverageSummary', key: 'coverageSummary' },
  { title: '状态', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作人', dataIndex: 'operator', key: 'operator', width: 100 },
  { title: '操作', key: 'action', width: 250, fixed: 'right' },
]

const searchForm = reactive({
  tierName: '',
  productCode: '',
  status: '',
  vehicleType: '',
})

const tierList = ref([
  {
    id: 1,
    tierName: '基础意外险-A档',
    productCode: 'INS-BA-001',
    premiumStandard: 5.0,
    vehicleType: 'electric_two',
    coverageSummary: '基础车辆与人身保障，含意外身故/伤残',
    coverageDetails: [
      '意外身故/伤残保障：最高赔付10万',
      '意外医疗费用报销：最高5000元',
      '住院津贴：50元/天，最高180天',
    ],
    insureRules: [
      '投保人年龄限制：18-60周岁',
      '被保车辆需为已登记在册车辆',
      '每人限投一份',
    ],
    status: 1,
    createTime: '2024-01-15 10:30:00',
    operator: 'admin',
  },
  {
    id: 2,
    tierName: '全面保障险-B档',
    productCode: 'INS-CB-002',
    premiumStandard: 15.0,
    vehicleType: 'electric_three',
    coverageSummary: '碰撞盗抢全方面保障，含第三者责任险',
    coverageDetails: [
      '车辆损失保障：最高5万',
      '第三者责任险：最高20万',
      '盗抢险：车辆被盗抢赔付',
      '不计免赔特约险',
    ],
    insureRules: [
      '投保人年龄限制：18-65周岁',
      '被保车辆价值不超过5万',
      '需提供车辆行驶证',
    ],
    status: 1,
    createTime: '2024-01-16 14:20:00',
    operator: 'admin',
  },
  {
    id: 3,
    tierName: '尊享保障险-C档',
    productCode: 'INS-PR-003',
    premiumStandard: 30.0,
    vehicleType: 'electric_four',
    coverageSummary: '高端车辆专属保障，全方位服务',
    coverageDetails: [
      '车辆损失保障：最高20万',
      '第三者责任险：最高50万',
      '盗抢险：全额赔付',
      '玻璃单独破碎险',
      '道路救援服务',
    ],
    insureRules: [
      '投保人年龄限制：20-60周岁',
      '被保车辆价值不超过20万',
      '需提供车辆年检证明',
    ],
    status: 0,
    createTime: '2024-01-17 09:15:00',
    operator: 'admin',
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

const viewModalVisible = ref(false)
const viewData = reactive({
  tierName: '',
  productCode: '',
  premiumStandard: 0,
  vehicleType: '',
  coverageSummary: '',
  coverageDetails: [],
  insureRules: [],
  status: 1,
  createTime: '',
  operator: '',
})

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.tierName = ''
  searchForm.productCode = ''
  searchForm.status = ''
  searchForm.vehicleType = ''
}

const handleAdd = () => {
  router.push('/car-rental/insurance/tier/form')
}

const handleEdit = (record) => {
  router.push({ path: '/car-rental/insurance/tier/form', query: { id: record.id } })
}

const handleView = (record) => {
  Object.assign(viewData, record)
  viewModalVisible.value = true
}

const handleToggleStatus = (record) => {
  record.status = record.status === 1 ? 0 : 1
  message.success(record.status === 1 ? '上架成功' : '下架成功')
}

const handleDelete = (record) => {
  const index = tierList.value.findIndex((t) => t.id === record.id)
  if (index !== -1) {
    tierList.value.splice(index, 1)
    pagination.value.total -= 1
    message.success('删除成功')
  }
}
</script>

<style scoped>
.view-content {
  padding: 16px;
}
</style>