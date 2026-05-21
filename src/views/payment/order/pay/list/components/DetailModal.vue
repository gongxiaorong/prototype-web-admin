<template>
  <a-modal
    :visible="modelValue"
    title="支付订单详情"
    width="1500px"
    :footer="null"
    @cancel="handleCancel"
  >
    <a-space direction="vertical">
      <div>
        <a-descriptions title="订单信息">
          <a-descriptions-item label="平台支付订单号">{{
            orderDetail?.orderNo
          }}</a-descriptions-item>
          <a-descriptions-item label="订单状态">
            <a-space>
              <a-tag
                v-for="(text, status) in statusTextMap"
                :key="status"
                :color="getStatusColor(status)"
                :class="{
                  'bg-opacity-100': orderDetail?.payStatus === status,
                  'bg-opacity-50': orderDetail?.payStatus !== status,
                }"
              >
                {{ text }}
              </a-tag>
            </a-space>
          </a-descriptions-item>
          <a-descriptions-item label="创建时间">{{ orderDetail?.createTime }}</a-descriptions-item>
          <a-descriptions-item label="支付时间">{{
            orderDetail?.payTime || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="关闭时间">{{
            orderDetail?.closeTime || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="支付失败原因">{{
            orderDetail?.failReason || '-'
          }}</a-descriptions-item>
        </a-descriptions>

        <a-descriptions title="应用信息">
          <a-descriptions-item label="所属项目">{{
            orderDetail?.projectName || '测试项目'
          }}</a-descriptions-item>
          <a-descriptions-item label="所属应用">{{
            orderDetail?.appName || '测试应用'
          }}</a-descriptions-item>
          <a-descriptions-item label="应用支付订单号">{{
            orderDetail?.businessOrderNo
          }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="渠道信息">
          <a-descriptions-item label="交易渠道">{{
            orderDetail?.channelId || '2C2P'
          }}</a-descriptions-item>
          <a-descriptions-item label="渠道支付订单号">{{
            orderDetail?.channelOrderNo
          }}</a-descriptions-item>
          <a-descriptions-item label="支付方式">{{
            getPayTypeText(orderDetail?.payType)
          }}</a-descriptions-item>
        </a-descriptions>
        <a-descriptions title="金额信息">
          <a-descriptions-item label="支付币种">{{
            getCurrencyText(orderDetail?.originalCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="应付金额">{{
            getAmountText(orderDetail?.originalAmount, orderDetail?.originalCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="实付金额">{{
            getAmountText(orderDetail?.payAmount, orderDetail?.settleCurrencyId)
          }}</a-descriptions-item>
        </a-descriptions>
        <!-- <a-descriptions title="金额信息" :column="2" bordered>
          <a-descriptions-item label="支付币种">{{
            getCurrencyText(orderDetail?.originalCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="结算币种">{{
            getCurrencyText(orderDetail?.settleCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="应付金额">{{
            getAmountText(orderDetail?.originalAmount, orderDetail?.originalCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="正向换算汇率">{{
            orderDetail?.exchangeRate || 1
          }}</a-descriptions-item>
          <a-descriptions-item label="实付金额">{{
            getAmountText(orderDetail?.payAmount, orderDetail?.settleCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="反向换算汇率">{{
            orderDetail?.reverseExchangeRate || 1
          }}</a-descriptions-item>
          <a-descriptions-item label="" />
          <a-descriptions-item label="汇率生效时间">{{
            orderDetail?.exchangeTime || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="" />
          <a-descriptions-item label="渠道手续费">{{
            getAmountText(orderDetail?.channelFee, orderDetail?.settleCurrencyId)
          }}</a-descriptions-item>
          <a-descriptions-item label="" />
          <a-descriptions-item label="最终结算金额">{{
            getAmountText(orderDetail?.settleAmount, orderDetail?.settleCurrencyId)
          }}</a-descriptions-item>
        </a-descriptions> -->
      </div>
      <a-table :columns="columns" :dataSource="refundList" />
    </a-space>
  </a-modal>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'
import {
  getCurrencyText,
  getAmountText,
  getPayTypeText,
  getStatusColor,
  statusTextMap,
} from '@/utils/utils'

defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  orderDetail: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'close-order', 'resend-callback'])

const refundList = ref([])

const columns = [
  {
    title: '平台退款订单号',
    dataIndex: 'refundNo',
    key: 'refundNo',
  },
  {
    title: '退款金额',
    dataIndex: 'refundAmount',
    key: 'refundAmount',
  },
  {
    title: '退款状态',
    dataIndex: 'refundStatus',
    key: 'refundStatus',
  },
  {
    title: '申请时间',
    dataIndex: 'refundApplyTime',
    key: 'refundApplyTime',
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
  },
  {
    title: '完成时间',
    dataIndex: 'refundCompleteTime',
    key: 'refundCompleteTime',
  },
  {
    title: '失败原因',
    dataIndex: 'refundFailReason',
    key: 'refundFailReason',
  },
]

const handleCancel = () => {
  emit('update:modelValue', false)
}
</script>

<style scoped></style>
