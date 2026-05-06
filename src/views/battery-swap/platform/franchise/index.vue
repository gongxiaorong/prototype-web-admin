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
            <a-form-item label="所属品牌">
              <a-select placeholder="请选择" v-model:value="searchForm.brandId" allow-clear>
                <a-select-option :value="1">速换宝</a-select-option>
                <a-select-option :value="2">易换电</a-select-option>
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
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'auditStatus'">
            <a-tag :color="getAuditStatusColor(record.auditStatus)">
              {{ getAuditStatusText(record.auditStatus) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleAudit(record)" v-if="record.auditStatus === 'PENDING'">审核</a>
              <a @click="handleToggleStatus(record)">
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
            <a-form-item label="所属品牌" required>
              <a-select v-model:value="formData.brandId" placeholder="请选择">
                <a-select-option :value="1">速换宝</a-select-option>
                <a-select-option :value="2">易换电</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="联系人" required>
              <a-input v-model:value="formData.contactName" placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="联系电话" required>
              <a-input v-model:value="formData.contactPhone" placeholder="请输入" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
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
          <a-col :span="12">
            <a-form-item label="分润比例">
              <a-input-number v-model:value="formData.profitRate" :min="0" :max="100" placeholder="%" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="地址">
          <a-input v-model:value="formData.address" placeholder="请输入地址" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal
      title="审核加盟商"
      v-model:visible="auditModalVisible"
      :confirmLoading="auditConfirmLoading"
      @ok="handleAuditOk"
      @cancel="handleAuditCancel"
    >
      <a-descriptions :column="1" bordered v-if="currentAuditFranchise">
        <a-descriptions-item label="加盟商名称">{{ currentAuditFranchise.name }}</a-descriptions-item>
        <a-descriptions-item label="所属品牌">{{ currentAuditFranchise.brandName }}</a-descriptions-item>
        <a-descriptions-item label="联系人">{{ currentAuditFranchise.contactName }}</a-descriptions-item>
        <a-descriptions-item label="联系电话">{{ currentAuditFranchise.contactPhone }}</a-descriptions-item>
        <a-descriptions-item label="城市">{{ currentAuditFranchise.city }}</a-descriptions-item>
      </a-descriptions>
      <a-form layout="vertical" class="mt-4">
        <a-form-item label="审核结果" required>
          <a-radio-group v-model:value="auditFormData.result">
            <a-radio value="APPROVED">通过</a-radio>
            <a-radio value="REJECTED">拒绝</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="审核意见">
          <a-textarea v-model:value="auditFormData.comment" placeholder="请输入审核意见" :rows="3" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'

const searchForm = ref({
  name: '',
  brandId: undefined,
})

const franchiseList = ref([
  {
    id: 1,
    name: '城市驿站',
    brandName: '速换宝',
    contactName: '张经理',
    contactPhone: '13800138000',
    city: '北京市',
    storeCount: 8,
    stationCount: 24,
    userCount: 1256,
    status: 'ENABLE',
    auditStatus: 'APPROVED',
    createTime: '2026-01-20 10:30:00',
  },
  {
    id: 2,
    name: '快换服务',
    brandName: '易换电',
    contactName: '李总',
    contactPhone: '13900139000',
    city: '上海市',
    storeCount: 12,
    stationCount: 36,
    userCount: 2341,
    status: 'ENABLE',
    auditStatus: 'APPROVED',
    createTime: '2026-02-15 14:20:00',
  },
  {
    id: 3,
    name: '新电驿站',
    brandName: '速换宝',
    contactName: '王总',
    contactPhone: '13700137000',
    city: '广州市',
    storeCount: 5,
    stationCount: 15,
    userCount: 0,
    status: 'DISABLE',
    auditStatus: 'PENDING',
    createTime: '2026-04-28 09:15:00',
  },
])

const loading = ref(false)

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
const currentFranchise = ref(null)
const auditModalVisible = ref(false)
const currentAuditFranchise = ref(null)
const confirmLoading = ref(false)
const auditConfirmLoading = ref(false)

const formData = reactive({
  name: '',
  brandId: undefined,
  contactName: '',
  contactPhone: '',
  city: '',
  profitRate: 70,
  address: '',
})

const auditFormData = reactive({
  result: 'APPROVED',
  comment: '',
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '加盟商名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 120 },
  { title: '联系人', dataIndex: 'contactName', key: 'contactName', width: 100 },
  { title: '联系电话', dataIndex: 'contactPhone', key: 'contactPhone', width: 130 },
  { title: '城市', dataIndex: 'city', key: 'city', width: 100 },
  { title: '门店数', dataIndex: 'storeCount', key: 'storeCount', width: 80 },
  { title: '换电站数', dataIndex: 'stationCount', key: 'stationCount', width: 100 },
  { title: '用户数', dataIndex: 'userCount', key: 'userCount', width: 90 },
  { title: '审核状态', dataIndex: 'auditStatus', key: 'auditStatus', width: 90 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

const getAuditStatusColor = (status) => {
  const colors = {
    PENDING: 'orange',
    APPROVED: 'green',
    REJECTED: 'red',
  }
  return colors[status] || 'default'
}

const getAuditStatusText = (status) => {
  const texts = {
    PENDING: '待审核',
    APPROVED: '已通过',
    REJECTED: '已拒绝',
  }
  return texts[status] || status
}

watch(currentFranchise, (val) => {
  if (val) {
    formData.name = val.name
    formData.brandId = val.brandId
    formData.contactName = val.contactName
    formData.contactPhone = val.contactPhone
    formData.city = val.city
    formData.profitRate = val.profitRate
    formData.address = val.address || ''
  } else {
    formData.name = ''
    formData.brandId = undefined
    formData.contactName = ''
    formData.contactPhone = ''
    formData.city = ''
    formData.profitRate = 70
    formData.address = ''
  }
})

watch(currentAuditFranchise, (val) => {
  if (val) {
    auditFormData.result = 'APPROVED'
    auditFormData.comment = ''
  }
})

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.value = {
    name: '',
    brandId: undefined,
  }
}

const handleAdd = () => {
  currentFranchise.value = null
  modalVisible.value = true
}

const handleEdit = (record) => {
  currentFranchise.value = record
  modalVisible.value = true
}

const handleAudit = (record) => {
  currentAuditFranchise.value = record
  auditModalVisible.value = true
}

const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}加盟商`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}加盟商 ${record.name} 吗？`,
    okText: '确定',
    cancelText: '取消',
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

const handleAuditOk = () => {
  auditConfirmLoading.value = true
  setTimeout(() => {
    auditConfirmLoading.value = false
    auditModalVisible.value = false
    message.success('审核成功')
  }, 1000)
}

const handleAuditCancel = () => {
  auditModalVisible.value = false
}
</script>

<style scoped></style>
