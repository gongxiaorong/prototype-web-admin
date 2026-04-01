<template>
  <div class="merchant-list p-5">
    <a-card title="项目管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="项目名称">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select placeholder="请选择">
                <a-select-option value="1">启用</a-select-option>
                <a-select-option value="0">禁用</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary">搜索</a-button>
              <a-button>重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card>
      <div class="flex justify-end mb-4">
        <a-button type="primary" @click="handleAdd">新增</a-button>
      </div>
      <a-table
        :columns="columns"
        :data-source="merchantList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 项目配置弹窗 -->
    <merchant-modal v-model:visible="modalVisible" :merchant="currentMerchant" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { message, Modal } from 'ant-design-vue'
import MerchantModal from './components/MerchantModal.vue'

// 表格数据
const merchantList = ref([
  {
    name: 'TradeCode21',
    apps: 2,
    remark: '测试项目',
    status: 'ENABLE',
    createTime: '2026-03-01 10:00:00',
    updateTime: '2026-03-01 10:00:00',
  },
  {
    name: 'Other Merchant',
    apps: 3,
    remark: '其他项目',
    status: 'DISABLE',
    createTime: '2026-03-02 11:00:00',
    updateTime: '2026-03-02 11:00:00',
  },
])

// 加载状态
const loading = ref(false)

// 分页配置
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

// 弹窗状态
const modalVisible = ref(false)
const currentMerchant = ref(null)

// 表格列配置
const columns = [
  {
    title: '项目名称',
    dataIndex: 'name',
    key: 'name',
    width: 150,
  },
  {
    title: '应用数量',
    dataIndex: 'apps',
    key: 'apps',
    width: 150,
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 80,
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
    width: 200,
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 180,
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 120,
    fixed: 'right',
  },
]

// 新增项目
const handleAdd = () => {
  currentMerchant.value = null
  modalVisible.value = true
}

// 编辑项目
const handleEdit = (record) => {
  currentMerchant.value = record
  modalVisible.value = true
}

// 切换状态
const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}项目`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}项目 ${record.name} `,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const index = merchantList.value.findIndex((item) => item.name === record.name)
      if (index !== -1) {
        merchantList.value[index].status = newStatus
        merchantList.value[index].updateTime = new Date().toLocaleString('zh-CN')
        message.success(`项目 ${record.name} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
      }
    },
  })
}
</script>

<style scoped></style>
