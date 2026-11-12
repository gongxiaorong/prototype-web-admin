<template>
  <div class="page-detail p-5">
    <a-card title="型号信息">
      <template #extra>
        <a-space>
          <a-button @click="handlePricing">定价</a-button>
          <a-button type="primary" @click="handleEdit">编辑</a-button>
        </a-space>
      </template>
      <a-row :gutter="[24, 12]">
        <a-col :span="8">型号名称：{{ detailData?.modelName || '-' }}</a-col>
        <a-col :span="8">电池介绍：{{ detailData?.remark || '-' }}</a-col>
        <a-col :span="8">
          电池主图：
          <a class="view-link" @click="handlePreview(detailData?.mainImage, '电池主图')"
            >查看</a
          >
        </a-col>
        <a-col :span="8">
          缩略图：
          <a class="view-link" @click="handlePreview(detailData?.thumbnailImage, '缩略图')"
            >查看</a
          >
        </a-col>
        <a-col :span="8">电压：{{ detailData?.voltage ?? '-' }}V</a-col>
        <a-col :span="8">容量：{{ detailData?.capacity ?? '-' }}Ah</a-col>
        <a-col :span="8">电池数量：{{ detailData?.batteryCount ?? '-' }}块</a-col>
        <!-- 以租代购、缴费次数暂不开放，先隐藏
        <a-col :span="8">以租代购：{{ detailData?.rentToOwn ? '是' : '否' }}</a-col>
        <a-col :span="8">
          缴费次数：{{ detailData?.rentToOwn ? (detailData?.rentToOwnTimes ?? '-') : '-' }}
        </a-col>
        -->
        <a-col :span="8">排序：{{ detailData?.sort ?? '-' }}</a-col>
        <a-col :span="8">创建时间：{{ detailData?.createTime || '-' }}</a-col>
        <a-col :span="8">更新时间：{{ detailData?.updateTime || '-' }}</a-col>
      </a-row>
    </a-card>

    <a-card
      title="定价方案"
      style="margin-top: 16px"
      :tab-list="pricingTabList"
      :active-tab-key="pricingTab"
      @tab-change="(key) => (pricingTab = key)"
    >
      <PriceSchemeDisplay
        :mode="pricingTab"
        :rental-period="detailData?.rentalPeriod"
        :pricing="detailData?.pricing"
      />
    </a-card>

    <a-card title="操作记录" style="margin-top: 16px">
      <a-table
        :columns="operationColumns"
        :data-source="sortedOperations"
        :pagination="pagination"
        size="small"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'changeContent'">
            <a class="view-link" @click="handleViewContent(record)">详情</a>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      v-model:open="previewVisible"
      :title="previewTitle"
      width="600px"
      :footer="null"
      @cancel="previewVisible = false"
    >
      <div class="text-center">
        <a-image :src="previewImage" />
      </div>
    </a-modal>

    <a-modal
      v-model:open="contentVisible"
      title="变更内容"
      width="900px"
      :footer="null"
      @cancel="contentVisible = false"
    >
      <template v-if="contentRecord?.type === '定价方案'">
        <PriceComparison
          :before="contentRecord?.beforePricing"
          :after="contentRecord?.afterPricing"
        />
      </template>
      <template v-else>
        <BasicChangeComparison
          :fields="batteryFields"
          :before="contentRecord?.before"
          :after="contentRecord?.after"
        />
      </template>
    </a-modal>
    <a-modal
      v-model:open="editVisible"
      title="编辑型号"
      width="600px"
      destroy-on-close
      @ok="handleEditOk"
      @cancel="editVisible = false"
    >
      <a-form ref="editFormRef" :model="editForm" :rules="editRules" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="排序" name="sort">
              <a-input-number
                v-model:value="editForm.sort"
                style="width: 100%"
                :min="0"
                :precision="0"
                placeholder="请输入排序"
              />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>

    <a-modal
      v-model:open="pricingVisible"
      title="定价"
      width="900px"
      destroy-on-close
      @ok="handlePricingOk"
      @cancel="pricingVisible = false"
    >
      <PriceSchemeEditor
        ref="pricingRef"
        v-model:rental-period="pricingData.rentalPeriod"
        v-model:pricing="pricingData.pricing"
        v-model:sync-orders="syncOrders"
        :sync-order-count="syncOrderCount"
      />
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import dayjs from '@/utils/dayjs'
import { useRoute } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import { batteryModelList, operationList, batteryFields } from '../mock.js'
import PriceSchemeDisplay from '@/views/car-rental/components/PriceSchemeDisplay.vue'
import PriceSchemeEditor from '@/views/car-rental/components/PriceSchemeEditor.vue'
import PriceComparison from '@/views/car-rental/components/PriceComparison.vue'
import BasicChangeComparison from '@/views/car-rental/components/BasicChangeComparison.vue'
import {
  appendVersion,
  normalizePricing,
  getSyncOrderCount,
} from '@/views/car-rental/utils/pricing'

