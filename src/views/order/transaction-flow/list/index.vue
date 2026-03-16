<template>
  <div class="transaction-flow-list p-5">
    <a-card title="交易流水查询" class="mb-4">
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
            <a-form-item label="交易渠道">
              <a-select placeholder="请选择">
                <a-select-option value="TL_PAY">通联支付</a-select-option>
                <a-select-option value="2C2P">2C2P</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="渠道流水号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="平台支付订单号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="平台退款订单号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="应用支付订单号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="应用退款订单号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="交易类型">
              <a-select placeholder="请选择">
                <a-select-option value="PAY">支付</a-select-option>
                <a-select-option value="REFUND">退款</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="渠道交易状态">
              <a-select placeholder="请选择">
                <a-select-option value="SUCCESS">成功</a-select-option>
                <a-select-option value="FAIL">失败</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="交易时间">
              <a-range-picker style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="对账状态">
              <a-select placeholder="请选择">
                <a-select-option value="UNDO">未对账</a-select-option>
                <a-select-option value="SUCCESS">对账成功</a-select-option>
                <a-select-option value="FAIL">对账失败</a-select-option>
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
      <a-table :columns="columns" :data-source="transactionFlowList" :loading="loading" :pagination="pagination">
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'transactionType'">
            {{ getTransactionTypeText(record.transaction_type) }}
          </template>
          <template v-else-if="column.key === 'channelStatus'">
            <a-tag :color="getChannelStatusColor(record.channel_status)">{{ getChannelStatusText(record.channel_status)
              }}</a-tag>
          </template>
          <template v-else-if="column.key === 'reconcileStatus'">
            <a-tag :color="getReconcileStatusColor(record.reconcile_status)">{{
              getReconcileStatusText(record.reconcile_status)
              }}</a-tag>
          </template>
          <template v-else-if="column.key === 'channelId'">
            {{ getChannelText(record.channel_id) }}
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { getCurrencyText, getAmountText } from '../../pay/list/utils';

