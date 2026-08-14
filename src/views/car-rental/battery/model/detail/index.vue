<template>
  <div class="page-detail p-5">
    <a-card title="型号信息">
      <template #extra>
        <a-button type="primary" @click="handleEdit">编辑</a-button>
      </template>
      <a-row :gutter="[24, 12]">
        <a-col :span="8">型号名称：{{ detailData?.modelName || '-' }}</a-col>
        <a-col :span="8">电池介绍：{{ detailData?.remark || '-' }}</a-col>
        <a-col :span="8">
          电池主图：
          <a-link class="view-link" @click="handlePreview(detailData?.mainImage, '电池主图')"
            >查看</a-link
          >
        </a-col>
        <a-col :span="8">
          电池缩略图：
          <a-link class="view-link" @click="handlePreview(detailData?.thumbnailImage, '电池缩略图')"
            >查看</a-link
          >
        </a-col>
        <a-col :span="8">电池数量：{{ detailData?.batteryCount ?? '-' }}块</a-col>
        <a-col :span="8">电压：{{ detailData?.voltage ?? '-' }}V</a-col>
        <a-col :span="8">容量：{{ detailData?.capacity ?? '-' }}Ah</a-col>
        <a-col :span="8">租赁方案：{{ formatRentalPeriod(detailData?.rentalPeriod) }}</a-col>
        <a-col :span="8">
          时租：{{ formatPrice(detailData?.baseHourPrice) }}
          <a-tooltip title="按小时计算">
            <question-circle-outlined class="ml-1" />
          </a-tooltip>
        </a-col>
        <a-col :span="8">日租：{{ formatPrice(detailData?.baseDayPrice) }}</a-col>
        <a-col :span="8">
          周租：{{ formatPrice(detailData?.baseWeekPrice) }}
          <a-tooltip title="按 7 天计算">
            <question-circle-outlined class="ml-1" />
          </a-tooltip>
        </a-col>
        <a-col :span="8">
          月租：{{ formatPrice(detailData?.baseMonthPrice) }}
          <a-tooltip title="按 30 天计算">
            <question-circle-outlined class="ml-1" />
          </a-tooltip>
        </a-col>
        <a-col :span="8">押金：{{ formatPrice(detailData?.deposit) }}</a-col>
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
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'changeContent'">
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
        <a-descriptions-item v-for="field in batteryFields" :key="'b-' + field" :label="field">
          {{ contentRecord?.before?.[field] || '-' }}
        </a-descriptions-item>
      </a-descriptions>
      <a-descriptions title="修改后" :column="2" bordered class="mt-4">
        <a-descriptions-item v-for="field in batteryFields" :key="'a-' + field" :label="field">
          {{ contentRecord?.after?.[field] || '-' }}
        </a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { QuestionCircleOutlined } from '@ant-design/icons-vue'
import { batteryModelList, operationList, batteryFields } from '../mock.js'

const route = useRoute()
const router = useRouter()

const formatPrice = (price) => {
  if (price == null || isNaN(price)) return '-'
  return `Rp ${Number(price).toFixed(2)}`
}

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

const detailData = computed(() => {
  const id = Number(route.query.id)
  return batteryModelList.find((item) => item.id === id) || {}
})

const previewVisible = ref(false)
const previewImage = ref('')
const previewTitle = ref('车型图片')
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

const handleEdit = () => {
  router.push({ name: 'car-rental-battery-model-list', query: { id: route.query.id, edit: '1' } })
}

const operationColumns = [
  { title: '序号', dataIndex: 'index', key: 'index', width: 80 },
  { title: '操作人', dataIndex: 'operator', key: 'operator', width: 120 },
  { title: '操作者手机号', dataIndex: 'operatorPhone', key: 'operatorPhone', width: 150 },
  { title: '操作时间', dataIndex: 'time', key: 'time', width: 180 },
  { title: '修改内容', dataIndex: 'changeContent', key: 'changeContent', width: 120 },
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
.mt-4 {
  margin-top: 16px;
}
:deep(.view-link) {
  color: #1677ff;
}
:deep(.view-link:hover) {
  color: #4096ff;
}
</style>
