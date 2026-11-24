<template>
  <div class="page-detail p-5">
    <a-card title="商品信息">
      <template #extra>
        <a-space>
          <a-button @click="handlePricing">定价</a-button>
          <a-button type="primary" @click="handleEdit">编辑</a-button>
        </a-space>
      </template>
      <a-row :gutter="[24, 12]">
        <a-col :span="8">商品名称：{{ detailData?.packageName || '-' }}</a-col>
        <a-col :span="8"
          >商品类型：
          <a-tag :color="goodsType.color">{{ goodsType.text }}</a-tag>
        </a-col>
        <a-col :span="8">商品简介：{{ detailData?.remark || '-' }}</a-col>
        <a-col :span="8"
          >状态：
          <a-tag :color="getPackageStatusColor(detailData?.status)">
            {{ getPackageStatusText(detailData?.status) }}
          </a-tag>
        </a-col>
        <a-col :span="8">
          商品主图：
          <a
            v-if="detailData?.mainImage"
            class="view-link"
            @click="handlePreview(detailData?.mainImage, '商品主图')"
            >查看</a
          >
          <span v-else>-</span>
        </a-col>
        <a-col :span="8">
          商品封面：
          <a
            v-if="detailData?.thumbnailImage"
            class="view-link"
            @click="handlePreview(detailData?.thumbnailImage, '商品封面')"
            >查看</a
          >
          <span v-else>-</span>
        </a-col>
        <a-col :span="8">适用车型：{{ getVehicleName(detailData?.vehicleId) }}</a-col>
        <a-col :span="8">适用电池：{{ getBatteryName(detailData?.batteryId) }}</a-col>

        <a-col :span="8">排序：{{ detailData?.sort ?? '-' }}</a-col>
        <a-col :span="8">创建时间：{{ detailData?.createTime || '-' }}</a-col>
        <a-col :span="8">更新时间：{{ detailData?.updateTime || '-' }}</a-col>
      </a-row>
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
      <BasicChangeComparison
        :fields="packageFields"
        :before="contentRecord?.before"
        :after="contentRecord?.after"
      />
    </a-modal>

    <a-modal
      v-model:open="editVisible"
      title="编辑商品"
      width="900px"
      destroy-on-close
      @ok="handleEditOk"
      @cancel="editVisible = false"
    >
      <a-form ref="editFormRef" :model="editForm" :rules="editRules" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="商品名称" name="packageName">
              <a-input v-model:value="editForm.packageName" placeholder="请输入商品名称" :maxlength="64" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="商品类型" name="goodsType">
              <a-radio-group v-model:value="editForm.goodsType" @change="handleGoodsTypeChange">
                <a-radio value="package">车辆（含电池）</a-radio>
                <a-radio value="vehicle">仅车辆</a-radio>
                <a-radio value="battery">仅电池</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
        </a-row>

        <!-- 商品信息：设备品类 × 型号，车辆与电池均支持多选 -->
        <div class="goods-info">
          <div class="goods-info-title">商品信息</div>
          <div class="goods-info-table">
            <div class="goods-info-row goods-info-head">
              <div class="goods-info-category">设备品类</div>
              <div class="goods-info-model">型号</div>
            </div>
            <div v-if="editForm.goodsType !== 'battery'" class="goods-info-row">
              <div class="goods-info-category">车辆</div>
              <div class="goods-info-model">
                <a-form-item name="vehicleId" class="goods-info-form-item">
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
              </div>
            </div>
            <div v-if="editForm.goodsType !== 'vehicle'" class="goods-info-row">
              <div class="goods-info-category">电池</div>
              <div class="goods-info-model">
                <a-form-item name="batteryId" class="goods-info-form-item">
                  <a-select
                    v-model:value="editForm.batteryId"
                    mode="multiple"
                    placeholder="请选择电池"
                    allow-clear
                    @change="editFormRef?.clearValidate('vehicleId')"
                  >
                    <a-select-option v-for="item in batteryOptions" :key="item.id" :value="item.id">
                      {{ item.modelName }}
                    </a-select-option>
                  </a-select>
                </a-form-item>
              </div>
            </div>
          </div>
        </div>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="商品主图" name="mainImage">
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
            <a-form-item label="商品封面" name="thumbnailImage">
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
            <a-form-item label="商品简介" name="remark">
              <a-textarea
                v-model:value="editForm.remark"
                placeholder="请输入商品简介"
                :rows="3"
                :maxlength="255"
                show-count
              />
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
            <a-form-item label="状态" name="status">
              <a-radio-group v-model:value="editForm.status">
                <a-radio value="ENABLE">上架</a-radio>
                <a-radio value="DISABLE">下架</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="所属门店">
              <a-input
                :value="shopOptions.find((s) => s.value === detailData?.shopId)?.label || '-'"
                disabled
              />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>

    <a-modal
      v-model:open="pricingVisible"
      title="定价"
      width="1400px"
      destroy-on-close
      :mask-closable="false"
      @cancel="handlePricingClose"
    >
      <PriceSchemeEditor
        ref="pricingRef"
        v-model:rental-period="pricingData.rentalPeriod"
        v-model:pricing="pricingData.pricing"
        v-model:sync-orders="syncOrders"
        :sync-order-count="syncOrderCount"
      />
      <template #footer>
        <a-button type="primary" @click="pricingRef.openCreate()">新增定价</a-button>
      </template>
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
import { mockData } from '@/views/car-rental/goods/list/mock'
import PriceSchemeEditor from '@/views/car-rental/components/PriceSchemeEditor.vue'
import BasicChangeComparison from '@/views/car-rental/components/BasicChangeComparison.vue'
import {
  appendVersion,
  normalizePricing,
  getSyncOrderCount,
} from '@/views/car-rental/utils/pricing'

