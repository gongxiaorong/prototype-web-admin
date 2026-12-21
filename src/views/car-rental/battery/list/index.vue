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
                :options="shopOptions"
                style="width: 100%"
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="电池型号">
              <a-select
                v-model:value="queryParams.modelId"
                placeholder="请选择"
                style="width: 100%"
              >
                <a-select-option value="1">YD-BAT-001</a-select-option>
                <a-select-option value="2">YD-BAT-002</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="电池编号">
              <a-input v-model:value="queryParams.batteryNo" placeholder="请输入" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="在线状态">
              <a-select
                v-model:value="queryParams.onlineStatus"
                placeholder="请选择"
                allow-clear
                style="width: 100%"
              >
                <a-select-option :value="1">在线</a-select-option>
                <a-select-option :value="0">离线</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="运营状态">
              <a-select
                v-model:value="queryParams.status"
                placeholder="请选择"
                allow-clear
                style="width: 100%"
              >
                <a-select-option :value="0">空闲</a-select-option>
                <a-select-option :value="1">占用中</a-select-option>
                <a-select-option :value="2">租用中</a-select-option>
                <a-select-option :value="3">已买断</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="放电状态">
              <a-select
                v-model:value="queryParams.dischargeStatus"
                placeholder="请选择"
                allow-clear
                style="width: 100%"
              >
                <a-select-option value="allow">允许放电</a-select-option>
                <a-select-option value="forbid">禁止放电</a-select-option>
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

    <a-card title="电池列表">
      <template #extra>
        <a-dropdown>
          <a-button type="primary"> 新增电池 </a-button>
          <template #overlay>
            <a-menu @click="handleAddMenuClick">
              <a-menu-item key="add">新增电池</a-menu-item>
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
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="statusColor[record.status]">{{ record.statusText }}</a-tag>
          </template>
          <template v-else-if="column.key === 'dischargeStatus'">
            <a-tag :color="record.dischargeStatus === 'allow' ? 'green' : 'red'">{{
              record.dischargeStatus === 'allow' ? '允许放电' : '禁止放电'
            }}</a-tag>
          </template>
          <template v-else-if="column.key === 'onlineStatus'">
            <a-tag :color="onlineStatusColor[record.onlineStatus]">{{
              record.onlineStatus === 1 ? '在线' : '离线'
            }}</a-tag>
          </template>
          <template v-else-if="column.key === 'lastSignalTime'">
            {{ record.lastSignalTime || '-' }}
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
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <!-- 更换门店、删除：仅空闲状态（status=0）可操作 -->
              <a v-if="record.status === 0" @click="handleChangeShop(record)">更换门店</a>
              <a
                v-if="record.status === 0"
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
      :title="formData.id ? '编辑电池' : '新增电池'"
      width="600px"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item label="门店">
          <div>{{ formData.shopName || '-' }}</div>
        </a-form-item>
        <a-form-item label="电池型号" name="modelId">
          <a-select v-model:value="formData.modelId" placeholder="请选择">
            <a-select-option value="1">YD-BAT-001</a-select-option>
            <a-select-option value="2">YD-BAT-002</a-select-option>
          </a-select>
        </a-form-item>
        <template v-if="formData.id">
          <a-form-item label="电池编号">
            <div>{{ formData.batteryNo || '-' }}</div>
          </a-form-item>
        </template>
        <template v-else>
          <a-form-item label="电池编号" name="batteryNo">
            <a-input
              v-model:value="formData.batteryNo"
              placeholder="请输入电池编号"
              :maxlength="64"
             
            />
          </a-form-item>
        </template>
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
        <a-form-item label="电池编号">
          <div>{{ shopFormData.batteryNo || '-' }}</div>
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
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'