const route = useRoute()

// 定价方案按业务模式分页签展示
const pricingTab = ref('lease')
const pricingTabList = [
  { key: 'lease', tab: '租赁' },
  { key: 'rentToOwn', tab: '以租代购' },
]

const detailData = ref({})
const loadDetail = () => {
  const id = Number(route.query.id)
  detailData.value = batteryModelList.find((item) => item.id === id) || {}
}
loadDetail()

const previewVisible = ref(false)
const previewImage = ref('')
const previewTitle = ref('电池图片')
const contentVisible = ref(false)
const contentRecord = ref({})

const handlePreview = (src, title = '图片') => {
  previewImage.value = src || ''
  previewTitle.value = title
  previewVisible.value = true
}

const handleViewContent = (record) => {
  contentRecord.value = record
  contentVisible.value = true
}

// 编辑弹窗：仅维护基础信息（与列表编辑弹窗字段保持一致）
const editVisible = ref(false)
const editFormRef = ref()
const editForm = reactive({ sort: null })
const editRules = {
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }],
}

const handleEdit = () => {
  editForm.sort = detailData.value?.sort ?? null
  editVisible.value = true
}

const handleEditOk = async () => {
  try {
    await editFormRef.value.validate()
  } catch {
    return
  }
  Object.assign(detailData.value, {
    sort: editForm.sort,
    updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  })
  message.success('编辑成功')
  editVisible.value = false
}

// 定价弹窗：仅维护租赁方案与计价方式
const operationRecords = ref([...operationList])

// 操作记录按操作时间倒序展示
const sortedOperations = computed(() =>
  [...operationRecords.value].sort((a, b) => String(b.time).localeCompare(String(a.time))),
)
const pricingVisible = ref(false)
const pricingRef = ref()
const pricingData = reactive({ rentalPeriod: [], pricing: {}, versions: [] })

const handlePricing = () => {
  const record = detailData.value || {}
  pricingData.rentalPeriod = [...(record.rentalPeriod || [])]
  pricingData.pricing = normalizePricing(record)
  pricingData.versions = record.versions ? JSON.parse(JSON.stringify(record.versions)) : []
  syncOrders.value = false
  pricingVisible.value = true
}

// 同步进行中订单（勾选后保存时二次确认）
const syncOrders = ref(false)
const syncOrderCount = computed(() => getSyncOrderCount(detailData.value?.id))

const doSavePricing = () => {
  const record = detailData.value
  const beforePricing = {
    rentalPeriod: [...(record.rentalPeriod || [])],
    pricing: JSON.parse(JSON.stringify(record.pricing || {})),
  }
  const versions = appendVersion(pricingData.versions, pricingData)
  Object.assign(record, {
    rentalPeriod: [...pricingData.rentalPeriod],
    pricing: JSON.parse(JSON.stringify(pricingData.pricing)),
    versions,
    updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  })
  operationRecords.value.unshift({
    index: operationRecords.value.length + 1,
    type: '定价方案',
    operator: '当前登录用户',
    operatorPhone: '-',
    time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    before: {},
    after: {},
    beforePricing,
    afterPricing: {
      rentalPeriod: [...record.rentalPeriod],
      pricing: JSON.parse(JSON.stringify(record.pricing)),
    },
  })
  message.success(
    syncOrders.value
      ? `定价已保存，已同步 ${syncOrderCount.value} 个订单为新定价`
      : '定价已保存',
  )
  pricingVisible.value = false
}

const handlePricingOk = async () => {
  if (!(await pricingRef.value?.validate())) return
  if (syncOrders.value) {
    Modal.confirm({
      title: '同步订单定价',
      content: `确定同步 ${syncOrderCount.value} 个订单为新定价吗？同步后无法回退，请谨慎操作。`,
      onOk: doSavePricing,
    })
    return
  }
  doSavePricing()
}

// 操作记录统一展示当前登录用户（原型阶段与右上角账号一致）
const CURRENT_OPERATOR = 'Admin'

const operationColumns = [
  { title: '序号', dataIndex: 'index', key: 'index', width: 80 },
  { title: '变更类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '操作人', key: 'operator', width: 120, customRender: () => CURRENT_OPERATOR },
  { title: '操作人手机号', dataIndex: 'operatorPhone', key: 'operatorPhone', width: 150 },
  { title: '操作时间', dataIndex: 'time', key: 'time', width: 180 },
  { title: '操作', dataIndex: 'changeContent', key: 'changeContent', width: 120 },
]

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: operationList.length,
  position: ['bottomCenter'],
})
</script>

<style scoped>
.ml-1 {
  margin-left: 4px;
}
.text-center {
  text-align: center;
}
:deep(.view-link) {
  color: #1677ff;
}
:deep(.view-link:hover) {
  color: #4096ff;
}
</style>
