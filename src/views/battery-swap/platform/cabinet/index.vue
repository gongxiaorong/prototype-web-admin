<template>
  <div class="cabinet-list p-5">
    <a-card title="换电柜管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :xs="24" :sm="8">
            <a-form-item label="换电柜编号">
              <a-input placeholder="请输入" v-model:value="searchForm.cabinetNo" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="8">
            <a-form-item label="状态">
              <a-select placeholder="请选择" v-model:value="searchForm.status" allow-clear>
                <a-select-option value="ONLINE">在线</a-select-option>
                <a-select-option value="OFFLINE">离线</a-select-option>
                <a-select-option value="FAULT">故障</a-select-option>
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
      <a-space class="mb-4" style="justify-content: flex-end; display: flex">
        <a-button type="primary" @click="handleAdd">新增换电柜</a-button>
      </a-space>
      <a-table
        :columns="columns"
        :data-source="cabinetList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ONLINE' ? 'green' : (record.status === 'OFFLINE' ? 'orange' : 'red')">
              {{ record.status === 'ONLINE' ? '在线' : (record.status === 'OFFLINE' ? '离线' : '故障') }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleMonitor(record)">监控</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      :title="currentCabinet ? '编辑换电柜' : '新增换电柜'"
      v-model:visible="editModalVisible"
      :confirmLoading="confirmLoading"
      @ok="handleOk"
      @cancel="handleCancel"
    >
      <a-form layout="vertical">
        <a-form-item label="换电柜编号" required>
          <a-input v-model:value="formData.cabinetNo" placeholder="请输入换电柜编号" />
        </a-form-item>
        <a-form-item label="备注">
          <a-input v-model:value="formData.remark" placeholder="请输入备注" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({
  cabinetNo: '',
  status: undefined,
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

const cabinetList = ref([
  {
    id: 1,
    cabinetNo: 'CAB20260001',
    remark: '科技园站-A柜',
    brand: '绿源',
    franchisee: '北京加盟商',
    status: 'ONLINE',
    createTime: '2026-01-15 10:30:00',
  },
  {
    id: 2,
    cabinetNo: 'CAB20260002',
    remark: '科技园站-B柜',
    brand: '绿源',
    franchisee: '北京加盟商',
    status: 'ONLINE',
    createTime: '2026-01-15 11:00:00',
  },
  {
    id: 3,
    cabinetNo: 'CAB20260003',
    remark: '国贸站-A柜',
    brand: '雅迪',
    franchisee: '上海加盟商',
    status: 'ONLINE',
    createTime: '2026-02-20 09:00:00',
  },
  {
    id: 4,
    cabinetNo: 'CAB20260004',
    remark: '望京站-A柜',
    brand: '爱玛',
    franchisee: '北京加盟商',
    status: 'OFFLINE',
    createTime: '2026-03-10 14:30:00',
  },
  {
    id: 5,
    cabinetNo: 'CAB20260005',
    remark: '中关村站-A柜',
    brand: '绿源',
    franchisee: '',
    status: 'FAULT',
    createTime: '2026-04-01 08:00:00',
  },
  {
    id: 6,
    cabinetNo: 'CAB20260006',
    remark: '顺义站-A柜',
    brand: '',
    franchisee: '',
    status: 'OFFLINE',
    createTime: '2026-04-15 16:00:00',
  },
])

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '换电柜编号', dataIndex: 'cabinetNo', key: 'cabinetNo', width: 150 },
  { title: '所属品牌', dataIndex: 'brand', key: 'brand', width: 120 },
  { title: '所属加盟商', dataIndex: 'franchisee', key: 'franchisee', width: 150 },
  { title: '备注', dataIndex: 'remark', key: 'remark', width: 150 },
  { title: '状态', key: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const editModalVisible = ref(false)
const currentCabinet = ref(null)
const confirmLoading = ref(false)
const formData = reactive({
  cabinetNo: '',
  remark: '',
})

const handleSearch = () => {
  message.info('搜索功能')
}

const handleReset = () => {
  searchForm.value = {
    cabinetNo: '',
    brand: undefined,
  }
}

const handleAdd = () => {
  currentCabinet.value = null
  formData.cabinetNo = ''
  formData.remark = ''
  editModalVisible.value = true
}

const handleDetail = (record) => {
  message.info(`查看换电柜 ${record.cabinetNo} 详情`)
}

const handleEdit = (record) => {
  currentCabinet.value = record
  formData.cabinetNo = record.cabinetNo
  formData.remark = record.remark
  editModalVisible.value = true
}

const handleMonitor = (record) => {
  message.info(`监控换电柜 ${record.cabinetNo}`)
}

const handleOk = () => {
  if (!formData.cabinetNo) {
    message.warning('请输入换电柜编号')
    return
  }
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    editModalVisible.value = false
    message.success(currentCabinet.value ? '修改成功' : '新增成功')
  }, 500)
}

const handleCancel = () => {
  editModalVisible.value = false
}
</script>
