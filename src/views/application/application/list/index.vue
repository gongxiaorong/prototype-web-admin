<template>
  <div class="application-list p-5">
    <a-card title="应用管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属项目">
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
          <template v-if="column.key === 'appConfig'">
            <a-tag :color="record.appConfig === 1 ? 'green' : 'red'">
              {{ record.appConfig === 1 ? '已配置' : '未配置' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'channelConfig'">
            <a-tag :color="record.channelConfig === 1 ? 'green' : 'red'">
              {{ record.channelConfig === 1 ? '已配置' : '未配置' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'green' : 'red'">
              {{ record.status === 1 ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'appSecret'">
            {{ record.appSecret.substring(0, 8) }}****{{ record.appSecret.substring(record.appSecret.length - 8) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleToggleStatus(record)">
                {{ record.status === 1 ? '禁用' : '启用' }}
              </a>
              <a @click="handleConfig(record)">应用配置</a>
              <a @click="handleChannelConfig(record)">渠道配置</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
    <!-- 应用配置弹窗 -->
    <application-modal v-model:visible="modalVisible" :application="currentApplication" />
    <!-- 应用通用配置弹窗 -->
    <application-config-modal v-model:visible="configModalVisible" :application="currentConfigApplication"
      @save="handleSaveConfig" />

    <!-- 通联支付配置弹窗 -->
    <tonglian-config-modal v-model:visible="tonglianModalVisible" :application="currentChannelApplication"
      @save="handleSaveTonglianConfig" />

    <!-- 2C2P支付配置弹窗 -->
    <two-c2-p-config-modal v-model:visible="twoC2PModalVisible" :application="currentChannelApplication"
      @save="handleSaveTwoC2PConfig" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { message, Modal } from 'ant-design-vue';
import ApplicationModal from './components/ApplicationModal.vue';
import ApplicationConfigModal from './components/ApplicationConfigModal.vue';
import TonglianConfigModal from './components/TonglianConfigModal.vue';
import TwoC2PConfigModal from './components/TwoC2PConfigModal.vue';

// 表格数据
const applicationList = ref([
  {
    id: 1,
    merchantId: 1,
    appId: 'APP001',
    appName: 'TradeCode21',
    channelId: '2C2P',
    appSecret: '1234567890abcdef1234567890abcdef',
    timezoneCode: 'Asia/Shanghai',
    timezoneName: '中国标准时间 (北京) UTC+8',
    appConfig: 1,
    channelConfig: 0,
    status: 0,
    remark: '测试应用',
    createTime: '2026-03-01 10:00:00',
    updateTime: '2026-03-01 10:00:00',
  },
  {
    id: 2,
    merchantId: 1,
    appId: 'APP002',
    appName: 'Other App',
    channelId: 'allinpay',
    appSecret: '0987654321fedcba0987654321fedcba',
    timezoneCode: 'Asia/Bangkok',
    timezoneName: '泰国标准时间 (曼谷) UTC+7',
    appConfig: 1,
    channelConfig: 0,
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

// 应用配置弹窗状态
const configModalVisible = ref(false);
const currentConfigApplication = ref(null);

// 渠道配置弹窗状态
const tonglianModalVisible = ref(false);
const twoC2PModalVisible = ref(false);
const currentChannelApplication = ref(null);

// 表格列配置
const columns = [
  {
    title: '所属项目',
    dataIndex: 'merchantId',
    key: 'merchantId',
    width: 100,
  },
  {
    title: '应用名称',
    dataIndex: 'appName',
    key: 'appName',
    width: 100,
  },
  {
    title: 'appId',
    dataIndex: 'appId',
    key: 'appId',
    width: 100,
  },
  {
    title: 'appSecret',
    dataIndex: 'appSecret',
    key: 'appSecret',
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
    width: 100,
  },
  {
    title: '时区名称',
    dataIndex: 'timezoneName',
    key: 'timezoneName',
    width: 150,
  },
  {
    title: '应用配置',
    dataIndex: 'appConfig',
    key: 'appConfig',
    width: 80,
  },
  {
    title: '渠道配置',
    dataIndex: 'channelConfig',
    key: 'channelConfig',
    width: 80,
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
    width: 80,
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 150,
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime',
    width: 150,
  },
  {
    title: '操作',
    key: 'action',
    width: 300,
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

// 打开应用配置
const handleConfig = (record) => {
  currentConfigApplication.value = record;
  configModalVisible.value = true;
};

// 保存应用配置
const handleSaveConfig = (application) => {
  // 这里可以添加保存配置的逻辑
  message.success(`应用 ${application.appName} 的配置已保存`);
};

// 打开渠道配置
const handleChannelConfig = (record) => {
  currentChannelApplication.value = record;
  if (record.channelId === 'allinpay') {
    tonglianModalVisible.value = true;
  } else if (record.channelId === '2C2P') {
    twoC2PModalVisible.value = true;
  } else {
    message.warning('当前渠道暂不支持配置');
  }
};

// 保存通联支付配置
const handleSaveTonglianConfig = (application) => {
  // 这里可以添加保存配置的逻辑
  message.success(`应用 ${application.appName} 的通联支付配置已保存`);
};

// 保存2C2P配置
const handleSaveTwoC2PConfig = (application) => {
  // 这里可以添加保存配置的逻辑
  message.success(`应用 ${application.appName} 的2C2P配置已保存`);
};
</script>

<style scoped></style>
