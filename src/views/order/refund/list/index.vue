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
import { getCurrencyText, getAmountText, getRefundStatusColor, getRefundStatusText, } from '../../pay/list/utils';

// 表格数据
const refundList = ref([
  {
    id: 2,
    refundNo: 'REF20260302001',
    orderNo: 'ORDER20260302001',
    businessOrderNo: 'BUSORDER002',
    businessRefundNo: 'BUSREF002',
    merchantName: 1,
    appName: 'APP001',
    refundAmount: 50.00,
    originPayAmount: 150.00,
    refundFee: 0.00,
    channelId: 'tonglian',
    channelRefundNo: 'TLREF001',
    payType: 'ALIPAY',
    auditStatus: 'PENDING',
    auditUser: '',
    auditTime: null,
    auditRemark: '',
    refundStatus: 'INIT',
    failReason: '',
    currency: 'CNY',
    notifyUrl: 'https://example.com/notify',
    notifyStatus: 'INIT',
    notifyTimes: 0,
    lastNotifyTime: null,
    applyTime: '2026-03-02 11:00:00',
    refundTime: null,
    closeTime: null,
    createTime: '2026-03-02 11:00:00',
    updateTime: '2026-03-02 11:00:00',
  },
  {
    id: 3,
    refundNo: 'REF20260303001',
    orderNo: 'ORDER20260303001',
    businessOrderNo: 'BUSORDER003',
    businessRefundNo: 'BUSREF003',
    merchantName: 1,
    appName: 'APP001',
    refundAmount: 75.00,
    originPayAmount: 150.00,
    refundFee: 0.00,
    channelId: '2c2p',
    channelRefundNo: '2C2PREF003',
    payType: 'WECHAT',
    auditStatus: 'AGREE',
    auditUser: 'admin',
    auditTime: '2026-03-03 14:30:00',
    auditRemark: '同意退款',
    refundStatus: 'PROCESSING',
    failReason: '',
    currency: 'THB',
    notifyUrl: 'https://example.com/notify',
    notifyStatus: 'INIT',
    notifyTimes: 0,
    lastNotifyTime: null,
    applyTime: '2026-03-03 14:00:00',
    refundTime: null,
    closeTime: null,
    createTime: '2026-03-03 14:00:00',
    updateTime: '2026-03-03 14:30:00',
  },
  {
    id: 1,
    refundNo: 'REF20260301001',
    orderNo: 'ORDER20260301001',
    businessOrderNo: 'BUSORDER001',
    businessRefundNo: 'BUSREF001',
    merchantName: 1,
    appName: 'APP001',
    refundAmount: 100.00,
    originPayAmount: 200.00,
    refundFee: 0.00,
    channelId: '2c2p',
    channelRefundNo: '2C2PREF001',
    payType: 'CREDIT_CARD',
    auditStatus: 'AGREE',
    auditUser: 'admin',
    auditTime: '2026-03-01 10:30:00',
    auditRemark: '同意退款',
    refundStatus: 'SUCCESS',
    failReason: '',
    currency: 'CNY',
    notifyUrl: 'https://example.com/notify',
    notifyStatus: 'SUCCESS',
    notifyTimes: 1,
    lastNotifyTime: '2026-03-01 10:46:00',
    applyTime: '2026-03-01 10:00:00',
    refundTime: '2026-03-01 10:45:00',
    closeTime: null,
    createTime: '2026-03-01 10:00:00',
    updateTime: '2026-03-01 10:45:00',
  },
  {
    id: 4,
    refundNo: 'REF20260304001',
    orderNo: 'ORDER20260304001',
    businessOrderNo: 'BUSORDER004',
    businessRefundNo: 'BUSREF004',
    merchantName: 2,
    appName: 'APP002',
    refundAmount: 200.00,
    originPayAmount: 300.00,
    refundFee: 0.00,
    channelId: 'tonglian',
    channelRefundNo: 'TLREF004',
    payType: 'ALIPAY',
    auditStatus: 'AGREE',
    auditUser: 'admin',
    auditTime: '2026-03-04 09:30:00',
    auditRemark: '同意退款',
    refundStatus: 'FAIL',
    failReason: '渠道返回失败：余额不足',
    currency: 'CNY',
    notifyUrl: 'https://example.com/notify',
    notifyStatus: 'FAIL',
    notifyTimes: 3,
    lastNotifyTime: '2026-03-04 10:00:00',
    applyTime: '2026-03-04 09:00:00',
    refundTime: null,
    closeTime: null,
    createTime: '2026-03-04 09:00:00',
    updateTime: '2026-03-04 10:00:00',
  },
  {
    id: 5,
    refundNo: 'REF20260305001',
    orderNo: 'ORDER20260305001',
    businessOrderNo: 'BUSORDER005',
    businessRefundNo: 'BUSREF005',
    merchantName: 2,
    appName: 'APP002',
    refundAmount: 150.00,
    originPayAmount: 250.00,
    refundFee: 0.00,
    channelId: '2c2p',
    channelRefundNo: '2C2PREF005',
    payType: 'CREDIT_CARD',
    auditStatus: 'REFUSE',
    auditUser: 'admin',
    auditTime: '2026-03-05 16:30:00',
    auditRemark: '拒绝退款：超过退款期限',
    refundStatus: 'CLOSED',
    failReason: '',
    currency: 'CNY',
    notifyUrl: 'https://example.com/notify',
    notifyStatus: 'SUCCESS',
    notifyTimes: 1,
    lastNotifyTime: '2026-03-05 16:35:00',
    applyTime: '2026-03-05 16:00:00',
    refundTime: null,
    closeTime: '2026-03-05 16:30:00',
    createTime: '2026-03-05 16:00:00',
    updateTime: '2026-03-05 16:35:00',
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
    title: '货币',
    dataIndex: 'currency',
    key: 'currency',
    width: 100,
    customRender: ({ text }) => {
      return getCurrencyText(text);
    },
  },
  {
    title: '支付金额',
    dataIndex: 'originPayAmount',
    key: 'originPayAmount',
    width: 120,
    customRender: ({ text, record }) => {
      return getAmountText(text, record.currency);
    },
  },
  {
    title: '退款金额',
    dataIndex: 'refundAmount',
    key: 'refundAmount',
    width: 100,
    customRender: ({ text, record }) => {
      return getAmountText(text, record.currency);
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