// 表格数据
const transactionFlowList = ref([
  {
    id: 1,
    merchant_id: 1001,
    app_id: 'APP001',
    channel_id: 'TL_PAY',
    channel_flow_no: 'TL20260301001',
    order_no: 'ORDER20260301001',
    refund_no: '',
    business_order_no: 'BUSINESS001',
    transaction_type: 'PAY',
    transaction_amount: 100.00,
    currency_id: 'CNY',
    channel_fee: 1.00,
    settle_amount: 99.00,
    channel_status: 'SUCCESS',
    channel_code: '0000',
    channel_msg: '交易成功',
    transaction_time: '2026-03-01 10:00:00',
    reconcile_status: 'SUCCESS',
    reconcile_time: '2026-03-01 11:00:00',
    ext_params: '{"param1": "value1", "param2": "value2"}',
    create_time: '2026-03-01 10:00:00',
    update_time: '2026-03-01 11:00:00'
  },
  {
    id: 2,
    merchant_id: 1001,
    app_id: 'APP001',
    channel_id: '2C2P',
    channel_flow_no: '2C2P20260301002',
    order_no: 'ORDER20260301002',
    refund_no: '',
    business_order_no: 'BUSINESS002',
    transaction_type: 'PAY',
    transaction_amount: 200.00,
    currency_id: 'THB',
    channel_fee: 2.00,
    settle_amount: 198.00,
    channel_status: 'SUCCESS',
    channel_code: '00',
    channel_msg: 'Success',
    transaction_time: '2026-03-01 10:30:00',
    reconcile_status: 'SUCCESS',
    reconcile_time: '2026-03-01 11:30:00',
    ext_params: '{"param1": "value1", "param2": "value2"}',
    create_time: '2026-03-01 10:30:00',
    update_time: '2026-03-01 11:30:00'
  },
  {
    id: 3,
    merchant_id: 1001,
    app_id: 'APP001',
    channel_id: 'TL_PAY',
    channel_flow_no: 'TL20260301003',
    order_no: 'ORDER20260301001',
    refund_no: 'REF20260301001',
    business_order_no: 'BUSINESS001',
    transaction_type: 'REFUND',
    transaction_amount: 50.00,
    currency_id: 'CNY',
    channel_fee: 0.50,
    settle_amount: -49.50,
    channel_status: 'SUCCESS',
    channel_code: '0000',
    channel_msg: '退款成功',
    transaction_time: '2026-03-01 12:00:00',
    reconcile_status: 'SUCCESS',
    reconcile_time: '2026-03-01 13:00:00',
    ext_params: '{"param1": "value1", "param2": "value2"}',
    create_time: '2026-03-01 12:00:00',
    update_time: '2026-03-01 13:00:00'
  },
  {
    id: 4,
    merchant_id: 1002,
    app_id: 'APP002',
    channel_id: '2C2P',
    channel_flow_no: '2C2P20260301004',
    order_no: 'ORDER20260301003',
    refund_no: '',
    business_order_no: 'BUSINESS003',
    transaction_type: 'PAY',
    transaction_amount: 300.00,
    currency_id: 'CNY',
    channel_fee: 3.00,
    settle_amount: 297.00,
    channel_status: 'FAIL',
    channel_code: '9999',
    channel_msg: '交易失败',
    transaction_time: '2026-03-01 14:00:00',
    reconcile_status: 'UNDO',
    reconcile_time: null,
    ext_params: '{"param1": "value1", "param2": "value2"}',
    create_time: '2026-03-01 14:00:00',
    update_time: '2026-03-01 14:00:00'
  },
  {
    id: 5,
    merchant_id: 1002,
    app_id: 'APP002',
    channel_id: 'TL_PAY',
    channel_flow_no: 'TL20260301005',
    order_no: 'ORDER20260301004',
    refund_no: '',
    business_order_no: 'BUSINESS004',
    transaction_type: 'PAY',
    transaction_amount: 150.00,
    currency_id: 'CNY',
    channel_fee: 1.50,
    settle_amount: 148.50,
    channel_status: 'SUCCESS',
    channel_code: '0000',
    channel_msg: '交易成功',
    transaction_time: '2026-03-01 15:00:00',
    reconcile_status: 'FAIL',
    reconcile_time: '2026-03-01 16:00:00',
    ext_params: '{"param1": "value1", "param2": "value2"}',
    create_time: '2026-03-01 15:00:00',
    update_time: '2026-03-01 16:00:00'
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

// 交易类型映射
const getTransactionTypeText = (type) => {
  const typeMap = {
    'PAY': '支付',
    'REFUND': '退款'
  };
  return typeMap[type] || type;
};

// 渠道状态映射
const getChannelStatusText = (status) => {
  const statusMap = {
    'SUCCESS': '成功',
    'FAIL': '失败'
  };
  return statusMap[status] || status;
};

// 渠道状态颜色
const getChannelStatusColor = (status) => {
  const colorMap = {
    'SUCCESS': 'green',
    'FAIL': 'red'
  };
  return colorMap[status] || 'default';
};

// 对账状态映射
const getReconcileStatusText = (status) => {
  const statusMap = {
    'UNDO': '未对账',
    'SUCCESS': '对账成功',
    'FAIL': '对账失败'
  };
  return statusMap[status] || status;
};

// 对账状态颜色
const getReconcileStatusColor = (status) => {
  const colorMap = {
    'UNDO': 'blue',
    'SUCCESS': 'green',
    'FAIL': 'red'
  };
  return colorMap[status] || 'default';
};

// 渠道映射
const getChannelText = (channelId) => {
  const channelMap = {
    'TL_PAY': '通联支付',
    '2C2P': '2C2P'
  };
  return channelMap[channelId] || channelId;
};

// 表格列配置
const columns = [
  {
    title: '所属商户',
    dataIndex: 'merchant_id',
    key: 'merchant_id',
    width: 120,
    customRender: ({ text }) => {
      return text === 1001 ? 'TradeCode21' : 'Other Merchant';
    },
  },
  {
    title: '所属应用',
    dataIndex: 'app_id',
    key: 'app_id',
    width: 120,
  },
  {
    title: '交易渠道',
    dataIndex: 'channel_id',
    key: 'channelId',
    width: 120,
  },
  {
    title: '渠道流水号',
    dataIndex: 'channel_flow_no',
    key: 'channel_flow_no',
    width: 180,
  },
  {
    title: '平台支付订单号',
    dataIndex: 'order_no',
    key: 'order_no',
    width: 180,
  },
  {
    title: '平台退款订单号',
    dataIndex: 'refund_no',
    key: 'refund_no',
    width: 180,
  },
  {
    title: '应用支付订单号',
    dataIndex: 'business_order_no',
    key: 'business_order_no',
    width: 180,
  },
  {
    title: '应用退款订单号',
    dataIndex: 'business_refund_no',
    key: 'business_refund_no',
    width: 180,
  },
  {
    title: '交易类型',
    dataIndex: 'transaction_type',
    key: 'transactionType',
    width: 100,
  },
  {
    title: '货币',
    dataIndex: 'currency_id',
    key: 'currency_id',
    width: 100,
    customRender: ({ text }) => {
      return getCurrencyText(text);
    },
  },
  {
    title: '交易金额',
    dataIndex: 'transaction_amount',
    key: 'transaction_amount',
    width: 120,
    customRender: ({ text, record }) => {
      return getAmountText(text, record.currency_id);
    },
  },
  {
    title: '渠道手续费',
    dataIndex: 'channel_fee',
    key: 'channel_fee',
    width: 120,
    customRender: ({ text, record }) => {
      return getAmountText(text, record.currency_id);
    },
  },
  {
    title: '结算金额',
    dataIndex: 'settle_amount',
    key: 'settle_amount',
    width: 120,
    customRender: ({ text, record }) => {
      return getAmountText(text, record.currency_id);
    },
  },
  {
    title: '渠道交易状态',
    dataIndex: 'channel_status',
    key: 'channelStatus',
    width: 120,
  },
  {
    title: '交易时间',
    dataIndex: 'transaction_time',
    key: 'transaction_time',
    width: 180,
  },
  {
    title: '对账状态',
    dataIndex: 'reconcile_status',
    key: 'reconcileStatus',
    width: 120,
  },
  {
    title: '对账时间',
    dataIndex: 'reconcile_time',
    key: 'reconcile_time',
    width: 180,
  },
];
</script>

<style scoped></style>
