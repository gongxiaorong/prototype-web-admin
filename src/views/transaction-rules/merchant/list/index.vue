<template>
  <div class="channel-list p-5">
    <a-card title="交易渠道配置" class="mb-4">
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
      <a-table :columns="columns" :data-source="channelList" :loading="loading" :pagination="pagination">
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'green' : 'red'">
              {{ record.status === 1 ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleToggleStatus(record)">
                {{ record.status === 1 ? '禁用' : '启用' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { message, Modal } from 'ant-design-vue';

// 表格数据
const channelList = ref([
  {
    id: 1,
    code: 'allinpay',
    name: '通联支付',
    channelType: 'online',
    api: 'https://api.allpay.com/pay',
    status: 1,
    createTime: '2023-08-01 12:00:00',
    updateTime: '2023-08-01 12:00:00',
  },
  {
    id: 2,
    code: '2C2P',
    name: '2C2P',
    channelType: 'online',
    api: 'https://api.2c2p.com/pay',
    status: 1,
    createTime: '2023-08-02 12:00:00',
    updateTime: '2023-08-02 12:00:00',
  }
]);

// 加载状态
const loading = ref(false);

// 分页配置
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 5,
  position: ["bottomCenter"],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
});

// 切换状态
const handleToggleStatus = (record) => {
  const newStatus = record.status === 1 ? 0 : 1;
  Modal.confirm({
    title: `${newStatus === 1 ? '启用' : '禁用'}渠道`,
    content: `确定要${newStatus === 1 ? '启用' : '禁用'}渠道 ${record.name} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const index = channelList.value.findIndex(item => item.id === record.id);
      if (index !== -1) {
        channelList.value[index].status = newStatus;
        channelList.value[index].updateTime = new Date().toLocaleString('zh-CN');
        message.success(`渠道 ${record.name} 已${newStatus === 1 ? '启用' : '禁用'}`);
      }
    }
  });
};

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
    title: '接口地址',
    dataIndex: 'api',
    key: 'api',
    width: 300,
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 80,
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
    width: 100,
    fixed: 'right',
  },
];
</script>

<style scoped></style>