const columns = [
  { title: '所属门店', dataIndex: 'shopName', key: 'shopName', width: 140 },
  { title: '电池型号', dataIndex: 'modelName', key: 'modelName', width: 160 },
  { title: '电池编号', dataIndex: 'batteryNo', key: 'batteryNo', width: 180 },
  { title: '关联用户', dataIndex: 'boundUser', key: 'boundUser', width: 140 },
  { title: '在线状态', dataIndex: 'onlineStatus', key: 'onlineStatus', width: 100 },
  { title: '运营状态', dataIndex: 'statusText', key: 'status', width: 100 },
  { title: '放电状态', dataIndex: 'dischargeStatus', key: 'dischargeStatus', width: 100 },
  { title: '最后信号时间', dataIndex: 'lastSignalTime', key: 'lastSignalTime', width: 180 },
  { title: '最后定位时间', dataIndex: 'lastLocationTime', key: 'lastLocationTime', width: 180 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 180 },
  { title: '操作', key: 'action', width: 220, fixed: 'right' },
]

// 运营状态：0-空闲 1-占用中 2-租用中 3-已买断（与车辆一致）
const statusColor = {
  0: 'green',
  1: 'blue',
  2: 'red',
  3: 'default',
}



// 在线状态：0-离线 1-在线（与车辆一致）
const onlineStatusColor = {
  0: 'red',
  1: 'green',
}

const queryParams = reactive({
  shopId: undefined,
  batteryNo: '',
  modelId: undefined,
  onlineStatus: undefined,
  status: undefined,
  dischargeStatus: undefined,
  lastSignalTime: null,
  lastLocationTime: null,
})

const shopOptions = [
  { label: '雅迪中心店', value: '1' },
  { label: '雅迪城东店', value: '2' },
  { label: '雅迪城西店', value: '3' },
]

// 门店 id → 名称映射（更换门店 / 编辑共用）
const shopNameMap = {
  1: '雅迪中心店',
  2: '雅迪城东店',
  3: '雅迪城西店',
}

