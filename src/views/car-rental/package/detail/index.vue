<template>
  <div class="page-detail p-5">
    <a-card title="套餐信息">
      <template #extra>
        <a-space>
          <a-button @click="handlePricing">定价</a-button>
          <a-button type="primary" @click="handleEdit">编辑</a-button>
        </a-space>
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
          <a
            v-if="detailData?.mainImage"
            class="view-link"
            @click="handlePreview(detailData?.mainImage, '套餐主图')"
            >查看</a
          >
          <span v-else>-</span>
        </a-col>
        <a-col :span="8">
          缩略图：
          <a
            v-if="detailData?.thumbnailImage"
            class="view-link"
            @click="handlePreview(detailData?.thumbnailImage, '缩略图')"
            >查看</a
          >
          <span v-else>-</span>
        </a-col>
        <a-col :span="8">适用车型：{{ getVehicleName(detailData?.vehicleId) }}</a-col>
        <a-col :span="8">适用电池：{{ getBatteryName(detailData?.batteryId) }}</a-col>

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
        <template #bodyCell="{ column, record, index }">
          <template v-if="column.key === 'index'">
            {{ index + 1 }}
          </template>
          <template v-else-if="column.key === 'changeContent'">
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
          :fields="packageFields"
          :before="contentRecord?.before"
          :after="contentRecord?.after"
        />
      </template>
    </a-modal>

    <a-modal
      v-model:open="editVisible"
      title="编辑套餐"
      width="900px"
      destroy-on-close
      @ok="handleEditOk"
      @cancel="editVisible = false"
    >
      <a-form ref="editFormRef" :model="editForm" :rules="editRules" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="所属门店">
              <a-input
                :value="shopOptions.find((s) => s.value === detailData?.shopId)?.label || '-'"
                disabled
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="套餐名称" name="packageName">
              <a-input v-model:value="editForm.packageName" placeholder="请输入套餐名称" :maxlength="64" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="状态" name="status">
              <a-radio-group v-model:value="editForm.status">
                <a-radio value="ENABLE">上架</a-radio>
                <a-radio value="DISABLE">下架</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="排序" name="sort">
              <a-input-number
                v-model:value="editForm.sort"
                style="width: 100%"
                :min="0"
                placeholder="请输入排序"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="适用车型" name="vehicleId">
              <a-select
                v-model:value="editForm.vehicleId"
                mode="multiple"
                placeholder="请选择车型"
                allow-clear
              >
                <a-select-option v-for="item in vehicleOptions" :key="item.id" :value="item.id">
                  {{ item.vehicleName }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="适用电池" name="batteryId">
              <a-select
                v-model:value="editForm.batteryId"
                mode="multiple"
                placeholder="请选择电池"
                allow-clear
              >
                <a-select-option v-for="item in batteryOptions" :key="item.id" :value="item.id">
                  {{ item.modelName }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="套餐主图" name="mainImage">
              <a-upload
                v-model:file-list="editFileList"
                list-type="picture-card"
                :before-upload="beforeUpload"
                :max-count="1"
                @remove="handleRemoveImage"
              >
                <div v-if="editFileList.length < 1">
                  <PlusOutlined />
                  <div style="margin-top: 8px">上传图片</div>
                </div>
              </a-upload>
              <div class="upload-tip"><p>尺寸：454px × 454px</p></div>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="缩略图" name="thumbnailImage">
              <a-upload
                v-model:file-list="editThumbFileList"
                list-type="picture-card"
                :before-upload="beforeThumbnailUpload"
                :max-count="1"
                @remove="handleRemoveThumbnail"
              >
                <div v-if="editThumbFileList.length < 1">
                  <PlusOutlined />
                  <div style="margin-top: 8px">上传图片</div>
                </div>
              </a-upload>
              <div class="upload-tip"><p>尺寸：170px × 170px</p></div>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="备注" name="remark">
              <a-textarea
                v-model:value="editForm.remark"
                placeholder="请输入备注"
                :rows="3"
                :maxlength="255"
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
import { PlusOutlined } from '@ant-design/icons-vue'
import { getPackageStatusText, getPackageStatusColor } from '@/utils/utils'
import { mockData } from '@/views/car-rental/package/list/mock'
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

// 车型/电池选项（实际应从接口获取）
const vehicleOptions = [
  { id: 1, vehicleName: '电动两轮-标准版' },
  { id: 2, vehicleName: '电动两轮-高配版' },
]
const batteryOptions = [
  { id: 1, modelName: 'YD-BAT-001' },
  { id: 2, modelName: 'YD-BAT-002' },
]

const shopOptions = [
  { label: '雅迪总店', value: '1' },
  { label: '雅迪代理商A', value: '2' },
  { label: '雅迪门店B', value: '3' },
]

const detailData = ref({})
const previewVisible = ref(false)
const previewImage = ref('')
const previewTitle = ref('')
const contentVisible = ref(false)
const contentRecord = ref({})

const packageFields = ['套餐名称', '状态', '排序', '适用车型', '适用电池', '套餐主图', '缩略图', '备注']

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
const operationList = ref([
  {
    operator: 'admin',
    operatorPhone: '13800000001',
    time: '2024-03-05 14:32:10',
    type: '基础信息',
    before: {},
    after: {
      套餐名称: '两轮轻骑-标准版',
      状态: '上架',
      排序: '1',
      适用车型: '电动两轮-标准版',
      适用电池: 'YD-BAT-001',
      套餐主图: '已上传',
      缩略图: '已上传',
      备注: '新手推荐套餐',
    },
  },
  {
    operator: 'zhang.san',
    operatorPhone: '13800000002',
    time: '2024-03-10 09:15:42',
    type: '基础信息',
    before: {
      套餐名称: '两轮轻骑-标准版',
      状态: '上架',
      排序: '1',
      适用车型: '电动两轮-标准版',
      适用电池: 'YD-BAT-001',
      套餐主图: '已上传',
      缩略图: '已上传',
      备注: '新手推荐套餐',
    },
    after: {
      套餐名称: '两轮轻骑-升级版',
      状态: '上架',
      排序: '2',
      适用车型: '电动两轮-标准版',
      适用电池: 'YD-BAT-001',
      套餐主图: '已上传',
      缩略图: '已上传',
      备注: '含增值服务',
    },
  },
  {
    operator: 'li.si',
    operatorPhone: '13800000003',
    time: '2024-03-12 16:48:05',
    type: '基础信息',
    before: {
      套餐名称: '两轮轻骑-升级版',
      状态: '上架',
      排序: '2',
      适用车型: '电动两轮-标准版',
      适用电池: 'YD-BAT-001',
      备注: '含增值服务',
    },
    after: {
      套餐名称: '两轮轻骑-升级版',
      状态: '下架',
      排序: '3',
      适用车型: '电动两轮-标准版',
      适用电池: 'YD-BAT-002',
      备注: '暂停售卖',
    },
  },
  {
    operator: 'zhang.san',
    operatorPhone: '13800000002',
    time: '2024-03-15 10:20:30',
    type: '定价方案',
    before: {},
    after: {},
    beforePricing: {
      rentalPeriod: ['day', 'week'],
      pricing: {
        day: {
          mode: 'detail',
          deposit: 800,
          items: [{ id: 'pb-d-1', name: '基础租金', amount: 75 }],
        },
        week: {
          mode: 'detail',
          deposit: 800,
          days: 7,
          items: [{ id: 'pb-w-1', name: '基础租金', amount: 440 }],
        },
        rto: {
          periods: {
            day: {
              mode: 'detail',
              deposit: 1200,
              items: [{ id: 'pb-d-1-rto', name: '基础租金', amount: 75 }],
              totalPeriods: 12,
            },
            week: {
              mode: 'detail',
              deposit: 1200,
              days: 7,
              items: [{ id: 'pb-w-1-rto', name: '基础租金', amount: 440 }],
              totalPeriods: 12,
            },
          },
        },
      },
    },
    afterPricing: {
      rentalPeriod: ['day', 'week', 'month'],
      pricing: {
        day: {
          mode: 'unified',
          deposit: 800,
          price: 80,
          items: [{ id: 'pa-d-1', name: '基础租金', amount: 75 }],
        },
        week: {
          mode: 'unified',
          deposit: 800,
          days: 7,
          price: 460,
          items: [{ id: 'pa-w-1', name: '基础租金', amount: 440 }],
        },
        month: {
          mode: 'detail',
          deposit: 800,
          days: 30,
          items: [
            { id: 'pa-m-1', name: '基础租金', amount: 1450 },
            { id: 'pa-m-2', name: '服务费', amount: 50 },
          ],
        },
        rto: {
          periods: {
            day: {
              mode: 'unified',
              deposit: 1200,
              price: 96,
              items: [{ id: 'pa-d-1-rto', name: '基础租金', amount: 75 }],
              totalPeriods: 24,
            },
            week: {
              mode: 'unified',
              deposit: 1200,
              days: 7,
              price: 552,
              items: [{ id: 'pa-w-1-rto', name: '基础租金', amount: 440 }],
              totalPeriods: 24,
            },
            month: {
              mode: 'detail',
              deposit: 1200,
              days: 30,
              items: [{ id: 'pa-m-1-rto', name: '基础租金', amount: 1450 }],
              totalPeriods: 12,
            },
          },
        },
      },
    },
  },
])
const pagination = ref({
  pageSize: 10,
  total: 0,
  position: ['bottomCenter'],
  showTotal: (total) => `共 ${total} 条`,
})

// 操作记录按操作时间倒序展示
const sortedOperations = computed(() =>
  [...operationList.value].sort((a, b) => String(b.time).localeCompare(String(a.time))),
)

const handleEdit = () => {
  const record = detailData.value || {}
  Object.assign(editForm, {
    packageName: record.packageName || '',
    status: record.status || 'ENABLE',
    sort: record.sort ?? null,
    remark: record.remark || '',
    // 兼容旧的单值数据，统一转为数组（多选）
    vehicleId: Array.isArray(record.vehicleId)
      ? record.vehicleId
      : record.vehicleId != null
        ? [record.vehicleId]
        : [],
    batteryId: Array.isArray(record.batteryId)
      ? record.batteryId
      : record.batteryId != null
        ? [record.batteryId]
        : [],
    mainImage: record.mainImage || '',
    thumbnailImage: record.thumbnailImage || '',
  })
  editFileList.value = record.mainImage
    ? [{ uid: '-1', name: 'main.png', status: 'done', url: record.mainImage }]
    : []
  editThumbFileList.value = record.thumbnailImage
    ? [{ uid: '-2', name: 'thumbnail.png', status: 'done', url: record.thumbnailImage }]
    : []
  editVisible.value = true
}

// 编辑弹窗：仅维护基础信息，定价由「定价」入口单独维护
const editVisible = ref(false)
const editFormRef = ref()
const editFileList = ref([])
const editThumbFileList = ref([])

const editForm = reactive({
  packageName: '',
  status: 'ENABLE',
  sort: null,
  remark: '',
  vehicleId: [],
  batteryId: [],
  mainImage: '',
  thumbnailImage: '',
})

const editRules = {
  packageName: [
    { required: true, message: '请输入套餐名称', trigger: 'blur' },
    { max: 64, message: '套餐名称最多64位', trigger: 'blur' },
  ],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
  mainImage: [
    {
      required: true,
      validator: (_rule, _value, callback) => {
        if (!editForm.mainImage) {
          callback(new Error('请上传套餐主图'))
        } else {
          callback()
        }
      },
      trigger: 'change',
    },
  ],
}

const beforeUpload = (file) => {
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = (e) => {
    editFileList.value = [{ uid: file.uid, name: file.name, status: 'done', url: e.target.result }]
    editForm.mainImage = e.target.result
    editFormRef.value?.clearValidate('mainImage')
  }
  return false
}

const handleRemoveImage = () => {
  editFileList.value = []
  editForm.mainImage = ''
  editFormRef.value?.clearValidate('mainImage')
}

const beforeThumbnailUpload = (file) => {
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = (e) => {
    editThumbFileList.value = [
      { uid: file.uid, name: file.name, status: 'done', url: e.target.result },
    ]
    editForm.thumbnailImage = e.target.result
  }
  return false
}

const handleRemoveThumbnail = () => {
  editThumbFileList.value = []
  editForm.thumbnailImage = ''
}

const handleEditOk = async () => {
  try {
    await editFormRef.value.validate()
  } catch {
    return
  }
  Object.assign(detailData.value, {
    packageName: editForm.packageName,
    status: editForm.status,
    sort: editForm.sort,
    remark: editForm.remark,
    vehicleId: [...editForm.vehicleId],
    batteryId: [...editForm.batteryId],
    mainImage: editForm.mainImage,
    thumbnailImage: editForm.thumbnailImage,
    updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  })
  message.success('编辑成功')
  editVisible.value = false
}

// 定价弹窗：仅维护租赁方案与计价方式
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
  // 追加一条定价变更记录，便于在操作记录中做前后快照对比
  operationList.value.unshift({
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
.upload-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #999;
  line-height: 1.5;
}
.upload-tip p {
  margin: 0;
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
