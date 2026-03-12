<template>
  <div class="order-list p-5">
    <a-card title="订单列表" class="mb-4">
      <a-form :model="searchForm" @submit.prevent="handleSearch">
        <div class="form-row">
          <a-form-item label="所属商户" class="form-item">
            <a-select v-model:value="searchForm.merchantId" placeholder="请选择" class="form-control">
              <a-select-option value="1001">TradeCode21</a-select-option>
              <a-select-option value="1002">Other Merchant</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="所属应用" class="form-item">
            <a-select v-model:value="searchForm.appId" placeholder="请选择" class="form-control">
              <a-select-option value="APP001">TradeCode21</a-select-option>
              <a-select-option value="APP002">Other App</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="平台订单号" class="form-item">
            <a-input v-model:value="searchForm.orderNo" placeholder="请输入" class="form-control" />
          </a-form-item>
          <a-form-item label="应用订单号" class="form-item">
            <a-input v-model:value="searchForm.businessOrderNo" placeholder="请输入" class="form-control" />
          </a-form-item>
        </div>
        <div class="form-row">
          <a-form-item label="渠道订单号" class="form-item">
            <a-input v-model:value="searchForm.channelOrderNo" placeholder="请输入" class="form-control" />
          </a-form-item>
          <a-form-item label="币种" class="form-item">
            <a-select v-model:value="searchForm.currencyId" placeholder="请选择" class="form-control">
              <a-select-option value="CNY">人民币-CNY</a-select-option>
              <a-select-option value="THB">泰铢-THB</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="支付方式" class="form-item">
            <a-select v-model:value="searchForm.payType" placeholder="请选择" class="form-control">
              <a-select-option value="wechat">微信支付</a-select-option>
              <a-select-option value="alipay">支付宝</a-select-option>
              <a-select-option value="credit_card">信用卡</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="订单状态" class="form-item">
            <a-select v-model:value="searchForm.status" placeholder="请选择" class="form-control">
              <a-select-option value="CREATE">已创建</a-select-option>
              <a-select-option value="WAIT_PAY">待支付</a-select-option>
              <a-select-option value="SUCCESS">支付成功</a-select-option>
              <a-select-option value="FAIL">支付失败</a-select-option>
              <a-select-option value="CLOSED">已关闭</a-select-option>
            </a-select>
          </a-form-item>
        </div>
        <div class="form-row button-row">
          <a-form-item>
            <a-button type="primary" html-type="submit">搜索</a-button>
            <a-button class="ml-2" @click="resetForm">重置</a-button>
          </a-form-item>
        </div>
      </a-form>
    </a-card>

    <a-card>
      <a-table :columns="columns" :data-source="orderList" :loading="loading" :pagination="pagination"
        @change="handleTableChange">
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-button type="link" @click="handleViewDetail(record)">详情</a-button>
            <a-button v-if="record.status === 'CREATE' || record.status === 'WAIT_PAY'" type="link" style="color: red"
              @click="handleCloseOrder(record)">关闭订单</a-button>
            <a-button v-if="record.status === 'SUCCESS'" type="link" style="color: red"
              @click="handleResendCallback(record)">重发回调</a-button>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 订单详情模态框 -->
    <detail-modal v-model:visible="detailModalVisible" :order-detail="selectedOrder" @close-order="handleCloseOrder"
      @resend-callback="handleResendCallback" />
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { message } from 'ant-design-vue';
import DetailModal from './components/DetailModal.vue';
import { getCurrencyText, getAmountText, getPayTypeText, getStatusColor, getStatusText } from './utils';

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  businessOrderNo: '',
  merchantId: '',
  appId: '',
  channelOrderNo: '',
  currencyId: '',
  payType: '',
  status: '',
});

