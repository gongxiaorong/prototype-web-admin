<template>
  <div class="application-list p-5">
    <a-card title="应用管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属商户">
              <a-select placeholder="请选择">
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="应用名称">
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
      <div class=" flex justify-end mb-4">
        <a-button type="primary" @click="handleAdd">新增</a-button>
      </div>
      <a-table :columns="columns" :data-source="applicationList" :loading="loading" :pagination="pagination">
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'green' : 'red'">
              {{ record.status === 1 ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'appKey'">
            {{ record.appKey.substring(0, 8) }}****{{ record.appKey.substring(record.appKey.length - 8) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleToggleStatus(record)">
                {{ record.status === 1 ? '禁用' : '启用' }}
              </a>
              <a>支付配置</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 应用配置弹窗 -->
    <application-modal v-model:visible="modalVisible" :application="currentApplication" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { message, Modal } from 'ant-design-vue';
import ApplicationModal from './components/ApplicationModal.vue';

// 表格数据
const applicationList = ref([
  {
    id: 1,
    merchantId: 1,
    appId: 'APP001',
    appName: 'TradeCode21',
    channelId: '2C2P',
    appKey: '1234567890abcdef1234567890abcdef',
    timezoneCode: 'Asia/Shanghai',
    timezoneName: '中国标准时间 (北京) UTC+8',
    status: 1,
    remark: '测试应用',
    createTime: '2026-03-01 10:00:00',
    updateTime: '2026-03-01 10:00:00',
  },
  {
    id: 2,
    merchantId: 1,
    appId: 'APP002',
    appName: 'Other App',
    channelId: '2C2P',
    appKey: '0987654321fedcba0987654321fedcba',
    timezoneCode: 'Asia/Bangkok',
    timezoneName: '泰国标准时间 (曼谷) UTC+7',
    status: 0,
    remark: '其他应用',
    createTime: '2026-03-02 11:00:00',
    updateTime: '2026-03-02 11:00:00',
  },
]);

// 加载状态
const loading = ref(false);

// 分页配置
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 2,
  position: ["bottomCenter"],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
});

// 弹窗状态
const modalVisible = ref(false);
const currentApplication = ref(null);

// 表格列配置
const columns = [
  {
    title: '所属商户',
    dataIndex: 'merchantId',
    key: 'merchantId',
    width: 100,
  },
  {
    title: '应用名称',
    dataIndex: 'appName',
    key: 'appName',
    width: 150,
  },
  {
    title: 'appId',
    dataIndex: 'appId',
    key: 'appId',
    width: 100,
  },
  {
    title: 'appKey',
    dataIndex: 'appKey',
    key: 'appKey',
    width: 100,
  },
  {
    title: '交易渠道',
    dataIndex: 'channelId',
    key: 'channelId',
    width: 100,
  },
  {
    title: '时区编码',
    dataIndex: 'timezoneCode',
    key: 'timezoneCode',
    width: 150,
  },
  {
    title: '时区名称',
    dataIndex: 'timezoneName',
    key: 'timezoneName',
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
];

// 新增应用
const handleAdd = () => {
  currentApplication.value = null;
  modalVisible.value = true;
};

// 编辑应用
const handleEdit = (record) => {
  currentApplication.value = record;
  modalVisible.value = true;
};

// 切换状态
const handleToggleStatus = (record) => {
  const newStatus = record.status === 1 ? 0 : 1;
  Modal.confirm({
    title: `${newStatus === 1 ? '启用' : '禁用'}应用`,
    content: `确定要${newStatus === 1 ? '启用' : '禁用'}应用 ${record.appName} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const index = applicationList.value.findIndex(item => item.id === record.id);
      if (index !== -1) {
        applicationList.value[index].status = newStatus;
        applicationList.value[index].updateTime = new Date().toLocaleString('zh-CN');
        message.success(`应用 ${record.appName} 已${newStatus === 1 ? '启用' : '禁用'}`);
      }
    }
  });
};
</script>

<style scoped></style>
