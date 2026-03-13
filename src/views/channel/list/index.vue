<template>
  <div class="channel-list p-5">
    <a-card title="渠道列表" class="mb-4">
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
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref } from 'vue';

// 表格数据
const channelList = ref([
  {
    id: 1,
    code: 'allinpay',
    name: '通联支付',
    channelType: 'online',
    api: 'https://api.allpay.com/pay',
    createTime: '2023-08-01 12:00:00',
    updateTime: '2023-08-01 12:00:00',
  },
  {
    id: 2,
    code: '2C2P',
    name: '2C2P',
    channelType: 'online',
    api: 'https://api.2c2p.com/pay',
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
];
</script>

<style scoped></style>
