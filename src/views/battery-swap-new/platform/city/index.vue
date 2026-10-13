<template>
  <div class="city-list p-5">
    <a-card title="城市管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :xs="24" :sm="6">
            <a-form-item label="国家">
              <a-select placeholder="请选择" v-model:value="searchForm.country" allow-clear>
                <a-select-option v-for="item in countryList" :key="item.id" :value="item.name">
                  {{ item.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="6">
            <a-form-item label="省份">
              <a-select placeholder="请选择" v-model:value="searchForm.province" allow-clear :disabled="!searchForm.country">
                <a-select-option v-for="item in searchProvinceOptions" :key="item.id" :value="item.name">
                  {{ item.name }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="6">
            <a-form-item label="城市名称">
              <a-input placeholder="请输入" v-model:value="searchForm.name" />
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

    <a-card>
      <template #extra>
        <a-space>
          <a-button @click="handleManageCountry">管理国家</a-button>
          <a-button @click="handleManageProvince">管理省份</a-button>
          <a-button type="primary" @click="handleAddCity">新增城市</a-button>
        </a-space>
      </template>
      <a-table
        :columns="columns"
        :data-source="filteredCityList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEditCity(record)">编辑</a>
              <a @click="handleConfig(record)">配置</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑城市弹窗 -->
    <a-modal
      :title="currentCity ? '编辑城市' : '新增城市'"
      v-model:visible="cityModalVisible"
      :confirmLoading="confirmLoading"
      @ok="handleCityOk"
      @cancel="handleCityCancel"
    >
      <a-form layout="vertical">
        <a-form-item label="国家" required>
          <a-select v-model:value="cityFormData.country" placeholder="请选择国家" @change="handleCityCountryChange">
            <a-select-option v-for="item in countryList" :key="item.id" :value="item.name">
              {{ item.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="省份" required>
          <a-select v-model:value="cityFormData.province" placeholder="请选择省份" :disabled="!cityFormData.country">
            <a-select-option v-for="item in cityFormProvinceOptions" :key="item.id" :value="item.name">
              {{ item.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="城市名称" required>
          <a-input v-model:value="cityFormData.name" placeholder="请输入城市名称" />
        </a-form-item>
        <a-form-item label="城市编码" required>
          <a-input v-model:value="cityFormData.code" placeholder="请输入城市编码" />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 管理国家弹窗 -->
    <a-modal
      title="管理国家"
      v-model:visible="countryModalVisible"
      :footer="null"
      width="700px"
    >
      <a-table
        :columns="countryColumns"
        :data-source="countryList"
        :pagination="false"
        size="small"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEditCountry(record)">编辑</a>
              <a :class="record.status === 'ENABLE' ? 'text-danger' : ''" @click="handleToggleCountryStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
      <div class="mt-4">
        <a-button type="dashed" block @click="handleAddCountry">新增国家</a-button>
      </div>
    </a-modal>

    <!-- 新增/编辑国家弹窗 -->
    <a-modal
      :title="currentCountry ? '编辑国家' : '新增国家'"
      v-model:visible="countryFormModalVisible"
      :confirmLoading="countryFormLoading"
      @ok="handleCountryFormOk"
      @cancel="handleCountryFormCancel"
    >
      <a-form layout="vertical">
        <a-form-item label="国家名称" required>
          <a-input v-model:value="countryFormData.name" placeholder="请输入国家名称" />
        </a-form-item>
        <a-form-item label="国家编码" required>
          <a-input v-model:value="countryFormData.code" placeholder="请输入国家编码，如 CN、VN、TH" />
        </a-form-item>
        <a-form-item label="状态">
          <a-radio-group v-model:value="countryFormData.status">
            <a-radio value="ENABLE">启用</a-radio>
            <a-radio value="DISABLE">禁用</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 管理省份弹窗 -->
    <a-modal
      title="管理省份"
      v-model:visible="provinceModalVisible"
      :footer="null"
      width="750px"
    >
      <a-form layout="inline" class="mb-4">
        <a-form-item label="国家">
          <a-select v-model:value="provinceFilterCountry" placeholder="请选择" style="width: 150px">
            <a-select-option v-for="item in countryList" :key="item.id" :value="item.name">
              {{ item.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
      <a-table
        :columns="provinceColumns"
        :data-source="filteredProvinceList"
        :pagination="false"
        size="small"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEditProvince(record)">编辑</a>
              <a :class="record.status === 'ENABLE' ? 'text-danger' : ''" @click="handleToggleProvinceStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
      <div class="mt-4">
        <a-button type="dashed" block @click="handleAddProvince">新增省份</a-button>
      </div>
    </a-modal>

    <!-- 新增/编辑省份弹窗 -->
    <a-modal
      :title="currentProvince ? '编辑省份' : '新增省份'"
      v-model:visible="provinceFormModalVisible"
      :confirmLoading="provinceFormLoading"
      @ok="handleProvinceFormOk"
      @cancel="handleProvinceFormCancel"
    >
      <a-form layout="vertical">
        <a-form-item label="所属国家" required>
          <a-select v-model:value="provinceFormData.country" placeholder="请选择国家">
            <a-select-option v-for="item in countryList" :key="item.id" :value="item.name">
              {{ item.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="省份名称" required>
          <a-input v-model:value="provinceFormData.name" placeholder="请输入省份名称" />
        </a-form-item>
        <a-form-item label="省份编码" required>
          <a-input v-model:value="provinceFormData.code" placeholder="请输入省份编码" />
        </a-form-item>
        <a-form-item label="状态">
          <a-radio-group v-model:value="provinceFormData.status">
            <a-radio value="ENABLE">启用</a-radio>
            <a-radio value="DISABLE">禁用</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, watch, computed } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({
  country: undefined,
  name: '',
  province: undefined,
})

const loading = ref(false)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 6,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const countryList = ref([
  { id: 1, name: '中国', code: 'CN', cityCount: 340, status: 'ENABLE' },
  { id: 2, name: '越南', code: 'VN', cityCount: 63, status: 'ENABLE' },
  { id: 3, name: '泰国', code: 'TH', cityCount: 77, status: 'ENABLE' },
  { id: 4, name: '印度尼西亚', code: 'ID', cityCount: 514, status: 'DISABLE' },
])

const provinceList = ref([
  { id: 1, country: '中国', name: '北京市', code: '110000', cityCount: 1, status: 'ENABLE' },
  { id: 2, country: '中国', name: '上海市', code: '310000', cityCount: 1, status: 'ENABLE' },
  { id: 3, country: '中国', name: '广东省', code: '440000', cityCount: 21, status: 'ENABLE' },
  { id: 4, country: '中国', name: '浙江省', code: '330000', cityCount: 11, status: 'ENABLE' },
  { id: 5, country: '中国', name: '江苏省', code: '320000', cityCount: 13, status: 'ENABLE' },
  { id: 6, country: '中国', name: '四川省', code: '510000', cityCount: 21, status: 'ENABLE' },
  { id: 7, country: '越南', name: '河内市', code: 'VN-HN', cityCount: 1, status: 'ENABLE' },
  { id: 8, country: '越南', name: '胡志明市', code: 'VN-SG', cityCount: 1, status: 'ENABLE' },
  { id: 9, country: '越南', name: '海防市', code: 'VN-HP', cityCount: 1, status: 'ENABLE' },
  { id: 10, country: '越南', name: '岘港市', code: 'VN-DN', cityCount: 1, status: 'ENABLE' },
  { id: 11, country: '泰国', name: '曼谷', code: 'TH-BK', cityCount: 1, status: 'ENABLE' },
  { id: 12, country: '泰国', name: '清迈', code: 'TH-CM', cityCount: 1, status: 'ENABLE' },
  { id: 13, country: '泰国', name: '普吉府', code: 'TH-PK', cityCount: 1, status: 'ENABLE' },
  { id: 14, country: '印度尼西亚', name: '雅加达', code: 'ID-JK', cityCount: 1, status: 'ENABLE' },
  { id: 15, country: '印度尼西亚', name: '泗水', code: 'ID-SB', cityCount: 1, status: 'ENABLE' },
])

const cityList = ref([
  {
    id: 1,
    country: '中国',
    province: '北京市',
    name: '北京市',
    code: '110000',
    franchiseCount: 5,
    storeCount: 45,
    stationCount: 128,
    createTime: '2026-01-01 00:00:00',
  },
  {
    id: 2,
    country: '中国',
    province: '上海市',
    name: '上海市',
    code: '310000',
    franchiseCount: 4,
    storeCount: 38,
    stationCount: 96,
    createTime: '2026-01-01 00:00:00',
  },
  {
    id: 3,
    country: '中国',
    province: '广东省',
    name: '广州市',
    code: '440100',
    franchiseCount: 3,
    storeCount: 25,
    stationCount: 68,
    createTime: '2026-01-15 00:00:00',
  },
  {
    id: 4,
    country: '中国',
    province: '广东省',
    name: '深圳市',
    code: '440300',
    franchiseCount: 3,
    storeCount: 28,
    stationCount: 72,
    createTime: '2026-01-15 00:00:00',
  },
  {
    id: 5,
    country: '越南',
    province: '河内市',
    name: '河内市',
    code: 'VN-HN',
    franchiseCount: 2,
    storeCount: 15,
    stationCount: 42,
    createTime: '2026-02-01 00:00:00',
  },
  {
    id: 6,
    country: '越南',
    province: '胡志明市',
    name: '胡志明市',
    code: 'VN-SG',
    franchiseCount: 3,
    storeCount: 22,
    stationCount: 58,
    createTime: '2026-02-15 00:00:00',
  },
])

const searchProvinceOptions = computed(() => {
  if (!searchForm.value.country) return []
  return provinceList.value.filter((item) => item.country === searchForm.value.country)
})

const filteredCityList = computed(() => {
  let result = cityList.value
  if (searchForm.value.country) {
    result = result.filter((item) => item.country === searchForm.value.country)
  }
  if (searchForm.value.province) {
    result = result.filter((item) => item.province === searchForm.value.province)
  }
  if (searchForm.value.name) {
    result = result.filter((item) => item.name.includes(searchForm.value.name))
  }
  return result
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '国家', dataIndex: 'country', key: 'country', width: 100 },
  { title: '省份', dataIndex: 'province', key: 'province', width: 100 },
  { title: '城市名称', dataIndex: 'name', key: 'name', width: 120 },
  { title: '城市编码', dataIndex: 'code', key: 'code', width: 120 },
  { title: '加盟商数量', dataIndex: 'franchiseCount', key: 'franchiseCount', width: 120 },
  { title: '门店数量', dataIndex: 'storeCount', key: 'storeCount', width: 100 },
  { title: '换电站数量', dataIndex: 'stationCount', key: 'stationCount', width: 120 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
]

const countryColumns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '国家名称', dataIndex: 'name', key: 'name', width: 120 },
  { title: '国家编码', dataIndex: 'code', key: 'code', width: 100 },
  { title: '城市数量', dataIndex: 'cityCount', key: 'cityCount', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '操作', key: 'action', width: 120 },
]

const provinceColumns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '所属国家', dataIndex: 'country', key: 'country', width: 100 },
  { title: '省份名称', dataIndex: 'name', key: 'name', width: 120 },
  { title: '省份编码', dataIndex: 'code', key: 'code', width: 100 },
  { title: '城市数量', dataIndex: 'cityCount', key: 'cityCount', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '操作', key: 'action', width: 120 },
]

// 城市弹窗相关
const cityModalVisible = ref(false)
const currentCity = ref(null)
const confirmLoading = ref(false)
const cityFormData = reactive({
  country: '',
  province: '',
  name: '',
  code: '',
})

const cityFormProvinceOptions = computed(() => {
  if (!cityFormData.country) return []
  return provinceList.value.filter((item) => item.country === cityFormData.country)
})

watch(currentCity, (val) => {
  if (val) {
    cityFormData.country = val.country
    cityFormData.province = val.province
    cityFormData.name = val.name
    cityFormData.code = val.code
  } else {
    cityFormData.country = ''
    cityFormData.province = ''
    cityFormData.name = ''
    cityFormData.code = ''
  }
})

const handleCityCountryChange = () => {
  cityFormData.province = ''
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchForm.value = {
    country: undefined,
    name: '',
    province: undefined,
  }
}

const handleAddCity = () => {
  currentCity.value = null
  cityModalVisible.value = true
}

const handleEditCity = (record) => {
  currentCity.value = record
  cityModalVisible.value = true
}

const handleConfig = (record) => {
  message.info(`配置城市 ${record.name} 的品牌和加盟商`)
}

const handleCityOk = () => {
  if (!cityFormData.country) {
    message.error('请选择国家')
    return
  }
  if (!cityFormData.province) {
    message.error('请选择省份')
    return
  }
  if (!cityFormData.name) {
    message.error('请输入城市名称')
    return
  }
  if (!cityFormData.code) {
    message.error('请输入城市编码')
    return
  }

  confirmLoading.value = true
  setTimeout(() => {
    if (currentCity.value) {
      const index = cityList.value.findIndex((item) => item.id === currentCity.value.id)
      if (index !== -1) {
        cityList.value[index] = {
          ...cityList.value[index],
          country: cityFormData.country,
          province: cityFormData.province,
          name: cityFormData.name,
          code: cityFormData.code,
        }
      }
      message.success('编辑成功')
    } else {
      const maxId = Math.max(...cityList.value.map((item) => item.id), 0)
      cityList.value.push({
        id: maxId + 1,
        country: cityFormData.country,
        province: cityFormData.province,
        name: cityFormData.name,
        code: cityFormData.code,
        franchiseCount: 0,
        storeCount: 0,
        stationCount: 0,
        createTime: new Date().toLocaleString(),
      })
      message.success('新增成功')
    }
    confirmLoading.value = false
    cityModalVisible.value = false
  }, 500)
}

const handleCityCancel = () => {
  cityModalVisible.value = false
}

// 国家弹窗相关
const countryModalVisible = ref(false)
const countryFormModalVisible = ref(false)
const currentCountry = ref(null)
const countryFormLoading = ref(false)
const countryFormData = reactive({
  name: '',
  code: '',
  status: 'ENABLE',
})

watch(currentCountry, (val) => {
  if (val) {
    countryFormData.name = val.name
    countryFormData.code = val.code
    countryFormData.status = val.status
  } else {
    countryFormData.name = ''
    countryFormData.code = ''
    countryFormData.status = 'ENABLE'
  }
})

const handleManageCountry = () => {
  countryModalVisible.value = true
}

const handleAddCountry = () => {
  currentCountry.value = null
  countryFormModalVisible.value = true
}

const handleEditCountry = (record) => {
  currentCountry.value = record
  countryFormModalVisible.value = true
}

const handleToggleCountryStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  const index = countryList.value.findIndex((item) => item.id === record.id)
  if (index !== -1) {
    countryList.value[index].status = newStatus
    message.success(`国家 ${record.name} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
  }
}

const handleCountryFormOk = () => {
  if (!countryFormData.name) {
    message.error('请输入国家名称')
    return
  }
  if (!countryFormData.code) {
    message.error('请输入国家编码')
    return
  }

  countryFormLoading.value = true
  setTimeout(() => {
    if (currentCountry.value) {
      const index = countryList.value.findIndex((item) => item.id === currentCountry.value.id)
      if (index !== -1) {
        countryList.value[index] = {
          ...countryList.value[index],
          name: countryFormData.name,
          code: countryFormData.code,
          status: countryFormData.status,
        }
      }
      message.success('编辑成功')
    } else {
      const maxId = Math.max(...countryList.value.map((item) => item.id), 0)
      countryList.value.push({
        id: maxId + 1,
        name: countryFormData.name,
        code: countryFormData.code,
        cityCount: 0,
        status: countryFormData.status,
      })
      message.success('新增成功')
    }
    countryFormLoading.value = false
    countryFormModalVisible.value = false
  }, 500)
}

const handleCountryFormCancel = () => {
  countryFormModalVisible.value = false
}

// 省份弹窗相关
const provinceModalVisible = ref(false)
const provinceFormModalVisible = ref(false)
const provinceFilterCountry = ref('中国')
const currentProvince = ref(null)
const provinceFormLoading = ref(false)
const provinceFormData = reactive({
  country: '',
  name: '',
  code: '',
  status: 'ENABLE',
})

const filteredProvinceList = computed(() => {
  return provinceList.value.filter((item) => item.country === provinceFilterCountry.value)
})

watch(currentProvince, (val) => {
  if (val) {
    provinceFormData.country = val.country
    provinceFormData.name = val.name
    provinceFormData.code = val.code
    provinceFormData.status = val.status
  } else {
    provinceFormData.country = provinceFilterCountry.value
    provinceFormData.name = ''
    provinceFormData.code = ''
    provinceFormData.status = 'ENABLE'
  }
})

const handleManageProvince = () => {
  provinceModalVisible.value = true
}

const handleAddProvince = () => {
  currentProvince.value = null
  provinceFormData.country = provinceFilterCountry.value
  provinceFormModalVisible.value = true
}

const handleEditProvince = (record) => {
  currentProvince.value = record
  provinceFormModalVisible.value = true
}

const handleToggleProvinceStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  const index = provinceList.value.findIndex((item) => item.id === record.id)
  if (index !== -1) {
    provinceList.value[index].status = newStatus
    message.success(`省份 ${record.name} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
  }
}

const handleProvinceFormOk = () => {
  if (!provinceFormData.country) {
    message.error('请选择国家')
    return
  }
  if (!provinceFormData.name) {
    message.error('请输入省份名称')
    return
  }
  if (!provinceFormData.code) {
    message.error('请输入省份编码')
    return
  }

  provinceFormLoading.value = true
  setTimeout(() => {
    if (currentProvince.value) {
      const index = provinceList.value.findIndex((item) => item.id === currentProvince.value.id)
      if (index !== -1) {
        provinceList.value[index] = {
          ...provinceList.value[index],
          country: provinceFormData.country,
          name: provinceFormData.name,
          code: provinceFormData.code,
          status: provinceFormData.status,
        }
      }
      message.success('编辑成功')
    } else {
      const maxId = Math.max(...provinceList.value.map((item) => item.id), 0)
      provinceList.value.push({
        id: maxId + 1,
        country: provinceFormData.country,
        name: provinceFormData.name,
        code: provinceFormData.code,
        cityCount: 0,
        status: provinceFormData.status,
      })
      message.success('新增成功')
    }
    provinceFormLoading.value = false
    provinceFormModalVisible.value = false
  }, 500)
}

const handleProvinceFormCancel = () => {
  provinceFormModalVisible.value = false
}
</script>

<style scoped>
.mt-4 {
  margin-top: 16px;
}
</style>
