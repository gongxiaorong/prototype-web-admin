<template>
  <div class="refund-order-list p-5">
    <a-card title="退款订单列表" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属项目">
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
            <a-form-item label="平台退款订单号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="平台支付订单号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="应用退款订单号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="应用支付订单号">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="退款状态">
              <a-select placeholder="请选择">
                <a-select-option value="INIT">已创建</a-select-option>
                <a-select-option value="PROCESSING">处理中</a-select-option>
                <a-select-option value="SUCCESS">退款成功</a-select-option>
                <a-select-option value="FAIL">退款失败</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="创建时间">
              <a-range-picker style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="退款时间">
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
      <a-table :columns="columns" :data-source="refundList" :loading="loading" :pagination="pagination">
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'refundStatus'">
            <a-tag :color="getRefundStatusColor(record.refundStatus)">
              {{ getRefundStatusText(record.refundStatus) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
              <a v-if="record.refundStatus === 'INIT' || record.refundStatus === 'PROCESSING'"
                @click="handleCloseRefund(record)">关闭退款</a>
              <a v-if="record.refundStatus === 'SUCCESS' || record.refundStatus === 'FAIL'"
                @click="handleResendCallback(record)">重发回调</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
    <!-- 退款订单详情模态框 -->
    <refund-detail-modal v-model:visible="detailModalVisible" :refund-order="selectedRefund" />
    <!-- 退款审核模态框 -->
    <refund-audit-modal v-model:visible="auditModalVisible" :refund-order="selectedRefund" @audit="handleAuditResult" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { message, Modal } from 'ant-design-vue';
import RefundDetailModal from './components/RefundDetailModal.vue';
import { getCurrencyText, getAmountText, getRefundStatusColor, getRefundStatusText, } from '../../../../utils/utils';

// 表格数据
const refundList = ref([
  {
    id: 2,
    refundNo: 'REF20260302001',
    orderNo: 'ORDER20260302001',
    businessOrderNo: 'BUSORDER002',
    businessRefundNo: 'BUSREF002',
    projectId: '1001',
    projectName: 'TradeCode21',
    appId: 'APP001',
    appName: 'APP001',
    originalCurrencyId: 'CNY',
    originalRefundAmount: 50.0000,
    settleCurrencyId: 'CNY',
    refundAmount: 50.0000,
    settleAmount: 49.7500,
    exchangeRate: 1.00000000,
    reverseExchangeRate: 1.00000000,
    exchangeTime: '2026-03-02 11:00:00',
    payType: 'ALIPAY',
    channelId: 'tonglian',
    channelOrderNo: 'TLORDER001',
    channelRefundNo: 'TLREF001',
    channelFee: 0.2500,
    refundStatus: 'CREATE',
    failReason: '',
    reconciliationStatus: 'UNDO',
    notifyUrl: 'https://example.com/notify',
    notifyStatus: 'INIT',
    notifyTimes: 0,
    lastNotifyTime: null,
    nextNotifyTime: null,
    refundTime: null,
    closeTime: null,
    createTime: '2026-03-02 11:00:00',
    updateTime: '2026-03-02 11:00:00',
    reconciliation_status: 'SUCCESS',
    reconcile_time: '2026-03-01 11:00:00',
  },
  {
    id: 3,
    refundNo: 'REF20260303001',
    orderNo: 'ORDER20260303001',
    businessOrderNo: 'BUSORDER003',
    businessRefundNo: 'BUSREF003',
    projectId: '1001',
    projectName: 'TradeCode21',
    appId: 'APP001',
    appName: 'APP001',
    originalCurrencyId: 'THB',
    originalRefundAmount: 3750.0000,
    settleCurrencyId: 'CNY',
    refundAmount: 75.0000,
    settleAmount: 74.6250,
    exchangeRate: 0.02000000,
    reverseExchangeRate: 50.00000000,
    exchangeTime: '2026-03-03 14:00:00',
    payType: 'WECHAT',
    channelId: '2c2p',
    channelOrderNo: '2C2PORDER003',
    channelRefundNo: '2C2PREF003',
    channelFee: 0.3750,
    refundStatus: 'PROCESSING',
    failReason: '',
    reconciliationStatus: 'UNDO',
    notifyUrl: 'https://example.com/notify',
    notifyStatus: 'INIT',
    notifyTimes: 0,
    lastNotifyTime: null,
    nextNotifyTime: null,
    refundTime: null,
    closeTime: null,
    createTime: '2026-03-03 14:00:00',
    updateTime: '2026-03-03 14:30:00',
    reconciliation_status: 'SUCCESS',
    reconcile_time: '2026-03-01 11:00:00',
  },
  {
    id: 1,
    refundNo: 'REF20260301001',
    orderNo: 'ORDER20260301001',
    businessOrderNo: 'BUSORDER001',
    businessRefundNo: 'BUSREF001',
    projectId: '1001',
    projectName: 'TradeCode21',
    appId: 'APP001',
    appName: 'APP001',
    originalCurrencyId: 'CNY',
    originalRefundAmount: 100.0000,
    settleCurrencyId: 'CNY',
    refundAmount: 100.0000,
    settleAmount: 99.5000,
    exchangeRate: 1.00000000,
    reverseExchangeRate: 1.00000000,
    exchangeTime: '2026-03-01 10:00:00',
    payType: 'CREDIT_CARD',
    channelId: '2c2p',
    channelOrderNo: '2C2PORDER001',
    channelRefundNo: '2C2PREF001',
    channelFee: 0.5000,
    refundStatus: 'SUCCESS',
    failReason: '',
    reconciliationStatus: 'SUCCESS',
    notifyUrl: 'https://example.com/notify',
    notifyStatus: 'SUCCESS',
    notifyTimes: 1,
    lastNotifyTime: '2026-03-01 10:46:00',
    nextNotifyTime: null,
    refundTime: '2026-03-01 10:45:00',
    closeTime: null,
    createTime: '2026-03-01 10:00:00',
    updateTime: '2026-03-01 10:45:00',
    reconciliation_status: 'SUCCESS',
    reconcile_time: '2026-03-01 11:00:00',
  },
  {
    id: 4,
    refundNo: 'REF20260304001',
    orderNo: 'ORDER20260304001',
    businessOrderNo: 'BUSORDER004',
    businessRefundNo: 'BUSREF004',
    projectId: '1002',
    projectName: 'Other Merchant',
    appId: 'APP002',
    appName: 'APP002',
    originalCurrencyId: 'CNY',
    originalRefundAmount: 200.0000,
    settleCurrencyId: 'CNY',
    refundAmount: 200.0000,
    settleAmount: 199.0000,
    exchangeRate: 1.00000000,
    reverseExchangeRate: 1.00000000,
    exchangeTime: '2026-03-04 09:00:00',
    payType: 'ALIPAY',
    channelId: 'tonglian',
    channelOrderNo: 'TLORDER004',
    channelRefundNo: 'TLREF004',
    channelFee: 1.0000,
    refundStatus: 'FAIL',
    failReason: '渠道返回失败：余额不足',
    reconciliationStatus: 'UNDO',
    notifyUrl: 'https://example.com/notify',
    notifyStatus: 'FAIL',
    notifyTimes: 3,
    lastNotifyTime: '2026-03-04 10:00:00',
    nextNotifyTime: '2026-03-04 10:30:00',
    refundTime: null,
    closeTime: null,
    createTime: '2026-03-04 09:00:00',
    updateTime: '2026-03-04 10:00:00',
    reconciliation_status: 'SUCCESS',
    reconcile_time: '2026-03-01 11:00:00',
  },
  {
    id: 5,
    refundNo: 'REF20260305001',
    orderNo: 'ORDER20260305001',
    businessOrderNo: 'BUSORDER005',
    businessRefundNo: 'BUSREF005',
    projectId: '1002',
    projectName: 'Other Merchant',
    appId: 'APP002',
    appName: 'APP002',
    originalCurrencyId: 'CNY',
    originalRefundAmount: 150.0000,
    settleCurrencyId: 'CNY',
    refundAmount: 150.0000,
    settleAmount: 149.2500,
    exchangeRate: 1.00000000,
    reverseExchangeRate: 1.00000000,
    exchangeTime: '2026-03-05 16:00:00',
    payType: 'CREDIT_CARD',
    channelId: '2c2p',
    channelOrderNo: '2C2PORDER005',
    channelRefundNo: '2C2PREF005',
    channelFee: 0.7500,
    refundStatus: 'CLOSED',
    failReason: '',
    reconciliationStatus: 'UNDO',
    notifyUrl: 'https://example.com/notify',
    notifyStatus: 'SUCCESS',
    notifyTimes: 1,
    lastNotifyTime: '2026-03-05 16:35:00',
    nextNotifyTime: null,
    refundTime: null,
    closeTime: '2026-03-05 16:30:00',
    createTime: '2026-03-05 16:00:00',
    updateTime: '2026-03-05 16:35:00',
    reconciliation_status: 'SUCCESS',
    reconcile_time: '2026-03-01 11:00:00',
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

// 弹窗状态
const detailModalVisible = ref(false);
const selectedRefund = ref(null);

// 表格列配置
const columns = [
  {
    title: '所属项目',
    dataIndex: 'projectName',
    key: 'projectName',
    width: 120,
  },
  {
    title: '所属应用',
    dataIndex: 'appName',
    key: 'appName',
    width: 120,
  },
  {
    title: '平台退款订单号',
    dataIndex: 'refundNo',
    key: 'refundNo',
    width: 180,
  },
  {
    title: '平台支付订单号',
    dataIndex: 'orderNo',
    key: 'orderNo',
    width: 180,
  },
  {
    title: '应用退款订单号',
    dataIndex: 'businessRefundNo',
    key: 'businessRefundNo',
    width: 150,
  },
  {
    title: '应用支付订单号',
    dataIndex: 'businessOrderNo',
    key: 'businessOrderNo',
    width: 150,
  },
  {
    title: '原始货币',
    dataIndex: 'originalCurrencyId',
    key: 'originalCurrencyId',
    width: 100,
    customRender: ({ text }) => {
      return getCurrencyText(text);
    },
  },
  {
    title: '原始退款金额',
    dataIndex: 'originalRefundAmount',
    key: 'originalRefundAmount',
    width: 120,
    customRender: ({ text, record }) => {
      return getAmountText(text, record.originalCurrencyId);
    },
  },
  {
    title: '结算货币',
    dataIndex: 'settleCurrencyId',
    key: 'settleCurrencyId',
    width: 100,
    customRender: ({ text }) => {
      return getCurrencyText(text);
    },
  },
  {
    title: '退款金额',
    dataIndex: 'refundAmount',
    key: 'refundAmount',
    width: 100,
    customRender: ({ text, record }) => {
      return getAmountText(text, record.settleCurrencyId);
    },
  },
  {
    title: '渠道手续费',
    dataIndex: 'channelFee',
    key: 'channelFee',
    width: 100,
    customRender: ({ text, record }) => {
      return getAmountText(text, record.settleCurrencyId);
    },
  },
  {
    title: '实际结算金额',
    dataIndex: 'settleAmount',
    key: 'settleAmount',
    width: 120,
    customRender: ({ text, record }) => {
      return getAmountText(text, record.settleCurrencyId);
    },
  },
  {
    title: '退款状态',
    dataIndex: 'refundStatus',
    key: 'refundStatus',
    width: 100,
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 180,
  },
  {
    title: '退款时间',
    dataIndex: 'refundTime',
    key: 'refundTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 120,
    fixed: 'right',
  },
];

// 查看详情
const handleViewDetail = (record) => {
  selectedRefund.value = record;
  detailModalVisible.value = true;
};

// 关闭退款
const handleCloseRefund = (record) => {
  Modal.confirm({
    title: '关闭退款',
    content: `确定要关闭退款 ${record.refundNo} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      message.success(`退款 ${record.refundNo} 已关闭`);
    }
  });
};

// 重发回调
const handleResendCallback = (record) => {
  Modal.confirm({
    title: '重发回调',
    content: `确定要为退款 ${record.refundNo} 重发回调吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      message.success(`退款 ${record.refundNo} 回调已重发`);
    }
  });
};
</script>

<style scoped></style>
