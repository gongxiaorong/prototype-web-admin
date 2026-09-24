<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="关键字">
              <a-input
                v-model:value="queryParams.keyword"
                placeholder="请输入加盟商名称/账号/手机号/邮箱"
                :maxlength="64"
                allow-clear
              />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select
                v-model:value="queryParams.status"
                placeholder="全部状态"
                allow-clear
                :options="statusOptions"
                style="width: 100%"
              />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary" @click="handleSearch">查询</a-button>
              <a-button @click="handleReset">重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card title="加盟商列表">
      <template #extra>
        <a-button type="primary" @click="handleAdd">新增</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1400 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'region'">
            {{ getRegionNames(record.region).join('/') || '-' }}
          </template>
          <template v-else-if="column.key === 'phone'">
            {{ record.phonePrefix }} {{ record.phone }}
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'green' : 'red'">
              {{ record.status === 1 ? '正常' : '冻结' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleView(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a-popconfirm
                v-if="record.status === 1"
                title="确定冻结该加盟商吗？"
                @confirm="handleFreeze(record)"
              >
                <a class="danger-link">冻结</a>
              </a-popconfirm>
              <a-popconfirm v-else title="确定解冻该加盟商吗？" @confirm="handleUnfreeze(record)">
                <a>解冻</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑加盟商' : '新增加盟商'"
      width="600px"
      :confirm-loading="submitLoading"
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
        <a-divider orientation="left" style="font-weight: 600">基础信息</a-divider>
        <a-form-item label="商家全称" name="fullName">
          <a-input v-model:value="formData.fullName" placeholder="请输入商家全称" :maxlength="64" />
        </a-form-item>
        <a-form-item label="商家简称" name="shortName">
          <a-input
            v-model:value="formData.shortName"
            placeholder="请输入商家简称"
            :maxlength="32"
          />
        </a-form-item>
        <a-form-item label="联系人" name="contactName">
          <a-input
            v-model:value="formData.contactName"
            placeholder="请输入联系人"
            :maxlength="64"
          />
        </a-form-item>
        <a-form-item label="联系电话" name="contactPhone">
          <a-input-group compact style="display: flex">
            <a-select v-model:value="formData.contactPhoneCode" style="width: 100px">
              <a-select-option v-for="code in countryCodeOptions" :key="code" :value="code">
                {{ code }}
              </a-select-option>
            </a-select>
            <a-input
              v-model:value="formData.contactPhone"
              placeholder="请输入联系电话"
              style="flex: 1"
            />
          </a-input-group>
        </a-form-item>
        <a-form-item label="计价币种" name="currency">
          <a-select
            v-model:value="formData.currency"
            placeholder="请选择计价币种"
            :options="currencyOptions"
            allow-clear
            :disabled="isEdit"
          />
        </a-form-item>
        <a-form-item label="运营地区" name="region">
          <a-cascader
            v-model:value="formData.region"
            :options="regionOptions"
            :field-names="{ label: 'name', value: 'code', children: 'children' }"
            placeholder="请选择运营地区"
            allow-clear
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="换电模式" name="swapMode">
          <a-select
            v-model:value="formData.swapMode"
            placeholder="请选择换电模式"
            :options="swapModeOptions"
            :disabled="isEdit"
          />
        </a-form-item>

        <a-divider orientation="left" style="font-weight: 600">超管信息</a-divider>
        <a-form-item label="账号" name="account">
          <a-input v-model:value="formData.account" placeholder="请输入账号" :maxlength="32" />
        </a-form-item>
        <a-form-item label="姓名" name="adminName">
          <a-input v-model:value="formData.adminName" placeholder="请输入姓名" :maxlength="32" />
        </a-form-item>
        <a-form-item label="手机号" name="phone">
          <a-input-group compact style="display: flex">
            <a-select v-model:value="formData.phonePrefix" style="width: 100px">
              <a-select-option v-for="code in countryCodeOptions" :key="code" :value="code">
                {{ code }}
              </a-select-option>
            </a-select>
            <a-input v-model:value="formData.phone" placeholder="请输入手机号" style="flex: 1" />
          </a-input-group>
        </a-form-item>
        <a-form-item label="邮箱" name="email">
          <a-input v-model:value="formData.email" placeholder="请输入邮箱" :maxlength="64" />
        </a-form-item>
        <a-form-item label="备注" name="remark">
          <a-textarea
            v-model:value="formData.remark"
            placeholder="请输入备注"
            :rows="3"
            :maxlength="255"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  franchiseList,
  currencyOptions,
  countryCodeOptions,
  regionOptions,
  swapModeOptions,
  getRegionNames,
} from '../../mock.js'

const router = useRouter()

const statusOptions = [
  { label: '正常', value: 1 },
  { label: '冻结', value: 0 },
]

const queryParams = reactive({
  keyword: '',
  status: undefined,
})

const loading = ref(false)
const allList = ref(franchiseList)
const dataList = ref([])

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

const columns = [
  { title: '商家全称', dataIndex: 'fullName', key: 'fullName', width: 160 },
  { title: '商家简称', dataIndex: 'shortName', key: 'shortName', width: 140 },
  { title: '账号', dataIndex: 'account', key: 'account', width: 140 },
  { title: '手机号', dataIndex: 'phone', key: 'phone', width: 160 },
  { title: '邮箱', dataIndex: 'email', key: 'email', width: 200 },
  { title: '运营地区', dataIndex: 'region', key: 'region', width: 240 },
  { title: '柜子数量', dataIndex: 'cabinetCount', key: 'cabinetCount', width: 100 },
  { title: '电池数量', dataIndex: 'batteryCount', key: 'batteryCount', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 90 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

const fetchData = async () => {
  loading.value = true
  try {
    // 模拟请求：按筛选条件过滤
    const keyword = queryParams.keyword.trim()
    const filtered = allList.value.filter((item) => {
      const keywordMatch =
        !keyword ||
        item.fullName.includes(keyword) ||
        item.shortName.includes(keyword) ||
        item.account.includes(keyword) ||
        item.phone.includes(keyword) ||
        item.email.includes(keyword)
      const statusMatch = queryParams.status === undefined || item.status === queryParams.status
      return keywordMatch && statusMatch
    })
    dataList.value = filtered
    pagination.value.total = filtered.length
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchData()
}

const handleReset = () => {
  queryParams.keyword = ''
  queryParams.status = undefined
  pagination.value.current = 1
  fetchData()
}

const handleView = (record) => {
  router.push({ name: 'battery-swap-old-franchise-detail', query: { id: record.id } })
}

const handleFreeze = (record) => {
  record.status = 0
  message.success('冻结成功')
}

const handleUnfreeze = (record) => {
  record.status = 1
  message.success('解冻成功')
}

const modalVisible = ref(false)
const submitLoading = ref(false)
const isEdit = ref(false)
const editingId = ref(null)
const formRef = ref()

const formData = reactive({
  fullName: '',
  shortName: '',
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

const rules = {
  fullName: [
    { required: true, message: '请输入商家全称', trigger: 'blur' },
    { max: 64, message: '商家全称不能超过 64 个字符', trigger: 'blur' },
  ],
  shortName: [{ max: 32, message: '商家简称不能超过 32 个字符', trigger: 'blur' }],
  contactName: [{ max: 64, message: '联系人不能超过 64 个字符', trigger: 'blur' }],
  contactPhone: [],
  currency: [{ required: true, message: '请选择计价币种', trigger: 'change' }],
  region: [{ required: true, message: '请选择运营地区', trigger: 'change' }],
  swapMode: [{ required: true, message: '请选择换电模式', trigger: 'change' }],
  account: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { max: 32, message: '账号不能超过 32 个字符', trigger: 'blur' },
  ],
  phone: [],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' },
    { max: 64, message: '邮箱不能超过 64 个字符', trigger: 'blur' },
  ],
}

const emptyForm = () => ({
  fullName: '',
  shortName: '',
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

const handleAdd = () => {
  formRef.value?.resetFields()
  isEdit.value = false
  editingId.value = null
  Object.assign(formData, emptyForm())
  modalVisible.value = true
}

const handleEdit = (record) => {
  formRef.value?.resetFields()
  isEdit.value = true
  editingId.value = record.id
  Object.assign(formData, {
    fullName: record.fullName,
    shortName: record.shortName,
    contactName: record.contactName,
    contactPhoneCode: record.contactPhoneCode || '+62',
    contactPhone: record.contactPhone,
    currency: record.currency,
    region: record.region,
    swapMode: record.swapMode,
    account: record.account,
    adminName: record.adminName,
    phonePrefix: record.phonePrefix || '+62',
    phone: record.phone,
    email: record.email,
    remark: record.remark,
  })
  modalVisible.value = true
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  submitLoading.value = true
  try {
    // 模拟请求
    const payload = {
      fullName: formData.fullName,
      shortName: formData.shortName || formData.fullName,
      contactName: formData.contactName,
      contactPhoneCode: formData.contactPhoneCode,
      contactPhone: formData.contactPhone,
      currency: formData.currency,
      region: formData.region,
      swapMode: formData.swapMode,
      account: formData.account,
      adminName: formData.adminName,
      phonePrefix: formData.phonePrefix,
      phone: formData.phone,
      email: formData.email,
      remark: formData.remark,
    }
    if (isEdit.value) {
      const index = allList.value.findIndex((item) => item.id === editingId.value)
      if (index !== -1) {
        Object.assign(allList.value[index], payload)
      }
      message.success('编辑成功')
    } else {
      allList.value.unshift({
        id: Date.now(),
        ...payload,
        cabinetCount: 0,
        batteryCount: 0,
        status: 1,
        createTime: '2026-09-23 10:00:00',
      })
      message.success('新增成功')
    }
    modalVisible.value = false
    fetchData()
  } finally {
    submitLoading.value = false
  }
}

const handleModalCancel = () => {
  modalVisible.value = false
  formRef.value?.resetFields()
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.danger-link {
  color: #ff4d4f;
}
</style>
