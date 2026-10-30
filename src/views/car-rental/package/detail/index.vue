<template>
  <div class="page-detail p-5">
    <a-card title="套餐信息">
      <template #extra>
        <a-button type="primary" @click="handleEdit">编辑</a-button>
      </template>
      <a-row :gutter="[24, 12]">
        <a-col :span="8">套餐名称：{{ detailData?.packageName || '-' }}</a-col>
        <a-col :span="8">套餐介绍：{{ detailData?.remark || '-' }}</a-col>
        <a-col :span="8"
          >状态：
          <a-tag :color="getPackageStatusColor(detailData?.status)">
            {{ getPackageStatusText(detailData?.status) }}
          </a-tag>
        </a-col>
        <a-col :span="8">
          套餐主图：
          <a-link
            v-if="detailData?.mainImage"
            class="view-link"
            @click="handlePreview(detailData?.mainImage, '套餐主图')"
            >查看</a-link
          >
          <span v-else>-</span>
        </a-col>
        <a-col :span="8">
          缩略图：
          <a-link
            v-if="detailData?.thumbnailImage"
            class="view-link"
            @click="handlePreview(detailData?.thumbnailImage, '缩略图')"
            >查看</a-link
          >
          <span v-else>-</span>
        </a-col>
        <a-col :span="8">适用车型：{{ getVehicleName(detailData?.vehicleId) }}</a-col>
        <a-col :span="8">适用电池：{{ getBatteryName(detailData?.batteryId) }}</a-col>

        <a-col :span="8">租赁方案：{{ formatRentalPeriod(detailData?.rentalPeriod) }}</a-col>
        <a-col :span="8"
          >时租：{{ detailData ? formatPrice(detailData.baseHourPrice) : '-' }}</a-col
        >
        <a-col :span="8">日租：{{ detailData ? formatPrice(detailData.baseDayPrice) : '-' }}</a-col>
        <a-col :span="8"
          >周租：{{ detailData ? formatPrice(detailData.baseWeekPrice) : '-' }}</a-col
        >
        <a-col :span="8">周租天数：{{ detailData?.baseWeekDays ?? '-' }}</a-col>
        <a-col :span="8"
          >月租：{{ detailData ? formatPrice(detailData.baseMonthPrice) : '-' }}</a-col
        >
        <a-col :span="8">月租天数：{{ detailData?.baseMonthDays ?? '-' }}</a-col>
        <a-col :span="8">押金：{{ detailData ? formatPrice(detailData.deposit) : '-' }}</a-col>
        <a-col :span="8">以租代购：{{ detailData?.rentToOwn ? '是' : '否' }}</a-col>
        <a-col :span="8">
          缴费次数：{{ detailData?.rentToOwn ? (detailData?.rentToOwnTimes ?? '-') : '-' }}
        </a-col>
        <a-col :span="8">排序：{{ detailData?.sort ?? '-' }}</a-col>
        <a-col :span="8">创建时间：{{ detailData?.createTime || '-' }}</a-col>
        <a-col :span="8">更新时间：{{ detailData?.updateTime || '-' }}</a-col>
      </a-row>
    </a-card>

    <a-card title="操作记录" style="margin-top: 16px">
      <a-table
        :columns="operationColumns"
        :data-source="operationList"
        :pagination="pagination"
        size="small"
      >
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'index'">
            {{ index + 1 }}
          </template>
          <template v-else-if="column.key === 'changeContent'">
            <a-link class="view-link" @click="handleViewContent(record)">查看</a-link>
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
      width="640px"
      :footer="null"
      @cancel="contentVisible = false"
    >
      <a-descriptions title="修改前" :column="2" bordered>
        <a-descriptions-item v-for="field in packageFields" :key="'b-' + field" :label="field">
          {{ contentRecord?.before?.[field] || '-' }}
        </a-descriptions-item>
      </a-descriptions>
      <a-descriptions title="修改后" :column="2" bordered class="mt-4">
        <a-descriptions-item v-for="field in packageFields" :key="'a-' + field" :label="field">
          {{ contentRecord?.after?.[field] || '-' }}
        </a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPackageStatusText, getPackageStatusColor } from '@/utils/utils'
import { mockData } from '@/views/car-rental/package/list/mock'

const route = useRoute()
const router = useRouter()

// 车型/电池选项（实际应从接口获取）
const vehicleOptions = [
  { id: 1, vehicleName: '电动两轮-标准版' },
  { id: 2, vehicleName: '电动两轮-高配版' },
]
const batteryOptions = [
  { id: 1, modelName: 'YD-BAT-001' },
  { id: 2, modelName: 'YD-BAT-002' },
]

