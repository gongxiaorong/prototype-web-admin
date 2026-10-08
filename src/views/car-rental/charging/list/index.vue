<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-select v-model:value="queryParams.shopId" placeholder="请选择" allow-clear>
                <a-select-option v-for="item in shopOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="设备编号">
              <a-input
                v-model:value="queryParams.deviceNo"
                :maxlength="64"
                placeholder="请输入"
                allow-clear
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="启用状态">
              <a-select v-model:value="queryParams.status" placeholder="请选择" allow-clear>
                <a-select-option value="ENABLE">启用</a-select-option>
                <a-select-option value="DISABLE">禁用</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="使用状态">
              <a-select v-model:value="queryParams.usageStatus" placeholder="请选择" allow-clear>
                <a-select-option :value="0">空闲</a-select-option>
                <a-select-option :value="1">充电中</a-select-option>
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

    <a-card title="充电设备">
      <template #extra>
        <a-dropdown>
          <a-button type="primary"> 新增设备 </a-button>
          <template #overlay>
            <a-menu @click="handleAddMenuClick">
              <a-menu-item key="add">新增设备</a-menu-item>
              <a-menu-item key="batch">批量导入</a-menu-item>
              <a-menu-item key="template">下载导入模板</a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'price'">
            {{ record.price == null ? '-' : `${getCurrencySymbol()} ${record.price} / 分钟` }}
          </template>
          <template v-else-if="column.key === 'maxDuration'">
            {{ record.maxDuration == null ? '-' : `${record.maxDuration} 分钟` }}
          </template>
          <template v-else-if="column.key === 'address'">
            {{ record.address || '-' }}
          </template>
          <template v-else-if="column.key === 'usageStatus'">
            <a-tag :color="usageStatusColor[record.usageStatus]">
              {{ record.usageStatus === 1 ? '充电中' : '空闲' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleConfig(record)">定价</a>
              <!-- 更换门店：仅禁用状态可操作 -->
              <a @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
              <a v-if="record.status === 'DISABLE'" @click="handleChangeShop(record)">更换门店</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 定价弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      title="定价"
      width="600px"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        :label-col="{ span: 7 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item label="设备编号">
          <span>{{ formData.deviceNo || '-' }}</span>
        </a-form-item>
        <a-form-item label="单价" name="price">
          <a-input-number
            v-model:value="formData.price"
            style="width: 100%"
            :min="0"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :addon-after="'分钟'"
            :controls="false"
            placeholder="请输入"
          />
        </a-form-item>
        <a-form-item label="最大充电时长" name="maxDuration">
          <a-input-number
            v-model:value="formData.maxDuration"
            style="width: 100%"
            :min="1"
            :precision="0"
            :addon-after="'分钟'"
            :controls="false"
            placeholder="请输入"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 更换门店弹窗：仅禁用状态的设备可操作 -->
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
        :label-col="{ span: 7 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item label="设备编号">
          <span>{{ shopFormData.deviceNo || '-' }}</span>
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

    <!-- 新增/编辑设备弹窗 -->
    <a-modal
      v-model:open="deviceModalVisible"
      :title="deviceFormData.id ? '编辑设备' : '新增设备'"
      width="600px"
      @ok="handleDeviceModalOk"
      @cancel="handleDeviceModalCancel"
    >
      <a-form
        ref="deviceFormRef"
        :model="deviceFormData"
        :rules="deviceRules"
        :label-col="{ span: 7 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item label="设备编号" name="deviceNo">
          <a-input
            v-model:value="deviceFormData.deviceNo"
            :maxlength="64"
            placeholder="请输入设备编号"
          />
        </a-form-item>
        <a-form-item label="设备地址" name="address">
          <div class="address-field">
            <a-input
              v-model:value="deviceFormData.address"
              :maxlength="128"
              placeholder="请选择地址"
            />
            <a class="address-field__locate" @click="handleLocate">
              <environment-outlined />
              定位
            </a>
          </div>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { EnvironmentOutlined } from '@ant-design/icons-vue'
import dayjs from '@/utils/dayjs'
import { getCurrencySymbol } from '@/utils/utils'

// 搜索：所属门店选项
const shopOptions = [
  { label: '雅迪总店', value: '1' },
  { label: '雅迪代理商A', value: '2' },
  { label: '雅迪门店B', value: '3' },
]

// 使用状态：0-空闲 1-充电中
const usageStatusColor = {
  0: 'default',
  1: 'blue',
}

const columns = [
  { title: '设备编号', dataIndex: 'deviceNo', key: 'deviceNo', width: 140 },
  { title: '设备地址', dataIndex: 'address', key: 'address', width: 240 },
  { title: '单价', dataIndex: 'price', key: 'price', width: 160 },
  { title: '最大充电时长', dataIndex: 'maxDuration', key: 'maxDuration', width: 180 },
  { title: '启用状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '使用状态', dataIndex: 'usageStatus', key: 'usageStatus', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', fixed: 'right', width: 200 },
]

const queryParams = reactive({
  shopId: undefined,
  deviceNo: '',
  status: undefined,
  usageStatus: undefined,
})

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

const loading = ref(false)
const dataList = ref([])

// 充电设备全量数据（模拟，前端筛选）
const allData = [
  {
    id: 1,
    deviceNo: 'CD-0001',
    shopId: '1',
    shopName: '雅迪总店',
    address: 'Jl. Sudirman No.1, Jakarta Pusat',
    usageStatus: 1,
    status: 'ENABLE',
    price: 500,
    maxDuration: 240,
    createTime: '2026-09-01 10:12:00',
  },
  {
    id: 2,
    deviceNo: 'CD-0002',
    shopId: '2',
    shopName: '雅迪代理商A',
    address: 'Jl. Gatot Subroto No.10, Jakarta Selatan',
    usageStatus: 0,
    status: 'DISABLE',
    price: 300,
    maxDuration: 180,
    createTime: '2026-09-03 14:30:00',
  },
]

const fetchData = () => {
  loading.value = true
  try {
    let list = allData.slice()
    if (queryParams.shopId) list = list.filter((i) => i.shopId === queryParams.shopId)
    if (queryParams.deviceNo) list = list.filter((i) => i.deviceNo.includes(queryParams.deviceNo))
    if (queryParams.status) list = list.filter((i) => i.status === queryParams.status)
    if (queryParams.usageStatus !== undefined)
      list = list.filter((i) => i.usageStatus === queryParams.usageStatus)
    dataList.value = list
    pagination.value.total = list.length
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
    deviceNo: '',
    status: undefined,
    usageStatus: undefined,
  })
  handleSearch()
}

const modalVisible = ref(false)
const formRef = ref()
const formData = reactive({
  id: null,
  deviceNo: '',
  price: 245,
  maxDuration: 30,
})

const rules = {
  price: [{ required: true, message: '请输入单价', trigger: 'blur' }],
  maxDuration: [{ required: true, message: '请输入最大充电时长', trigger: 'blur' }],
}

// 启用/禁用：切换设备启用状态
const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  const actionText = newStatus === 'ENABLE' ? '启用' : '禁用'
  Modal.confirm({
    title: `${actionText}设备`,
    content: `确定要${actionText}该设备吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const target = allData.find((item) => item.id === record.id)
      if (target) target.status = newStatus
      message.success(`设备 ${record.deviceNo} 已${actionText}`)
      fetchData()
    },
  })
}

// 更换门店：仅禁用状态的设备允许操作
const shopModalVisible = ref(false)
const shopFormRef = ref()
const shopFormData = reactive({
  id: null,
  deviceNo: '',
  shopId: undefined,
})
const shopRules = {
  shopId: [{ required: true, message: '请选择所属门店', trigger: 'change' }],
}

const handleChangeShop = (record) => {
  if (record.status !== 'DISABLE') {
    message.warning('请先禁用设备后再更换门店')
    return
  }
  Object.assign(shopFormData, {
    id: record.id,
    deviceNo: record.deviceNo,
    shopId: record.shopId,
  })
  shopModalVisible.value = true
}

const handleShopModalCancel = () => {
  shopModalVisible.value = false
  shopFormRef.value?.resetFields()
}

const handleShopModalOk = async () => {
  try {
    await shopFormRef.value.validate()
  } catch {
    return
  }
  const target = allData.find((item) => item.id === shopFormData.id)
  if (target) {
    target.shopId = shopFormData.shopId
    target.shopName = shopOptions.find((item) => item.value === shopFormData.shopId)?.label || ''
  }
  message.success('门店已更换')
  shopModalVisible.value = false
  fetchData()
}

const handleConfig = (record) => {
  Object.assign(formData, {
    id: record.id,
    deviceNo: record.deviceNo,
    price: record.price ?? 245,
    maxDuration: record.maxDuration ?? 30,
  })
  modalVisible.value = true
}

const handleModalCancel = () => {
  modalVisible.value = false
  formRef.value?.resetFields()
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  const target = allData.find((item) => item.id === formData.id)
  if (target) {
    target.price = formData.price
    target.maxDuration = formData.maxDuration
  }
  message.success('保存成功')
  modalVisible.value = false
  fetchData()
}

// 新增/编辑设备
const deviceModalVisible = ref(false)
const deviceFormRef = ref()
const deviceFormData = reactive({
  id: null,
  deviceNo: '',
  address: '',
})

const deviceRules = {
  deviceNo: [{ required: true, message: '请输入设备编号', trigger: 'blur' }],
}

const handleAdd = () => {
  Object.assign(deviceFormData, { id: null, deviceNo: '', address: '' })
  deviceModalVisible.value = true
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

const handleEdit = (record) => {
  Object.assign(deviceFormData, {
    id: record.id,
    deviceNo: record.deviceNo,
    address: record.address || '',
  })
  deviceModalVisible.value = true
}

// 模拟定位：实际项目可接入地图选点能力
const handleLocate = () => {
  deviceFormData.address = 'Jl. Thamrin No.5, Jakarta Pusat'
  message.success('定位成功')
}

const handleDeviceModalCancel = () => {
  deviceModalVisible.value = false
  deviceFormRef.value?.resetFields()
}

const handleDeviceModalOk = async () => {
  try {
    await deviceFormRef.value.validate()
  } catch {
    return
  }
  const deviceNo = deviceFormData.deviceNo.trim()
  const address = deviceFormData.address.trim()
  if (deviceFormData.id) {
    const target = allData.find((item) => item.id === deviceFormData.id)
    if (target) {
      target.deviceNo = deviceNo
      target.address = address
    }
    message.success('编辑成功')
  } else {
    allData.unshift({
      id: Date.now(),
      deviceNo,
      shopId: undefined,
      shopName: '',
      address,
      usageStatus: 0,
      price: null,
      maxDuration: null,
      createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    })
    message.success('新增成功')
  }
  deviceModalVisible.value = false
  fetchData()
}

fetchData()
</script>

<style scoped>
.address-field {
  display: flex;
  align-items: center;
  gap: 8px;
}

.address-field__locate {
  flex: none;
  color: #fa8c16;
  white-space: nowrap;
}
</style>