const route = useRoute()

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

const packageFields = ['商品名称', '商品类型', '状态', '排序', '适用车型', '适用电池', '商品主图', '商品封面', '商品简介']

// 商品类型：运营在表单中选择，决定可配置的车型池 / 电池池
const GOODS_TYPE_MAP = {
  package: { text: '车辆（含电池）', color: 'orange' },
  vehicle: { text: '仅车辆', color: 'blue' },
  battery: { text: '仅电池', color: 'green' },
}

const goodsType = computed(
  () => GOODS_TYPE_MAP[detailData.value?.goodsType] || { text: '-', color: 'default' },
)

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
// 操作记录仅保留基础信息类变更，不展示定价相关记录
const operationList = ref([
  {
    operator: 'admin',
    operatorPhone: '13800000001',
    time: '2024-03-05 14:32:10',
    type: '基础信息',
    before: {},
    after: {
      商品名称: '两轮轻骑-标准版',
      状态: '上架',
      排序: '1',
      适用车型: '电动两轮-标准版',
      适用电池: 'YD-BAT-001',
      商品主图: '已上传',
      商品封面: '已上传',
      商品简介: '新手推荐商品',
    },
  },
  {
    operator: 'zhang.san',
    operatorPhone: '13800000002',
    time: '2024-03-10 09:15:42',
    type: '基础信息',
    before: {
      商品名称: '两轮轻骑-标准版',
      状态: '上架',
      排序: '1',
      适用车型: '电动两轮-标准版',
      适用电池: 'YD-BAT-001',
      商品主图: '已上传',
      商品封面: '已上传',
      商品简介: '新手推荐商品',
    },
    after: {
      商品名称: '两轮轻骑-升级版',
      状态: '上架',
      排序: '2',
      适用车型: '电动两轮-标准版',
      适用电池: 'YD-BAT-001',
      商品主图: '已上传',
      商品封面: '已上传',
      商品简介: '含增值服务',
    },
  },
  {
    operator: 'li.si',
    operatorPhone: '13800000003',
    time: '2024-03-12 16:48:05',
    type: '基础信息',
    before: {
      商品名称: '两轮轻骑-升级版',
      状态: '上架',
      排序: '2',
      适用车型: '电动两轮-标准版',
      适用电池: 'YD-BAT-001',
      商品简介: '含增值服务',
    },
    after: {
      商品名称: '两轮轻骑-升级版',
      状态: '下架',
      排序: '3',
      适用车型: '电动两轮-标准版',
      适用电池: 'YD-BAT-002',
      商品简介: '暂停售卖',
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
    goodsType: record.goodsType || 'package',
    status: record.status || 'ENABLE',
    sort: record.sort ?? 99,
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
  goodsType: 'package',
  status: 'ENABLE',
  sort: 99,
  remark: '',
  vehicleId: [],
  batteryId: [],
  mainImage: '',
  thumbnailImage: '',
})

// 切换商品类型时清空不再适用的池，避免残留脏数据
const handleGoodsTypeChange = () => {
  if (editForm.goodsType === 'vehicle') editForm.batteryId = []
  if (editForm.goodsType === 'battery') editForm.vehicleId = []
  editFormRef.value?.clearValidate(['vehicleId', 'batteryId'])
}

const editRules = {
  packageName: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { max: 64, message: '商品名称最多64字符', trigger: 'blur' },
  ],
  remark: [{ max: 255, message: '商品简介最多255字符', trigger: 'blur' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
  goodsType: [{ required: true, message: '请选择商品类型', trigger: 'change' }],
  vehicleId: [
    {
      // 构成校验按商品类型收敛：仅电池不校验车型池，仅车辆不校验电池池
      validator: () => {
        const needVehicle = editForm.goodsType !== 'battery'
        const needBattery = editForm.goodsType !== 'vehicle'
        if (needVehicle && !editForm.vehicleId.length) {
          return Promise.reject('请选择适用车型')
        }
        if (needBattery && !editForm.batteryId.length) {
          return Promise.reject('请选择适用电池')
        }
        return Promise.resolve()
      },
      trigger: 'change',
    },
  ],
  mainImage: [
    {
      required: true,
      validator: (_rule, _value, callback) => {
        if (!editForm.mainImage) {
          callback(new Error('请上传商品主图'))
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
    goodsType: editForm.goodsType,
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
  const versions = appendVersion(pricingData.versions, pricingData)
  Object.assign(record, {
    rentalPeriod: [...pricingData.rentalPeriod],
    pricing: JSON.parse(JSON.stringify(pricingData.pricing)),
    versions,
    updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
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

// 弹窗底部仅有「新增定价」，关闭即保存（无改动则直接关闭）
const handlePricingClose = () => {
  if (pricingRef.value?.isDirty?.()) {
    handlePricingOk()
    return
  }
  pricingVisible.value = false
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

// TODO: 接入商品详情接口，当前用 query.id 取模拟数据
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

/* 商品信息：设备品类 × 型号 表格化布局 */
.goods-info {
  margin-bottom: 16px;
}

.goods-info-title {
  margin-bottom: 8px;
  color: rgba(0, 0, 0, 0.85);
}

.goods-info-table {
  border: 1px solid #f0f0f0;
  border-radius: 6px;
  overflow: hidden;
}

.goods-info-row {
  display: flex;
  align-items: center;
  border-top: 1px solid #f0f0f0;
}

.goods-info-row:first-child {
  border-top: none;
}

.goods-info-head {
  background: #fafafa;
  font-weight: 500;
}

.goods-info-category {
  width: 160px;
  padding: 12px 16px;
  flex-shrink: 0;
}

.goods-info-model {
  flex: 1;
  padding: 12px 16px;
}

.goods-info-form-item {
  margin-bottom: 0;
}

.goods-info-form-item :deep(.ant-form-item-explain) {
  padding-top: 4px;
}
</style>
