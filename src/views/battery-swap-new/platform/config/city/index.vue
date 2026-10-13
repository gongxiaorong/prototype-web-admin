<template>
  <div class="city-management p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="国家总数" :value="stats.countryCount" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="城市总数" :value="stats.cityCount" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="启用城市" :value="stats.enabledCount" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="禁用城市" :value="stats.disabledCount" :value-style="{ color: '#ff4d4f' }" />
        </a-card>
      </a-col>
    </a-row>

    <a-card title="城市管理" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="国家">
              <a-select v-model:value="searchForm.country" placeholder="请选择国家" allow-clear @change="handleCountryChange">
                <a-select-option v-for="c in countryOptions" :key="c.code" :value="c.code">{{ c.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="省份">
              <a-select v-model:value="searchForm.province" placeholder="请选择省份" allow-clear :disabled="!searchForm.country" @change="handleProvinceChange">
                <a-select-option v-for="p in filteredProvinceOptions" :key="p.code" :value="p.code">{{ p.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="城市名称">
              <a-input v-model:value="searchForm.name" placeholder="请输入城市名称" />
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

    <a-card :bordered="false">
      <div class="flex justify-end mb-4">
        <a-button type="primary" @click="handleAdd">新增城市</a-button>
      </div>
      <a-table
        :columns="columns"
        :data-source="cityList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1200 }"
        row-key="id"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'country'">
            <span>{{ getCountryName(record.country) }}</span>
          </template>
          <template v-else-if="column.key === 'province'">
            <span>{{ getProvinceName(record.province) }}</span>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a :class="record.status === 'ENABLE' ? 'text-danger' : ''" @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal :title="currentCity ? '编辑城市' : '新增城市'" v-model:visible="modalVisible" @ok="handleSubmit" :confirm-loading="confirmLoading" width="600px">
      <a-form :model="formData" :label-col="{ span: 5 }">
        <a-form-item label="所属国家" required>
          <a-select v-model:value="formData.country" placeholder="请选择国家" @change="handleFormCountryChange">
            <a-select-option v-for="c in countryOptions" :key="c.code" :value="c.code">{{ c.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="所属省份" required>
          <a-select v-model:value="formData.province" placeholder="请选择省份" :disabled="!formData.country" @change="handleFormProvinceChange">
            <a-select-option v-for="p in filteredFormProvinceOptions" :key="p.code" :value="p.code">{{ p.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="城市名称" required>
          <a-input v-model:value="formData.name" placeholder="请输入城市名称" />
        </a-form-item>
        <a-form-item label="城市编码">
          <a-input v-model:value="formData.code" placeholder="请输入城市编码" />
        </a-form-item>
        <a-form-item label="排序">
          <a-input-number v-model:value="formData.sortOrder" :min="0" :max="999" placeholder="排序号" style="width: 100%" />
        </a-form-item>
        <a-form-item label="状态">
          <a-radio-group v-model:value="formData.status">
            <a-radio value="ENABLE">启用</a-radio>
            <a-radio value="DISABLE">禁用</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { message, Modal } from 'ant-design-vue'

const searchForm = ref({
  country: undefined,
  province: undefined,
  name: '',
  status: undefined,
})

const modalVisible = ref(false)
const currentCity = ref(null)
const confirmLoading = ref(false)
const formData = reactive({
  country: '',
  province: '',
  name: '',
  code: '',
  sortOrder: 0,
  status: 'ENABLE',
})

const countryOptions = [
  { code: 'CN', name: '中国' },
  { code: 'US', name: '美国' },
  { code: 'JP', name: '日本' },
  { code: 'KR', name: '韩国' },
  { code: 'GB', name: '英国' },
  { code: 'DE', name: '德国' },
]

const provinceOptions = [
  { code: 'BJ', name: '北京市', country: 'CN' },
  { code: 'SH', name: '上海市', country: 'CN' },
  { code: 'GZ', name: '广东省', country: 'CN' },
  { code: 'JS', name: '江苏省', country: 'CN' },
  { code: 'ZJ', name: '浙江省', country: 'CN' },
  { code: 'HB', name: '湖北省', country: 'CN' },
  { code: 'SC', name: '四川省', country: 'CN' },
  { code: 'CA', name: '加利福尼亚州', country: 'US' },
  { code: 'NY', name: '纽约州', country: 'US' },
  { code: 'TX', name: '德克萨斯州', country: 'US' },
  { code: 'TK', name: '东京都', country: 'JP' },
  { code: 'OS', name: '大阪府', country: 'JP' },
  { code: 'SE', name: '首尔', country: 'KR' },
  { code: 'LN', name: '伦敦', country: 'GB' },
  { code: 'BY', name: '巴伐利亚', country: 'DE' },
]

const filteredProvinceOptions = computed(() => {
  if (!searchForm.value.country) return []
  return provinceOptions.filter(p => p.country === searchForm.value.country)
})

const filteredFormProvinceOptions = computed(() => {
  if (!formData.country) return []
  return provinceOptions.filter(p => p.country === formData.country)
})

const stats = ref({
  countryCount: 6,
  cityCount: 156,
  enabledCount: 148,
  disabledCount: 8,
})

const cityList = ref([
  { id: 1, country: 'CN', province: 'BJ', name: '北京', code: 'BEIJING', sortOrder: 1, status: 'ENABLE', createTime: '2026-01-15 10:30:00' },
  { id: 2, country: 'CN', province: 'SH', name: '上海', code: 'SHANGHAI', sortOrder: 2, status: 'ENABLE', createTime: '2026-01-16 09:00:00' },
  { id: 3, country: 'CN', province: 'GZ', name: '广州', code: 'GUANGZHOU', sortOrder: 3, status: 'ENABLE', createTime: '2026-01-17 14:20:00' },
  { id: 4, country: 'CN', province: 'GZ', name: '深圳', code: 'SHENZHEN', sortOrder: 4, status: 'ENABLE', createTime: '2026-01-18 11:30:00' },
  { id: 5, country: 'CN', province: 'JS', name: '南京', code: 'NANJING', sortOrder: 5, status: 'DISABLE', createTime: '2026-01-19 10:00:00' },
  { id: 6, country: 'US', province: 'CA', name: '洛杉矶', code: 'LA', sortOrder: 6, status: 'ENABLE', createTime: '2026-02-01 09:00:00' },
  { id: 7, country: 'US', province: 'NY', name: '纽约', code: 'NYC', sortOrder: 7, status: 'ENABLE', createTime: '2026-02-02 10:00:00' },
  { id: 8, country: 'JP', province: 'TK', name: '东京', code: 'TOKYO', sortOrder: 8, status: 'ENABLE', createTime: '2026-02-03 11:00:00' },
  { id: 9, country: 'JP', province: 'OS', name: '大阪', code: 'OSAKA', sortOrder: 9, status: 'ENABLE', createTime: '2026-02-04 12:00:00' },
  { id: 10, country: 'KR', province: 'SE', name: '首尔', code: 'SEOUL', sortOrder: 10, status: 'ENABLE', createTime: '2026-02-05 13:00:00' },
])

const loading = ref(false)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 10,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '国家', key: 'country', width: 100 },
  { title: '省份', key: 'province', width: 120 },
  { title: '城市名称', dataIndex: 'name', key: 'name', width: 120 },
  { title: '城市编码', dataIndex: 'code', key: 'code', width: 120 },
  { title: '排序', dataIndex: 'sortOrder', key: 'sortOrder', width: 80 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
]

const getCountryName = (code) => {
  const c = countryOptions.find(item => item.code === code)
  return c ? c.name : code
}

const getProvinceName = (code) => {
  const p = provinceOptions.find(item => item.code === code)
  return p ? p.name : code
}

const handleCountryChange = () => {
  searchForm.value.province = undefined
}

const handleProvinceChange = () => {
}

const handleFormCountryChange = () => {
  formData.province = ''
}

const handleFormProvinceChange = () => {
}

const handleSearch = () => {
  message.success('搜索成功')
}

const handleReset = () => {
  searchForm.value = {
    country: undefined,
    province: undefined,
    name: '',
    status: undefined,
  }
}

const handleAdd = () => {
  currentCity.value = null
  Object.assign(formData, { country: '', province: '', name: '', code: '', sortOrder: 0, status: 'ENABLE' })
  modalVisible.value = true
}

const handleEdit = (record) => {
  currentCity.value = record
  Object.assign(formData, {
    country: record.country,
    province: record.province,
    name: record.name,
    code: record.code,
    sortOrder: record.sortOrder,
    status: record.status,
  })
  modalVisible.value = true
}

const handleSubmit = () => {
  if (!formData.country) {
    message.error('请选择国家')
    return
  }
  if (!formData.province) {
    message.error('请选择省份')
    return
  }
  if (!formData.name) {
    message.error('请输入城市名称')
    return
  }
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    modalVisible.value = false
    message.success(currentCity.value ? '编辑成功' : '创建成功')
  }, 500)
}

const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}城市`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}城市 ${record.name} 吗？`,
    onOk() {
      const index = cityList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        cityList.value[index].status = newStatus
        message.success(`城市 ${record.name} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
      }
    },
  })
}
</script>

<style scoped>
.mb-4 { margin-bottom: 16px; }
</style>
