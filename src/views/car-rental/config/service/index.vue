<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-space size="large" align="center">
        <span class="font-medium">客服电话</span>
        <a-switch v-model:checked="featureEnabled" @change="handleFeatureToggle" />
      </a-space>
    </a-card>
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-select
                v-model:value="queryParams.storeId"
                placeholder="请选择门店"
                style="width: 100%"
                allow-clear
              >
                <a-select-option v-for="item in storeOptions" :key="item.id" :value="item.id">
                  {{ item.storeName }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="客服电话">
              <a-input v-model:value="queryParams.servicePhone" placeholder="请输入客服电话" />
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

    <a-card title="客服电话">
      <template #extra>
        <a-button type="primary" @click="handleAdd">新增客服</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'servicePhone'">
            {{ record.countryCode }} {{ record.servicePhone }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a-popconfirm title="确认删除该客服？" @confirm="handleDelete(record)">
                <a class="danger-text">删除</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑客服' : '新增客服'"
      @ok="handleModalOk"
      @cancel="modalVisible = false"
    >
      <a-form ref="formRef" :model="formData" :rules="rules" layout="vertical">
        <a-form-item label="客服电话" name="servicePhone">
          <a-input-group compact style="display: flex">
            <a-select v-model:value="formData.countryCode" style="width: 100px">
              <a-select-option v-for="code in countryCodeOptions" :key="code" :value="code">
                {{ code }}
              </a-select-option>
            </a-select>
            <a-input
              v-model:value="formData.servicePhone"
              placeholder="请输入客服电话，如 400-123-4567"
              :maxlength="20"
            />
          </a-input-group>
        </a-form-item>
        <a-form-item label="工作时间" name="workTimeRange">
          <a-time-range-picker
            v-model:value="formData.workTimeRange"
            format="HH:mm"
            :hour-step="1"
            :minute-step="30"
            placeholder="开始时间 ~ 结束时间"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="备注" name="remark">
          <a-textarea
            v-model:value="formData.remark"
            placeholder="请输入备注"
            :rows="3"
            :maxlength="64"
            show-count
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'
import dayjs from '@/utils/dayjs'

const columns = [
  { title: '客服电话', dataIndex: 'servicePhone', key: 'servicePhone', width: 160 },
  { title: '工作时间', dataIndex: 'workTime', key: 'workTime', width: 200 },
  { title: '备注', dataIndex: 'remark', key: 'remark', ellipsis: true },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const storeOptions = [
  { id: 1, storeName: '旗舰店' },
  { id: 2, storeName: '体验店' },
  { id: 3, storeName: '直营店' },
]

const countryCodeOptions = ['+62', '+86', '+60', '+65', '+63', '+852']

const queryParams = reactive({
  storeId: null,
  servicePhone: '',
})

// 客服电话功能总开关
const featureEnabled = ref(true)

const handleFeatureToggle = (checked) => {
  message.success(checked ? '客服电话功能已开启' : '客服电话功能已关闭')
}

const loading = ref(false)
const dataList = ref([
  {
    id: 1,
    countryCode: '+62',
    servicePhone: '400-800-1234',
    workTime: '09:00~18:00',
    remark: '负责车辆租赁咨询',
  },
  {
    id: 2,
    countryCode: '+62',
    servicePhone: '400-800-5678',
    workTime: '08:30~20:00',
    remark: '负责电池租赁咨询',
  },
  {
    id: 3,
    countryCode: '+62',
    servicePhone: '400-800-9012',
    workTime: '10:00~19:00',
    remark: '',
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
const isEdit = ref(false)
const formRef = ref()

const formData = reactive({
  id: null,
  countryCode: '+62',
  servicePhone: '',
  workTimeRange: null,
  remark: '',
})

const rules = {
  servicePhone: [
    { required: true, message: '请输入客服电话', trigger: 'blur' },
    {
      pattern: /^(400(-\d{3,4}){2}|0\d{2,3}-\d{7,8}|1[3-9]\d{9})$/,
      message: '客服电话格式不正确，支持400电话、带区号座机或手机号',
      trigger: 'blur',
    },
  ],
  workTimeRange: [{ required: true, message: '请选择工作时间', trigger: 'change' }],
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
  queryParams.storeId = null
  queryParams.servicePhone = ''
  pagination.value.current = 1
  fetchData()
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(formData, {
    id: null,
    countryCode: '+62',
    servicePhone: '',
    workTimeRange: null,
    remark: '',
  })
  modalVisible.value = true
}

const handleEdit = (record) => {
  isEdit.value = true
  const [start, end] = (record.workTime || '').split('~')
  Object.assign(formData, {
    id: record.id,
    countryCode: record.countryCode || '+62',
    servicePhone: record.servicePhone,
    workTimeRange: start && end ? [dayjs(start, 'HH:mm'), dayjs(end, 'HH:mm')] : null,
    remark: record.remark,
  })
  modalVisible.value = true
}

const handleDelete = (record) => {
  dataList.value = dataList.value.filter((item) => item.id !== record.id)
  pagination.value.total = dataList.value.length
  message.success('删除成功')
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  const workTime =
    formData.workTimeRange.length === 2
      ? `${formData.workTimeRange[0].format('HH:mm')}~${formData.workTimeRange[1].format('HH:mm')}`
      : ''
  if (isEdit.value) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = {
        id: formData.id,
        countryCode: formData.countryCode,
        servicePhone: formData.servicePhone,
        workTime,
        remark: formData.remark,
      }
    }
    message.success('编辑成功')
  } else {
    const ids = dataList.value.map((item) => item.id)
    const newId = (ids.length ? Math.max(...ids) : 0) + 1
    dataList.value.push({
      id: newId,
      countryCode: formData.countryCode,
      servicePhone: formData.servicePhone,
      workTime,
      remark: formData.remark,
    })
    pagination.value.total = dataList.value.length
    message.success('新增成功')
  }
  modalVisible.value = false
}
</script>

<style scoped>
.danger-text {
  color: #ff4d4f;
}
</style>
