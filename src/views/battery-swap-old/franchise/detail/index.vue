<template>
  <div class="page-detail p-5">
    <a-card :tab-list="tabList" :active-tab-key="activeTab" @tab-change="handleTabChange">
      <a-space v-if="activeTab === 'basic'" direction="vertical" style="width: 100%">
        <a-descriptions title="基础信息">
          <a-descriptions-item label="商家全称">{{ formData.fullName || '-' }}</a-descriptions-item>
          <a-descriptions-item label="商家简称">{{
            formData.shortName || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="联系人">{{
            formData.contactName || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="联系电话">
            {{ formData.contactPhoneCode }} {{ formData.contactPhone || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="计价币种">
            {{ getOptionLabel(currencyOptions, formData.currency) || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="运营地区">
            {{ getRegionNames(formData.region).join('/') || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="换电模式">
            {{ getOptionLabel(swapModeOptions, formData.swapMode) || '-' }}
          </a-descriptions-item>
        </a-descriptions>

        <a-descriptions title="超管信息">
          <a-descriptions-item label="账号">{{ formData.account || '-' }}</a-descriptions-item>
          <a-descriptions-item label="姓名">{{ formData.adminName || '-' }}</a-descriptions-item>
          <a-descriptions-item label="手机号">
            {{ formData.phonePrefix }} {{ formData.phone || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="邮箱">{{ formData.email || '-' }}</a-descriptions-item>
          <a-descriptions-item label="备注" :span="3">{{
            formData.remark || '-'
          }}</a-descriptions-item>
        </a-descriptions>
      </a-space>

      <a-empty v-else-if="activeTab === 'permission'" description="暂无权限配置数据" />

      <!-- 换电柜管理 -->
      <div v-else-if="activeTab === 'cabinet'" class="tab-panel">
        <a-form class="panel-search">
          <a-row :gutter="16">
            <a-col :span="6">
              <a-form-item label="换电柜编号">
                <a-input
                  v-model:value="cabinetQuery.keyword"
                  placeholder="请输入换电柜编号"
                  allow-clear
                  @press-enter="handleCabinetSearch"
                />
              </a-form-item>
            </a-col>
            <a-col>
              <a-space>
                <a-button type="primary" @click="handleCabinetSearch">查询</a-button>
                <a-button @click="handleCabinetReset">重置</a-button>
              </a-space>
            </a-col>
          </a-row>
        </a-form>
        <div class="table-toolbar">
          <a-space>
            <a class="assign-link" @click="handleAssign('cabinet')">分配换电柜</a>
            <a class="assign-link" @click="handleBatchAssign('cabinet')">批量分配</a>
          </a-space>
        </div>
        <a-table
          :columns="cabinetColumns"
          :data-source="cabinetList"
          :loading="cabinetLoading"
          :pagination="cabinetPagination"
          :scroll="{ x: 700 }"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'modelId'">
              {{ getOptionLabel(cabinetModelOptions, record.modelId) }}
            </template>
          </template>
        </a-table>
      </div>

      <!-- 电池管理 -->
      <div v-else-if="activeTab === 'battery'" class="tab-panel">
        <a-form class="panel-search">
          <a-row :gutter="16">
            <a-col :span="6">
              <a-form-item label="电池编号">
                <a-input
                  v-model:value="batteryQuery.keyword"
                  placeholder="请输入电池编号"
                  allow-clear
                  @press-enter="handleBatterySearch"
                />
              </a-form-item>
            </a-col>
            <a-col>
              <a-space>
                <a-button type="primary" @click="handleBatterySearch">查询</a-button>
                <a-button @click="handleBatteryReset">重置</a-button>
              </a-space>
            </a-col>
          </a-row>
        </a-form>
        <div class="table-toolbar">
          <a-space>
            <a class="assign-link" @click="handleAssign('battery')">分配电池</a>
            <a class="assign-link" @click="handleBatchAssign('battery')">批量分配</a>
          </a-space>
        </div>
        <a-table
          :columns="batteryColumns"
          :data-source="batteryList"
          :loading="batteryLoading"
          :pagination="batteryPagination"
          :scroll="{ x: 600 }"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'modelId'">
              {{ getOptionLabel(batteryModelOptions, record.modelId) }}
            </template>
          </template>
        </a-table>
      </div>
    </a-card>

    <!-- 分配弹窗 -->
    <a-modal
      v-model:open="assignVisible"
      :title="assignType === 'cabinet' ? '分配换电柜' : '分配电池'"
      width="900px"
      :confirm-loading="assignLoading"
      @ok="handleAssignOk"
      @cancel="handleAssignCancel"
    >
      <a-form class="panel-search">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="型号">
              <a-select v-model:value="assignQuery.modelId" placeholder="全部型号" allow-clear>
                <a-select-option
                  v-for="item in assignType === 'cabinet'
                    ? cabinetModelOptions
                    : batteryModelOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="10">
            <a-form-item :label="assignType === 'cabinet' ? '换电柜编号' : '电池编号'">
              <a-input
                v-model:value="assignQuery.keyword"
                :placeholder="assignType === 'cabinet' ? '请输入换电柜编号' : '请输入电池编号'"
                allow-clear
                @press-enter="handleAssignSearch"
              />
            </a-form-item>
          </a-col>
          <a-col>
            <a-space>
              <a-button type="primary" @click="handleAssignSearch">查询</a-button>
              <a-button @click="handleAssignReset">重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>

      <a-table
        :columns="assignColumns"
        :data-source="assignList"
        :row-selection="assignRowSelection"
        :row-key="assignRowKey"
        :pagination="assignPagination"
        :scroll="{ x: assignType === 'cabinet' ? 700 : 600 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'modelId'">
            {{
              getOptionLabel(
                assignType === 'cabinet' ? cabinetModelOptions : batteryModelOptions,
                record.modelId,
              )
            }}
          </template>
        </template>
      </a-table>
    </a-modal>

    <!-- 批量分配弹窗 -->
    <a-modal
      v-model:open="batchAssignVisible"
      :title="assignType === 'cabinet' ? '批量分配换电柜' : '批量分配电池'"
      width="500px"
      :confirm-loading="batchAssignLoading"
      @ok="handleBatchAssignOk"
      @cancel="batchAssignVisible = false"
    >
      <a-upload-dragger
        name="file"
        accept=".xlsx,.xls"
        :max-count="1"
        :before-upload="handleBeforeUpload"
        :file-list="fileList"
        @remove="handleRemoveFile"
      >
        <p class="ant-upload-drag-icon">
          <inbox-outlined />
        </p>
        <p class="ant-upload-text">点击或拖拽文件到此处上传</p>
      </a-upload-dragger>
      <p class="import-tip">
        注：请根据模板上传excel格式的文件，<a @click="handleDownloadTemplate">下载模板</a>。
      </p>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import { InboxOutlined } from '@ant-design/icons-vue'
import {
  franchiseList,
  franchiseCabinetList,
  franchiseBatteryList,
  cabinetDeviceList,
  batteryDeviceList,
  cabinetModelOptions,
  batteryModelOptions,
  currencyOptions,
  swapModeOptions,
  getRegionNames,
} from '../../mock.js'

const route = useRoute()

const getOptionLabel = (options, value) => {
  const target = options.find((item) => item.value === value)
  return target ? target.label : '-'
}

const tabList = [
  { key: 'basic', tab: '基本信息' },
  { key: 'permission', tab: '权限配置' },
  { key: 'cabinet', tab: '换电柜管理' },
  { key: 'battery', tab: '电池管理' },
]

const activeTab = ref('basic')

const handleTabChange = (key) => {
  activeTab.value = key
  if (key === 'cabinet') fetchCabinetData()
  if (key === 'battery') fetchBatteryData()
}

// TODO: 接口接入 - 加盟商详情
const currentFranchiseId = ref(null)
const formData = reactive({
  shortName: '',
  fullName: '',
  contactName: '',
  contactPhoneCode: '+62',
  contactPhone: '',
  currency: undefined,
  region: undefined,
  swapMode: 'rental',
  account: '',
  adminName: '',
  phonePrefix: '+62',
  phone: '',
  email: '',
  remark: '',
})

const fetchDetail = () => {
  // 模拟请求：按列表传入的 id 取详情，未命中时取第一条
  const id = Number(route.query.id)
  const detail = franchiseList.find((item) => item.id === id) || franchiseList[0]
  if (!detail) return
  currentFranchiseId.value = detail.id
  Object.assign(formData, {
    shortName: detail.shortName,
    fullName: detail.fullName,
    contactName: detail.contactName,
    contactPhoneCode: detail.contactPhoneCode,
    contactPhone: detail.contactPhone,
    currency: detail.currency,
    region: detail.region,
    swapMode: detail.swapMode,
    account: detail.account,
    adminName: detail.adminName,
    phonePrefix: detail.phonePrefix,
    phone: detail.phone,
    email: detail.email,
    remark: detail.remark,
  })
}

// === 换电柜管理 ===
const cabinetQuery = reactive({ keyword: '' })
const cabinetLoading = ref(false)
const cabinetAllList = ref(franchiseCabinetList)
const cabinetList = ref([])

const cabinetPagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const cabinetColumns = [
  { title: '换电柜编号', dataIndex: 'code', key: 'code', width: 220 },
  { title: '硬件编号', dataIndex: 'deviceId', key: 'deviceId', width: 240 },
  { title: '型号', key: 'modelId', width: 200 },
]

const fetchCabinetData = () => {
  cabinetLoading.value = true
  try {
    // 模拟请求：按加盟商与关键字过滤
    const keyword = cabinetQuery.keyword.trim()
    cabinetList.value = cabinetAllList.value.filter(
      (item) =>
        item.franchiseId === currentFranchiseId.value &&
        (!keyword || item.code.includes(keyword) || String(item.deviceId).includes(keyword)),
    )
    cabinetPagination.value.total = cabinetList.value.length
  } finally {
    cabinetLoading.value = false
  }
}

const handleCabinetSearch = () => {
  cabinetPagination.value.current = 1
  fetchCabinetData()
}

const handleCabinetReset = () => {
  cabinetQuery.keyword = ''
  cabinetPagination.value.current = 1
  fetchCabinetData()
}

// === 电池管理 ===
const batteryQuery = reactive({ keyword: '' })
const batteryLoading = ref(false)
const batteryAllList = ref(franchiseBatteryList)
const batteryList = ref([])

const batteryPagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const batteryColumns = [
  { title: '电池编号', dataIndex: 'code', key: 'code', width: 200 },
  { title: '硬件编号', dataIndex: 'deviceId', key: 'deviceId', width: 200 },
  { title: '型号', key: 'modelId', width: 200 },
]

const fetchBatteryData = () => {
  batteryLoading.value = true
  try {
    // 模拟请求：按加盟商与关键字过滤
    const keyword = batteryQuery.keyword.trim()
    batteryList.value = batteryAllList.value.filter(
      (item) =>
        item.franchiseId === currentFranchiseId.value && (!keyword || item.code.includes(keyword)),
    )
    batteryPagination.value.total = batteryList.value.length
  } finally {
    batteryLoading.value = false
  }
}

const handleBatterySearch = () => {
  batteryPagination.value.current = 1
  fetchBatteryData()
}

const handleBatteryReset = () => {
  batteryQuery.keyword = ''
  batteryPagination.value.current = 1
  fetchBatteryData()
}

// === 分配设备 ===
const assignVisible = ref(false)
const assignType = ref('cabinet')
const assignLoading = ref(false)
const assignSelectedKeys = ref([])

const assignColumns = computed(() =>
  assignType.value === 'cabinet'
    ? [
        { title: '换电柜编号', dataIndex: 'code', key: 'code', width: 220 },
        { title: '硬件编号', dataIndex: 'deviceId', key: 'deviceId', width: 240 },
        { title: '型号', key: 'modelId', width: 200 },
      ]
    : [
        { title: '电池编号', dataIndex: 'code', key: 'code', width: 200 },
        { title: '硬件编号', dataIndex: 'deviceId', key: 'deviceId', width: 200 },
        { title: '型号', key: 'modelId', width: 200 },
      ],
)

// 弹窗内搜索条件与分页
const assignQuery = reactive({ modelId: undefined, keyword: '' })
const assignList = ref([])

const assignPagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

// 可分配设备：设备池中尚未分配给当前加盟商的设备
const getAssignPool = () => {
  if (assignType.value === 'cabinet') {
    const assigned = cabinetAllList.value
      .filter((item) => item.franchiseId === currentFranchiseId.value)
      .map((item) => item.deviceId)
    return cabinetDeviceList.filter((item) => !assigned.includes(item.deviceId))
  }
  const assigned = batteryAllList.value
    .filter((item) => item.franchiseId === currentFranchiseId.value)
    .map((item) => item.code)
  return batteryDeviceList.filter((item) => !assigned.includes(item.code))
}

const fetchAssignData = () => {
  // 模拟请求：按型号与关键字过滤后分页
  const keyword = assignQuery.keyword.trim()
  const filtered = getAssignPool().filter((item) => {
    if (assignQuery.modelId !== undefined && item.modelId !== assignQuery.modelId) return false
    if (!keyword) return true
    if (assignType.value === 'cabinet') {
      return (
        item.code.includes(keyword) ||
        String(item.deviceId).includes(keyword) ||
        item.name.includes(keyword)
      )
    }
    return item.code.includes(keyword) || String(item.deviceId).includes(keyword)
  })
  assignPagination.value.total = filtered.length
  const { current, pageSize } = assignPagination.value
  assignList.value = filtered.slice((current - 1) * pageSize, current * pageSize)
}

const handleAssignSearch = () => {
  assignPagination.value.current = 1
  fetchAssignData()
}

const handleAssignReset = () => {
  assignQuery.modelId = undefined
  assignQuery.keyword = ''
  assignPagination.value.current = 1
  fetchAssignData()
}

const assignRowSelection = computed(() => ({
  selectedRowKeys: assignSelectedKeys.value,
  onChange: (keys) => {
    assignSelectedKeys.value = keys
  },
}))

// 选择表格需指定 row-key，否则 mock 数据无 key 字段会导致选中态异常
const assignRowKey = computed(() => (assignType.value === 'cabinet' ? 'deviceId' : 'code'))

const handleAssign = (type) => {
  assignType.value = type
  assignSelectedKeys.value = []
  assignQuery.modelId = undefined
  assignQuery.keyword = ''
  assignPagination.value.current = 1
  assignVisible.value = true
  fetchAssignData()
}

const handleAssignCancel = () => {
  assignVisible.value = false
}

// === 批量分配 ===
const batchAssignVisible = ref(false)
const batchAssignLoading = ref(false)
const fileList = ref([])

const handleBatchAssign = (type) => {
  assignType.value = type
  fileList.value = []
  batchAssignVisible.value = true
}

const handleBeforeUpload = (file) => {
  fileList.value = [file]
  return false
}

const handleRemoveFile = () => {
  fileList.value = []
}

const handleDownloadTemplate = () => {
  message.info('下载模板')
}

const handleBatchAssignOk = async () => {
  if (!fileList.value.length) {
    message.warning('请先选择文件')
    return
  }
  batchAssignLoading.value = true
  try {
    // 模拟请求
    message.success('批量分配成功')
    batchAssignVisible.value = false
    fetchCabinetData()
    fetchBatteryData()
  } finally {
    batchAssignLoading.value = false
  }
}

const handleAssignOk = async () => {
  if (!assignSelectedKeys.value.length) {
    message.warning(`请选择要分配的${assignType.value === 'cabinet' ? '换电柜' : '电池'}`)
    return
  }
  assignLoading.value = true
  try {
    // 模拟请求
    const allocateTime = '2026-09-24 10:00:00'
    if (assignType.value === 'cabinet') {
      assignSelectedKeys.value.forEach((deviceId) => {
        const device = cabinetDeviceList.find((item) => item.deviceId === deviceId)
        cabinetAllList.value.push({
          id: Date.now(),
          franchiseId: currentFranchiseId.value,
          name: device.name,
          modelId: device.modelId,
          code: device.code,
          deviceId: device.deviceId,
          allocateTime,
        })
      })
    } else {
      assignSelectedKeys.value.forEach((code) => {
        const device = batteryDeviceList.find((item) => item.code === code)
        batteryAllList.value.push({
          id: Date.now(),
          franchiseId: currentFranchiseId.value,
          factoryId: device.factoryId,
          code: device.code,
          deviceId: device.deviceId,
          modelId: device.modelId,
          allocateTime,
        })
      })
    }
    message.success('分配成功')
    assignVisible.value = false
    fetchCabinetData()
    fetchBatteryData()
  } finally {
    assignLoading.value = false
  }
}

onMounted(() => {
  fetchDetail()
})
</script>

<style scoped>
/* 设备管理 tab 面板 */
.tab-panel {
  padding-top: 4px;
}

.panel-search :deep(.ant-form-item) {
  margin-bottom: 16px;
}

/* 表格工具行：分配按钮置于表格上方右侧 */
.table-toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 12px;
}

.assign-link {
  font-size: 14px;
}

/* 弹窗表格标题 */
.table-panel-title {
  font-weight: 600;
}

/* 批量分配上传提示 */
.import-tip {
  margin-top: 12px;
  margin-bottom: 0;
  color: rgba(0, 0, 0, 0.45);
}
</style>
