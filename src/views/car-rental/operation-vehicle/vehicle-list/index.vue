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
                allow-clear
                @change="handleShopChange"
              >
                <a-select-option v-for="item in shopOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="车型">
              <a-select v-model:value="queryParams.modelId" placeholder="请选择" allow-clear>
                <a-select-option
                  v-for="item in searchModelOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="车架号">
              <a-input v-model:value="queryParams.vin" placeholder="请输入" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="车牌号">
              <a-input v-model:value="queryParams.plateNo" placeholder="请输入" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="中控编号">
              <a-input v-model:value="queryParams.controllerNo" placeholder="请输入" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="在线状态">
              <a-select v-model:value="queryParams.onlineStatus" placeholder="请选择" allow-clear>
                <a-select-option :value="1">在线</a-select-option>
                <a-select-option :value="0">离线</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="运营状态">
              <a-select
                v-model:value="queryParams.operationStatus"
                placeholder="请选择"
                allow-clear
              >
                <a-select-option :value="0">空闲</a-select-option>
                <a-select-option :value="1">占用中</a-select-option>
                <a-select-option :value="2">租用中</a-select-option>
                <a-select-option :value="3">已买断</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="电机锁状态">
              <a-select
                v-model:value="queryParams.motorStatus"
                placeholder="请选择"
                allow-clear
              >
                <a-select-option :value="0">未锁</a-select-option>
                <a-select-option :value="1">已锁</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="最后信号时间">
              <a-range-picker v-model:value="queryParams.lastSignalTime" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="最后定位时间">
              <a-range-picker v-model:value="queryParams.lastLocationTime" style="width: 100%" />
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

    <a-card title="车辆列表">
      <template #extra>
        <a-space>
          <a-dropdown>
            <a-button type="primary"> 新增车辆 </a-button>
            <template #overlay>
              <a-menu @click="handleAddMenuClick">
                <a-menu-item key="add">新增车辆</a-menu-item>
                <a-menu-item key="batch">批量导入</a-menu-item>
                <a-menu-item key="template">下载导入模板</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
          <a-button type="primary"> 批量编辑 </a-button>
          <a-button type="primary" @click="handleExport">车辆导出</a-button>
          <a-button type="primary" @click="handleDownloadReport">下载车辆报表</a-button>
        </a-space>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'controllerNo'">
            {{ record.controllerNo || '-' }}
          </template>
          <template v-else-if="column.key === 'color'">
            {{ record.color || '-' }}
          </template>
          <template v-else-if="column.key === 'plateNo'">
            {{ record.plateNo || '-' }}
          </template>
          <template v-else-if="column.key === 'lastSignalTime'">
            {{ record.lastSignalTime || '-' }}
          </template>
          <template v-else-if="column.key === 'onlineStatus'">
            <a-tag :color="onlineStatusColor[record.onlineStatus]">
              {{ record.onlineStatus === 1 ? '在线' : '离线' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'boundUser'">
            <template v-if="record.boundUser && record.boundUser !== '-'">
              <div>
                <a class="contact-link" @click="goUserDetail(record)">{{ record.boundUser }}</a>
              </div>
              <div>
                <a class="contact-link" @click="goUserDetail(record)">
                  {{ record.userPhone || '-' }}
                </a>
              </div>
              <div>
                <a class="contact-link" @click="goUserDetail(record)">
                  {{ record.userEmail || '-' }}
                </a>
              </div>
            </template>
            <template v-else>-</template>
          </template>
          <template v-else-if="column.key === 'operationStatus'">
            <a-tag :color="operationStatusColor[record.operationStatus]">
              {{ record.operationStatusText }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'motorStatus'">
            <a-tag :color="record.motorStatus === 1 ? 'red' : 'green'">
              {{ record.motorStatusText }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <!-- 更换门店、删除：仅空闲状态（operationStatus=0）可操作 -->
              <a v-if="record.operationStatus === 0" @click="handleChangeShop(record)">更换门店</a>
              <a
                v-if="record.operationStatus === 0"
                :style="{ color: '#f5222d' }"
                @click="handleDelete(record)"
              >
                删除
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="formData.id ? '编辑车辆' : '新增车辆'"
      width="600px"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item label="门店">
          <div>{{ formData.shopName || '-' }}</div>
        </a-form-item>
        <a-form-item label="车型" name="modelId">
          <a-select v-model:value="formData.modelId" placeholder="请选择">
            <a-select-option
              v-for="item in formModelOptions"
              :key="item.value"
              :value="item.value"
            >
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <template v-if="formData.id">
          <a-form-item label="车架号">
            <div>{{ formData.vin || '-' }}</div>
          </a-form-item>
        </template>
        <template v-else>
          <a-form-item label="车架号" name="vin">
            <a-input v-model:value="formData.vin" placeholder="请输入" :maxlength="17" />
          </a-form-item>
        </template>
        <a-form-item
          v-if="selectedModelProtocol === 'TCP'"
          label="中控编号"
          name="controllerNo"
          :required="selectedModelProtocol === 'TCP'"
        >
          <a-input
            v-model:value="formData.controllerNo"
            placeholder="请输入"
            :maxlength="15"
          />
        </a-form-item>
        <a-form-item label="车牌号">
          <a-input
            v-model:value="formData.plateNo"
            placeholder="请输入车牌号"
            :maxlength="64"
            show-count
            allow-clear
          />
        </a-form-item>
        <a-form-item label="颜色">
          <a-input
            v-model:value="formData.color"
            placeholder="请输入颜色"
            :maxlength="64"
            show-count
            allow-clear
          />
        </a-form-item>
        <a-form-item label="电机编号">
          <a-input
            v-model:value="formData.motorNo"
            placeholder="请输入电机编号"
            :maxlength="64"
            show-count
            allow-clear
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 更换门店弹窗 -->
    <a-modal
      v-model:open="shopModalVisible"
      title="更换门店"
      width="600px"
      @ok="handleShopModalOk"
      @cancel="handleShopModalCancel"
    >
      <a-form
        ref="shopFormRef"
        :model="shopFormData"
        :rules="shopRules"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item label="车架号">
          <div>{{ shopFormData.vin || '-' }}</div>
        </a-form-item>
        <a-form-item label="所属门店" name="shopId">
          <a-select v-model:value="shopFormData.shopId" placeholder="请选择">
            <a-select-option v-for="item in shopOptions" :key="item.value" :value="item.value">
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>

  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import { syncVehicleFromInsurance, syncVehicleToInsurance } from '../../insurance/mock'

// 车型中控类型映射（实际应从接口获取）
const modelProtocolMap = {
  1: 'HTTP',
  2: 'TCP',
}

// 车型 id → 名称映射
const modelNameMap = {
  1: '电动两轮-标准版',
  2: '电动两轮-高配版',
}

// 搜索：所属门店选项
const shopOptions = [
  { label: '雅迪总店', value: '1' },
  { label: '雅迪代理商A', value: '2' },
  { label: '雅迪门店B', value: '3' },
]

// 门店 id → 名称映射（更换门店复用）
const shopNameMap = {
  1: '雅迪总店',
  2: '雅迪代理商A',
  3: '雅迪门店B',
}

// 门店 → 所属代理商（实际应从接口获取）
const shopAgentMap = {
  1: '1',
  2: '1',
  3: '1',
}

// 代理商 → 车型选项（车型主数据归属代理商）
const agentModelMap = {
  1: [
    { label: '电动两轮-标准版', value: '1' },
    { label: '电动两轮-高配版', value: '2' },
  ],
}

// 搜索：当前门店所属代理商下的可选车型
const searchModelOptions = ref([])

const handleShopChange = (val) => {
  queryParams.modelId = undefined
  searchModelOptions.value = val ? agentModelMap[shopAgentMap[val]] || [] : []
}

const queryParams = reactive({
  shopId: undefined,
  modelId: undefined,
  vin: '',
  plateNo: '',
  controllerNo: '',
  onlineStatus: undefined,
  operationStatus: undefined,
  motorStatus: undefined,
  lastSignalTime: null,
  lastLocationTime: null,
})

// 运营状态：0-空闲 1-占用中 2-租用中 3-已买断
const operationStatusColor = {
  0: 'green',
  1: 'blue',
  2: 'red',
  3: 'default',
}

// 在线状态：0-离线 1-在线
const onlineStatusColor = {
  0: 'red',
  1: 'green',
}

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const formRef = ref(null)
const router = useRouter()

// 跳转用户详情
const goUserDetail = (record) => {
  router.push({ name: 'car-rental-user-detail', query: { account: record.boundUser } })
}

const modalVisible = ref(false)

const handleDetail = (record) => {
  router.push({ name: 'car-rental-device-vehicle-detail', params: { id: record.id } })
}

const formData = reactive({
  id: null,
  shopName: '',
  modelId: undefined,
  vin: '',
  plateNo: '',
  color: '',
  motorNo: '',
  controllerNo: '',
})

// 当前选中车型的中控类型
const selectedModelProtocol = computed(() => {
  if (!formData.modelId) return undefined
  return modelProtocolMap[formData.modelId]
})

const formRules = computed(() => ({
  modelId: [{ required: true, message: '请选择车型', trigger: 'change' }],
  vin: [{ required: true, message: '请输入车架号', trigger: 'blur' }],
  controllerNo:
    selectedModelProtocol.value === 'TCP'
      ? [{ required: true, message: '请输入中控编号', trigger: 'blur' }]
      : [],
}))

const loading = ref(false)
const dataList = ref([
  {
    id: 1,
    shopId: '1',
    shopName: '雅迪总店',
    modelId: '1',
    modelName: '电动两轮-标准版',
    vin: 'L12345678901234567',
    plateNo: 'B 1234 XYZ',
    color: '极光绿',
    motorNo: 'DJ-2026-0001',
    controllerNo: '',
    onlineStatus: 1,
    boundUser: 'user001',
    userPhone: '+86 13571893628',
    userEmail: 'user001@example.com',
    operationStatus: 2,
    operationStatusText: '租用中',
    motorStatus: 0,
    motorStatusText: '未锁',
    lastSignalTime: '2026-08-04 09:20:00',
    lastLocationTime: '2026-08-04 09:15:30',
    createTime: '2026-08-01 10:30:00',
    updateTime: '2026-08-10 16:20:00',
  },
  {
    id: 2,
    shopId: '2',
    shopName: '雅迪代理商A',
    modelId: '2',
    modelName: '电动两轮-高配版',
    vin: 'L98765432109876543',
    plateNo: 'B 5678 ABC',
    color: '曜石黑',
    motorNo: 'DJ-2026-0002',
    controllerNo: 'KZ-2026-0012',
    onlineStatus: 0,
    boundUser: '-',
    userPhone: '',
    userEmail: '',
    operationStatus: 2,
    operationStatusText: '租用中',
    motorStatus: 1,
    motorStatusText: '已锁',
    lastSignalTime: '2026-08-03 18:50:00',
    lastLocationTime: '2026-08-03 18:42:11',
    createTime: '2026-08-02 14:20:00',
    updateTime: '2026-08-12 09:45:00',
  },
  {
    id: 3,
    shopId: '3',
    shopName: '雅迪门店B',
    modelId: '1',
    modelName: '电动两轮-标准版',
    vin: 'L55556666777788889',
    plateNo: 'D 9012 XYZ',
    color: '曜石黑',
    motorNo: 'DJ-2026-0003',
    controllerNo: '',
    onlineStatus: 1,
    boundUser: 'user002',
    userPhone: '+86 13800001111',
    userEmail: '359878734@qq.com',
    operationStatus: 1,
    operationStatusText: '占用中',
    motorStatus: 0,
    motorStatusText: '未锁',
    lastSignalTime: '2026-08-04 08:00:00',
    lastLocationTime: '2026-08-04 07:50:05',
    createTime: '2026-08-03 09:10:00',
    updateTime: '2026-08-15 11:30:00',
  },
  {
    id: 4,
    shopId: '1',
    shopName: '雅迪总店',
    modelId: '1',
    modelName: '电动两轮-标准版',
    vin: 'L11112222333344445',
    plateNo: 'B 3456 GHI',
    color: '珍珠白',
    motorNo: 'DJ-2026-0004B',
    controllerNo: 'KZ-2026-0033',
    onlineStatus: 1,
    boundUser: '-',
    userPhone: '',
    userEmail: '',
    operationStatus: 0,
    operationStatusText: '空闲',
    motorStatus: 0,
    motorStatusText: '未锁',
    lastSignalTime: '2026-08-04 10:05:00',
    lastLocationTime: '2026-08-04 10:02:18',
    createTime: '2026-08-04 08:00:00',
    updateTime: '2026-08-18 14:05:00',
  },
  {
    id: 5,
    shopId: '2',
    shopName: '雅迪代理商A',
    modelId: '2',
    modelName: '电动两轮-高配版',
    vin: 'L66667777888899990',
    plateNo: 'B 7899 XYZ',
    color: '极光绿',
    motorNo: 'DJ-2026-0005',
    controllerNo: 'KZ-2026-0045',
    onlineStatus: 0,
    boundUser: 'user004',
    userPhone: '+86 13700002222',
    userEmail: 'user004@example.com',
    operationStatus: 3,
    operationStatusText: '已买断',
    motorStatus: 0,
    motorStatusText: '未锁',
    lastSignalTime: '2026-07-20 16:35:00',
    lastLocationTime: '2026-07-20 16:30:12',
    createTime: '2026-03-12 11:00:00',
    updateTime: '2026-08-20 10:15:00',
  },
])

const columns = [
  { title: '所属门店', dataIndex: 'shopName', key: 'shopName', width: 160 },
  { title: '车型', dataIndex: 'modelName', key: 'modelName', width: 160 },
  { title: '车架号', dataIndex: 'vin', key: 'vin', width: 200 },
  { title: '中控编号', dataIndex: 'controllerNo', key: 'controllerNo', width: 140 },
  { title: '车牌号', dataIndex: 'plateNo', key: 'plateNo', width: 140 },
  { title: '颜色', dataIndex: 'color', key: 'color', width: 100 },
  { title: '关联用户', dataIndex: 'boundUser', key: 'boundUser', width: 140 },
  { title: '在线状态', dataIndex: 'onlineStatus', key: 'onlineStatus', width: 100 },
  { title: '运营状态', dataIndex: 'operationStatusText', key: 'operationStatus', width: 100 },
  { title: '电机锁状态', dataIndex: 'motorStatusText', key: 'motorStatus', width: 100 },
  { title: '最后信号时间', dataIndex: 'lastSignalTime', key: 'lastSignalTime', width: 180 },
  { title: '最后定位时间', dataIndex: 'lastLocationTime', key: 'lastLocationTime', width: 180 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 180 },
  { title: '操作', key: 'action', width: 220, fixed: 'right' },
]

const defaultForm = () => ({
  id: null,
  shopId: null,
  shopName: '',
  modelId: undefined,
  vin: '',
  plateNo: '',
  color: '',
  motorNo: '',
  controllerNo: '',
})

// 表单：当前门店所属代理商下的可选车型（新增时默认取雅迪代理商A）
const formModelOptions = computed(() => {
  const agentId = shopAgentMap[formData.shopId] || '1'
  return agentModelMap[agentId] || []
})

// 切换车型时清空中控编号
watch(
  () => formData.modelId,
  () => {
    formData.controllerNo = ''
  },
)

const handleEdit = (record) => {
  Object.assign(formData, defaultForm(), {
    id: record.id,
    shopId: record.shopId,
    shopName: record.shopName,
    modelId: record.modelId,
    vin: record.vin,
    plateNo: record.plateNo || '',
    color: record.color || '',
    motorNo: record.motorNo || '',
    controllerNo: record.controllerNo,
  })
  modalVisible.value = true
}

const handleDelete = (record) => {
  Modal.confirm({
    title: '删除车辆',
    content: '确定要删除该车辆吗？',
    okText: '确定',
    cancelText: '取消',
    onOk() {
      dataList.value = dataList.value.filter((item) => item.id !== record.id)
      message.success('删除成功')
    },
  })
}

const handleAdd = () => {
  Object.assign(formData, defaultForm())
  modalVisible.value = true
}

const handleAddMenuClick = ({ key }) => {
  if (key === 'add') {
    handleAdd()
  } else if (key === 'batch') {
    message.info('批量导入功能开发中')
  } else if (key === 'template') {
    message.info('下载导入模板功能开发中')
  }
}

// 车辆导出 / 下载车辆报表（原型占位）
const handleExport = () => {
  message.info('车辆导出功能开发中')
}

const handleDownloadReport = () => {
  message.info('下载车辆报表功能开发中')
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  const submitData = {
    ...formData,
    modelName: modelNameMap[formData.modelId] || '',
  }
  if (formData.id) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = { ...dataList.value[index], ...submitData }
    }
    syncVehicleToInsurance({
      vin: formData.vin,
      plateNo: formData.plateNo,
      color: formData.color,
      motorNo: formData.motorNo,
    })
    message.success('编辑成功')
  } else {
    dataList.value.push({ ...submitData, id: Date.now() })
    message.success('新增成功')
  }
  modalVisible.value = false
}

const handleModalCancel = () => {
  Object.assign(formData, defaultForm())
  modalVisible.value = false
}

// 更换门店：弹窗选择新门店，直接更新该车辆归属门店
const shopModalVisible = ref(false)
const shopFormRef = ref()
const shopFormData = reactive({ id: null, vin: '', shopId: undefined })
const shopRules = {
  shopId: [{ required: true, message: '请选择所属门店', trigger: 'change' }],
}

// 更换门店：仅空闲状态（operationStatus=0）的车辆允许操作
const handleChangeShop = (record) => {
  if (record.operationStatus !== 0) {
    message.warning('请先将车辆置为空闲状态后再更换门店')
    return
  }
  Object.assign(shopFormData, {
    id: record.id,
    vin: record.vin,
    shopId: record.shopId,
  })
  shopModalVisible.value = true
}

const handleShopModalOk = async () => {
  try {
    await shopFormRef.value.validate()
  } catch {
    return
  }
  const index = dataList.value.findIndex((item) => item.id === shopFormData.id)
  if (index !== -1) {
    dataList.value[index] = {
      ...dataList.value[index],
      shopId: shopFormData.shopId,
      shopName: shopNameMap[shopFormData.shopId] || '',
    }
  }
  message.success('门店已更换')
  shopModalVisible.value = false
}

const handleShopModalCancel = () => {
  shopModalVisible.value = false
  shopFormRef.value?.resetFields()
}

const fetchData = async () => {
  loading.value = true
  try {
    dataList.value.forEach((item) => syncVehicleFromInsurance(item))
    pagination.value.total = dataList.value.length
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchData()
}

const handleReset = () => {
  Object.assign(queryParams, {
    shopId: undefined,
    modelId: undefined,
    vin: '',
    plateNo: '',
    controllerNo: '',
    onlineStatus: undefined,
    operationStatus: undefined,
    motorStatus: undefined,
    lastSignalTime: null,
    lastLocationTime: null,
  })
  searchModelOptions.value = []
  handleSearch()
}

fetchData()
</script>

<style scoped>
.contact-link {
  display: block;
  color: #1677ff;
  font-size: 12px;
  line-height: 20px;
}
</style>
