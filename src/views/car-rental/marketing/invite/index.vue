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

    <a-card>
      <a-tabs v-model:activeKey="activeTab">
        <a-tab-pane key="campaigns" tab="活动列表">
          <a-row justify="end" class="mb-4">
            <a-col>
              <a-button type="primary" @click="handleAdd">新增活动</a-button>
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
              <template v-else-if="column.key === 'reward'">
                邀请人{{ getRewardText(record.inviterReward, record.inviterRewardValue) }} / 被邀{{ getRewardText(record.inviteeReward, record.inviteeRewardValue) }}
              </template>
              <template v-else-if="column.key === 'trigger'">
                {{ record.trigger === 'FIRST_ORDER' ? '被邀人首单' : '被邀人注册' }}
              </template>
              <template v-else-if="column.key === 'scope'">
                {{ formatScope(record.scope) }}
              </template>
              <template v-else-if="column.key === 'status'">
                <a-tag :color="getCampaignStatusColor(record.status)">{{ getCampaignStatusText(record.status) }}</a-tag>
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

        <a-tab-pane key="records" tab="邀请记录">
          <a-table :columns="recordColumns" :data-source="inviteRecords" :pagination="{ pageSize: 10 }" size="small">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'rewardStatus'">
                <a-tag :color="record.rewardStatus === '已发放' ? 'green' : 'orange'">{{ record.rewardStatus }}</a-tag>
              </template>
            </template>
          </a-table>
        </a-tab-pane>
      </a-tabs>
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
            <a-form-item label="邀请人奖励" name="inviterReward">
              <a-select v-model:value="formData.inviterReward" placeholder="请选择">
                <a-select-option value="BALANCE">赠送余额</a-select-option>
                <a-select-option value="COUPON">优惠券</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item :label="formData.inviterReward === 'COUPON' ? '券面额' : '奖励金额'" name="inviterRewardValue">
              <a-input-number
                v-model:value="formData.inviterRewardValue"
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
            <a-form-item label="被邀人奖励" name="inviteeReward">
              <a-select v-model:value="formData.inviteeReward" placeholder="请选择">
                <a-select-option value="BALANCE">赠送余额</a-select-option>
                <a-select-option value="COUPON">优惠券</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item :label="formData.inviteeReward === 'COUPON' ? '券面额' : '奖励金额'" name="inviteeRewardValue">
              <a-input-number
                v-model:value="formData.inviteeRewardValue"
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
            <a-form-item label="奖励触发条件" name="trigger">
              <a-select v-model:value="formData.trigger" placeholder="请选择">
                <a-select-option value="REGISTER">被邀人注册</a-select-option>
                <a-select-option value="FIRST_ORDER">被邀人首单</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="邀请人数上限（0 不限）" name="maxInvites">
              <a-input-number v-model:value="formData.maxInvites" style="width: 100%" :min="0" placeholder="请输入" />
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
        <a-descriptions-item label="邀请人奖励">{{ getRewardText(detailRecord.inviterReward, detailRecord.inviterRewardValue) }}</a-descriptions-item>
        <a-descriptions-item label="被邀人奖励">{{ getRewardText(detailRecord.inviteeReward, detailRecord.inviteeRewardValue) }}</a-descriptions-item>
        <a-descriptions-item label="触发条件">{{ detailRecord.trigger === 'FIRST_ORDER' ? '被邀人首单' : '被邀人注册' }}</a-descriptions-item>
        <a-descriptions-item label="邀请上限">{{ detailRecord.maxInvites === 0 ? '不限' : detailRecord.maxInvites }}</a-descriptions-item>
        <a-descriptions-item label="使用范围">{{ formatScope(detailRecord.scope) }}</a-descriptions-item>
        <a-descriptions-item label="活动日期">{{ detailRecord.dateRange }}</a-descriptions-item>
        <a-descriptions-item label="参与人数">{{ detailRecord.userCount }}</a-descriptions-item>
        <a-descriptions-item label="成功转化">{{ detailRecord.useCount }}</a-descriptions-item>
        <a-descriptions-item label="拉动订单数">{{ detailRecord.orderCount }}</a-descriptions-item>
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
import { inviteCampaigns, inviteRecords, formatScope } from '../mock'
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
} = useCampaignList(inviteCampaigns)

const activeTab = ref('campaigns')

const columns = [
  { title: '活动名称', dataIndex: 'name', key: 'name', width: 180 },
  { title: '奖励设置', key: 'reward', width: 240 },
  { title: '触发条件', key: 'trigger', width: 120 },
  { title: '使用范围', dataIndex: 'scope', key: 'scope' },
  { title: '活动日期', dataIndex: 'dateRange', key: 'dateRange', width: 220 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '参与人数', dataIndex: 'userCount', key: 'userCount', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

const recordColumns = [
  { title: '记录编号', dataIndex: 'id', key: 'id', width: 110 },
  { title: '所属活动', dataIndex: 'campaignId', key: 'campaignId', width: 100 },
  { title: '邀请人', dataIndex: 'inviter', key: 'inviter', width: 110 },
  { title: '被邀人', dataIndex: 'invitee', key: 'invitee', width: 110 },
  { title: '邀请时间', dataIndex: 'inviteTime', key: 'inviteTime', width: 180 },
  { title: '触发状态', dataIndex: 'triggerStatus', key: 'triggerStatus', width: 100 },
  { title: '奖励状态', dataIndex: 'rewardStatus', key: 'rewardStatus', width: 100 },
  { title: '奖励金额', dataIndex: 'rewardAmount', key: 'rewardAmount', width: 100 },
]

const getRewardText = (type, value) => {
  if (!type) return '-'
  return `${type === 'BALANCE' ? '余额' : '券'} ${getCurrencySymbol()}${value}`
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
  inviterReward: 'BALANCE',
  inviterRewardValue: null,
  inviteeReward: 'BALANCE',
  inviteeRewardValue: null,
  trigger: 'REGISTER',
  maxInvites: 0,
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
  inviterReward: [{ required: true, message: '请选择邀请人奖励', trigger: 'change' }],
  inviterRewardValue: [{ required: true, message: '请输入邀请人奖励值', trigger: 'blur' }],
  inviteeReward: [{ required: true, message: '请选择被邀人奖励', trigger: 'change' }],
  inviteeRewardValue: [{ required: true, message: '请输入被邀人奖励值', trigger: 'blur' }],
  trigger: [{ required: true, message: '请选择触发条件', trigger: 'change' }],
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
    const idx = inviteCampaigns.value.findIndex((x) => x.id === formData.id)
    if (idx !== -1) inviteCampaigns.value[idx] = { ...payload }
    message.success('编辑成功')
  } else {
    inviteCampaigns.value.unshift({
      ...payload,
      id: `IV${Date.now().toString().slice(-6)}`,
      createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    })
    message.success('新增成功')
  }
  modalVisible.value = false
}
</script>

<style scoped></style>
