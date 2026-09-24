<template>
  <div class="franchise-list p-5">
    <a-card title="加盟商管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :xs="24" :sm="8">
            <a-form-item label="加盟商名称">
              <a-input placeholder="请输入" v-model:value="searchForm.name" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="8">
            <a-form-item label="城市">
              <a-select placeholder="请选择" v-model:value="searchForm.city" allow-clear>
                <a-select-option value="北京市">北京市</a-select-option>
                <a-select-option value="上海市">上海市</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="8">
            <a-form-item>
              <a-space>
                <a-button type="primary" @click="handleSearch">搜索</a-button>
                <a-button @click="handleReset">重置</a-button>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card>
      <template #extra>
        <a-space>
          <a-button type="primary" @click="handleAdd">新增加盟商</a-button>
        </a-space>
      </template>
      <a-table
        :columns="columns"
        :data-source="franchiseList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ text, record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleAccount(record)">账号</a>
              <a :class="record.status === 'ENABLE' ? 'text-danger' : ''" @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      :title="currentFranchise ? '编辑加盟商' : '新增加盟商'"
      v-model:visible="modalVisible"
      :confirmLoading="confirmLoading"
      @ok="handleOk"
      @cancel="handleCancel"
      width="800px"
    >
      <a-form layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="加盟商名称" required>
              <a-input v-model:value="formData.name" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="联系人" required>
              <a-input v-model:value="formData.contactName" placeholder="请输入" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="联系电话" required>
              <a-input v-model:value="formData.contactPhone" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="城市" required>
              <a-select v-model:value="formData.city" placeholder="请选择">
                <a-select-option value="北京市">北京市</a-select-option>
                <a-select-option value="上海市">上海市</a-select-option>
                <a-select-option value="广州市">广州市</a-select-option>
                <a-select-option value="深圳市">深圳市</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="地址">
          <a-input v-model:value="formData.address" placeholder="请输入地址" />
        </a-form-item>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="分润比例">
              <a-input-number v-model:value="formData.profitRate" :min="0" :max="100" placeholder="%" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="状态">
              <a-switch v-model:checked="statusSwitch" checked-children="启用" un-checked-children="禁用" />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, watch, computed } from 'vue'
import { message, Modal } from 'ant-design-vue'

const searchForm = ref({
  name: '',
  city: undefined,
})

const franchiseList = ref([
  {
    id: 1,
    name: '城市驿站',
    contactName: '张经理',
    contactPhone: '13800138000',
    city: '北京市',
    address: '朝阳区建国路88号',
    profitRate: 70,
    storeCount: 8,
    stationCount: 24,
    userCount: 1256,
    status: 'ENABLE',
    createTime: '2026-01-20 10:30:00',
  },
  {
    id: 2,
    name: '快换服务',
    contactName: '李总',
    contactPhone: '13900139000',
    city: '上海市',
    address: '浦东新区世纪大道100号',
    profitRate: 75,
    storeCount: 12,
    stationCount: 36,
    userCount: 2341,
    status: 'ENABLE',
    createTime: '2026-02-15 14:20:00',
  },
])

const loading = ref(false)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 2,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const modalVisible = ref(false)
const currentFranchise = ref(null)
const confirmLoading = ref(false)

const formData = reactive({
  name: '',
  contactName: '',
  contactPhone: '',
  city: '',
  address: '',
  profitRate: 70,
  status: 'ENABLE',
})

const statusSwitch = computed({
  get: () => formData.status === 'ENABLE',
  set: (val) => { formData.status = val ? 'ENABLE' : 'DISABLE' },
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '加盟商名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '联系人', dataIndex: 'contactName', key: 'contactName', width: 100 },
  { title: '联系电话', dataIndex: 'contactPhone', key: 'contactPhone', width: 130 },
  { title: '城市', dataIndex: 'city', key: 'city', width: 100 },
  { title: '分润比例', dataIndex: 'profitRate', key: 'profitRate', width: 100 },
  { title: '门店数', dataIndex: 'storeCount', key: 'storeCount', width: 80 },
  { title: '换电站数', dataIndex: 'stationCount', key: 'stationCount', width: 100 },
  { title: '用户数', dataIndex: 'userCount', key: 'userCount', width: 90 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
]

watch(currentFranchise, (val) => {
  if (val) {
    formData.name = val.name
    formData.contactName = val.contactName
    formData.contactPhone = val.contactPhone
    formData.city = val.city
    formData.address = val.address || ''
    formData.profitRate = val.profitRate
    formData.status = val.status
  } else {
    formData.name = ''
    formData.contactName = ''
    formData.contactPhone = ''
    formData.city = ''
    formData.address = ''
    formData.profitRate = 70
    formData.status = 'ENABLE'
  }
})

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.value = {
    name: '',
    city: undefined,
  }
}

const handleAdd = () => {
  currentFranchise.value = null
  modalVisible.value = true
}

const handleDetail = (record) => {
  message.info(`查看加盟商 ${record.name} 详情`)
}

const handleEdit = (record) => {
  currentFranchise.value = record
  modalVisible.value = true
}

const handleAccount = (record) => {
  message.info(`管理加盟商 ${record.name} 的账号`)
}

const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}加盟商`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}加盟商 ${record.name} 吗？`,
    onOk() {
      const index = franchiseList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        franchiseList.value[index].status = newStatus
        message.success(`加盟商 ${record.name} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
      }
    },
  })
}

const handleOk = () => {
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    modalVisible.value = false
    message.success(currentFranchise.value ? '编辑成功' : '新增成功')
  }, 1000)
}

const handleCancel = () => {
  modalVisible.value = false
}
</script>

<style scoped></style>
