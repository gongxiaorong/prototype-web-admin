<template>
  <div class="brand-list p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="品牌总数" :value="stats.total" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="启用品牌" :value="stats.enabled" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="禁用品牌" :value="stats.disabled" :value-style="{ color: '#ff4d4f' }" />
        </a-card>
      </a-col>
    </a-row>

    <a-card title="品牌管理" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="品牌名称">
              <a-input v-model:value="searchForm.name" placeholder="请输入品牌名称" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="ENABLE">启用</a-select-option>
                <a-select-option value="DISABLE">禁用</a-select-option>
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

    <a-card>
      <div class="flex justify-end mb-4">
        <a-button type="primary" @click="handleAdd">新增品牌</a-button>
      </div>
      <a-table :columns="columns" :data-source="brandList" :loading="loading" :pagination="pagination">
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'logo'">
            <a-avatar v-if="record.logo" :src="record.logo" :size="40" />
            <a-avatar v-else :size="40" style="background-color: #1890ff">
              {{ record.name?.charAt(0) || 'B' }}
            </a-avatar>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleAccount(record)">账号</a>
              <a @click="handleViewFranchise(record)">加盟商</a>
              <a :class="record.status === 'ENABLE' ? 'text-danger' : ''" @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal :title="currentBrand ? '编辑品牌' : '新增品牌'" v-model:visible="modalVisible" :footer="null" width="800px" :mask-closable="false">
      <div style="padding: 16px 0;">
        <a-steps :current="currentStep" size="small" class="mb-4">
          <a-step title="基础信息" />
          <a-step title="公司信息" />
          <a-step title="补充信息" />
        </a-steps>

        <a-form v-show="currentStep === 0" layout="vertical" style="min-height: 350px;">
          <a-row :gutter="24">
            <a-col :span="12">
              <a-form-item label="品牌名称" required>
                <a-input v-model:value="stepFormData.step1.name" placeholder="请输入品牌名称" :maxlength="50" show-count />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="品牌Logo">
                <a-upload v-model:file-list="logoFileList" name="logo" list-type="picture-card" :max-count="1" :before-upload="() => false" @remove="handleLogoRemove">
                  <div v-if="!logoFileList.length">
                    <plus-outlined />
                    <div class="ant-upload-text">上传Logo</div>
                  </div>
                </a-upload>
              </a-form-item>
            </a-col>
          </a-row>
          <a-row :gutter="24">
            <a-col :span="12">
              <a-form-item label="品牌简称">
                <a-input v-model:value="stepFormData.step1.shortName" placeholder="请输入品牌简称" :maxlength="20" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="客服电话" required>
                <a-input v-model:value="stepFormData.step1.servicePhone" placeholder="请输入客服电话" />
              </a-form-item>
            </a-col>
          </a-row>
          <a-form-item label="品牌简介">
            <a-textarea v-model:value="stepFormData.step1.description" placeholder="请输入品牌简介" :rows="3" :maxlength="200" show-count />
          </a-form-item>
        </a-form>

        <a-form v-show="currentStep === 1" layout="vertical" style="min-height: 350px;">
          <a-row :gutter="24">
            <a-col :span="12">
              <a-form-item label="统一社会信用代码" required>
                <a-input v-model:value="stepFormData.step2.creditCode" placeholder="请输入18位统一社会信用代码" :maxlength="18" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="公司全称" required>
                <a-input v-model:value="stepFormData.step2.companyName" placeholder="请输入公司全称" />
              </a-form-item>
            </a-col>
          </a-row>
          <a-row :gutter="24">
            <a-col :span="12">
              <a-form-item label="公司简称">
                <a-input v-model:value="stepFormData.step2.shortCompanyName" placeholder="请输入公司简称" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="法定代表人">
                <a-input v-model:value="stepFormData.step2.legalPerson" placeholder="请输入法定代表人" />
              </a-form-item>
            </a-col>
          </a-row>
          <a-form-item label="公司地址">
            <a-cascader v-model:value="stepFormData.step2.addressArea" :field-names="{ label: 'name', value: 'code', children: 'children' }" :options="areaOptions" placeholder="请选择省/市/区" style="width: 100%" />
          </a-form-item>
          <a-form-item label="详细地址">
            <a-input v-model:value="stepFormData.step2.addressDetail" placeholder="请输入详细地址" />
          </a-form-item>
          <a-form-item label="营业执照">
            <a-upload v-model:file-list="licenseFileList" name="license" list-type="picture-card" :max-count="1" :before-upload="() => false" @remove="handleLicenseRemove">
              <div v-if="!licenseFileList.length">
                <plus-outlined />
                <div class="ant-upload-text">上传营业执照</div>
              </div>
            </a-upload>
          </a-form-item>
        </a-form>

        <a-form v-show="currentStep === 2" layout="vertical" style="min-height: 350px;">
          <a-row :gutter="24">
            <a-col :span="12">
              <a-form-item label="联系人姓名">
                <a-input v-model:value="stepFormData.step3.contactName" placeholder="请输入联系人姓名" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="联系人电话">
                <a-input v-model:value="stepFormData.step3.contactPhone" placeholder="请输入联系人电话" />
              </a-form-item>
            </a-col>
          </a-row>
          <a-row :gutter="24">
            <a-col :span="12">
              <a-form-item label="联系人邮箱">
                <a-input v-model:value="stepFormData.step3.contactEmail" placeholder="请输入联系人邮箱" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="品牌官网">
                <a-input v-model:value="stepFormData.step3.website" placeholder="请输入品牌官网" />
              </a-form-item>
            </a-col>
          </a-row>
          <a-form-item label="备注">
            <a-textarea v-model:value="stepFormData.step3.remark" placeholder="请输入备注" :rows="4" />
          </a-form-item>
          <a-divider />
          <div v-if="generateAccount" style="background: #fafafa; padding: 16px; border-radius: 8px;">
            <h4>自动生成的账号信息</h4>
            <a-descriptions :column="2" bordered size="small">
              <a-descriptions-item label="登录账号">
                <span style="font-weight: 600; color: #1890ff; font-family: monospace;">{{ generateAccount.username }}</span>
              </a-descriptions-item>
              <a-descriptions-item label="初始密码">
                <span style="font-weight: 600; color: #1890ff; font-family: monospace;">{{ generateAccount.password }}</span>
              </a-descriptions-item>
            </a-descriptions>
            <p style="margin-top: 8px; color: #ff4d4f; font-size: 12px;">* 请妥善保存账号信息，密码仅显示一次</p>
          </div>
        </a-form>

        <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 24px; border-top: 1px solid #f0f0f0;">
          <a-space>
            <a-button v-if="currentStep > 0" @click="handlePrevStep">上一步</a-button>
            <a-button v-if="currentStep < 2" type="primary" @click="handleNextStep">下一步</a-button>
            <a-button v-if="currentStep === 2" type="primary" :loading="confirmLoading" @click="handleSubmit">提交</a-button>
          </a-space>
          <a-button @click="handleCancel">取消</a-button>
        </div>
      </div>
    </a-modal>

    <a-modal title="品牌详情" v-model:visible="detailModalVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentBrand">
        <a-descriptions-item label="品牌ID">{{ currentBrand.id }}</a-descriptions-item>
        <a-descriptions-item label="品牌编码">{{ currentBrand.code }}</a-descriptions-item>
        <a-descriptions-item label="品牌名称">{{ currentBrand.name }}</a-descriptions-item>
        <a-descriptions-item label="品牌简称">{{ currentBrand.shortName || '-' }}</a-descriptions-item>
        <a-descriptions-item label="客服电话">{{ currentBrand.phone }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="currentBrand.status === 'ENABLE' ? 'green' : 'red'">
            {{ currentBrand.status === 'ENABLE' ? '启用' : '禁用' }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="统一社会信用代码" :span="2">{{ currentBrand.creditCode }}</a-descriptions-item>
        <a-descriptions-item label="公司全称" :span="2">{{ currentBrand.companyName }}</a-descriptions-item>
        <a-descriptions-item label="公司地址" :span="2">{{ currentBrand.address || '-' }}</a-descriptions-item>
        <a-descriptions-item label="品牌简介" :span="2">{{ currentBrand.description || '-' }}</a-descriptions-item>
        <a-descriptions-item label="加盟商数量">{{ currentBrand.franchiseCount }}</a-descriptions-item>
        <a-descriptions-item label="门店数量">{{ currentBrand.storeCount }}</a-descriptions-item>
        <a-descriptions-item label="换电站数量">{{ currentBrand.stationCount }}</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ currentBrand.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="品牌账号管理" v-model:visible="accountModalVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentBrand">
        <a-descriptions-item label="品牌名称">{{ currentBrand.name }}</a-descriptions-item>
        <a-descriptions-item label="登录账号">brand{{ currentBrand.id }}</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ currentBrand.createTime }}</a-descriptions-item>
      </a-descriptions>
      <a-divider>重置密码</a-divider>
      <a-form layout="vertical">
        <a-form-item label="新密码">
          <a-input placeholder="请输入新密码" />
        </a-form-item>
        <a-space>
          <a-button type="primary">重置密码</a-button>
        </a-space>
      </a-form>
    </a-modal>

    <a-modal title="品牌加盟商列表" v-model:visible="franchiseModalVisible" :footer="null" width="900px">
      <div class="mb-4">
        <a-form layout="inline" :model="franchiseSearchForm">
          <a-form-item label="加盟商名称">
            <a-input v-model:value="franchiseSearchForm.name" placeholder="请输入" style="width: 200px" />
          </a-form-item>
          <a-form-item label="审核状态">
            <a-select v-model:value="franchiseSearchForm.auditStatus" placeholder="请选择" allow-clear style="width: 120px">
              <a-select-option value="APPROVED">已通过</a-select-option>
              <a-select-option value="PENDING">待审核</a-select-option>
              <a-select-option value="REJECTED">已拒绝</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item>
            <a-space>
              <a-button type="primary" @click="handleFranchiseSearch">搜索</a-button>
              <a-button @click="handleFranchiseReset">重置</a-button>
            </a-space>
          </a-form-item>
        </a-form>
      </div>
      <a-table
        :columns="franchiseColumns"
        :data-source="brandFranchiseList"
        :pagination="franchisePagination"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'auditStatus'">
            <a-tag :color="getAuditStatusColor(record.auditStatus)">{{ getAuditStatusText(record.auditStatus) }}</a-tag>
          </template>
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">{{ record.status === 'ENABLE' ? '启用' : '禁用' }}</a-tag>
          </template>
          <template v-if="column.key === 'storeCount'">
            <span style="color: #1890ff; font-weight: 500;">{{ record.storeCount }}</span>
          </template>
        </template>
      </a-table>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'

