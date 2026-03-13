<template>
  <div class="order-list p-5">
    <a-card title="支付订单列表" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属商户">
              <a-select placeholder="请选择">
                <a-select-option value="1001">TradeCode21</a-select-option>
                <a-select-option value="1002">Other Merchant</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="所属应用">
              <a-select placeholder="请选择">
                <a-select-option value="APP001">TradeCode21</a-select-option>
                <a-select-option value="APP002">Other App</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="平台支付订单号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="应用支付订单号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="交易渠道">
              <a-select placeholder="请选择">
                <a-select-option value="2c2p">2C2P</a-select-option>
                <a-select-option value="tonglian">通联支付</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="渠道支付订单号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="支付方式">
              <a-select placeholder="请选择">
                <a-select-option value="wechat">微信支付</a-select-option>
                <a-select-option value="alipay">支付宝</a-select-option>
                <a-select-option value="credit_card">信用卡</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="订单状态">
              <a-select placeholder="请选择">
                <a-select-option value="CREATE">已创建</a-select-option>
                <a-select-option value="WAIT_PAY">待支付</a-select-option>
                <a-select-option value="SUCCESS">支付成功</a-select-option>
                <a-select-option value="FAIL">支付失败</a-select-option>
                <a-select-option value="CLOSED">已关闭</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="创建时间">
              <a-range-picker style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="支付时间">
              <a-range-picker style="width: 100%" />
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
      <a-table :columns="columns" :data-source="orderList" :loading="loading" :pagination="pagination">
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
              <a v-if="record.status === 'CREATE' || record.status === 'WAIT_PAY'"
                @click="handleCloseOrder(record)">关闭订单</a>
              <a v-if="record.status === 'SUCCESS'" @click="handleResendCallback(record)">重发回调</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 订单详情模态框 -->
    <detail-modal v-model="detailModalVisible" :order-detail="selectedOrder" @close-order="handleCloseOrder"
      @resend-callback="handleResendCallback" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { message, Modal } from 'ant-design-vue';
import DetailModal from './components/DetailModal.vue';
import { getCurrencyText, getAmountText, getPayTypeText, getStatusColor, getStatusText } from './utils';

// 表格数据
const orderList = ref([
  {
    id: 1,
    orderNo: 'Pay20260301002',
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
    client_ip: '192.168.1.1',
    notify_url: 'https://example.com/notify',
    notify_status: 'SUCCESS',
    notify_times: 1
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
    client_ip: '192.168.1.2',
    notify_url: 'https://example.com/notify',
    notify_status: 'INIT',
    notify_times: 0
  },
  {
    id: 3,
    orderNo: 'Pay20260301003',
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
    client_ip: '192.168.1.3',
    notify_url: 'https://example.com/notify',
    notify_status: 'SUCCESS',
    notify_times: 1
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
    client_ip: '192.168.1.4',
    notify_url: 'https://example.com/notify',
    notify_status: 'FAIL',
    notify_times: 3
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
    client_ip: '192.168.1.5',
    notify_url: 'https://example.com/notify',
    notify_status: 'SUCCESS',
    notify_times: 1
  },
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

// 详情模态框状态
const detailModalVisible = ref(false);
const selectedOrder = ref(null);

// 表格列配置
const columns = [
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
    title: '平台支付订单号',
    dataIndex: 'orderNo',
    key: 'orderNo',
    width: 120,
  },
  {
    title: '应用支付订单号',
    dataIndex: 'businessOrderNo',
    key: 'businessOrderNo',
    width: 120,
  },
  {
    title: '交易渠道',
    dataIndex: 'channelId',
    key: 'channelId',
    width: 120,
  },
  {
    title: '渠道支付订单号',
    dataIndex: 'channelOrderNo',
    key: 'channelOrderNo',
    width: 120,
  },
  {
    title: '货币',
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
    title: '支付时间',
    dataIndex: 'payTime',
    key: 'payTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 150,
    fixed: 'right',
  },
];

// 查看详情
const handleViewDetail = (record) => {
  selectedOrder.value = record;
  detailModalVisible.value = true;
};

// 关闭订单
const handleCloseOrder = (record) => {
  Modal.confirm({
    title: '关闭订单',
    content: `确定要关闭订单 ${record.orderNo} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      message.success(`订单 ${record.orderNo} 已关闭`);
    }
  });
};

// 重发回调
const handleResendCallback = (record) => {
  Modal.confirm({
    title: '重发回调',
    content: `确定要为重订单 ${record.orderNo} 重发回调吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      message.success(`订单 ${record.orderNo} 回调已重发`);
    }
  });
};
</script>

<style scoped></style>
