<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="品牌/代理商/门店">
              <a-select v-model:value="queryParams.shopId" placeholder="请选择" allow-clear>
                <a-select-option value="1">雅迪总店</a-select-option>
                <a-select-option value="2">雅迪代理商A</a-select-option>
                <a-select-option value="3">雅迪门店B</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="车架号">
              <a-input v-model:value="queryParams.vin" placeholder="请输入" allow-clear />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="中控类型">
              <a-select v-model:value="queryParams.protocolType" placeholder="请选择" allow-clear>
                <a-select-option value="HTTP">HTTP</a-select-option>
                <a-select-option value="TCP">TCP</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="中控编号">
              <a-input v-model:value="queryParams.controllerNo" placeholder="请输入" allow-clear />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="绑定状态">
              <a-select v-model:value="queryParams.bindStatus" placeholder="请选择" allow-clear>
                <a-select-option :value="1">已绑定</a-select-option>
                <a-select-option :value="0">未绑定</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="绑定时间">
              <a-range-picker v-model:value="queryParams.bindTime" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="6" style="text-align: right">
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
        <a-button type="primary" @click="handleAdd">新增车辆</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'bindStatus'">
            <a-tag :color="record.bindStatus === 1 ? 'green' : 'default'">
              {{ record.bindStatus === 1 ? '已绑定' : '未绑定' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a @click="handleEdit(record)">编辑</a>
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
        <a-form-item label="门店" name="shopId">
          <a-select v-model:value="formData.shopId" placeholder="请选择" :disabled="!!formData.id">
            <a-select-option value="1">雅迪总店</a-select-option>
            <a-select-option value="2">雅迪代理商A</a-select-option>
            <a-select-option value="3">雅迪门店B</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="车型" name="modelId">
          <a-select v-model:value="formData.modelId" placeholder="请选择">
            <a-select-option value="1">电动两轮-标准版</a-select-option>
            <a-select-option value="2">电动两轮-高配版</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="车架号" name="vin">
          <a-input v-model:value="formData.vin" placeholder="请输入" />
        </a-form-item>
        <a-form-item label="中控类型" name="protocolType">
          <a-select v-model:value="formData.protocolType" placeholder="请选择" allow-clear>
            <a-select-option value="HTTP">HTTP</a-select-option>
            <a-select-option value="TCP">TCP</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item
          v-if="formData.protocolType === 'TCP'"
          label="中控编号"
          name="controllerNo"
          :required="formData.protocolType === 'TCP'"
        >
          <a-input v-model:value="formData.controllerNo" placeholder="请输入" />
        </a-form-item>
        <a-form-item
          v-if="formData.protocolType === 'HTTP'"
          label="启动方式"
          name="startMode"
          :required="formData.protocolType === 'HTTP'"
        >
          <a-select v-model:value="formData.startMode" placeholder="请选择">
            <a-select-option value="oneKey">一键启动</a-select-option>
            <a-select-option value="knobUnlock">解旋钮锁</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { message } from 'ant-design-vue'

const queryParams = reactive({
  shopId: undefined,
  vin: '',
  protocolType: undefined,
  controllerNo: '',
  bindStatus: undefined,
  bindTime: null,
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

const formRef = ref(null)
const modalVisible = ref(false)
const formData = reactive({
  id: null,
  shopId: undefined,
  modelId: undefined,
  vin: '',
  protocolType: undefined,
  controllerNo: '',
  startMode: undefined,
})

const formRules = computed(() => ({
  shopId: [{ required: true, message: '请选择门店', trigger: 'change' }],
  modelId: [{ required: true, message: '请选择车型', trigger: 'change' }],
  vin: [{ required: true, message: '请输入车架号', trigger: 'blur' }],
  protocolType: [{ required: true, message: '请选择中控类型', trigger: 'change' }],
  controllerNo:
    formData.protocolType === 'TCP'
      ? [{ required: true, message: '请输入中控编号', trigger: 'blur' }]
      : [],
  startMode:
    formData.protocolType === 'HTTP'
      ? [{ required: true, message: '请选择启动方式', trigger: 'change' }]
      : [],
}))

const loading = ref(false)
const dataList = ref([
  {
    id: 1,
    vin: 'L12345678901234567',
    protocolType: 'HTTP',
    startMode: 'oneKey',
    startModeText: '一键启动',
    controllerNo: '',
    shopName: '雅迪总店',
    bindStatus: 1,
    bindTime: '2026-07-15 10:30:00',
    bindAccount: 'user001',
  },
  {
    id: 2,
    vin: 'L98765432109876543',
    protocolType: 'TCP',
    startMode: '',
    startModeText: '-',
    controllerNo: 'CTRL-2026-002',
    shopName: '雅迪代理商A',
    bindStatus: 0,
    bindTime: '-',
    bindAccount: '-',
  },
  {
    id: 3,
    vin: 'L55556666777788889',
    protocolType: 'HTTP',
    startMode: 'knobUnlock',
    startModeText: '解旋钮锁',
    controllerNo: '',
    shopName: '雅迪门店B',
    bindStatus: 1,
    bindTime: '2026-07-20 14:20:00',
    bindAccount: 'user002',
  },
])

const columns = [
  { title: '车架号', dataIndex: 'vin', key: 'vin', width: 200 },
  { title: '中控类型', dataIndex: 'protocolType', key: 'protocolType', width: 120 },
  { title: '启动方式', dataIndex: 'startModeText', key: 'startMode', width: 120 },
  { title: '中控编号', dataIndex: 'controllerNo', key: 'controllerNo', width: 180 },
  { title: '门店', dataIndex: 'shopName', key: 'shopName', width: 160 },
  { title: '绑定状态', dataIndex: 'bindStatus', key: 'bindStatus', width: 100 },
  { title: '绑定时间', dataIndex: 'bindTime', key: 'bindTime', width: 180 },
  { title: '绑定账号', dataIndex: 'bindAccount', key: 'bindAccount', width: 140 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' },
]

watch(
  () => formData.protocolType,
  (val) => {
    if (val === 'HTTP') {
      formData.controllerNo = ''
    } else if (val === 'TCP') {
      formData.startMode = undefined
    }
  },
)

const defaultForm = () => ({
  id: null,
  shopId: undefined,
  modelId: undefined,
  vin: '',
  protocolType: undefined,
  controllerNo: '',
  startMode: undefined,
})

const handleEdit = (record) => {
  Object.assign(formData, defaultForm(), { ...record })
  modalVisible.value = true
}

const handleAdd = () => {
  Object.assign(formData, defaultForm())
  modalVisible.value = true
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  const startModeMap = { oneKey: '一键启动', knobUnlock: '解旋钮锁' }
  const submitData = {
    ...formData,
    startModeText: formData.startMode ? startModeMap[formData.startMode] : '-',
    controllerNo: formData.protocolType === 'HTTP' ? '' : formData.controllerNo,
  }
  if (formData.id) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = { ...dataList.value[index], ...submitData }
    }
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

const fetchData = async () => {
  loading.value = true
  try {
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
    vin: '',
    protocolType: undefined,
    controllerNo: '',
    bindStatus: undefined,
    bindTime: null,
  })
  handleSearch()
}

fetchData()
</script>