const detailData = ref({})
const previewVisible = ref(false)
const previewImage = ref('')
const previewTitle = ref('')
const contentVisible = ref(false)
const contentRecord = ref({})

const packageFields = [
  '适用车型',
  '适用电池',
  '租赁方案',
  '时租',
  '日租',
  '周租',
  '周租天数',
  '月租',
  '月租天数',
  '押金',
  '排序',
]

const rentalPeriodMap = {
  hour: '时租',
  day: '日租',
  week: '周租',
  month: '月租',
}
const formatRentalPeriod = (periods) => {
  if (!periods || !periods.length) return '-'
  return periods.map((p) => rentalPeriodMap[p] || p).join('、')
}
const formatPrice = (price) => {
  if (price == null || isNaN(price)) return '-'
  return `Rp ${Number(price).toFixed(2)}`
}
const getVehicleName = (ids) => {
  const list = Array.isArray(ids) ? ids : ids != null ? [ids] : []
  if (!list.length) return '-'
  const names = list.map((id) => {
    const item = vehicleOptions.find((v) => String(v.id) === String(id))
    return item ? item.vehicleName : null
  })
  return names.filter(Boolean).join('、') || '-'
}
const getBatteryName = (ids) => {
  const list = Array.isArray(ids) ? ids : ids != null ? [ids] : []
  if (!list.length) return '-'
  const names = list.map((id) => {
    const item = batteryOptions.find((b) => String(b.id) === String(id))
    return item ? item.modelName : null
  })
  return names.filter(Boolean).join('、') || '-'
}

const operationColumns = [
  { title: '序号', dataIndex: 'index', key: 'index', width: 80 },
  { title: '操作账号', dataIndex: 'operator', key: 'operator', width: 120 },
  { title: '操作者手机号', dataIndex: 'operatorPhone', key: 'operatorPhone', width: 150 },
  { title: '操作时间', dataIndex: 'time', key: 'time', width: 180 },
  { title: '修改内容', dataIndex: 'changeContent', key: 'changeContent', width: 120 },
]
const operationList = ref([
  {
    operator: 'admin',
    operatorPhone: '13800000001',
    time: '2024-03-05 14:32:10',
    type: '创建',
    before: {},
    after: {
      适用车型: '电动两轮-标准版',
      适用电池: 'YD-BAT-001',
      租赁方案: '时租、日租、周租、月租',
      时租: 'Rp 8.00',
      日租: 'Rp 50.00',
      周租: 'Rp 300.00',
      月租: 'Rp 1000.00',
      押金: 'Rp 350.00',
      排序: '1',
    },
  },
  {
    operator: 'zhang.san',
    operatorPhone: '13800000002',
    time: '2024-03-10 09:15:42',
    type: '编辑',
    before: {
      适用车型: '电动两轮-标准版',
      适用电池: 'YD-BAT-001',
      时租: 'Rp 8.00',
      日租: 'Rp 50.00',
      周租: 'Rp 300.00',
      月租: 'Rp 1000.00',
    },
    after: {
      适用车型: '电动两轮-标准版',
      适用电池: 'YD-BAT-001',
      时租: 'Rp 10.00',
      日租: 'Rp 60.00',
      周租: 'Rp 350.00',
      月租: 'Rp 1100.00',
    },
  },
  {
    operator: 'li.si',
    operatorPhone: '13800000003',
    time: '2024-03-12 16:48:05',
    type: '编辑',
    before: {
      适用车型: '电动两轮-标准版',
      适用电池: 'YD-BAT-001',
      租赁方案: '时租、日租、周租、月租',
      押金: 'Rp 350.00',
      排序: '1',
    },
    after: {
      适用车型: '电动两轮-标准版',
      适用电池: 'YD-BAT-002',
      租赁方案: '日租、周租、月租',
      押金: 'Rp 400.00',
      排序: '2',
    },
  },
])
const pagination = ref({
  pageSize: 10,
  total: 0,
  position: ['bottomCenter'],
  showTotal: (total) => `共 ${total} 条`,
})

const handleEdit = () => {
  router.push({
    name: 'car-rental-package-list',
    query: { id: route.query.id, edit: '1' },
  })
}
const handlePreview = (img, title) => {
  previewImage.value = img
  previewTitle.value = title
  previewVisible.value = true
}
const handleViewContent = (record) => {
  contentRecord.value = record
  contentVisible.value = true
}

// TODO: 接入套餐详情接口，当前用 query.id 取模拟数据
const loadDetail = () => {
  const id = route.query.id
  const found = mockData.find((p) => String(p.id) === String(id))
  detailData.value = found || {}
}
loadDetail()
</script>

<style scoped>
.mt-4 {
  margin-top: 16px;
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
