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
                <a-select-option :value="3">锁定中</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="报失状态">
              <a-select
                v-model:value="queryParams.lossReportStatus"
                placeholder="请选择"
                allow-clear
                style="width: 100%"
              >
                <a-select-option :value="0">未报失</a-select-option>
                <a-select-option :value="1">已报失</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="更新时间">
              <a-range-picker v-model:value="queryParams.updateTime" style="width: 100%" />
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
          <template v-else-if="column.key === 'lossReportStatus'">
            <a-tag :color="lossReportStatusColor[record.lossReportStatus]">{{
              record.lossReportStatusText
            }}</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a-popconfirm title="确认删除该电池？" @confirm="handleDelete(record)">
                <a class="danger-text">删除</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 详情弹窗 -->
    <a-modal
      v-model:open="detailVisible"
      title="电池详情"
      width="720px"
      :footer="null"
      @cancel="detailVisible = false"
    >
      <a-space direction="vertical" style="width: 100%">
        <a-descriptions title="基本信息" :column="2">
          <a-descriptions-item label="电池编号">{{ detailData.batteryNo }}</a-descriptions-item>
          <a-descriptions-item label="电池型号">{{ detailData.modelName }}</a-descriptions-item>
          <a-descriptions-item label="绑定用户">{{
            detailData.boundUser || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="运营状态">
            <a-tag :color="statusColor[detailData.status]">{{
              detailData.statusText || '-'
            }}</a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="报失状态">
            <a-tag :color="lossReportStatusColor[detailData.lossReportStatus]">{{
              detailData.lossReportStatusText || '-'
            }}</a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="排序">{{ detailData.sort ?? '-' }}</a-descriptions-item>
        </a-descriptions>
      </a-space>
    </a-modal>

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
              show-count
            />
          </a-form-item>
        </template>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const columns = [
  { title: '电池型号', dataIndex: 'modelName', key: 'modelName', width: 160 },
  { title: '电池编号', dataIndex: 'batteryNo', key: 'batteryNo', width: 180 },
  { title: '绑定用户', dataIndex: 'boundUser', key: 'boundUser', width: 140 },
  { title: '运营状态', dataIndex: 'statusText', key: 'status', width: 100 },
  { title: '报失状态', dataIndex: 'lossReportStatusText', key: 'lossReportStatus', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 180 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

// 运营状态：0-空闲 1-占用中 2-租用中 3-锁定中（与车辆一致）
const statusColor = {
  0: 'default',
  1: 'blue',
  2: 'green',
  3: 'red',
}

// 报失状态：0-未报失 1-已报失（与车辆一致）
const lossReportStatusColor = {
  0: 'default',
  1: 'red',
}

const queryParams = reactive({
  shopId: undefined,
  batteryNo: '',
  modelId: undefined,
  status: undefined,
  lossReportStatus: undefined,
  updateTime: [],
})

const shopOptions = [
  { label: '雅迪中心店', value: '1' },
  { label: '雅迪城东店', value: '2' },
  { label: '雅迪城西店', value: '3' },
]

const loading = ref(false)
const dataList = ref([
  {
    id: 1,
    batteryNo: 'BAT-2024-0001',
    shopId: '1',
    modelId: '1',
    modelName: 'YD-BAT-001',
    boundUser: 'user001',
    status: 2,
    statusText: '租用中',
    lossReportStatus: 0,
    lossReportStatusText: '未报失',
    sort: 1,
    createTime: '2026-05-20 10:30:00',
    updateTime: '2026-08-04 09:15:30',
  },
  {
    id: 2,
    batteryNo: 'BAT-2024-0002',
    shopId: '2',
    modelId: '1',
    modelName: 'YD-BAT-001',
    boundUser: '-',
    status: 3,
    statusText: '锁定中',
    lossReportStatus: 1,
    lossReportStatusText: '已报失',
    sort: 2,
    createTime: '2026-05-21 14:05:12',
    updateTime: '2026-08-03 18:42:11',
  },
  {
    id: 3,
    batteryNo: 'BAT-2024-0003',
    shopId: '3',
    modelId: '2',
    modelName: 'YD-BAT-002',
    boundUser: 'user003',
    status: 1,
    statusText: '占用中',
    lossReportStatus: 0,
    lossReportStatusText: '未报失',
    sort: 3,
    createTime: '2026-05-22 09:12:48',
    updateTime: '2026-08-04 07:50:05',
  },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 3,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const modalVisible = ref(false)
const detailVisible = ref(false)
const formRef = ref()
const detailData = ref({})

const formData = reactive({
  id: null,
  shopId: undefined,
  shopName: '',
  batteryNo: '',
  modelId: '',
  boundUser: '',
  sort: null,
  status: 0,
  lossReportStatus: 0,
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
  queryParams.status = undefined
  queryParams.lossReportStatus = undefined
  queryParams.updateTime = []
  pagination.value.current = 1
  fetchData()
}

const modelOptions = [
  { value: '1', label: 'YD-BAT-001' },
  { value: '2', label: 'YD-BAT-002' },
]

const handleDetail = (record) => {
  detailData.value = { ...record }
  detailVisible.value = true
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
    lossReportStatus: 0,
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
  dataList.value = dataList.value.filter((item) => item.id !== record.id)
  message.success('删除成功')
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  const statusTextMap = { 0: '空闲', 1: '占用中', 2: '租用中', 3: '锁定中' }
  const lossReportStatusTextMap = { 0: '未报失', 1: '已报失' }
  const shopNameMap = { 1: '雅迪中心店', 2: '雅迪城东店', 3: '雅迪城西店' }
  if (formData.id) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = {
        ...dataList.value[index],
        ...formData,
        shopName: shopNameMap[formData.shopId] || '',
        statusText: statusTextMap[formData.status],
        lossReportStatusText: lossReportStatusTextMap[formData.lossReportStatus],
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
      lossReportStatusText: lossReportStatusTextMap[formData.lossReportStatus],
    }
    dataList.value.push(newRecord)
    message.success('新增成功')
  }
  modalVisible.value = false
}

const handleModalCancel = () => {
  modalVisible.value = false
}
</script>

<style scoped>
.danger-text {
  color: #ff4d4f;
}
</style>