// 表格数据
const orderList = ref([
  {
    id: 1,
    orderNo: '1',
    businessOrderNo: '1',
    merchantId: '1001',
    merchantName: 'TradeCode21',
    appId: 'APP001',
    appName: 'TradeCode21',
    currencyId: 'CNY',
    amount: 100.00,
    payAmount: 100.00,
    channelId: '通联支付',
    channelOrderNo: '1',
    payType: 'wechat',
    status: 'CREATE',
    createTime: '2023-08-01 12:00:00',
    payTime: '2023-08-01 12:05:00',
    closeTime: '2023-08-01 12:05:00',
  },
  {
    id: 2,
    orderNo: '2',
    businessOrderNo: '2',
    merchantId: '1001',
    merchantName: 'TradeCode21',
    appId: 'APP001',
    appName: 'TradeCode21',
    currencyId: 'THB',
    amount: 100.00,
    payAmount: 100.00,
    channelId: '2C2P',
    channelOrderNo: '2',
    payType: 'alipay',
    status: 'WAIT_PAY',
    createTime: '2023-08-02 12:00:00',
    payTime: null,
    closeTime: null,
  },
  {
    id: 3,
    orderNo: '3',
    businessOrderNo: '3',
    merchantId: '1001',
    merchantName: 'TradeCode21',
    appId: 'APP001',
    appName: 'TradeCode21',
    currencyId: 'CNY',
    amount: 100.00,
    payAmount: 100.00,
    channelId: '通联支付',
    channelOrderNo: '3',
    payType: 'wechat',
    status: 'SUCCESS',
    createTime: '2023-08-03 12:00:00',
    payTime: '2023-08-03 12:05:00',
    closeTime: null,
  },
  {
    id: 4,
    orderNo: '4',
    businessOrderNo: '4',
    merchantId: '1001',
    merchantName: 'TradeCode21',
    appId: 'APP001',
    appName: 'TradeCode21',
    currencyId: 'CNY',
    amount: 100.00,
    payAmount: 0.00,
    channelId: '通联支付',
    channelOrderNo: '4',
    payType: 'wechat',
    status: 'FAIL',
    failReason: '支付超时',
    createTime: '2023-08-04 12:00:00',
    payTime: null,
    closeTime: null,
  },
  {
    id: 5,
    orderNo: '5',
    businessOrderNo: '5',
    merchantId: '1001',
    merchantName: 'TradeCode21',
    appId: 'APP001',
    appName: 'TradeCode21',
    currencyId: 'CNY',
    amount: 100.00,
    payAmount: 0.00,
    channelId: '通联支付',
    channelOrderNo: '5',
    payType: 'wechat',
    status: 'CLOSED',
    createTime: '2023-08-05 12:00:00',
    payTime: null,
    closeTime: '2023-08-05 12:30:00',
  },
]);

// 加载状态
const loading = ref(false);

// 分页配置
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 5,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
});

// 详情模态框状态
const detailModalVisible = ref(false);
const selectedOrder = ref(null);

// 表格列配置
const columns = [
  {
    title: '平台订单号',
    dataIndex: 'orderNo',
    key: 'orderNo',
    width: 120,
  },
  {
    title: '所属商户',
    dataIndex: 'merchantName',
    key: 'merchantName',
    width: 120,
  },
  {
    title: '所属应用',
    dataIndex: 'appName',
    key: 'appName',
    width: 120,
  },
  {
    title: '支付渠道',
    dataIndex: 'channelId',
    key: 'channelId',
    width: 120,
  },
  {
    title: '应用订单号',
    dataIndex: 'businessOrderNo',
    key: 'businessOrderNo',
    width: 120,
  },
  {
    title: '渠道订单号',
    dataIndex: 'channelOrderNo',
    key: 'channelOrderNo',
    width: 120,
  },
  {
    title: '币种',
    dataIndex: 'currencyId',
    key: 'currencyId',
    width: 100,
    customRender: ({ text }) => {
      return getCurrencyText(text);
    },
  },
  {
    title: '订单金额',
    dataIndex: 'amount',
    key: 'amount',
    width: 100,
    customRender: ({ text, record }) => {
      return getAmountText(text, record.currencyId);
    },
  },
  {
    title: '支付金额',
    dataIndex: 'payAmount',
    key: 'payAmount',
    width: 100,
    customRender: ({ text, record }) => {
      return getAmountText(text, record.currencyId);
    },
  },
  {
    title: '支付方式',
    dataIndex: 'payType',
    key: 'payType',
    width: 100,
    customRender: ({ text }) => {
      return getPayTypeText(text);
    },
  },
  {
    title: '订单状态',
    dataIndex: 'status',
    key: 'status',
    width: 100,
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 150,
    fixed: 'right',
  },
];

// 获取状态颜色和文本函数已从工具类导入

// 处理搜索
const handleSearch = () => {
  loading.value = true;
  // 模拟API请求
  setTimeout(() => {
    loading.value = false;
  }, 500);
};

// 重置表单
const resetForm = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = '';
  });
};

// 处理表格分页和排序
const handleTableChange = (pagination) => {
  Object.assign(pagination, pagination);
  loading.value = true;
  // 模拟API请求
  setTimeout(() => {
    loading.value = false;
  }, 500);
};

// 查看详情
const handleViewDetail = (record) => {
  selectedOrder.value = record;
  detailModalVisible.value = true;
};

// 关闭订单
const handleCloseOrder = (record) => {
  message.info(`关闭订单 ${record.orderNo}`);
};

// 重发回调
const handleResendCallback = (record) => {
  message.info(`重发回调 ${record.orderNo}`);
};
</script>

<style scoped>
.form-row {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.button-row {
  justify-content: flex-end;
}

.form-item {
  flex: 0 0 25%;
  max-width: 25%;
  padding: 0 8px;
  box-sizing: border-box;
}

.form-control {
  width: 100%;
}
</style>
