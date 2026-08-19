<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="渠道编号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="渠道名称">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="渠道类型">
              <a-select placeholder="请选择">
                <a-select-option value="1">聚合</a-select-option>
                <a-select-option value="2">官方</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <!-- <a-col :span="6">
            <a-form-item label="状态">
              <a-select placeholder="请选择">
                <a-select-option value="1">启用</a-select-option>
                <a-select-option value="0">禁用</a-select-option>
              </a-select>
            </a-form-item>
          </a-col> -->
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

    <a-card title="交易渠道配置">
      <a-table
        :columns="columns"
        :data-source="channelList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === '1' ? 'green' : 'blue'">
              {{ record.type === '1' ? '聚合渠道' : '官方渠道' }}
            </a-tag>
          </template>
          <!-- <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template> -->
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { message, Modal } from 'ant-design-vue'

// 表格数据
const channelList = ref([
  // {
  //   id: 2,
  //   type: '1',
  //   code: 'allinpay',
  //   name: '通联支付',
  //   status: 'DISABLE',
  //   createTime: '2023-08-01 12:00:00',
  //   updateTime: '2023-08-01 12:00:00',
  // },
  // {
  //   id: 3,
  //   type: '2',
  //   code: 'weixin',
  //   name: '微信支付',
  //   status: 'DISABLE',
  //   createTime: '2023-08-02 12:00:00',
  //   updateTime: '2023-08-02 12:00:00',
  // },
  // {
  //   id: 4,
  //   type: '2',
  //   code: 'alipay',
  //   name: '支付宝',
  //   status: 'DISABLE',
  //   createTime: '2023-08-02 12:00:00',
  //   updateTime: '2023-08-02 12:00:00',
  // },
  {
    id: 5,
    type: '1',
    code: '2C2P',
    name: '2C2P',
    status: 'ENABLE',
    createTime: '2023-08-02 12:00:00',
    updateTime: '2023-08-02 12:00:00',
  },
  {
    id: 6,
    type: '1',
    code: 'Antom',
    name: 'Antom',
    status: 'ENABLE',
    createTime: '2023-08-02 12:00:00',
    updateTime: '2023-08-02 12:00:00',
  },
])

// 加载状态
const loading = ref(false)

// 分页配置
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 5,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

// 切换状态
const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}渠道`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}渠道 ${record.name} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const index = channelList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        channelList.value[index].status = newStatus
        channelList.value[index].updateTime = new Date().toLocaleString('zh-CN')
        message.success(`渠道 ${record.name} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
      }
    },
  })
}

// 表格列配置
const columns = [
  {
    title: '渠道编号',
    dataIndex: 'code',
    key: 'code',
    width: 120,
  },
  {
    title: '渠道名称',
    dataIndex: 'name',
    key: 'name',
    width: 120,
  },
  {
    title: '渠道类型',
    dataIndex: 'type',
    key: 'type',
    width: 120,
  },
  // {
  //   title: '状态',
  //   dataIndex: 'status',
  //   key: 'status',
  //   width: 80,
  // },
  // {
  //   title: '创建时间',
  //   dataIndex: 'createTime',
  //   key: 'createTime',
  //   width: 180,
  // },
  // {
  //   title: '更新时间',
  //   dataIndex: 'updateTime',
  //   key: 'updateTime',
  //   width: 180,
  // },
  // {
  //   title: '操作',
  //   key: 'action',
  //   width: 100,
  //   fixed: 'right',
  // },
]
</script>

<style scoped></style>
