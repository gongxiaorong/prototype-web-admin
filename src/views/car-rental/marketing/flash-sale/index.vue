<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="活动名称">
              <a-input v-model:value="queryParams.name" placeholder="请输入活动名称" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="活动状态">
              <a-select v-model:value="queryParams.status" placeholder="请选择" allow-clear style="width: 100%">
                <a-select-option v-for="(text, key) in campaignStatusMap" :key="key" :value="key">{{ text }}</a-select-option>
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

    <a-card title="限时折扣">
      <template #extra>
        <a-space>
          <a-tag color="green">进行中 {{ statusCount.ACTIVE }}</a-tag>
          <a-tag>草稿 {{ statusCount.DRAFT }}</a-tag>
          <a-button type="primary" @click="handleAdd">新增活动</a-button>
        </a-space>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'name'">
            <a @click="handleView(record)">{{ record.name }}</a>
          </template>
          <template v-else-if="column.key === 'discountValue'">
            <span class="discount-value">{{ record.discountValue }} 折</span>
          </template>
          <template v-else-if="column.key === 'quota'">
            <div>
              <a-progress
                :percent="quotaPercent(record)"
                :show-info="false"
                :stroke-color="quotaPercent(record) >= 90 ? '#ff4d4f' : '#1677ff'"
                style="width: 100px"
              />
              <span class="quota-text">{{ record.usedQuota }} / {{ record.quota }}</span>
            </div>
          </template>
          <template v-else-if="column.key === 'scope'">
            {{ formatScope(record.scope) }}
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="getCampaignStatusColor(record.status)">{{ getCampaignStatusText(record.status) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'discountAmount'">
            {{ formatAmount(record.discountAmount) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <CampaignActionCell
              :record="record"
              @view="handleView"
              @edit="handleEdit"
              @activate="handleActivate"
              @pause="handlePause"
              @resume="handleResume"
              @end="handleEnd"
              @delete="handleDelete"
            />
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑活动' : '新增活动'"
      width="900px"
      destroy-on-close
      @ok="handleModalOk"
      @cancel="modalVisible = false"
    >
      <a-form ref="formRef" :model="formData" :rules="rules" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="活动名称" name="name">
              <a-input v-model:value="formData.name" placeholder="请输入活动名称" :maxlength="64" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="活动状态" name="status">
              <a-radio-group v-model:value="formData.status">
                <a-radio value="DRAFT">草稿</a-radio>
                <a-radio value="ACTIVE">进行中</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="折扣（如 7 表示 7 折）" name="discountValue">
              <a-input-number v-model:value="formData.discountValue" style="width: 100%" :min="0" :max="10" :precision="1" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="活动名额" name="quota">
              <a-input-number v-model:value="formData.quota" style="width: 100%" :min="1" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="活动日期" name="dateRange">
              <a-range-picker v-model:value="dateRangeValue" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-divider orientation="left">使用范围</a-divider>
            <ScopeFormItems v-model="formData.scope" />
          </a-col>
        </a-row>
      </a-form>
    </a-modal>

    <a-drawer v-model:open="detailVisible" title="活动详情" :width="560" :footer="null">
      <a-descriptions :column="1" v-if="detailRecord">
        <a-descriptions-item label="活动名称">{{ detailRecord.name }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="getCampaignStatusColor(detailRecord.status)">{{ getCampaignStatusText(detailRecord.status) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="折扣">{{ detailRecord.discountValue }} 折</a-descriptions-item>
        <a-descriptions-item label="名额使用">{{ detailRecord.usedQuota }} / {{ detailRecord.quota }}</a-descriptions-item>
        <a-descriptions-item label="使用范围">{{ formatScope(detailRecord.scope) }}</a-descriptions-item>
        <a-descriptions-item label="活动日期">{{ detailRecord.dateRange }}</a-descriptions-item>
        <a-descriptions-item label="参与人数">{{ detailRecord.userCount }}</a-descriptions-item>
        <a-descriptions-item label="拉动订单数">{{ detailRecord.orderCount }}</a-descriptions-item>
        <a-descriptions-item label="优惠金额">{{ formatAmount(detailRecord.discountAmount) }}</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ detailRecord.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-drawer>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import dayjs from '@/utils/dayjs'
import { message } from 'ant-design-vue'
import {
  campaignStatusMap,
  formatAmount,
  getCampaignStatusText,
  getCampaignStatusColor,
} from '@/utils/utils'
import { flashCampaigns, formatScope } from '../mock'
import { useCampaignList } from '../composables/useCampaignList'
import ScopeFormItems from '../components/ScopeFormItems.vue'
import CampaignActionCell from '../components/CampaignActionCell.vue'

const {
  loading,
  queryParams,
  pagination,
  dataList,
  handleSearch,
  handleReset,
  handleTableChange,
  handleActivate,
  handlePause,
  handleResume,
  handleEnd,
  handleDelete,
  statusCount,
} = useCampaignList(flashCampaigns)

const columns = [
  { title: '活动名称', dataIndex: 'name', key: 'name', width: 180 },
  { title: '折扣', dataIndex: 'discountValue', key: 'discountValue', width: 90 },
  { title: '名额', key: 'quota', width: 160 },
  { title: '使用范围', dataIndex: 'scope', key: 'scope' },
  { title: '活动日期', dataIndex: 'dateRange', key: 'dateRange', width: 220 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '参与人数', dataIndex: 'userCount', key: 'userCount', width: 100 },
  { title: '优惠金额', dataIndex: 'discountAmount', key: 'discountAmount', width: 130 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

const quotaPercent = (record) => {
  if (!record.quota) return 0
  return Math.min(100, Math.round((record.usedQuota / record.quota) * 100))
}

const modalVisible = ref(false)
const isEdit = ref(false)
const formRef = ref()
const detailVisible = ref(false)
const detailRecord = ref(null)
const dateRangeValue = ref([])

const emptyForm = () => ({
  id: null,
  name: '',
  status: 'DRAFT',
  discountValue: null,
  quota: null,
  usedQuota: 0,
  scope: { productType: [], productIds: [], storeIds: [] },
  dateRange: '',
  userCount: 0,
  useCount: 0,
  orderCount: 0,
  discountAmount: 0,
})

const formData = reactive(emptyForm())

const rules = {
  name: [{ required: true, message: '请输入活动名称', trigger: 'blur' }],
  discountValue: [{ required: true, message: '请输入折扣', trigger: 'blur' }],
  quota: [{ required: true, message: '请输入活动名额', trigger: 'blur' }],
  dateRange: [
    {
      validator: () =>
        dateRangeValue.value?.length === 2
          ? Promise.resolve()
          : Promise.reject(new Error('请选择活动日期')),
      trigger: 'change',
    },
  ],
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(formData, emptyForm())
  formData.scope = { productType: [], productIds: [], storeIds: [] }
  dateRangeValue.value = []
  modalVisible.value = true
}

const handleEdit = (record) => {
  isEdit.value = true
  Object.assign(formData, {
    ...record,
    scope: {
      productType: Array.isArray(record.scope?.productType)
        ? [...record.scope.productType]
        : record.scope?.productType
          ? [record.scope.productType]
          : [],
      productIds: [...(record.scope?.productIds || [])],
      storeIds: [...(record.scope?.storeIds || [])],
    },
  })
  const parts = (record.dateRange || '').split(' ~ ')
  dateRangeValue.value = parts.length === 2 ? [dayjs(parts[0]), dayjs(parts[1])] : []
  modalVisible.value = true
}

const handleView = (record) => {
  detailRecord.value = record
  detailVisible.value = true
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  const payload = {
    ...formData,
    dateRange:
      dateRangeValue.value?.length === 2
        ? `${dateRangeValue.value[0].format('YYYY-MM-DD')} ~ ${dateRangeValue.value[1].format('YYYY-MM-DD')}`
        : '',
  }
  if (isEdit.value) {
    const idx = flashCampaigns.value.findIndex((x) => x.id === formData.id)
    if (idx !== -1) flashCampaigns.value[idx] = { ...payload }
    message.success('编辑成功')
  } else {
    flashCampaigns.value.unshift({
      ...payload,
      id: `FL${Date.now().toString().slice(-6)}`,
      createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    })
    message.success('新增成功')
  }
  modalVisible.value = false
}
</script>

<style scoped>
.discount-value {
  color: #ff4d4f;
  font-weight: 600;
}
.quota-text {
  font-size: 12px;
  color: #666;
  margin-left: 6px;
}
</style>
