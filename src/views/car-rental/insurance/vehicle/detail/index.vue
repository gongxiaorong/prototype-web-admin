<template>
  <div class="page-detail p-5">
    <template v-if="record">
      <a-card title="投保信息" class="mb-4">
        <template #extra>
          <a-button type="primary" @click="handleOpenEndorse">更新</a-button>
        </template>
        <a-descriptions :column="4">
          <a-descriptions-item label="所属门店">{{ storeName }}</a-descriptions-item>
          <a-descriptions-item label="订单编号">{{
            record.merchant_order_no || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="投保单号">{{ record.apply_no || '-' }}</a-descriptions-item>
          <a-descriptions-item label="受理状态">
            <a-tag :color="getInsuranceAcceptStatusColor(record.status)">
              {{ record.status_desc || getInsuranceAcceptStatusText(record.status) }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="受理时间">{{ record.apply_time || '-' }}</a-descriptions-item>
        </a-descriptions>
      </a-card>

      <a-card title="车辆与承租人" class="mb-4">
        <a-descriptions :column="4">
          <a-descriptions-item label="车架号">{{ record.chassis_no || '-' }}</a-descriptions-item>
          <a-descriptions-item label="车牌号">{{ record.license_no || '-' }}</a-descriptions-item>
          <a-descriptions-item label="车型">{{ record.vehicle_model || '-' }}</a-descriptions-item>
          <a-descriptions-item label="颜色">{{ record.color || '-' }}</a-descriptions-item>
          <a-descriptions-item label="电机编号">{{ record.engine_no || '-' }}</a-descriptions-item>
          <a-descriptions-item label="购买年份">{{
            record.purchase_year ?? '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="承租人">{{ record.person_name || '-' }}</a-descriptions-item>
        </a-descriptions>
      </a-card>

      <a-card title="保单信息" class="mb-4">
        <a-descriptions :column="4">
          <a-descriptions-item label="保单号">{{ record.policy_no || '-' }}</a-descriptions-item>
          <a-descriptions-item label="保单状态">
            <a-tag
              v-if="record.policy_status !== null && record.policy_status !== undefined"
              :color="getInsurancePolicyStatusColor(record.policy_status)"
            >
              {{ record.policy_status_desc || getInsurancePolicyStatusText(record.policy_status) }}
            </a-tag>
            <span v-else>-</span>
          </a-descriptions-item>
          <a-descriptions-item label="是否在保">
            <a-tag v-if="record.insured === 1" color="green">在保</a-tag>
            <a-tag v-else-if="record.insured === 0" color="default">不在保</a-tag>
            <span v-else>-</span>
          </a-descriptions-item>
          <a-descriptions-item label="保障开始时间">{{
            record.start_date || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="保障截止时间">{{
            record.end_date || '-'
          }}</a-descriptions-item>
        </a-descriptions>
      </a-card>

      <a-card title="更新记录">
        <a-table
          :columns="endorsementColumns"
          :data-source="record.endorsements || []"
          :pagination="false"
          :scroll="{ x: 1240 }"
          size="small"
        />
      </a-card>

      <endorse-modal
        v-model:open="endorseModalVisible"
        :record="record"
        @success="loadDetail"
      />
    </template>

    <a-card v-else title="车辆保险详情">
      <a-empty description="未找到投保记录">
        <a-button type="primary" @click="goBack">返回列表</a-button>
      </a-empty>
    </a-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  getInsuranceAcceptStatusText,
  getInsuranceAcceptStatusColor,
  getInsurancePolicyStatusText,
  getInsurancePolicyStatusColor,
} from '@/utils/utils'
import { getInsuranceRecordByChassisNo, getVehicleByChassisNo } from '../../mock'
import EndorseModal from '../../components/endorse-modal.vue'

const route = useRoute()
const router = useRouter()

const record = ref(null)
const vehicle = ref(null)

const loadDetail = () => {
  const chassisNo = route.query.chassisNo
  const rec = getInsuranceRecordByChassisNo(chassisNo)
  // 重新拷贝一份，确保批改后详情能触发视图更新
  record.value = rec ? { ...rec, endorsements: [...(rec.endorsements || [])] } : null
  vehicle.value = record.value ? getVehicleByChassisNo(record.value.chassis_no) : null
}

loadDetail()

const storeName = computed(() => vehicle.value?.shopName || '-')

const renderChange = (oldVal, newVal) => {
  if (newVal === null || newVal === undefined) return '-'
  return `${oldVal ?? '-'} → ${newVal}`
}

const endorsementColumns = [
  { title: '批改单号', dataIndex: 'endorse_no', key: 'endorse_no', width: 200 },
  {
    title: '承租人',
    key: 'person_name',
    width: 180,
    customRender: ({ record: row }) => renderChange(row.old_person_name, row.new_person_name),
  },
  {
    title: '车牌号',
    key: 'license_no',
    width: 180,
    customRender: ({ record: row }) => renderChange(row.old_license_no, row.new_license_no),
  },
  {
    title: '颜色',
    key: 'color',
    width: 180,
    customRender: ({ record: row }) => renderChange(row.old_color, row.new_color),
  },
  {
    title: '电机编号',
    key: 'engine_no',
    width: 180,
    customRender: ({ record: row }) => renderChange(row.old_engine_no, row.engine_no),
  },
  {
    title: '购买年份',
    key: 'purchase_year',
    width: 160,
    customRender: ({ record: row }) =>
      renderChange(row.old_purchase_year, row.new_purchase_year),
  },
  { title: '生效日期', dataIndex: 'endorse_time', key: 'endorse_time', width: 140 },
]

const endorseModalVisible = ref(false)

const handleOpenEndorse = () => {
  endorseModalVisible.value = true
}

const goBack = () => {
  router.push({ name: 'car-rental-insurance-vehicle' })
}
</script>
