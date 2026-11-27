<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-select
                v-model:value="queryParams.shopId"
                placeholder="请选择"
                style="width: 100%"
                allow-clear
                :options="shopOptions"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="商品名称">
              <a-input v-model:value="queryParams.packageName" placeholder="请输入商品名称" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="适用车型">
              <a-select
                v-model:value="queryParams.vehicleId"
                mode="multiple"
                placeholder="请选择"
                style="width: 100%"
                allow-clear
              >
                <a-select-option v-for="item in vehicleOptions" :key="item.id" :value="item.id">
                  {{ item.vehicleName }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="适用电池">
              <a-select
                v-model:value="queryParams.batteryId"
                mode="multiple"
                placeholder="请选择"
                style="width: 100%"
                allow-clear
              >
                <a-select-option v-for="item in batteryOptions" :key="item.id" :value="item.id">
                  {{ item.modelName }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select
                v-model:value="queryParams.status"
                placeholder="请选择"
                style="width: 100%"
                allow-clear
              >
                <a-select-option value="ENABLE">上架</a-select-option>
                <a-select-option value="DISABLE">下架</a-select-option>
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

    <a-card title="租赁商品">
      <template #extra>
        <a-space>
          <a-button @click="handleSort">排序</a-button>
          <a-button type="primary" @click="handleAdd"> 新增商品 </a-button>
        </a-space>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getPackageStatusColor(record.status)">
              {{ getPackageStatusText(record.status) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'mainImage'">
            <a-image :src="record.mainImage" :preview-src-list="[record.mainImage]" :width="40" />
          </template>
          <template v-else-if="column.key === 'thumbnailImage'">
            <a-image
              :src="record.thumbnailImage"
              :preview-src-list="[record.thumbnailImage]"
              :width="40"
            />
          </template>
          <template v-else-if="column.key === 'goodsType'">
            <a-tag :color="getGoodsTypeColor(record)">
              {{ getGoodsTypeText(record) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'vehicleId'">
            <a-tooltip
              :title="getScopeTooltip(vehicleScopeNames(record.vehicleId), vehicleOptions.length)"
            >
              {{ getScopeText(vehicleScopeNames(record.vehicleId), vehicleOptions.length) }}
            </a-tooltip>
          </template>
          <template v-else-if="column.key === 'batteryId'">
            <a-tooltip
              :title="getScopeTooltip(batteryScopeNames(record.batteryId), batteryOptions.length)"
            >
              {{ getScopeText(batteryScopeNames(record.batteryId), batteryOptions.length) }}
            </a-tooltip>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleView(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handlePricing(record)">定价</a>
              <a @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '下架' : '上架' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑弹窗：仅维护基础信息 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑商品' : '新增商品'"
      width="900px"
      destroy-on-close
      @ok="handleModalOk"
      @cancel="modalVisible = false"
    >
      <a-form ref="formRef" :model="formData" :rules="rules" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="所属门店">
              <div>{{ displayShopName || '-' }}</div>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="商品名称" name="packageName">
              <a-input
                v-model:value="formData.packageName"
                placeholder="请输入商品名称"
                :maxlength="64"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="商品类型" name="goodsType">
              <a-radio-group v-model:value="formData.goodsType">
                <a-radio value="package">车辆（含电池）</a-radio>
                <a-radio value="vehicle">仅车辆</a-radio>
                <a-radio value="battery">仅电池</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="状态" name="status">
              <a-radio-group v-model:value="formData.status">
                <a-radio value="ENABLE">上架</a-radio>
                <a-radio value="DISABLE">下架</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="适用车型" name="vehicleId">
              <a-select
                v-model:value="formData.vehicleId"
                mode="multiple"
                placeholder="请选择车型"
                allow-clear
                :options="vehicleSelectOptions"
              >
                <template #dropdownRender="{ menuNode }">
                  <div class="select-bulk">
                    <a @click="selectAllVehicles">全选</a>
                    <a @click="clearVehicles">清空</a>
                  </div>
                  <component :is="menuNode" />
                </template>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="适用电池" name="batteryId">
              <a-select
                v-model:value="formData.batteryId"
                mode="multiple"
                placeholder="请选择电池"
                allow-clear
                :options="batterySelectOptions"
              >
                <template #dropdownRender="{ menuNode }">
                  <div class="select-bulk">
                    <a @click="selectAllBatteries">全选</a>
                    <a @click="clearBatteries">清空</a>
                  </div>
                  <component :is="menuNode" />
                </template>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="商品主图" name="mainImage">
              <a-upload
                v-model:file-list="fileList"
                list-type="picture-card"
                :before-upload="beforeUpload"
                :max-count="1"
                @remove="handleRemove"
              >
                <div v-if="fileList.length < 1">
                  <PlusOutlined />
                  <div style="margin-top: 8px">上传图片</div>
                </div>
              </a-upload>
              <div class="upload-tip">
                <p>尺寸：454px × 454px</p>
              </div>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="商品封面" name="thumbnailImage">
              <a-upload
                v-model:file-list="thumbnailFileList"
                list-type="picture-card"
                :before-upload="beforeThumbnailUpload"
                :max-count="1"
                @remove="handleThumbnailRemove"
              >
                <div v-if="thumbnailFileList.length < 1">
                  <PlusOutlined />
                  <div style="margin-top: 8px">上传图片</div>
                </div>
              </a-upload>
              <div class="upload-tip">
                <p>尺寸：170px × 170px</p>
              </div>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="商品简介" name="remark">
              <a-textarea
                v-model:value="formData.remark"
                placeholder="请输入商品简介"
                :rows="3"
                :maxlength="255"
                show-count
              />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>

    <!-- 定价弹窗：仅维护定价方案 -->
    <a-modal
      v-model:open="pricingModalVisible"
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

    <!-- 排序弹窗：商品顺序 + 各商品定价卡片顺序 -->
    <a-modal
      v-model:open="sortVisible"
      title="排序"
      width="900px"
      ok-text="保存"
      @ok="handleSortOk"
    >
      <div class="sort-panel">
        <div class="sort-col">
          <div class="sort-col__head">
            <span>商品排序</span>
            <span class="sort-col__tip">拖拽调整，序号即列表顺序</span>
          </div>
          <div v-if="!sortGoods.length" class="sort-empty">暂无商品</div>
          <div v-else class="sort-list">
            <div
              v-for="(item, index) in sortGoods"
              :key="item.id"
              class="sort-item"
              :class="{
                'is-active': item.id === activeSortGoodsId,
                'is-dragging': sortDragType === 'goods' && sortDragIndex === index,
              }"
              draggable="true"
              @dragstart="onSortDragStart('goods', '', index)"
              @dragover.prevent
              @drop="onSortDrop('goods', '', index)"
              @dragend="resetSortDrag"
              @click="activeSortGoodsId = item.id"
            >
              <span class="sort-handle" title="按住拖拽排序" @click.stop>⠿</span>
              <span class="sort-index">{{ index + 1 }}</span>
              <span class="sort-name">{{ item.packageName }}</span>
            </div>
          </div>
        </div>

        <div class="sort-col">
          <div class="sort-col__head">
            <span>定价排序</span>
            <span class="sort-col__tip">
              {{ activeSortGoods?.packageName || '请先在左侧选择商品' }}
            </span>
          </div>
          <a-tabs v-model:active-key="sortPricingMode" size="small" class="sort-tabs">
            <a-tab-pane
              v-for="mode in BUSINESS_MODES"
              :key="mode"
              :tab="BUSINESS_MODE_LABELS[mode]"
            >
              <div v-if="!sortPricingEntries(mode).length" class="sort-empty">暂无定价</div>
              <div v-else class="sort-list">
                <div
                  v-for="(entry, index) in sortPricingEntries(mode)"
                  :key="entry.id"
                  class="sort-item sort-item--price"
                  :class="{
                    'is-off': !entry.enabled,
                    'is-dragging':
                      sortDragType === 'pricing' &&
                      sortDragMode === mode &&
                      sortDragIndex === index,
                  }"
                  draggable="true"
                  @dragstart="onSortDragStart('pricing', mode, index)"
                  @dragover.prevent
                  @drop="onSortDrop('pricing', mode, index)"
                  @dragend="resetSortDrag"
                >
                  <div class="sort-item__head">
                    <span class="sort-handle" title="按住拖拽排序" @click.stop>⠿</span>
                    <span class="sort-index">{{ index + 1 }}</span>
                    <span class="sort-name">{{ getEntryDisplayName(entry) }}</span>
                    <a-tag :color="entry.composition === 'fixed' ? 'blue' : 'green'">
                      {{ ENTRY_COMPOSITION_LABELS[entry.composition] }}
                    </a-tag>
                    <a-tag :color="entry.enabled ? 'green' : 'default'">
                      {{ entry.enabled ? '启用' : '停用' }}
                    </a-tag>
                  </div>
                  <div class="sort-item__meta">
                    <span>租赁方案 {{ PERIOD_LABELS[entry.basePeriod] }}</span>
                    <span>每期 {{ entryPeriodText(entry) }}</span>
                    <span>押金 {{ formatPrice(entry.deposit ?? 0) }}</span>
                    <span v-if="mode === 'rentToOwn'">总期数 {{ entry.totalPeriods || '-' }} 期</span>
                  </div>
                </div>
              </div>
            </a-tab-pane>
          </a-tabs>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import dayjs from '@/utils/dayjs'
import { useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { getPackageStatusText, getPackageStatusColor } from '@/utils/utils'
import { mockData } from './mock'
import PriceSchemeEditor from '@/views/car-rental/components/PriceSchemeEditor.vue'
import {
  BUSINESS_MODES,
  BUSINESS_MODE_LABELS,
  ENTRY_COMPOSITION_LABELS,
  PERIOD_LABELS,
  appendVersion,
  normalizePricing,
  getSyncOrderCount,
  getEntryDisplayName,
  entryPeriodText,
  formatPrice,
} from '@/views/car-rental/utils/pricing'

const router = useRouter()

// 所属门店选项（实际应从接口获取）
const shopOptions = [
  { label: '雅迪总店', value: '1' },
  { label: '雅迪代理商A', value: '2' },
  { label: '雅迪门店B', value: '3' },
]

// 车型选项（实际应从接口获取）
const vehicleOptions = ref([
  { id: 1, vehicleName: '电动两轮-标准版' },
  { id: 2, vehicleName: '电动两轮-高配版' },
  { id: 3, vehicleName: '电动两轮-豪华版' },
])

// 门店 → 所属代理商（实际应从接口获取）
const shopAgentMap = {
  1: '1',
  2: '1',
  3: '1',
}

// 代理商 → 车型选项（车型主数据归属代理商，商品适用车型限本代理商范围）
const agentVehicleOptions = {
  1: [
    { id: 1, vehicleName: '电动两轮-标准版' },
    { id: 2, vehicleName: '电动两轮-高配版' },
    { id: 3, vehicleName: '电动两轮-豪华版' },
  ],
}

// 编辑弹窗：本代理商下的可选车型
const formVehicleOptions = computed(() => {
  const agentId = shopAgentMap[formData.shopId] || '1'
  return agentVehicleOptions[agentId] || []
})

// 电池选项（实际应从接口获取）
const batteryOptions = ref([
  { id: 1, modelName: 'YD-BAT-001' },
  { id: 2, modelName: 'YD-BAT-002' },
  { id: 3, modelName: 'YD-BAT-003' },
])

// 编辑弹窗：下拉选项（支持全选 / 清空）
const vehicleSelectOptions = computed(() =>
  formVehicleOptions.value.map((item) => ({ label: item.vehicleName, value: item.id })),
)

const batterySelectOptions = computed(() =>
  batteryOptions.value.map((item) => ({ label: item.modelName, value: item.id })),
)

const selectAllVehicles = () => {
  formData.vehicleId = formVehicleOptions.value.map((item) => item.id)
}

const clearVehicles = () => {
  formData.vehicleId = []
}

const selectAllBatteries = () => {
  formData.batteryId = batteryOptions.value.map((item) => item.id)
}

const clearBatteries = () => {
  formData.batteryId = []
}

// 适用范围展示：未选 = 全部；1–2 个用顿号连接名称；3 个及以上显示数量，悬浮展示全部名称
const getScopeNames = (ids, options, labelKey) => {
  const list = Array.isArray(ids) ? ids : ids != null ? [ids] : []
  return list
    .map((id) => options.value.find((o) => o.id === id))
    .filter(Boolean)
    .map((item) => item[labelKey])
}

const getScopeText = (names, total) => {
  if (!names.length || names.length === total) return '全部'
  if (names.length <= 2) return names.join('、')
  return `共${names.length}款`
}

const getScopeTooltip = (names, total) =>
  names.length > 2 && names.length !== total ? names.join('、') : ''

const vehicleScopeNames = (ids) => getScopeNames(ids, vehicleOptions, 'vehicleName')

const batteryScopeNames = (ids) => getScopeNames(ids, batteryOptions, 'modelName')

// 商品类型：由运营在表单中选择，决定可配置的车型池 / 电池池
const GOODS_TYPE_MAP = {
  package: { text: '车辆（含电池）', color: 'orange' },
  vehicle: { text: '仅车辆', color: 'blue' },
  battery: { text: '仅电池', color: 'green' },
}

const getGoodsTypeText = (record) => GOODS_TYPE_MAP[record.goodsType]?.text || '-'

const getGoodsTypeColor = (record) => GOODS_TYPE_MAP[record.goodsType]?.color || 'default'

const columns = [
  { title: '商品名称', dataIndex: 'packageName', key: 'packageName', width: 120 },
  { title: '商品类型', key: 'goodsType', width: 130 },
  { title: '商品主图', dataIndex: 'mainImage', key: 'mainImage', width: 80 },
  { title: '商品封面', dataIndex: 'thumbnailImage', key: 'thumbnailImage', width: 80 },
  { title: '适用车型', dataIndex: 'vehicleId', key: 'vehicleId', width: 160 },
  { title: '适用电池', dataIndex: 'batteryId', key: 'batteryId', width: 140 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '排序', dataIndex: 'sort', key: 'sort', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 180 },
  { title: '操作', key: 'action', width: 240, fixed: 'right' },
]

const queryParams = reactive({
  shopId: undefined,
  packageName: '',
  vehicleId: [],
  batteryId: [],
  status: null,
})

const loading = ref(false)
const dataList = ref([...mockData])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 2,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const modalVisible = ref(false)
const isEdit = ref(false)
const formRef = ref()
const fileList = ref([])
const thumbnailFileList = ref([])

// 详情跳转（独立详情页，与车型/电池 model-detail 一致）
const handleView = (record) => {
  router.push({ name: 'car-rental-product-goods-detail', query: { id: record.id } })
}

// 主图上传校验
const beforeUpload = (file) => {
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = (e) => {
    fileList.value = [
      {
        uid: file.uid,
        name: file.name,
        status: 'done',
        url: e.target.result,
      },
    ]
    formData.mainImage = e.target.result
    formRef.value?.clearValidate('mainImage')
  }
  return false
}

const handleRemove = () => {
  fileList.value = []
  formData.mainImage = ''
  formRef.value?.clearValidate('mainImage')
}

// 商品封面上传校验
const beforeThumbnailUpload = (file) => {
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = (e) => {
    thumbnailFileList.value = [
      {
        uid: file.uid,
        name: file.name,
        status: 'done',
        url: e.target.result,
      },
    ]
    formData.thumbnailImage = e.target.result
    formRef.value?.clearValidate('thumbnailImage')
  }
  return false
}

const handleThumbnailRemove = () => {
  thumbnailFileList.value = []
  formData.thumbnailImage = ''
  formRef.value?.clearValidate('thumbnailImage')
}

const formData = reactive({
  id: null,
  shopId: undefined,
  packageName: '',
  goodsType: 'package',
  vehicleId: [],
  batteryId: [],
  sort: 99,
  status: 'ENABLE',
  mainImage: '',
  thumbnailImage: '',
  rentalPeriod: ['hour', 'day', 'week', 'month'],
  pricing: {},
  versions: [],
  remark: '',
})

// 所属门店回显固定值（占位，后续按业务确定归属门店）
const displayShopName = computed(() => {
  const match = shopOptions.find((item) => item.value === formData.shopId)
  return match ? match.label : '雅迪总店（占位）'
})

// 定价方案编辑器（仅定价弹窗使用）
const pricingRef = ref()

const rules = {
  packageName: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { max: 64, message: '商品名称最多64字符', trigger: 'blur' },
  ],
  remark: [{ max: 255, message: '商品简介最多255字符', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
  goodsType: [{ required: true, message: '请选择商品类型', trigger: 'change' }],
  mainImage: [
    {
      required: true,
      validator: (_rule, _value, callback) => {
        if (!formData.mainImage) {
          callback(new Error('请上传商品主图'))
        } else {
          callback()
        }
      },
      trigger: 'change',
    },
  ],
}

const fetchData = async () => {
  loading.value = true
  try {
    // 模拟请求：按所属门店筛选（接入接口后由后端处理）
    let list = [...mockData]
    if (queryParams.shopId) {
      list = list.filter((item) => item.shopId === queryParams.shopId)
    }
    dataList.value = list
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchData()
}

const handleReset = () => {
  queryParams.shopId = undefined
  queryParams.packageName = ''
  queryParams.vehicleId = []
  queryParams.batteryId = []
  queryParams.status = null
  pagination.value.current = 1
  fetchData()
}

const handleAdd = () => {
  isEdit.value = false
  fileList.value = []
  thumbnailFileList.value = []
  Object.assign(formData, {
    id: null,
    shopId: undefined,
    packageName: '',
    goodsType: 'package',
    vehicleId: [],
    batteryId: [],
    // 排序由列表「排序」弹窗统一维护，新增时排到末位
    sort: dataList.value.length + 1,
    status: 'ENABLE',
    mainImage: '',
    thumbnailImage: '',
    rentalPeriod: ['hour', 'day', 'week', 'month'],
    pricing: {},
    versions: [],
    remark: '',
  })
  modalVisible.value = true
}

const handleEdit = (record) => {
  isEdit.value = true
  Object.assign(formData, {
    ...record,
    // 车型/电池兼容旧单值数据，统一转为数组（多选）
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
  })
  // 深拷贝定价方案，取消编辑时不污染列表数据
  formData.rentalPeriod = [...(record.rentalPeriod || [])]
  formData.pricing = normalizePricing(record)
  formData.versions = record.versions ? JSON.parse(JSON.stringify(record.versions)) : []
  // 编辑时回显主图
  if (record.mainImage) {
    fileList.value = [
      {
        uid: '-1',
        name: 'main.png',
        status: 'done',
        url: record.mainImage,
      },
    ]
  } else {
    fileList.value = []
  }
  // 编辑时回显商品封面
  if (record.thumbnailImage) {
    thumbnailFileList.value = [
      {
        uid: '-2',
        name: 'thumbnail.png',
        status: 'done',
        url: record.thumbnailImage,
      },
    ]
  } else {
    thumbnailFileList.value = []
  }
  modalVisible.value = true
}

const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '上架' : '下架'}商品`,
    content: `确定要${newStatus === 'ENABLE' ? '上架' : '下架'}该商品吗？`,
    onOk() {
      const target = dataList.value.find((item) => item.id === record.id)
      if (target) {
        target.status = newStatus
        message.success(`商品已${newStatus === 'ENABLE' ? '上架' : '下架'}`)
      }
    },
  })
}

// 实际保存：仅提交基础信息，定价由「定价」弹窗单独维护
const doSave = () => {
  if (isEdit.value) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = {
        ...formData,
        updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      }
    }
    message.success('编辑成功')
  } else {
    const ids = dataList.value.map((item) => item.id)
    const newId = (ids.length ? Math.max(...ids) : 0) + 1
    dataList.value.push({
      ...formData,
      id: newId,
      createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    })
    message.success('新增成功')
  }
  modalVisible.value = false
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  doSave()
}

// 定价弹窗：只维护租赁方案与计价方式，不改动基础信息
const pricingModalVisible = ref(false)

const pricingData = reactive({
  id: null,
  rentalPeriod: [],
  pricing: {},
  versions: [],
})

const handlePricing = (record) => {
  pricingData.id = record.id
  pricingData.rentalPeriod = [...(record.rentalPeriod || [])]
  pricingData.pricing = normalizePricing(record)
  pricingData.versions = record.versions ? JSON.parse(JSON.stringify(record.versions)) : []
  syncOrders.value = false
  pricingModalVisible.value = true
}

// 同步进行中订单（勾选后保存时二次确认）
const syncOrders = ref(false)
const syncOrderCount = computed(() => getSyncOrderCount(pricingData.id))

// 实际保存定价
const doSavePricing = () => {
  const versions = appendVersion(pricingData.versions, pricingData)
  const index = dataList.value.findIndex((item) => item.id === pricingData.id)
  if (index !== -1) {
    dataList.value[index] = {
      ...dataList.value[index],
      rentalPeriod: [...pricingData.rentalPeriod],
      pricing: JSON.parse(JSON.stringify(pricingData.pricing)),
      versions,
      updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    }
  }
  message.success(
    syncOrders.value
      ? `定价已保存，已同步 ${syncOrderCount.value} 个订单为新定价`
      : '定价已保存',
  )
  pricingModalVisible.value = false
}

const handlePricingOk = async () => {
  if (!(await pricingRef.value?.validate())) return
  // 勾选同步订单需二次确认，确认后才保存并同步订单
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
  pricingModalVisible.value = false
}

/* ── 排序弹窗：商品之间、以及每个商品的定价卡片（分业务模式）拖拽排序 ── */
const sortVisible = ref(false)
const sortGoods = ref([])
const activeSortGoodsId = ref(null)
const sortPricingMode = ref('lease')

const sortDragType = ref('')
const sortDragMode = ref('')
const sortDragIndex = ref(-1)

const activeSortGoods = computed(
  () => sortGoods.value.find((item) => item.id === activeSortGoodsId.value) || null,
)

const sortPricingEntries = (mode) => activeSortGoods.value?.pricing?.[mode]?.entries || []

const handleSort = () => {
  sortGoods.value = dataList.value.map((item) => ({
    id: item.id,
    packageName: item.packageName,
    pricing: normalizePricing(item),
  }))
  activeSortGoodsId.value = sortGoods.value[0]?.id ?? null
  sortPricingMode.value = 'lease'
  resetSortDrag()
  sortVisible.value = true
}

const onSortDragStart = (type, mode, index) => {
  sortDragType.value = type
  sortDragMode.value = mode
  sortDragIndex.value = index
}

const resetSortDrag = () => {
  sortDragType.value = ''
  sortDragMode.value = ''
  sortDragIndex.value = -1
}

const moveItem = (list, from, to) => {
  const [row] = list.splice(from, 1)
  list.splice(to, 0, row)
}

const onSortDrop = (type, mode, index) => {
  const from = sortDragIndex.value
  const matched = sortDragType.value === type && sortDragMode.value === mode
  resetSortDrag()
  if (!matched || from === -1 || from === index) return
  if (type === 'goods') {
    moveItem(sortGoods.value, from, index)
    return
  }
  moveItem(sortPricingEntries(mode), from, index)
}

// 保存：商品顺序即列表顺序（sort 重排为 1..N），定价卡片顺序写回 entries 的 sort
const handleSortOk = () => {
  const pricingById = new Map(sortGoods.value.map((item) => [item.id, item.pricing]))
  dataList.value = sortGoods.value
    .map((item, index) => {
      const record = dataList.value.find((row) => row.id === item.id)
      if (!record) return null
      const pricing = pricingById.get(item.id)
      return {
        ...record,
        sort: index + 1,
        pricing: {
          lease: {
            entries: pricing.lease.entries.map((entry, i) => ({ ...entry, sort: i })),
          },
          rentToOwn: {
            entries: pricing.rentToOwn.entries.map((entry, i) => ({ ...entry, sort: i })),
          },
        },
      }
    })
    .filter(Boolean)
  sortVisible.value = false
  message.success('排序已保存')
}
</script>

<style scoped>
.danger-text {
  color: #ff4d4f;
}
:deep(.ml-1) {
  margin-left: 4px;
}
.upload-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #999;
  line-height: 1.5;
}
.upload-tip p {
  margin: 0;
}

/* 多选下拉顶部：全选 / 清空 */
.select-bulk {
  display: flex;
  gap: 16px;
  padding: 6px 12px;
  border-bottom: 1px solid #f0f0f0;
}

/* 排序弹窗 */
.sort-panel {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.sort-col {
  min-width: 0;
}
.sort-col__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.88);
}
.sort-col__tip {
  font-size: 12px;
  font-weight: 400;
  color: rgba(0, 0, 0, 0.45);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.sort-tabs :deep(.ant-tabs-nav) {
  margin-bottom: 8px;
}
.sort-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 320px;
  overflow-y: auto;
}
.sort-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: 1px solid #ebedf0;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.sort-item:hover {
  border-color: #91caff;
}
.sort-item.is-active {
  border-color: #1677ff;
  box-shadow: 0 0 0 1px rgba(22, 119, 255, 0.15);
}
.sort-item.is-off {
  background: #fafafa;
}
.sort-item.is-dragging {
  opacity: 0.5;
}
.sort-item--price {
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
}
.sort-item__head {
  display: flex;
  align-items: center;
  gap: 8px;
}
.sort-item__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  padding-left: 28px;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
}
.sort-handle {
  color: rgba(0, 0, 0, 0.35);
  cursor: grab;
}
.sort-index {
  width: 20px;
  text-align: center;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
  font-variant-numeric: tabular-nums;
}
.sort-name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.sort-empty {
  padding: 24px 0;
  text-align: center;
  color: rgba(0, 0, 0, 0.45);
}
</style>