const loading = ref(false)
const dataList = ref([
  {
    id: 1,
    batteryNo: 'BAT-2024-0001',
    shopId: '1',
    shopName: '雅迪中心店',
    modelId: '1',
    modelName: 'YD-BAT-001',
    boundUser: 'user001',
    userPhone: '+86 13571893628',
    userEmail: 'user001@example.com',
    onlineStatus: 1,
    status: 2,
    statusText: '租用中',
    dischargeStatus: 'allow',
    sort: 1,
    createTime: '2026-05-20 10:30:00',
    updateTime: '2026-08-02 16:10:00',
    lastSignalTime: '2026-08-04 09:20:00',
    lastLocationTime: '2026-08-04 09:15:30',
  },
  {
    id: 2,
    batteryNo: 'BAT-2024-0002',
    shopId: '2',
    shopName: '雅迪城东店',
    modelId: '1',
    modelName: 'YD-BAT-001',
    boundUser: '-',
    onlineStatus: 0,
    status: 0,
    statusText: '空闲',
    dischargeStatus: 'forbid',
    sort: 2,
    createTime: '2026-05-21 14:05:12',
    updateTime: '2026-08-03 18:50:00',
    lastSignalTime: '2026-08-03 18:50:00',
    lastLocationTime: '2026-08-03 18:42:11',
  },
  {
    id: 3,
    batteryNo: 'BAT-2024-0003',
    shopId: '3',
    shopName: '雅迪城西店',
    modelId: '2',
    modelName: 'YD-BAT-002',
    boundUser: 'user003',
    userPhone: '+86 13900001111',
    userEmail: 'user003@example.com',
    onlineStatus: 1,
    status: 1,
    statusText: '占用中',
    dischargeStatus: 'allow',
    sort: 3,
    createTime: '2026-05-22 09:12:48',
    updateTime: '2026-08-04 08:00:00',
    lastSignalTime: '2026-08-04 08:00:00',
    lastLocationTime: '2026-08-04 07:50:05',
  },
  {
    id: 4,
    batteryNo: 'BAT-2024-0004',
    shopId: '2',
    shopName: '雅迪城东店',
    modelId: '2',
    modelName: 'YD-BAT-002',
    boundUser: 'user004',
    userPhone: '+86 13700002222',
    userEmail: 'user004@example.com',
    onlineStatus: 0,
    status: 3,
    statusText: '已买断',
    dischargeStatus: 'forbid',
    sort: 4,
    createTime: '2026-03-12 11:00:00',
    updateTime: '2026-07-20 16:35:00',
    lastSignalTime: '2026-07-20 16:35:00',
    lastLocationTime: '2026-07-20 16:30:12',
  },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 4,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const router = useRouter()

// 跳转用户详情
const goUserDetail = (record) => {
  router.push({ name: 'car-rental-user-detail', query: { account: record.boundUser } })
}

const modalVisible = ref(false)
const formRef = ref()

const formData = reactive({
  id: null,
  shopId: undefined,
  shopName: '',
  batteryNo: '',
  modelId: '',
  boundUser: '',
  sort: null,
  status: 0,
  dischargeStatus: 'allow',
})

const rules = {
  batteryNo: [
    { required: true, message: '请输入电池编号', trigger: 'blur' },
    { max: 64, message: '电池编号最多64位', trigger: 'blur' },
  ],
  modelId: [{ required: true, message: '请选择所属型号', trigger: 'change' }],
}

const fetchData = async () => {
  loading.value = true
  try {
    // 模拟请求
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
  queryParams.batteryNo = ''
  queryParams.modelId = ''
  queryParams.onlineStatus = undefined
  queryParams.status = undefined
  queryParams.dischargeStatus = undefined
  queryParams.lastSignalTime = null
  queryParams.lastLocationTime = null
  pagination.value.current = 1
  fetchData()
}

const modelOptions = [
  { value: '1', label: 'YD-BAT-001' },
  { value: '2', label: 'YD-BAT-002' },
]

const handleDetail = (record) => {
  router.push({ name: 'car-rental-device-battery-detail', params: { id: record.id } })
}

const handleAdd = () => {
  Object.assign(formData, {
    id: null,
    shopId: undefined,
    shopName: '',
    batteryNo: '',
    modelId: '',
    boundUser: '',
    sort: null,
    status: 0,
    dischargeStatus: 'allow',
  })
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

const handleEdit = (record) => {
  Object.assign(formData, { ...record })
  modalVisible.value = true
}

const handleDelete = (record) => {
  Modal.confirm({
    title: '删除电池',
    content: '确定要删除该电池吗？',
    okText: '确定',
    cancelText: '取消',
    onOk() {
      dataList.value = dataList.value.filter((item) => item.id !== record.id)
      message.success('删除成功')
    },
  })
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  const statusTextMap = { 0: '空闲', 1: '占用中', 2: '租用中', 3: '已买断' }
  if (formData.id) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = {
        ...dataList.value[index],
        ...formData,
        shopName: shopNameMap[formData.shopId] || '',
        statusText: statusTextMap[formData.status],
      }
    }
    message.success('编辑成功')
  } else {
    const newRecord = {
      ...formData,
      id: Date.now(),
      shopName: shopNameMap[formData.shopId] || '',
      modelName: modelOptions.find((m) => m.value === formData.modelId)?.label || '',
      statusText: statusTextMap[formData.status],
    }
    dataList.value.push(newRecord)
    message.success('新增成功')
  }
  modalVisible.value = false
}

const handleModalCancel = () => {
  modalVisible.value = false
}

// 更换门店：弹窗选择新门店，直接更新该电池归属门店
const shopModalVisible = ref(false)
const shopFormRef = ref()
const shopFormData = reactive({ id: null, batteryNo: '', shopId: undefined })
const shopRules = {
  shopId: [{ required: true, message: '请选择所属门店', trigger: 'change' }],
}

// 更换门店：仅空闲状态（status=0）的电池允许操作
const handleChangeShop = (record) => {
  if (record.status !== 0) {
    message.warning('请先将电池置为空闲状态后再更换门店')
    return
  }
  Object.assign(shopFormData, {
    id: record.id,
    batteryNo: record.batteryNo,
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
</script>

<style scoped>
.contact-link {
  display: block;
  color: #1677ff;
  font-size: 12px;
  line-height: 20px;
}
</style>
