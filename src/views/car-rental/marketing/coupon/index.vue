<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="券名称">
              <a-input v-model:value="queryParams.name" placeholder="请输入券名称" allow-clear />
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

    <a-card>
      <a-tabs v-model:activeKey="activeTab">
        <a-tab-pane key="campaigns" tab="优惠券列表">
          <a-row justify="end" class="mb-4">
            <a-col>
              <a-button type="primary" @click="handleAdd">新增优惠券</a-button>
            </a-col>
          </a-row>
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
              <template v-else-if="column.key === 'faceValue'">
                <span v-if="record.couponType === 'AMOUNT'">满 {{ getCurrencySymbol() }}{{ record.threshold }} 减 {{ getCurrencySymbol() }}{{ record.faceValue }}</span>
                <span v-else>满 {{ getCurrencySymbol() }}{{ record.threshold }} 享 {{ record.faceValue }} 折</span>
              </template>
              <template v-else-if="column.key === 'stackableWith'">
                <template v-if="record.stackableWith?.length">
                  <a-tag v-for="t in record.stackableWith" :key="t" color="blue">{{ getCampaignTypeText(t) }}</a-tag>
                </template>
                <span v-else>-</span>
              </template>
              <template v-else-if="column.key === 'scope'">
                {{ formatScope(record.scope) }}
              </template>
              <template v-else-if="column.key === 'status'">
                <a-tag :color="getCampaignStatusColor(record.status)">{{ getCampaignStatusText(record.status) }}</a-tag>
              </template>
              <template v-else-if="column.key === 'progress'">
                {{ record.usedCount }} / {{ record.totalCount }}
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
        </a-tab-pane>

        <a-tab-pane key="codes" tab="券码记录">
          <a-table :columns="codeColumns" :data-source="couponCodes" :pagination="{ pageSize: 10 }" size="small">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'status'">
                <a-tag :color="codeStatusColor(record.status)">{{ codeStatusText(record.status) }}</a-tag>
              </template>
            </template>
          </a-table>
        </a-tab-pane>
      </a-tabs>
    </a-card>

    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑优惠券' : '新增优惠券'"
      width="900px"
      destroy-on-close
      @ok="handleModalOk"
      @cancel="modalVisible = false"
    >
      <a-form ref="formRef" :model="formData" :rules="rules" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="券名称" name="name">
              <a-input v-model:value="formData.name" placeholder="请输入券名称" :maxlength="64" />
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
            <a-form-item label="券类型" name="couponType">
              <a-select v-model:value="formData.couponType" placeholder="请选择">
                <a-select-option value="AMOUNT">满减券</a-select-option>
                <a-select-option value="DISCOUNT">折扣券</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item :label="formData.couponType === 'AMOUNT' ? '减免金额' : '折扣（如 8.5 表示 8.5 折）'" name="faceValue">
              <a-input-number
                v-if="formData.couponType === 'AMOUNT'"
                v-model:value="formData.faceValue"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addon-before="getCurrencySymbol()"
                :controls="false"
                placeholder="请输入"
              />
              <a-input-number
                v-else
                v-model:value="formData.faceValue"
                style="width: 100%"
                :min="0"
                :precision="1"
                :controls="false"
                placeholder="请输入"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="使用门槛" name="threshold">
              <a-input-number
                v-model:value="formData.threshold"
                style="width: 100%"
                :min="0"
                :precision="2"
                :addon-before="getCurrencySymbol()"
                :controls="false"
                placeholder="请输入"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="发放总量" name="totalCount">
              <a-input-number v-model:value="formData.totalCount" style="width: 100%" :min="1" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="每人限领" name="perUserLimit">
              <a-input-number v-model:value="formData.perUserLimit" style="width: 100%" :min="1" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="活动日期" name="dateRange">
              <a-range-picker v-model:value="dateRangeValue" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="可叠加的优惠" name="stackableWith">
              <a-select
                v-model:value="formData.stackableWith"
                mode="multiple"
                placeholder="请选择可叠加的优惠（不选表示不叠加）"
                allow-clear
                style="width: 100%"
              >
                <a-select-option v-for="opt in stackableTypeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </a-select-option>
              </a-select>
              <span class="stackable-tip">选中的优惠类型可与该券同时使用；不选则不可叠加</span>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-divider orientation="left">使用范围</a-divider>
            <ScopeFormItems v-model="formData.scope" />
          </a-col>
        </a-row>
      </a-form>
    </a-modal>

    <a-drawer v-model:open="detailVisible" title="优惠券详情" :width="560" :footer="null">
      <a-descriptions :column="1" v-if="detailRecord">
        <a-descriptions-item label="券名称">{{ detailRecord.name }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="getCampaignStatusColor(detailRecord.status)">{{ getCampaignStatusText(detailRecord.status) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="优惠">
          <span v-if="detailRecord.couponType === 'AMOUNT'">满 {{ getCurrencySymbol() }}{{ detailRecord.threshold }} 减 {{ getCurrencySymbol() }}{{ detailRecord.faceValue }}</span>
          <span v-else>满 {{ getCurrencySymbol() }}{{ detailRecord.threshold }} 享 {{ detailRecord.faceValue }} 折</span>
        </a-descriptions-item>
        <a-descriptions-item label="是否可叠加">
          <a-tag :color="detailRecord.stackable ? 'blue' : 'default'">{{ detailRecord.stackable ? '可叠加' : '不叠加' }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="发放总量">{{ detailRecord.totalCount }}</a-descriptions-item>
        <a-descriptions-item label="每人限领">{{ detailRecord.perUserLimit }}</a-descriptions-item>
        <a-descriptions-item label="已领取 / 已核销">{{ detailRecord.claimedCount }} / {{ detailRecord.usedCount }}</a-descriptions-item>
        <a-descriptions-item label="使用范围">{{ formatScope(detailRecord.scope) }}</a-descriptions-item>
        <a-descriptions-item label="活动日期">{{ detailRecord.dateRange }}</a-descriptions-item>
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
  getCurrencySymbol,
  getCampaignStatusText,
  getCampaignStatusColor,
} from '@/utils/utils'
import { couponCampaigns, couponCodes, formatScope } from '../mock'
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
} = useCampaignList(couponCampaigns)

const activeTab = ref('campaigns')

const columns = [
  { title: '券名称', dataIndex: 'name', key: 'name', width: 180 },
  { title: '优惠内容', key: 'faceValue', width: 150 },
  { title: '可叠加', key: 'stackable', width: 100 },
  { title: '使用范围', dataIndex: 'scope', key: 'scope' },
  { title: '核销 / 发放', key: 'progress', width: 110 },
  { title: '活动日期', dataIndex: 'dateRange', key: 'dateRange', width: 220 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

const codeColumns = [
  { title: '记录编号', dataIndex: 'id', key: 'id', width: 110 },
  { title: '所属券', dataIndex: 'campaignId', key: 'campaignId', width: 100 },
  { title: '券码', dataIndex: 'code', key: 'code', width: 180 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '持有人', dataIndex: 'holder', key: 'holder', width: 110 },
  { title: '关联订单', dataIndex: 'relatedOrderNo', key: 'relatedOrderNo', width: 180 },
  { title: '使用时间', dataIndex: 'useTime', key: 'useTime', width: 180 },
]

const codeStatusMap = { UNCLAIMED: '未领取', CLAIMED: '已领取', USED: '已核销', EXPIRED: '已过期' }
const codeStatusColorMap = { UNCLAIMED: 'default', CLAIMED: 'blue', USED: 'green', EXPIRED: 'red' }
const codeStatusText = (status) => codeStatusMap[status] || status
const codeStatusColor = (status) => codeStatusColorMap[status] || 'default'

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
  couponType: 'AMOUNT',
  faceValue: null,
  threshold: null,
  totalCount: null,
  claimedCount: 0,
  usedCount: 0,
  perUserLimit: 1,
  stackable: false,
  scope: { productType: [], productIds: [], storeIds: [] },
  dateRange: '',
  userCount: 0,
  useCount: 0,
  orderCount: 0,
  discountAmount: 0,
})

const formData = reactive(emptyForm())

const rules = {
  name: [{ required: true, message: '请输入券名称', trigger: 'blur' }],
  couponType: [{ required: true, message: '请选择券类型', trigger: 'change' }],
  faceValue: [{ required: true, message: '请输入优惠值', trigger: 'blur' }],
  threshold: [{ required: true, message: '请输入使用门槛', trigger: 'blur' }],
  totalCount: [{ required: true, message: '请输入发放总量', trigger: 'blur' }],
  perUserLimit: [{ required: true, message: '请输入每人限领', trigger: 'blur' }],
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
    const idx = couponCampaigns.value.findIndex((x) => x.id === formData.id)
    if (idx !== -1) couponCampaigns.value[idx] = { ...payload }
    message.success('编辑成功')
  } else {
    couponCampaigns.value.unshift({
      ...payload,
      id: `CP${Date.now().toString().slice(-6)}`,
      createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    })
    message.success('新增成功')
  }
  modalVisible.value = false
}
</script>

<style scoped>
.stackable-tip {
  margin-left: 12px;
  font-size: 12px;
  color: #999;
}
</style>