const searchForm = ref({ name: '', status: undefined })
const stats = ref({ total: 3, enabled: 2, disabled: 1 })
const brandList = ref([
  { id: 1, code: 'BRAND001', name: '速换宝', shortName: '速换', logo: '', phone: '400-888-8888', creditCode: '91110000MA01XXXXX1', companyName: '速换宝科技有限公司', address: '北京市朝阳区科技园A座', description: '国内领先的智能换电服务平台', franchiseCount: 15, storeCount: 89, stationCount: 256, status: 'ENABLE', createTime: '2026-01-15 10:30:00' },
  { id: 2, code: 'BRAND002', name: '易换电', shortName: '易换', logo: '', phone: '400-999-9999', creditCode: '91110000MA01XXXXX2', companyName: '易换电网络科技有限公司', address: '上海市浦东新区张江高科技园区', description: '专注于两轮车换电服务的创新企业', franchiseCount: 12, storeCount: 67, stationCount: 189, status: 'ENABLE', createTime: '2026-02-20 14:20:00' },
  { id: 3, code: 'BRAND003', name: '快换通', shortName: '快换', logo: '', phone: '400-777-7777', creditCode: '91110000MA01XXXXX3', companyName: '快换通新能源有限公司', address: '广州市天河区软件园', description: '新能源智慧出行解决方案提供商', franchiseCount: 8, storeCount: 45, stationCount: 123, status: 'DISABLE', createTime: '2026-03-10 09:15:00' },
])
const loading = ref(false)
const pagination = ref({ current: 1, pageSize: 10, total: 3, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'], showTotal: (total) => `共 ${total} 条` })
const modalVisible = ref(false)
const detailModalVisible = ref(false)
const accountModalVisible = ref(false)
const franchiseModalVisible = ref(false)
const currentBrand = ref(null)
const currentStep = ref(0)
const confirmLoading = ref(false)
const logoFileList = ref([])
const licenseFileList = ref([])
const generateAccount = ref(null)

const franchiseColumns = [
  { title: '加盟商编码', dataIndex: 'code', key: 'code', width: 120 },
  { title: '加盟商名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '联系人', dataIndex: 'contactName', key: 'contactName', width: 100 },
  { title: '联系电话', dataIndex: 'contactPhone', key: 'contactPhone', width: 140 },
  { title: '门店数量', dataIndex: 'storeCount', key: 'storeCount', width: 90 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 90 },
]

const brandFranchiseList = ref([
  { id: 1, code: 'FRC001', name: '新能源驿站', contactName: '张经理', contactPhone: '13800138001', storeCount: 12, status: 'ENABLE', auditStatus: 'APPROVED' },
  { id: 2, code: 'FRC002', name: '城市换电站', contactName: '李总', contactPhone: '13900139001', storeCount: 8, status: 'ENABLE', auditStatus: 'APPROVED' },
  { id: 3, code: 'FRC003', name: '绿色出行站', contactName: '王总', contactPhone: '13700137001', storeCount: 5, status: 'DISABLE', auditStatus: 'PENDING' },
])

const franchiseSearchForm = ref({ name: '', auditStatus: undefined })
const franchisePagination = ref({ current: 1, pageSize: 10, total: 3, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50'], showTotal: (total) => `共 ${total} 条` })

const getAuditStatusColor = (status) => ({ PENDING: 'orange', APPROVED: 'green', REJECTED: 'red' }[status] || 'default')
const getAuditStatusText = (status) => ({ PENDING: '待审核', APPROVED: '已通过', REJECTED: '已拒绝' }[status] || status)

const handleFranchiseSearch = () => message.info('搜索')
const handleFranchiseReset = () => { franchiseSearchForm.value = { name: '', auditStatus: undefined } }

const stepFormData = reactive({
  step1: { name: '', shortName: '', logo: '', servicePhone: '', description: '' },
  step2: { creditCode: '', companyName: '', shortCompanyName: '', legalPerson: '', registeredCapital: null, establishDate: null, addressArea: [], addressDetail: '', license: '' },
  step3: { contactName: '', contactPhone: '', contactEmail: '', website: '', remark: '' },
})

const areaOptions = ref([
  { name: '北京市', code: '110000', children: [{ name: '市辖区', code: '110100' }] },
  { name: '上海市', code: '310000', children: [{ name: '市辖区', code: '310100' }] },
  { name: '广东省', code: '440000', children: [{ name: '广州市', code: '440100' }, { name: '深圳市', code: '440300' }] },
])

const columns = [
  { title: '品牌ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '品牌Logo', dataIndex: 'logo', key: 'logo', width: 80 },
  { title: '品牌名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '品牌编码', dataIndex: 'code', key: 'code', width: 120 },
  { title: '客服电话', dataIndex: 'phone', key: 'phone', width: 150 },
  { title: '加盟商数量', dataIndex: 'franchiseCount', key: 'franchiseCount', width: 120 },
  { title: '门店数量', dataIndex: 'storeCount', key: 'storeCount', width: 100 },
  { title: '换电站数量', dataIndex: 'stationCount', key: 'stationCount', width: 120 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 250, fixed: 'right' },
]

const validateStep1 = () => {
  if (!stepFormData.step1.name) { message.error('请输入品牌名称'); return false }
  if (!stepFormData.step1.servicePhone) { message.error('请输入客服电话'); return false }
  return true
}

const handleLogoRemove = () => { logoFileList.value = [] }
const handleLicenseRemove = () => { licenseFileList.value = [] }
const handlePrevStep = () => { if (currentStep.value > 0) currentStep.value-- }
const handleNextStep = () => {
  if (currentStep.value === 0) { if (!validateStep1()) return }
  if (currentStep.value === 1) {
    if (!stepFormData.step2.creditCode) { message.error('请输入统一社会信用代码'); return }
    if (!stepFormData.step2.companyName) { message.error('请输入公司全称'); return }
  }
  if (currentStep.value < 2) currentStep.value++
}
const handleSubmit = () => {
  confirmLoading.value = true
  setTimeout(() => {
    const newBrand = {
      id: brandList.value.length + 1,
      code: `BRAND00${brandList.value.length + 1}`,
      name: stepFormData.step1.name,
      shortName: stepFormData.step1.shortName,
      phone: stepFormData.step1.servicePhone,
      description: stepFormData.step1.description,
      creditCode: stepFormData.step2.creditCode,
      companyName: stepFormData.step2.companyName,
      address: stepFormData.step2.addressDetail,
      franchiseCount: 0, storeCount: 0, stationCount: 0,
      status: 'ENABLE',
      createTime: new Date().toLocaleString('zh-CN'),
    }
    brandList.value.unshift(newBrand)
    confirmLoading.value = false
    message.success('品牌新增成功，已自动生成登录账号')
    handleCancel()
  }, 1000)
}
const handleCancel = () => {
  modalVisible.value = false
  currentStep.value = 0
  logoFileList.value = []
  licenseFileList.value = []
  generateAccount.value = null
  Object.assign(stepFormData, {
    step1: { name: '', shortName: '', logo: '', servicePhone: '', description: '' },
    step2: { creditCode: '', companyName: '', shortCompanyName: '', legalPerson: '', registeredCapital: null, establishDate: null, addressArea: [], addressDetail: '', license: '' },
    step3: { contactName: '', contactPhone: '', contactEmail: '', website: '', remark: '' },
  })
}
const handleSearch = () => message.info('搜索功能')
const handleReset = () => { searchForm.value = { name: '', status: undefined } }
const handleAdd = () => {
  currentBrand.value = null
  generateAccount.value = {
    username: `brand${Date.now().toString().slice(-6)}`,
    password: `PLT${Math.random().toString(36).slice(-8).toUpperCase()}`,
  }
  modalVisible.value = true
}
const handleViewDetail = (record) => { currentBrand.value = record; detailModalVisible.value = true }
const handleEdit = (record) => {
  currentBrand.value = record
  // 填充表单数据
  Object.assign(stepFormData, {
    step1: {
      name: record.name,
      shortName: record.shortName,
      logo: record.logo,
      servicePhone: record.phone,
      description: record.description
    },
    step2: {
      creditCode: record.creditCode,
      companyName: record.companyName,
      addressDetail: record.address
    }
  })
  modalVisible.value = true
}
const handleAccount = (record) => { currentBrand.value = record; accountModalVisible.value = true }
const handleViewFranchise = (record) => { currentBrand.value = record; franchiseModalVisible.value = true }
const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}品牌`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}品牌 ${record.name} 吗？`,
    onOk() {
      const index = brandList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        brandList.value[index].status = newStatus
        message.success(`品牌 ${record.name} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
      }
    },
  })
}
</script>

<style scoped></style>
